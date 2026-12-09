/**
 * Checks "Every Minute Matters" (docs/quest/mock/decimals/data.js): every string has English and Arabic in both
 * wings, the owner's storyboard lines (the official storyboard where it overrides the first) are kept word for word, the screen rules hold (titles 2-5 words, prompts
 * under 10, options under 7, feedback one sentence), Arabic uses Western digits and is flagged for native review,
 * and every answer key points at real ids. Run: node tools/quest/check-decimals.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const root = new URL('../..', import.meta.url).pathname;
const win = {};
vm.runInNewContext(readFileSync(join(root, 'docs/quest/mock/decimals/data.js'), 'utf8'), { window: win, document: { documentElement: {} } });
const { UI, DEC, CAST } = win;
const bad = [];
const fail = (m) => bad.push(m);
const words = (s) => s.trim().split(/\s+/).length;
const sentences = (s) => (s.match(/[.!?](\s|$)/g) || []).length;
const sides = (o) => (o && o.f && o.m ? [o.f, o.m] : [o]);

// every string object: English and Arabic present, Arabic flagged for review, Western digits only
(function walk(o, path) {
  if (!o || typeof o !== 'object') return;
  if (typeof o.en === 'string' || typeof o.ar === 'string') {
    if (!o.en || !o.ar) fail(`${path}: missing ${o.en ? 'ar' : 'en'}`);
    if (o.ar && !o.needsNativeReview && path !== '.UI.lang') fail(`${path}: Arabic not flagged needsNativeReview`);
    if (/[٠-٩۰-۹]/.test(o.ar || '')) fail(`${path}: Eastern Arabic digits`);
    return;
  }
  for (const k of Object.keys(o)) walk(o[k], `${path}.${k}`);
})({ UI, DEC, CAST }, '');

// the owner's storyboard, word for word
const OWNER = {
  'DEC.title': [DEC.title, 'Every Minute Matters'], 'UI.pBrand': [UI.pBrand, 'Four decisions. One purposeful Launch.'], 'UI.pDoor': [UI.pDoor, 'Enter the Classroom'],
  'DEC.ready': [DEC.ready, 'Your Grade 5 class is ready. How will you make the first ten minutes count?'],
  'DEC.c1.prompt': [DEC.c1.prompt, "The opening video has ended. What's your next move?"],
  'DEC.c1.a': [DEC.c1.options[0].text, 'Play the instructional video.'], 'DEC.c1.b': [DEC.c1.options[1].text, 'Reveal the correct answer.'],
  'DEC.c1.c': [DEC.c1.options[2].text, 'Ask students to predict and justify.'], 'DEC.c1.d': [DEC.c1.options[3].text, 'Assign the entire activity.'],
  'DEC.lines.eq': [DEC.lines.eq, "They're equal. Same digits!"], 'DEC.lines.ph': [DEC.lines.ph, '1.28 is greater. Hundredths are greater than tenths.'],
  'DEC.lines.acc': [DEC.lines.acc, '1.82 is greater. 8 tenths is more than 2 tenths.'],
  'DEC.c1.ok': [DEC.c1.ok, 'Prior knowledge activated!'], 'DEC.c1.no': [DEC.c1.no, 'Reveal student thinking first.'],
  'DEC.c3.video': [DEC.c3.video, 'Same Digit, Different Value'], 'DEC.c3.quiz': [DEC.c3.quiz, "Decimal's Value"],
  'DEC.c4.cap': [DEC.c4.cap, 'Give the learning a clear direction.'], 'DEC.litre': [DEC.litre, 'Liters'],
  'DEC.c2.ok': [DEC.c2.ok, 'Learning needs identified!'], 'DEC.c2.no': [DEC.c2.no.f, "Focus on the student's reasoning."],
  'DEC.c3.prompt': [DEC.c3.prompt, 'Choose your instructional approach.'], 'DEC.c3.select': [DEC.c3.select, 'Select action'],
  'DEC.c3.ok': [DEC.c3.ok, 'Instruction informed by evidence!'], 'DEC.c3.no': [DEC.c3.no, 'Match the approach to the learning need.'],
  'DEC.c4.ok': [DEC.c4.ok, 'Learning purpose established!'], 'DEC.c4.no': [DEC.c4.no, 'Think about the purpose behind each action.'],
  'DEC.c4.li': [DEC.c4.li, 'Explain the relationships among place values in decimal numbers.'],
  'DEC.end.title': [DEC.end.title, 'Purposeful Launch'], 'DEC.end.done': [DEC.end.done, 'Mission completed'],
  'DEC.end.next': [DEC.end.next, 'Ready for Phase 2: Facilitate & Synthesize'],
  'DEC.end.closing': [DEC.end.closing, 'A purposeful Launch begins with student thinking and gives direction to the learning that follows.']
};
for (const [k, [o, en]] of Object.entries(OWNER)) if (o.en !== en) fail(`${k}: not the owner's words ("${o.en}")`);
const lists = { 'DEC.chTitles': [DEC.chTitles, ['Spark Student Thinking', 'Read the Classroom', 'Plan Your Next Move', 'Give Learning a Direction']],
  'DEC.end.checks': [DEC.end.checks, ['Prior knowledge activated', 'Misconceptions identified', 'Instruction informed', 'Learning purpose established']],
  'DEC.c4.purposes': [DEC.c4.purposes.map((p) => p.t), ['Success criteria', 'Prior knowledge', 'Learning intention', 'Student thinking']],
  'DEC.c3.rows': [DEC.c3.rows.map((r) => r.t), ['Explore student reasoning', 'Address misconceptions', 'Check understanding']],
  'DEC.c3.explore': [DEC.c3.rows[0].options.map((o) => o.t), ['Reveal answers', 'Discuss explanations', 'Skip discussion']],
  'DEC.c3.address': [DEC.c3.rows[1].options.map((o) => o.t), ['Replay opening video', 'Facilitate instructional video', 'Skip to practice']],
  'DEC.c3.check': [DEC.c3.rows[2].options.map((o) => o.t), ['Check participation', 'Use interactive questions', 'Count completed videos']],
  'DEC.c4.sc': [DEC.c4.sc, ["Identify a digit's place and value.", 'Explain how position affects value.', 'Explain relationships between adjacent place values.']] };
for (const [k, [arr, en]] of Object.entries(lists)) { if (arr.length !== en.length) fail(`${k}: ${arr.length} items, the storyboard has ${en.length}`); en.forEach((e, i) => { if (!arr[i] || arr[i].en !== e) fail(`${k}[${i}]: not the owner's words`); }); }

// screen rules (English is the measure; Arabic runs a little longer)
DEC.chTitles.forEach((t, i) => { const n = words(t.en); if (n < 2 || n > 5) fail(`chTitles[${i}]: ${n} words`); });
[DEC.c1.prompt, DEC.c3.prompt, DEC.c4.prompt, ...sides(DEC.c2.prompt)].forEach((p) => { if (words(p.en) >= 10) fail(`prompt over 10 words: ${p.en}`); });
[...DEC.c1.options.map((o) => o.text), ...DEC.c3.rows.flatMap((r) => r.options.map((o) => o.t)), ...DEC.c4.actions.map((o) => o.t), ...DEC.c4.purposes.map((o) => o.t), ...DEC.c2.cats.map((o) => o.t)]
  .forEach((o) => { if (words(o.en) >= 7) fail(`option of 7+ words: ${o.en}`); });
[DEC.c1.ok, DEC.c2.ok, DEC.c3.ok, DEC.c3.no, DEC.c4.ok, DEC.c4.no, ...sides(DEC.c2.no)].forEach((f) => { if (sentences(f.en) !== 1) fail(`feedback not one sentence: ${f.en}`); });
if (DEC.end.checks.length !== 4) fail('ending: not four checkpoints');

// answer keys
if (!DEC.c1.options.some((o) => o.id === DEC.c1.correct)) fail('c1.correct is not an option');
if (DEC.c1.correct !== 'c') fail('c1: the storyboard key is C');
for (const id of DEC.c1.options.map((o) => o.id).filter((id) => id !== DEC.c1.correct)) if (!DEC.c1.react[id]) fail(`c1.react.${id} missing`);
const cats = DEC.c2.cats.map((c) => c.id);
for (const wing of ['f', 'm']) {
  const roles = Object.keys(CAST[wing].kids).sort().join();
  if (roles !== 'acc,eq,ph') fail(`CAST.${wing}: roles ${roles}`);
  for (const r of Object.keys(CAST[wing].kids)) if (!cats.includes(DEC.c2.key[r])) fail(`c2.key.${r} is not a box`);
}
const STORY2 = { acc: 'acc', eq: 'digit', ph: 'pv' };
for (const r in STORY2) if (DEC.c2.key[r] !== STORY2[r]) fail(`c2.key.${r}: not the storyboard key`);
for (const r of DEC.c3.rows) if (!r.options.some((o) => o.id === DEC.c3.key[r.id])) fail(`c3.key.${r.id} is not one of its row's options`);
const STORY3 = { explore: 'discuss', address: 'facilitate', check: 'interactive' };
for (const r in STORY3) if (DEC.c3.key[r] !== STORY3[r]) fail(`c3.key.${r}: not the storyboard key`);
if (JSON.stringify(DEC.c3).includes('pedagogyDraft') || 'keyDraft' in DEC.c3) fail('c3: the key is official now; no draft flag');
if (!('marketDayVideo' in (win.MEDIA || {}))) fail('MEDIA.marketDayVideo hook missing');
// Alef's Market Day video: owner-approved in the repo at this one path only
const MD = '../../quest/media/decimals/market-day.mp4';
if (win.MEDIA && win.MEDIA.marketDayVideo !== MD) fail('MEDIA.marketDayVideo: must be ' + MD);
if (!existsSync(join(root, 'public/quest/media/decimals/market-day.mp4'))) fail('market-day.mp4 missing');
// the narrator: each caption matches its recording word for word (the README lists what was recorded)
const VO = { 1: DEC.ready, 2: DEC.c1.prompt, 3: DEC.c3.say, 4: DEC.c4.cap, 5: DEC.end.closing };
const voDir = join(root, 'public/quest/media/decimals/vo');
const rec = {};
for (const m of readFileSync(join(voDir, 'README.md'), 'utf8').matchAll(/^\|\s*(en|ar)-(\d)\.mp3\s*\|[^|]*\|\s*(.+?)\s*\|\s*$/gm)) rec[m[1] + m[2]] = m[3];
if (Object.keys(rec).length !== 10) fail('vo README: expected 10 recorded lines, read ' + Object.keys(rec).length);
for (const n in VO) for (const l of ['en', 'ar']) {
  if (!existsSync(join(voDir, `${l}-${n}.mp3`))) fail(`vo/${l}-${n}.mp3 missing`);
  if (!VO[n] || VO[n][l] !== rec[l + n]) fail(`vo ${l}-${n}: caption "${VO[n] && VO[n][l]}" is not the recorded line "${rec[l + n]}"`);
}
const STORY4 = { compare: 'prior', justify: 'thinking', learn: 'li', success: 'sc' };
for (const a in STORY4) if (DEC.c4.key[a] !== STORY4[a]) fail(`c4.key.${a}: not the storyboard key`);
const purs = DEC.c4.purposes.map((p) => p.id);
if (new Set(Object.values(DEC.c4.key)).size !== 4 || !Object.values(DEC.c4.key).every((p) => purs.includes(p))) fail('c4.key: not one purpose per action');

if (bad.length) { console.error('check-decimals: ' + bad.length + ' problem(s)\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('check-decimals: ok');
