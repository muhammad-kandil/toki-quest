/**
 * Storage layer tests (QA M3): a CloudStorage stub that applies Telegram's
 * rules (keys 1–128 chars of A-Z a-z 0-9 _ -, values ≤ 4096 chars), key
 * sanitising, chunking of long values, and migration from the old
 * "toki:<key>" localStorage keys (coach and teacher games).
 * Run: npm run test:teacher
 */
import assert from 'node:assert/strict';

// a minimal browser: localStorage only
const mem = new Map<string, string>();
(globalThis as unknown as { window: unknown }).window = {
  localStorage: {
    getItem: (k: string) => (mem.has(k) ? mem.get(k)! : null),
    setItem: (k: string, v: string) => { mem.set(k, String(v)); },
    removeItem: (k: string) => { mem.delete(k); },
  },
};

const { __setCloudBackend, saveJSON, loadJSON, deleteValue, storageKey, CLOUD_MAX_VALUE } = await import('../../src/telegram/storage');

/** Telegram CloudStorage, as documented. */
const cloudMem = new Map<string, string>();
const calls: string[] = [];
const KEY = /^[A-Za-z0-9_-]{1,128}$/;
const stub = {
  ready: () => true,
  async get(k: string) { calls.push('get ' + k); if (!KEY.test(k)) throw new Error('KEY_INVALID'); return cloudMem.get(k) ?? ''; },
  async set(k: string, v: string) { calls.push('set ' + k); if (!KEY.test(k)) throw new Error('KEY_INVALID'); if (v.length > 4096) throw new Error('VALUE_TOO_LONG'); cloudMem.set(k, v); },
  async del(k: string) { if (!KEY.test(k)) throw new Error('KEY_INVALID'); cloudMem.delete(k); },
};

let n = 0;
const test = async (name: string, fn: () => Promise<void> | void) => {
  try { await fn(); n++; console.log('  ok  ' + name); } catch (e) { console.error('  FAIL ' + name); throw e; }
};
const warn = console.warn;
const warnings: string[] = [];
console.warn = (...a: unknown[]) => { warnings.push(a.map(String).join(' ')); };

await test('keys follow Telegram rules (no ":")', () => {
  for (const k of ['teacher:v1', 'teacher:universe:v1', 'progress', 'a b/c']) assert.match(storageKey(k), KEY, k);
  assert.equal(storageKey('teacher:universe:v1'), 'toki_teacher_universe_v1');
});

await test('save/load round-trips through the cloud stub without a single rejection', async () => {
  __setCloudBackend(stub);
  warnings.length = 0;
  await saveJSON('teacher:v1', { a: 1 });
  assert.deepEqual(await loadJSON('teacher:v1'), { a: 1 });
  assert.equal(cloudMem.get('toki_teacher_v1'), '{"a":1}');
  assert.equal(warnings.length, 0, warnings.join('\n'));
});

await test('values over 4096 chars are chunked and reassembled', async () => {
  const big = { history: Array.from({ length: 400 }, (_, i) => ({ session: i, path: ['L01', 'L02', 'F03', 'E05'], ending: 'END-D' })) };
  const json = JSON.stringify(big);
  assert.ok(json.length > CLOUD_MAX_VALUE * 3);
  warnings.length = 0;
  await saveJSON('teacher:universe:v1', big);
  assert.equal(warnings.length, 0, warnings.join('\n'));
  for (const v of cloudMem.values()) assert.ok(v.length <= 4096);
  mem.clear(); // force the cloud copy
  assert.deepEqual(await loadJSON('teacher:universe:v1'), big);
  // shrinking back to one value works too
  await saveJSON('teacher:universe:v1', { small: true });
  mem.clear();
  assert.deepEqual(await loadJSON('teacher:universe:v1'), { small: true });
});

await test('migration: an old "toki:<key>" localStorage value is read and copied to the new key (cloud + local)', async () => {
  cloudMem.clear(); mem.clear();
  mem.set('toki:progress', JSON.stringify({ coach: 'level 3' }));        // coach game, old build
  mem.set('toki:teacher:v1', JSON.stringify({ teacher: true }));        // teacher game, old build
  assert.deepEqual(await loadJSON('progress'), { coach: 'level 3' });
  assert.deepEqual(await loadJSON('teacher:v1'), { teacher: true });
  assert.equal(cloudMem.get('toki_progress'), '{"coach":"level 3"}');
  assert.equal(mem.get('toki_teacher_v1'), '{"teacher":true}');
  // the new key wins from now on
  await saveJSON('progress', { coach: 'level 4' });
  assert.deepEqual(await loadJSON('progress'), { coach: 'level 4' });
});

await test('outside Telegram: localStorage only, same keys; delete clears new and old keys', async () => {
  __setCloudBackend({ ...stub, ready: () => false });
  calls.length = 0;
  await saveJSON('teacher:v1', { x: 2 });
  assert.deepEqual(await loadJSON('teacher:v1'), { x: 2 });
  assert.equal(calls.length, 0);
  mem.set('toki:teacher:v1', '{"old":1}');
  await deleteValue('teacher:v1');
  assert.equal(mem.has('toki_teacher_v1') || mem.has('toki:teacher:v1'), false);
});

await test('a hanging cloud (iOS) times out to the local copy', async () => {
  __setCloudBackend({ ...stub, get: () => new Promise<string>(() => {}) });
  mem.set('toki_teacher_v1', '{"local":1}');
  const t = Date.now();
  assert.deepEqual(await loadJSON('teacher:v1'), { local: 1 });
  assert.ok(Date.now() - t < 3000);
});

__setCloudBackend(null);
console.warn = warn;
console.log(`\nstorage: ${n} tests passed`);
process.exit(0);
