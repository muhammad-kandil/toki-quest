/**
 * Save/load layer for game state (both games: coach and teacher).
 *
 * Real Telegram launch -> Telegram CloudStorage (per-user, persists
 * across devices/sessions, per GDD §8: backendless MVP), mirrored to
 * localStorage. Browser preview (no Telegram) -> localStorage only.
 *
 * Telegram's CloudStorage rules: keys are 1–128 characters from
 * A-Z a-z 0-9 _ -, values at most 4096 characters. Earlier builds used
 * "toki:<key>" (a ':' is not allowed, so every cloud call was rejected
 * and the games silently ran on localStorage). Keys are now sanitised
 * ("toki_<key>" with anything else → '_'), long values are split into
 * chunks, and on load an old localStorage value is migrated to the new
 * key, so progress survives the change.
 *
 * IMPORTANT: this is client-controlled storage. Fine for a
 * trust-based professional cohort (per GDD §8); not tamper-resistant.
 */
import {
  setCloudStorageItem,
  getCloudStorageItem,
  deleteCloudStorageItem,
} from '@telegram-apps/sdk-react';
import { isInsideTelegram } from './bootstrap';

/** Telegram CloudStorage limits. */
export const CLOUD_MAX_VALUE = 4096;
const CHUNK = 4000;
const CHUNK_HEAD = '~chunks:';
const KEY_RE = /^[A-Za-z0-9_-]{1,128}$/;

/** A valid CloudStorage key for a logical key ("teacher:v1" → "toki_teacher_v1"). */
export const storageKey = (key: string): string => ('toki_' + key.replace(/[^A-Za-z0-9_-]/g, '_')).slice(0, 128);
/** The key earlier builds used (localStorage only, in practice). */
const legacyKey = (key: string): string => 'toki:' + key;

/** The cloud side, swappable for tests (tools/teacher/storage.test.ts). */
export interface CloudBackend {
  ready(): boolean;
  get(key: string): Promise<string>;
  set(key: string, value: string): Promise<void>;
  del(key: string): Promise<void>;
}

/**
 * setCloudStorageItem/getCloudStorageItem are "safe wrapped" SDK
 * functions that expose `.isAvailable()`: the recommended guard, since
 * `isSupported` alone is a signal about the environment, not a guarantee
 * that the call will succeed.
 */
const sdkBackend: CloudBackend = {
  ready() {
    if (!isInsideTelegram()) return false;
    try { return setCloudStorageItem.isAvailable() && getCloudStorageItem.isAvailable(); } catch { return false; }
  },
  get: (k) => getCloudStorageItem(k) as Promise<string>,
  set: (k, v) => setCloudStorageItem(k, v) as Promise<void>,
  del: (k) => deleteCloudStorageItem(k) as Promise<void>,
};
let cloud: CloudBackend = sdkBackend;
/** Tests only: replace the cloud backend (null restores the SDK). */
export function __setCloudBackend(b: CloudBackend | null): void { cloud = b ?? sdkBackend; }

/**
 * Races a promise against a timeout. iOS Telegram's CloudStorage can
 * *hang* (never resolve/reject) rather than failing cleanly; without
 * this, an await on such a call would freeze the game. On timeout we
 * throw so the caller falls back to localStorage.
 */
function withTimeout<T>(p: Promise<T>, ms = 2000): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('storage-timeout')), ms)),
  ]);
}

const local = {
  get(k: string): string | undefined { try { return window.localStorage.getItem(k) ?? undefined; } catch { return undefined; } },
  set(k: string, v: string) { try { window.localStorage.setItem(k, v); } catch { /* full or blocked */ } },
  del(k: string) { try { window.localStorage.removeItem(k); } catch { /* ignore */ } },
};

async function cloudSet(k: string, value: string): Promise<void> {
  if (!KEY_RE.test(k)) throw new Error('KEY_INVALID ' + k);
  if (value.length <= CLOUD_MAX_VALUE) { await withTimeout(cloud.set(k, value)); return; }
  const n = Math.ceil(value.length / CHUNK);
  for (let i = 0; i < n; i++) await withTimeout(cloud.set(`${k}__${i}`, value.slice(i * CHUNK, (i + 1) * CHUNK)));
  await withTimeout(cloud.set(k, CHUNK_HEAD + n));
}

async function cloudGet(k: string): Promise<string | undefined> {
  // Per SDK docs: returns '' (empty string) if the key was never set.
  const v = await withTimeout(cloud.get(k));
  if (!v) return undefined;
  if (!v.startsWith(CHUNK_HEAD)) return v;
  const n = Number(v.slice(CHUNK_HEAD.length)) || 0;
  let out = '';
  for (let i = 0; i < n; i++) out += await withTimeout(cloud.get(`${k}__${i}`));
  return out;
}

export async function saveValue(key: string, value: string): Promise<void> {
  const k = storageKey(key);
  local.set(k, value); // local mirror (also the only copy outside Telegram)
  if (cloud.ready()) {
    try { await cloudSet(k, value); } catch (err) { console.warn('[Toki] CloudStorage write failed; kept on this device.', err); }
  }
}

export async function loadValue(key: string): Promise<string | undefined> {
  const k = storageKey(key);
  if (cloud.ready()) {
    try {
      const v = await cloudGet(k);
      if (v) return v;
    } catch (err) {
      console.warn('[Toki] CloudStorage read failed; using this device.', err);
    }
  }
  const mine = local.get(k);
  if (mine) {
    if (cloud.ready()) void saveValue(key, mine).catch(() => {}); // first cloud copy
    return mine;
  }
  // migration: a value saved under the old "toki:<key>" key
  const old = local.get(legacyKey(key));
  if (old) {
    await saveValue(key, old).catch(() => {});
    return old;
  }
  return undefined;
}

export async function saveJSON<T>(key: string, value: T): Promise<void> {
  await saveValue(key, JSON.stringify(value));
}

export async function loadJSON<T>(key: string): Promise<T | undefined> {
  const raw = await loadValue(key);
  if (!raw) return undefined;
  try {
    return JSON.parse(raw) as T;
  } catch {
    console.warn(`[Toki] Corrupt saved value for "${key}", ignoring.`);
    return undefined;
  }
}

/**
 * Clears a stored value everywhere (cloud, local mirror and the old key).
 * Used by "Reset progress".
 */
export async function deleteValue(key: string): Promise<void> {
  const k = storageKey(key);
  local.del(k);
  local.del(legacyKey(key));
  if (cloud.ready()) {
    try {
      const v = await withTimeout(cloud.get(k)).catch(() => '');
      if (v && v.startsWith(CHUNK_HEAD)) for (let i = 0; i < (Number(v.slice(CHUNK_HEAD.length)) || 0); i++) await withTimeout(cloud.del(`${k}__${i}`));
      await withTimeout(cloud.del(k));
    } catch (err) {
      console.warn('[Toki] CloudStorage delete failed.', err);
    }
  }
}
