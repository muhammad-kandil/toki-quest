/**
 * Content validator for Alef Classroom Quest (src/quest/data).
 * Run: npx tsx tools/quest/check-content.ts
 *
 * Structure: 6 missions, 4 challenges each in kind order mcq/order/dropdown/
 * match and slot order 0-2/2-5/5-7/7-10; ids unique; correct answers,
 * orders, drop-down keys and pairs reference real ids; 4 draft branches;
 * every recovery is playable (choose → choice, reattempt → hint); C3 has
 * variants A/B.
 * Text: every L has en + ar (ar contains Arabic, en contains none); team
 * text is draft + needsNativeReview; mobile lengths (intro ≤140,
 * feedback ≤180); templates carry {1} and {2}; no answer-key markers in
 * display strings; Pathways only in math/science/english/arabic.
 * Source diff: every non-draft string's authoring side (en for English-
 * authored missions, ar for arabic/islamic; both for src()) must occur in
 * the source md; C1 options + key, C2 order, C3 options + keys, C4 pairs,
 * branch lines, grade, topic and achievement are compared structurally
 * against docs/quest/source/SIX_SUBJECTS.md.
 * Exit code 1 on any error.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MISSIONS, AUTHORED_IN_ARABIC } from '../../src/quest/data/missions';
import type { Choice, L, Mission, MissionId } from '../../src/quest/data/types';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');
const SIX = read('docs/quest/source/SIX_SUBJECTS.md');
const BOARD = read('docs/quest/source/MISSION01_STORYBOARD.md');
const DIRECTION = read('docs/quest/DIRECTION.md');

const errors: string[] = [];
const warnings: string[] = [];
const err = (where: string, msg: string) => errors.push(`${where}: ${msg}`);

// ---------- normalisation ----------
const norm = (s: string) =>
  s
    .replace(/\*\*\[(1|القائمة الأولى)\]\*\*/g, '{1}')
    .replace(/\*\*\[(2|القائمة الثانية)\]\*\*/g, '{2}')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\s*\((correct|صحيح)\)/g, '')
    .replace(/ /g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const key = (s: string) => norm(s).replace(/[.。]$/, '').trim();
const CORPUS = norm([SIX, BOARD, DIRECTION].join('\n'));

const ARABIC = /[؀-ۿ]/;
const PATHWAYS = /pathways|مسارات/i;
const KEY_LEAK = /\((correct|صحيح)\)|correct answer\s*:|correct position|الإجابة الصحيحة\s*:|الترتيب الصحيح/i;
/**
 * Gender-neutral Arabic (team decision): text addressing the player uses
 * verbal nouns («ترتيب البطاقات»), never a gendered imperative or an unvoweled
 * "you" (لديك، عليك) that read-aloud must voice as masculine or feminine.
 * In-story dialogue inside «…» (a teacher speaking to a student) is exempt.
 */
const PLAYER_GENDERED =
  /(^|[\s،؛:(])(رتّب|رتب|طابِق|طابق|اعرض|امنح|ناقِش|ناقش|حدّد|استنتج|برّر|اطلب|وضّح|استخدم|لاحِظ|لاحظ|قارِن|قارن|اربط|اختر|اختاري|انقر|اضغط|المس|حاول|لديك|عليك)(?=$|[\s،.؛:!؟])(?!\s+(الطلبة|الطالب|الطالبة|المعلم|المعلمة|أحد))/; // a verb followed by its subject is narration (past tense)
const ALLOWED_PATHWAYS: MissionId[] =['math', 'science', 'english', 'arabic'];
const MAX_INTRO = 140;
const MAX_FEEDBACK = 180;

// ---------- walk every L with a path ----------
type Visit = { path: string; l: L; role: 'intro' | 'feedback' | 'text' };
function collect(m: Mission): Visit[] {
  const out: Visit[] = [];
  const add = (path: string, l: L | undefined, role: Visit['role'] = 'text') => {
    if (!l) return err(`${m.id}.${path}`, 'missing text');
    out.push({ path: `${m.id}.${path}`, l, role });
  };
  const addChoice = (p: string, c: Choice | undefined) => {
    if (!c) return;
    add(`${p}.prompt`, c.prompt);
    c.options.forEach((o) => {
      add(`${p}.${o.id}.text`, o.text);
      add(`${p}.${o.id}.feedback`, o.feedback, 'feedback');
    });
  };
  add('topic', m.topic);
  add('title', m.title);
  add('teacher.name', m.teacher.name);
  m.intro.forEach((l, i) => add(`intro[${i}]`, l, 'intro'));
  if (m.stimulus) add('stimulus', m.stimulus);
  add('achievement', m.achievement);
  for (const c of m.challenges) {
    const p = c.id;
    add(`${p}.title`, c.title);
    add(`${p}.prompt`, c.prompt);
    if (c.evidence) add(`${p}.evidence`, c.evidence);
    add(`${p}.effective`, c.effective, 'feedback');
    add(`${p}.lessEffective`, c.lessEffective, 'feedback');
    c.recovery.scene.forEach((l, i) => add(`${p}.recovery.scene[${i}]`, l, 'intro'));
    if (c.recovery.hint) add(`${p}.recovery.hint`, c.recovery.hint, 'feedback');
    addChoice(`${p}.recovery.choice`, c.recovery.choice);
    for (const v of c.recovery.variants ?? []) {
      v.scene.forEach((l, i) => add(`${p}.recovery.variant${v.id}.scene[${i}]`, l, 'intro'));
      addChoice(`${p}.recovery.variant${v.id}.choice`, v.choice);
    }
    if (c.kind === 'mcq') c.options.forEach((o) => add(`${p}.option.${o.id}`, o.text));
    if (c.kind === 'order') c.cards.forEach((o) => add(`${p}.card.${o.id}`, o.text));
    if (c.kind === 'dropdown') {
      add(`${p}.template`, c.template);
      c.slots.forEach((s, i) => s.options.forEach((o) => add(`${p}.slot${i + 1}.${o.id}`, o.text)));
    }
    if (c.kind === 'match') {
      c.groups.forEach((o) => add(`${p}.group.${o.id}`, o.text));
      c.responses.forEach((o) => add(`${p}.response.${o.id}`, o.text));
    }
  }
  for (const b of m.branches) {
    add(`${b.id}.text`, b.text);
    b.scene.forEach((l, i) => add(`${b.id}.scene[${i}]`, l, 'intro'));
    addChoice(`${b.id}.choice`, b.choice);
  }
  return out;
}

// ---------- structure ----------
const uniq = (where: string, ids: string[]) => {
  const seen = new Set<string>();
  for (const id of ids) {
    if (!id) err(where, 'empty id');
    if (seen.has(id)) err(where, `duplicate id "${id}"`);
    seen.add(id);
  }
};
const checkChoice = (where: string, c: Choice | undefined, min: number, max: number) => {
  if (!c) return err(where, 'missing choice');
  if (c.options.length < min || c.options.length > max) err(where, `needs ${min}-${max} options, has ${c.options.length}`);
  uniq(where, c.options.map((o) => o.id));
  if (!c.options.some((o) => o.effective)) err(where, 'no effective option');
  if (!c.options.some((o) => !o.effective)) err(where, 'no less-effective option');
};

const EXPECTED: MissionId[] = ['science', 'english', 'math', 'arabic', 'social', 'islamic'];
const KINDS = ['mcq', 'order', 'dropdown', 'match'] as const;
const SLOTS = ['0-2', '2-5', '5-7', '7-10'] as const;

const ids = MISSIONS.map((m) => m.id);
for (const id of EXPECTED) if (!ids.includes(id)) err('missions', `missing mission "${id}"`);
if (MISSIONS.length !== 6) err('missions', `expected 6 missions, found ${MISSIONS.length}`);
uniq('missions', ids);
uniq('challenge ids', MISSIONS.flatMap((m) => m.challenges.map((c) => c.id)));
uniq('branch ids', MISSIONS.flatMap((m) => m.branches.map((b) => b.id)));
uniq('teacher ids', MISSIONS.map((m) => m.teacher.id));

for (const m of MISSIONS) {
  if (m.challenges.length !== 4) err(m.id, `expected 4 challenges, found ${m.challenges.length}`);
  m.challenges.forEach((c, i) => {
    const w = `${m.id}.${c.id}`;
    if (c.kind !== KINDS[i]) err(w, `kind ${c.kind}, expected ${KINDS[i]}`);
    if (c.slot !== SLOTS[i]) err(w, `slot ${c.slot}, expected ${SLOTS[i]}`);
    const r = c.recovery;
    if (!r.scene.length) err(w, 'recovery has no scene');
    if (r.task === 'choose') checkChoice(`${w}.recovery`, r.choice, 2, 3);
    if (r.task === 'reattempt' && !r.hint) err(w, 'reattempt recovery needs a hint');
    for (const v of r.variants ?? []) checkChoice(`${w}.recovery.variant${v.id}`, v.choice, 2, 3);
    if (c.kind === 'mcq') {
      uniq(w, c.options.map((o) => o.id));
      if (c.options.length !== 4) err(w, 'MCQ needs 4 options');
      if (!c.options.some((o) => o.id === c.correct)) err(w, `correct "${c.correct}" is not an option id`);
      if (r.task !== 'choose') err(w, 'C1 recovery should be a choose decision (storyboard spec)');
    }
    if (c.kind === 'order') {
      const cardIds = c.cards.map((o) => o.id);
      uniq(w, cardIds);
      if (c.cards.length !== 4) err(w, 'order needs 4 cards');
      if (c.correctOrder.length !== cardIds.length || [...c.correctOrder].sort().join() !== [...cardIds].sort().join())
        err(w, 'correctOrder is not a permutation of card ids');
      if (cardIds.join() === c.correctOrder.join()) err(w, 'cards are listed in their correct order (key leak)');
      if (r.task !== 'reattempt') err(w, 'C2 recovery should be a reattempt with hint (storyboard spec)');
    }
    if (c.kind === 'dropdown') {
      if (c.slots.length !== 2) err(w, 'dropdown needs 2 slots');
      c.slots.forEach((s, j) => {
        uniq(`${w}.slot${j + 1}`, s.options.map((o) => o.id));
        if (!s.options.some((o) => o.id === s.correct)) err(`${w}.slot${j + 1}`, `correct "${s.correct}" is not an option id`);
      });
      for (const lang of ['en', 'ar'] as const) {
        const t = c.template[lang];
        if (t.split('{1}').length !== 2 || t.split('{2}').length !== 2) err(w, `template.${lang} needs {1} and {2} exactly once`);
      }
      const vs = (r.variants ?? []).map((v) => v.id).sort().join();
      if (vs !== 'A,B') err(w, 'C3 recovery needs variants A and B (storyboard spec)');
    }
    if (c.kind === 'match') {
      const g = c.groups.map((o) => o.id);
      const rs = c.responses.map((o) => o.id);
      uniq(`${w}.groups`, g);
      uniq(`${w}.responses`, rs);
      if (Object.keys(c.pairs).sort().join() !== [...g].sort().join()) err(w, 'pairs keys must be exactly the group ids');
      const vals = Object.values(c.pairs);
      if (vals.some((v) => !rs.includes(v))) err(w, 'pairs point to unknown response id');
      if (new Set(vals).size !== vals.length || vals.length !== rs.length) err(w, 'pairs must be one-to-one');
      if (r.task !== 'reattempt') err(w, 'C4 recovery should be a reattempt with hint (storyboard spec)');
    }
  });
  if (m.branches.length !== 4) err(m.id, `expected 4 branches, found ${m.branches.length}`);
  for (const b of m.branches) {
    if (b.draft !== true) err(`${m.id}.${b.id}`, 'branch must be draft: true');
    if (!b.scene.length) err(`${m.id}.${b.id}`, 'branch needs a scene');
    checkChoice(`${m.id}.${b.id}`, b.choice, 2, 3);
  }
  if (m.intro.length < 2 || m.intro.length > 4) err(m.id, `intro needs 2-4 beats, has ${m.intro.length}`);
  const allowed = ALLOWED_PATHWAYS.includes(m.id);
  if (m.pathways !== allowed) err(m.id, `pathways must be ${allowed}`);
}

// ---------- text ----------
const stats = new Map<MissionId, { strings: number; draft: number; review: number; verbatim: number }>();
const draftList: string[] = [];
const reviewList: string[] = [];
for (const m of MISSIONS) {
  const arSource = AUTHORED_IN_ARABIC.has(m.id);
  const s = { strings: 0, draft: 0, review: 0, verbatim: 0 };
  for (const { path, l, role } of collect(m)) {
    s.strings++;
    if (!l.en?.trim()) err(path, 'missing en');
    if (!l.ar?.trim()) err(path, 'missing ar');
    if (l.ar && !ARABIC.test(l.ar)) err(path, 'ar has no Arabic script');
    if (l.ar && PLAYER_GENDERED.test(l.ar.replace(/«[^»]*»/g, '')))
      err(path, `ar addresses the player with a gendered form (use a verbal noun): "${l.ar}"`);
    if (l.en && ARABIC.test(l.en)) err(path, 'en contains Arabic script');
    for (const lang of ['en', 'ar'] as const) {
      const t = l[lang] ?? '';
      if (t !== t.trim() || /\s{2,}/.test(t)) err(path, `${lang} has stray whitespace`);
      if (KEY_LEAK.test(t)) err(path, `${lang} exposes an answer-key marker`);
      if (role === 'intro' && t.length > MAX_INTRO) err(path, `${lang} is ${t.length} chars (max ${MAX_INTRO})`);
      if (role === 'feedback' && t.length > MAX_FEEDBACK) err(path, `${lang} is ${t.length} chars (max ${MAX_FEEDBACK})`);
      if (!ALLOWED_PATHWAYS.includes(m.id) && PATHWAYS.test(t)) err(path, `${lang} mentions Pathways in a no-Pathways subject`);
    }
    if (l.draft) {
      s.draft++;
      draftList.push(path);
      if (!l.needsNativeReview) err(path, 'draft text must also be needsNativeReview (it is translated)');
    } else {
      s.verbatim++;
      // Source diff: authoring side must be in the docs. If no translation
      // flag, both sides must be.
      const sides: ('en' | 'ar')[] = l.needsNativeReview ? [arSource ? 'ar' : 'en'] : ['en', 'ar'];
      for (const lang of sides) {
        if (!CORPUS.includes(norm(l[lang])) && !CORPUS.includes(key(l[lang])))
          err(path, `${lang} is not draft but not found verbatim in the source docs: "${l[lang]}"`);
      }
    }
    if (l.needsNativeReview) {
      s.review++;
      if (!l.draft) reviewList.push(path);
    }
  }
  stats.set(m.id, s);
}

// ---------- structured diff against SIX_SUBJECTS.md ----------
const SECTION_IDS: MissionId[] = ['science', 'english', 'math', 'arabic', 'social', 'islamic'];
const sections = SIX.split(/^## (?=\d\. )/m)
  .slice(1, 7)
  .map((s) => s.split(/^## /m)[0]); // drop trailing non-subject sections
const LETTERS: Record<string, number> = { A: 0, B: 1, C: 2, D: 3, أ: 0, ب: 1, ج: 2, د: 3 };
const tableRows = (block: string) =>
  block
    .split('\n')
    .filter((x) => x.trim().startsWith('|') && !/^\|\s*-/.test(x.trim()))
    .slice(1)
    .map((x) =>
      x
        .trim()
        .replace(/^\||\|$/g, '')
        .split('|')
        .map((c) => c.trim()),
    );

sections.forEach((sec, i) => {
  const id = SECTION_IDS[i];
  const m = MISSIONS.find((x) => x.id === id);
  if (!m) return;
  const lang: 'en' | 'ar' = AUTHORED_IN_ARABIC.has(id) ? 'ar' : 'en';
  const T = (l: L) => key(l[lang]);
  const w = `${id} vs SIX_SUBJECTS`;
  const subs = sec.split(/^### /m).slice(1);
  const [c1, c2, c3, c4, br] = subs;
  const [mcq, ord, dd, mt] = m.challenges;

  // C1
  const opts = [...c1.matchAll(/^- (.)\. (.+)$/gm)].map((x) => ({ letter: x[1], text: key(x[2]) }));
  const ansLetter = c1.match(/(?:Correct answer|الإجابة الصحيحة):\s*(.)/)?.[1] ?? '?';
  const srcCorrect = opts[LETTERS[ansLetter]]?.text;
  if (opts.length !== 4) err(w, `C1: could not parse 4 options`);
  if (mcq.options.map((o) => T(o.text)).sort().join('|') !== opts.map((o) => o.text).sort().join('|')) err(w, 'C1 option texts differ');
  const ours = mcq.options.find((o) => o.id === mcq.correct);
  if (!ours || T(ours.text) !== srcCorrect) err(w, `C1 correct answer differs (doc: ${ansLetter})`);
  const q = c1.split('\n').find((x) => x.trim() && !x.startsWith('-') && !/Challenge|التحدي/.test(x));
  if (q && T(mcq.prompt) !== key(q)) err(w, `C1 prompt differs: "${q.trim()}"`);

  // C2
  const rows2 = tableRows(c2).map(([t, n]) => ({ t: key(t), n: Number(n) }));
  const srcOrder = [...rows2].sort((a, b) => a.n - b.n).map((r) => r.t);
  const ourOrder = ord.correctOrder.map((cid) => ord.cards.find((c) => c.id === cid)!).map((c) => T(c.text));
  if (srcOrder.join('|') !== ourOrder.join('|')) err(w, 'C2 correct order differs');
  if (ord.cards.map((c) => T(c.text)).join('|') !== rows2.map((r) => r.t).join('|'))
    warnings.push(`${w}: C2 cards are not listed in the doc's (shuffled) order`);

  // C3
  const rows3 = tableRows(c3);
  for (const j of [0, 1] as const) {
    const col = rows3.map((r) => r[j]);
    const correct = col.filter((c) => /\((correct|صحيح)\)/.test(c)).map(key);
    const slot = dd.slots[j];
    if (slot.options.map((o) => T(o.text)).sort().join('|') !== col.map(key).sort().join('|')) err(w, `C3 slot ${j + 1} options differ`);
    const ourC = slot.options.find((o) => o.id === slot.correct);
    if (correct.length === 1) {
      if (!ourC || T(ourC.text) !== correct[0]) err(w, `C3 slot ${j + 1} correct answer differs`);
    } else if (id === 'math') {
      // Six Subjects math marks only the drop-down rows; storyboard gives the key.
      const sb = BOARD.match(/\*\*Correct answer:\*\* (.+?) → (.+?)\.\n/);
      if (!sb || !ourC || T(ourC.text) !== key(sb[j + 1])) err(w, `C3 slot ${j + 1} correct answer differs from storyboard`);
    } else err(w, `C3 slot ${j + 1}: doc has ${correct.length} marked answers`);
  }
  const tpl = c3.split('\n').find((x) => x.includes('[1]') || x.includes('[القائمة الأولى]'));
  if (tpl) {
    const t = norm(tpl);
    const ourT = norm(dd.template[lang]);
    if (!t.includes(ourT)) err(w, `C3 template differs: "${t}"`);
  } else err(w, 'C3: could not find template line');

  // C4
  const rows4 = tableRows(c4).map(([g, r]) => [key(g), key(r)]);
  const ourPairs = Object.entries(mt.pairs)
    .map(([g, r]) => [T(mt.groups.find((x) => x.id === g)!.text), T(mt.responses.find((x) => x.id === r)!.text)])
    .map((p) => p.join(' => '))
    .sort();
  if (ourPairs.join('|') !== rows4.map((p) => p.join(' => ')).sort().join('|')) err(w, 'C4 pairs differ');

  // Branches + achievement
  const srcBranches = [...br.matchAll(/^- (.+)$/gm)].map((x) => key(x[1]));
  if (m.branches.map((b) => T(b.text)).join('|') !== srcBranches.join('|')) err(w, 'branch lines differ');
  const ach = sec.match(/\*\*(?:Achievement|الإنجاز):\*\*\s*(.+)/)?.[1];
  if (!ach || T(m.achievement) !== key(ach)) err(w, 'achievement differs');
});

// Grade + topic table at the top of SIX_SUBJECTS.md
const TABLE_NAMES: Record<string, MissionId> = {
  Science: 'science',
  English: 'english',
  Mathematics: 'math',
  Arabic: 'arabic',
  'Social Studies': 'social',
  'Islamic Education': 'islamic',
};
for (const [name, grade, topic] of tableRows(SIX.split('## 1.')[0])) {
  const m = MISSIONS.find((x) => x.id === TABLE_NAMES[name]);
  if (!m) continue;
  if (m.grade !== Number(grade)) err(`${m.id}`, `grade ${m.grade}, doc says ${grade}`);
  if (!key(m.topic.en).startsWith(key(topic))) err(`${m.id}`, `topic "${m.topic.en}" does not start with doc topic "${topic}"`);
}

// ---------- report ----------
let total = { strings: 0, draft: 0, review: 0, verbatim: 0 };
console.log('mission     strings  verbatim  draft  needsReview  branches');
for (const m of MISSIONS) {
  const s = stats.get(m.id)!;
  total = { strings: total.strings + s.strings, draft: total.draft + s.draft, review: total.review + s.review, verbatim: total.verbatim + s.verbatim };
  console.log(
    `${m.id.padEnd(11)} ${String(s.strings).padStart(7)} ${String(s.verbatim).padStart(9)} ${String(s.draft).padStart(6)} ${String(s.review).padStart(12)} ${String(m.branches.length).padStart(9)}`,
  );
}
console.log(
  `${'total'.padEnd(11)} ${String(total.strings).padStart(7)} ${String(total.verbatim).padStart(9)} ${String(total.draft).padStart(6)} ${String(total.review).padStart(12)} ${String(MISSIONS.reduce((n, m) => n + m.branches.length, 0)).padStart(9)}`,
);
console.log(`challenges: ${MISSIONS.reduce((n, m) => n + m.challenges.length, 0)}, achievements: ${MISSIONS.length}`);
if (process.argv.includes('--list')) {
  console.log('\nDRAFT:\n' + draftList.join('\n'));
  console.log('\nTRANSLATION ONLY (needsNativeReview, not draft):\n' + reviewList.join('\n'));
}
for (const x of warnings) console.warn('warn:', x);
if (errors.length) {
  for (const e of errors) console.error('ERROR', e);
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}
console.log('\nquest content OK');
