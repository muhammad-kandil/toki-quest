/**
 * Quest content validator (docs/quest/DIRECTION.md contract). Run: npm run check:quest
 * Checks every mission file (or the Maths fixture while there are none):
 * 4 challenges in the doc's kinds and slots; ids unique; answer keys reference real
 * items; order is a permutation; dropdown template has {1} and {2}; match pairs are a
 * bijection; 4 branch events with draft: true and coherent choices; every text has
 * both languages; Pathways only where the doc allows it; no "Toki" anywhere.
 */
import { missions, USING_FIXTURE } from '../../src/quest/content';
import type { L, Mission } from '../../src/quest/data/types';

let errors = 0;
const err = (m: string) => { errors++; console.error('  ERROR ' + m); };
const warn = (m: string) => console.warn('  warn  ' + m);

const KINDS = ['mcq', 'order', 'dropdown', 'match'];
const SLOTS = ['0-2', '2-5', '5-7', '7-10'];
const PATHWAYS: Record<string, boolean> = { math: true, science: true, english: true, arabic: true, social: false, islamic: false };

function texts(x: unknown, path: string, out: [string, L][]) {
  if (!x || typeof x !== 'object') return;
  if (typeof (x as L).en === 'string' && typeof (x as L).ar === 'string') { out.push([path, x as L]); return; }
  for (const [k, v] of Object.entries(x)) texts(v, `${path}.${k}`, out);
}

function check(m: Mission) {
  const where = (s: string) => `[${m.id}] ${s}`;
  if (m.challenges.length !== 4) err(where('needs 4 challenges'));
  m.challenges.forEach((c, i) => {
    if (c.kind !== KINDS[i]) err(where(`challenge ${i + 1} must be ${KINDS[i]} (is ${c.kind})`));
    if (c.slot !== SLOTS[i]) err(where(`challenge ${i + 1} slot must be ${SLOTS[i]}`));
    const ids = new Set<string>();
    const uniq = (list: { id: string }[], what: string) => { const s = new Set(list.map((x) => x.id)); if (s.size !== list.length) err(where(`${c.id}: duplicate ${what} ids`)); list.forEach((x) => ids.add(x.id)); };
    if (!c.recovery?.scene?.length) err(where(`${c.id}: recovery scene missing`));
    switch (c.kind) {
      case 'mcq':
        uniq(c.options, 'option');
        if (c.options.length < 2) err(where(`${c.id}: needs options`));
        if (!c.options.some((o) => o.id === c.correct)) err(where(`${c.id}: correct "${c.correct}" is not an option`));
        break;
      case 'order':
        uniq(c.cards, 'card');
        if ([...c.correctOrder].sort().join() !== c.cards.map((x) => x.id).sort().join()) err(where(`${c.id}: correctOrder must list every card once`));
        break;
      case 'dropdown':
        if (!c.template.en.includes('{1}') || !c.template.en.includes('{2}') || !c.template.ar.includes('{1}') || !c.template.ar.includes('{2}')) err(where(`${c.id}: template needs {1} and {2} in both languages`));
        c.slots.forEach((s, k) => { if (!s.options.some((o) => o.id === s.correct)) err(where(`${c.id}: slot ${k + 1} correct is not an option`)); });
        break;
      case 'match': {
        uniq(c.groups, 'group'); uniq(c.responses, 'response');
        const g = Object.keys(c.pairs), r = Object.values(c.pairs);
        if (g.sort().join() !== c.groups.map((x) => x.id).sort().join()) err(where(`${c.id}: pairs must cover every group`));
        if (new Set(r).size !== r.length || !r.every((x) => c.responses.some((y) => y.id === x))) err(where(`${c.id}: pairs must map to distinct real responses`));
        break;
      }
    }
  });
  if (m.branches.length !== 4) err(where(`needs 4 branch events (has ${m.branches.length})`));
  for (const b of m.branches) {
    if (b.draft !== true) err(where(`${b.id}: branch events are team drafts (draft: true)`));
    if (b.choice && !b.choice.options.some((o) => o.effective)) err(where(`${b.id}: a branch choice needs an effective option`));
  }
  if (m.id in PATHWAYS && m.pathways !== PATHWAYS[m.id]) err(where(`pathways must be ${PATHWAYS[m.id]} for ${m.id}`));
  const all: [string, L][] = [];
  texts(m, m.id, all);
  for (const [p, t] of all) {
    if (!t.en.trim() || !t.ar.trim()) err(where(`empty text at ${p}`));
    if (/toki|توكي/i.test(t.en + t.ar)) err(where(`"Toki" at ${p}`));
  }
  if (!m.pathways && all.some(([, t]) => /pathways|مسارات/i.test(t.en + t.ar))) err(where('mentions Pathways but this subject has none'));
  const review = all.filter(([, t]) => t.needsNativeReview).length;
  if (review) warn(where(`${review} text(s) need native review`));
}

const ms = missions();
console.log(`[quest] content check: ${ms.length} mission(s)${USING_FIXTURE ? ' (Maths from the dev fixture)' : ''}`);
for (const m of ms) check(m);
if (errors) { console.error(`\nquest content: ${errors} error(s)`); process.exit(1); }
console.log('quest content: OK');
