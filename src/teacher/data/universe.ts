/**
 * "Every Classroom Has a Story | لكل صفّ حكاية" — the persistent classroom
 * universe (docs/product/GAME_PACKAGE.md, authoritative). Owned by the
 * content designer. Scenario content lives in ./universe/*.ts.
 * Sample lesson: Grade 7 Science, dissolving and the particle model.
 *
 * Session = opening (first session) → L01 hub → after-launch draws →
 * mid-lesson draws → late-lesson draws, always closing on E05 Tomorrow's
 * Plan → ending. Pools use the package's exact base weights. Arc semantics:
 * `draws` counts scenarios; random events are bonus draws (at most one per
 * phase); a phase ends early on its `endsOn` node; `final` is always the
 * phase's last scenario.
 *
 * Opening and endings follow Alef's storyboards (docs/design/storyboards)
 * verbatim; shot notes are production data, not player-facing.
 */
import type { Universe } from '../types';
import { T, NEEDS, type UArcStep, type UEnding, type UOpening, type UScenario } from './universe/kit';
import { LAUNCH } from './universe/launch';
import { FACILITATE } from './universe/facilitate';
import { EXTEND } from './universe/extend';
import { RANDOM } from './universe/random';

export const SCENARIOS: UScenario[] = [...LAUNCH, ...FACILITATE, ...EXTEND, ...RANDOM];

/** Studio decision (DECISIONS.md, 2026-11-29): 1 / 2 / 1 + E05 final, at most one random event per session; 6–8 minutes. */
export const ARC: UArcStep[] = [
  { pool: 'after-launch', draws: 1 },
  { pool: 'mid-lesson', draws: 2, endsOn: ['F03'] },
  { pool: 'late-lesson', draws: 1, endsOn: ['E05'], final: 'E05' },
];
export const MAX_RANDOM_PER_SESSION = 1;

/** Storyboard: opening cinematic, 40 s (8 / 9 / 10 / 8 / 5). */
export const OPENING: UOpening[] = [
  {
    id: 'OPEN-01', picture: 'teacher/film/open-01.jpg', seconds: 8,
    narration: T([
      'Seven forty. The corridor is still quiet. Ms. Mariam has taught this class for six weeks, and she still learns something new about them every day.',
      'السابعة وأربعون دقيقة. الممرّ ما زال هادئًا. تُدرّس الأستاذة مريم هذا الصف منذ ستة أسابيع، وما زالت تكتشف في طلابها شيئًا جديدًا كل يوم.',
    ]),
    shot: 'Wide, establishing. Empty desks in morning light.',
    action: 'Ms. Mariam switches on the board: a beaker of water on a scale, a spoonful of sugar.',
    motion: 'Slow 5% push-in. Reduced motion: still frame, fade in.',
    audio: 'Room tone, a distant corridor, soft music begins.',
  },
  {
    id: 'OPEN-02', picture: 'teacher/film/open-02.jpg', seconds: 9,
    narration: T([
      'Students arrive. Ahmed walks in already pulling out his notebook. Sara stops at the door and checks yesterday\'s worksheet. Omar comes in last, looking back toward the corridor.',
      'يدخل الطلاب. يدخل أحمد وهو يُخرج دفتره. تتوقّف سارة عند الباب وتتفقّد ورقة الأمس. ويدخل عمر أخيرًا، ونظره ما زال نحو الممرّ.',
    ]),
    shot: 'Wide. Three 3-second character beats, told through body language.',
    action: 'Ahmed: notebook out. Sara: rereads her worksheet. Omar: looks back at the corridor.',
    motion: 'Each student gets a soft highlight in turn. Reduced motion: three stills.',
    audio: 'Footsteps, chairs, chatter rising.',
  },
  {
    id: 'OPEN-03', picture: 'teacher/film/open-03.jpg', seconds: 4, who: 'ahmed',
    line: T(['Miss, I already know this. Can I do something else?', 'أستاذة، أنا أعرف هذا الدرس. ممكن أعمل شيئًا آخر؟']),
    shot: 'Medium. All three seated, speaking over each other.',
    action: 'Lines appear one at a time; a ring marks who is speaking.',
    motion: 'Bubbles pop in. Reduced motion: rings only, no pop.',
    audio: 'Overlapping voices. Every line is subtitled, so sound is never needed.',
  },
  {
    id: 'OPEN-03', picture: 'teacher/film/open-03.jpg', seconds: 3, who: 'sara',
    line: T(['Miss… I still don\'t really get yesterday\'s lesson.', 'أستاذة… ما زلت لم أفهم درس أمس جيدًا.']),
  },
  {
    id: 'OPEN-03', picture: 'teacher/film/open-03.jpg', seconds: 3, who: 'omar',
    line: T(['What are we doing today?', 'ماذا سنفعل اليوم؟']),
  },
  {
    id: 'OPEN-04', picture: 'teacher/film/open-04.jpg', seconds: 8,
    speaker: T(['Ms. Mariam (thinking)', 'الأستاذة مريم (تُفكّر)']),
    narration: T(['Five minutes before we begin. Where should I start?', 'خمس دقائق قبل أن نبدأ. من أين أبدأ؟']),
    shot: 'Close-up on Ms. Mariam.',
    action: 'She looks across the room. A thought bubble forms.',
    motion: 'Slow push-in to 135%. Reduced motion: cut to the close-up.',
    audio: 'Classroom noise softens to near silence.',
  },
  {
    id: 'OPEN-05', picture: 'teacher/film/open-05.jpg', seconds: 5,
    narration: T(['Tap each student to look closer.', 'اضغطي على كل طالب لتنظري عن قرب.']),
    shot: 'Wide. The camera settles into the playable classroom.',
    action: 'Ahmed, Sara and Omar each pulse once. No cut: the scene becomes L01.',
    motion: 'One pulse per student. Reduced motion: static rings.',
    audio: 'Music resolves; a soft chime as the rings appear.',
  },
];

/**
 * Storyboard: one ending plays after Tomorrow's Plan; checked in order
 * END-B, END-D, END-C, END-A (priority 1–4); the first that applies plays.
 * `followUp` is the end-card line (what carries forward).
 */
export const ENDINGS: UEnding[] = [
  {
    id: 'END-B', priority: 1, seconds: 7,
    when: { flags: ['u.planLeftOut'], anyUnresolved: [...NEEDS] },
    title: T(['The Unfinished Puzzle', 'اللغز غير المكتمل']),
    narration: T([
      'Not every piece fell into place today. A student still needs something you haven\'t given them yet. Tomorrow starts there.',
      'لم تكتمل كل القطع اليوم. ما زال أحد الطلاب يحتاج شيئًا لم تقدّميه له بعد، ومن هنا يبدأ الغد.',
    ]),
    followUp: T(['Follow-up mission: next session opens on the open need. All progress and XP kept.', 'مهمة متابعة: تبدأ الجلسة القادمة من الحاجة التي لم تُلبَّ بعد. ويبقى تقدّمكِ كله ونقاط الخبرة محفوظة.']),
    shot: 'Close-up on the planner. Ms. Mariam pins a red-edged card.',
    motion: 'The card slides in and settles. Reduced motion: still.',
    audio: 'A gentle, unresolved chord.',
  },
  {
    id: 'END-D', priority: 2, seconds: 8,
    when: { flags: ['u.planFromEvidence'] },
    title: T(['Evidence to Action', 'من الدليل إلى الفعل']),
    narration: T([
      'You didn\'t just collect evidence today. You used it. Tomorrow\'s lesson is already different because of what you saw.',
      'لم تجمعي الدليل اليوم فحسب، بل استخدمتِه. درس الغد أصبح مختلفًا بالفعل بسبب ما رأيتِه.',
    ]),
    followUp: T(['Tomorrow\'s plan is applied when the next session opens.', 'تُطبَّق خطة الغد عند بدء الجلسة القادمة.']),
    badge: { id: 'evidence-to-action', title: T(['Evidence to Action', 'من الدليل إلى الفعل']), icon: '◆' },
    shot: 'Wide, the next morning. The board shows the weighing test: before and after, same mass.',
    action: 'Students start different activities: Ahmed on a Pathways extension, Sara working alone, a small group at the front.',
    audio: 'Bright, warm resolve.',
  },
  {
    id: 'END-C', priority: 3, seconds: 7,
    when: { anyFlags: ['u.peerVoice', 'u.quietConfidence'] },
    title: T(['An Unexpected Opportunity', 'فرصة غير متوقعة']),
    narration: T([
      'The best explanation today didn\'t come from you. You made room for it, and a student learned from another student.',
      'أفضل شرح اليوم لم يأتِ منكِ. أنتِ فتحتِ له المجال، فتعلّم طالب من زميله.',
    ]),
    followUp: T(['The helper keeps the confidence they gained.', 'يحتفظ الطالب الذي ساعد زميله بالثقة التي اكتسبها.']),
    badge: { id: 'unexpected-opportunity', title: T(['An Unexpected Opportunity', 'فرصة غير متوقعة']), icon: '◎' },
    shot: 'Medium two-shot. Ahmed points at the beaker; Sara follows.',
    motion: 'Slow drift toward the pair. Reduced motion: still.',
    audio: 'Light, curious music.',
  },
  {
    id: 'END-A', priority: 4, seconds: 6,
    when: {},
    title: T(['Purposeful Launch', 'افتتاح هادف']),
    narration: T([
      'Every student started today knowing what the lesson was for, and you knew what each of them needed. That\'s a strong place to build from.',
      'بدأ كل طالب يومه وهو يعرف هدف الدرس، وكنتِ تعرفين ما يحتاجه كل واحد منهم. هذه أرض صلبة للبناء عليها.',
    ]),
    followUp: T(['Student states carry over; next session opens with one new variant.', 'ينتقل وضع كل طالب كما هو إلى الجلسة القادمة، وتبدأ الجلسة بموقف جديد واحد.']),
    badge: { id: 'purposeful-launch', title: T(['Purposeful Launch', 'افتتاح هادف']), icon: '▲' },
    shot: 'Wide pull-back. The class settled and working; Ms. Mariam walks between the desks.',
    motion: 'Slow pull-back. Reduced motion: still.',
    audio: 'Calm resolve.',
  },
];

export const UNIVERSE: Universe & { maxRandomPerSession: number } = {
  version: '2026.11.29-1',
  maxRandomPerSession: MAX_RANDOM_PER_SESSION,
  opening: OPENING,
  entry: 'L01',
  scenarios: SCENARIOS,
  pools: [
    {
      id: 'after-launch',
      entries: [
        { code: 'L02', weight: 20 }, { code: 'L03', weight: 20 }, { code: 'L04', weight: 20 }, { code: 'L05', weight: 15 },
        { code: 'F01', weight: 10 }, { code: 'R01', weight: 5 }, { code: 'R02', weight: 5 }, { code: 'R04', weight: 5 },
      ],
    },
    {
      id: 'mid-lesson',
      entries: [
        { code: 'F01', weight: 15 }, { code: 'F02', weight: 15 }, { code: 'F03', weight: 20 }, { code: 'F04', weight: 15 },
        { code: 'F05', weight: 10 }, { code: 'F06', weight: 10 }, { code: 'R01', weight: 5 }, { code: 'R02', weight: 5 }, { code: 'R04', weight: 5 },
      ],
    },
    {
      id: 'late-lesson',
      entries: [
        { code: 'E01', weight: 25 }, { code: 'E02', weight: 15 }, { code: 'E03', weight: 10 }, { code: 'E04', weight: 20 },
        { code: 'E05', weight: 15 }, { code: 'R01', weight: 5 }, { code: 'R03', weight: 5 }, { code: 'R06', weight: 5 },
      ],
    },
  ],
  arc: ARC,
  endings: ENDINGS,
  students: [
    { id: 'ahmed', name: T(['Ahmed', 'أحمد']), start: { readiness: 2, confidence: 3, participation: 3, understanding: 2 } },
    { id: 'sara', name: T(['Sara', 'سارة']), start: { readiness: 1, confidence: 1, participation: 2, understanding: 1 } },
    { id: 'omar', name: T(['Omar', 'عمر']), start: { readiness: 1, confidence: 1, participation: 0, understanding: 1 } },
  ],
};
