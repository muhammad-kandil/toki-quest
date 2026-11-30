/**
 * Scene scripts: how each moment of a mission is PLAYED in the painted room (SCENE_FIRST.md rules
 * 3 and 5). Hessa's mission data (src/quest/data) stays the source of every prompt, option,
 * effective / less-effective line, recovery and hint; this file only stages them. Where a
 * character speaks words that are already in the data (a quoted line in a recovery scene, a
 * quoted recovery option) the bubble uses those words verbatim (`quote`). The few extra spoken
 * lines the beats need are below, marked draft (team-written, native review), for Hessa to edit.
 */
import type { BranchEvent, L, Mission } from '../data/types';
import { draft } from '../data/l';
import { recoveryOf, type Answer, type RunState } from '../engine/run';
import type { Cam, Who } from './states';

export type BoardKey = 'equation' | 'solution' | 'intention';

/** One beat: a state change and/or a camera move, then (optionally) a line or a caption. */
export interface Beat {
  state?: string;
  cam?: Cam;
  /** null clears the board. */
  board?: BoardKey | null;
  warm?: boolean;
  /** Seconds to hold after a state / camera change (default 0.9 when either changes). */
  wait?: number;
  say?: { who: Who; line: L; thought?: boolean };
  cap?: L;
}

export interface SceneScript {
  intro: Beat[];
  /** Before each challenge's decision (show, then ask). */
  show: (i: number, run: RunState) => Beat[];
  effective: (i: number, run: RunState) => Beat[];
  less: (i: number, run: RunState, a: Answer) => Beat[];
  /** The recovery opening, played before its decision. */
  recoveryIntro: (i: number, run: RunState) => Beat[];
  /** After a recovery decision (choose) or reattempt; `optionText` is the chosen option, if any. */
  recoveryOutcome: (i: number, run: RunState, effective: boolean, optionText?: L) => Beat[];
  branch: (b: BranchEvent) => Beat[];
  branchOutcome: (effective: boolean) => Beat[];
  results: (purposeful: boolean) => Beat[];
  /** The state and board while the decision is on screen. */
  decide: (i: number | 'branch', run: RunState) => { state: string; board: BoardKey | null };
}

/** The words inside “…” (EN) or «…» (AR) of a data line, or undefined when it has none. */
export function quote(l: L): L | undefined {
  const en = /“([^”]+)”/.exec(l.en)?.[1];
  const ar = /«([^»]+)»/.exec(l.ar)?.[1];
  return en && ar ? { en, ar, needsNativeReview: l.needsNativeReview, draft: l.draft } : undefined;
}

/* ---------------- Maths (Ms. Sara, Grade 7) ---------------- */

/** Team-written spoken lines (draft): the beats around Hessa's text. */
const LINE = {
  goal: draft("Today's goal: solve one-step equations. Here's what success looks like.", 'هدفنا اليوم: حلّ معادلات بخطوة واحدة. وهذا شكل النجاح.'),
  warmUp: draft('Before we start, solve this one on your mini-whiteboards.', 'قبل أن نبدأ، حلّوا هذه المعادلة على السبورات الصغيرة.'),
  thinkFirst: draft('Take a moment to think. Then show me your boards.', 'خذوا لحظة للتفكير، ثم ارفعوا سبوراتكم.'),
  discuss: draft("Now let's talk about how you got there.", 'والآن لنتحدّث عن الطريقة التي وصلتم بها.'),
  alya17: draft('Miss! x + 5 = 12, so x is 17!', 'أستاذة! x + 5 = 12، إذن x تساوي 17!'),
  dana7: draft('I got 7… I just know it is.', 'حصلتُ على 7… أعرف ذلك فحسب.'),
  howDid: draft('Interesting! How did you get 17, Alya?', 'مثير للاهتمام! كيف حصلتِ على 17 يا علياء؟'),
  together: draft('Umm… I put the 5 and the 12 together?', 'امم… جمعتُ 5 و12؟'),
  check: draft("Let's check. If x were 17, what is 17 + 5?", 'لنتحقّق: لو كانت x تساوي 17، فكم يساوي 17 + 5؟'),
  not12: draft('22… not 12!', '22… لا 12!'),
  thinking: draft("That's exactly the thinking we needed to see.", 'هذا بالضبط التفكير الذي أردنا أن نراه.'),
  moreQs: draft("Let's do more questions like this one.", 'لنحلّ مزيدًا من الأسئلة مثل هذه.'),
  remember: draft('Remember this answer: x = 7.', 'تذكّروا هذه الإجابة: x = 7.'),
  why17: draft("Okay… but why isn't it 17?", 'حسنًا… لكن لماذا ليست 17؟'),
  undo: draft('Subtract 5 from both sides… x = 7!', 'نطرح 5 من الطرفين… x = 7!'),
  groups: draft('Three groups. Each needs a different next step.', 'ثلاث مجموعات، ولكلٍّ منها خطوة تالية مختلفة.'),
  fits: draft('Everyone gets the next step that fits.', 'كلٌّ يحصل على الخطوة التالية التي تناسبه.'),
  tooHard: draft('This is still too hard for me…', 'ما زال هذا صعبًا عليّ…'),
  lost: draft('Wait… what are we doing?', 'لحظة… ماذا نفعل الآن؟'),
  whySeven: draft("It's 7… but I still can't say why.", 'إنها 7… لكنني ما زلتُ لا أعرف السبب.'),
};

/** Who voices a branch event's quoted line (Maths cast, CHARACTER_BIBLE §3). */
const BRANCH_VOICE: Record<string, Who> = { 'math-b2': 'dana', 'math-b3': 'meera', 'math-b4': 'shaikha' };

export function mathScript(m: Mission): SceneScript {
  const [c1, c2, c3] = m.challenges;
  const say = (who: Who, line: L, thought = false): Beat => ({ say: { who, line, thought } });
  const solved = (): Beat[] => [
    { state: 's5-board', cam: 'board', board: 'solution', warm: true, wait: 2.2 },
  ];
  /** C2 played right: think time, boards up with the answers, then Ms. Sara joins the talk. */
  const thinkDiscuss = (): Beat[] => [
    { state: 's8-think-time', cam: 'class', board: 'equation', wait: 0.9 }, { cam: 'sara' }, say('sara', LINE.thinkFirst),
    { state: 's9-boards-up', cam: 'class', board: null, warm: true, wait: 2.2 },
    { state: 's10-pair-talk', cam: 'sara', board: 'equation' }, say('sara', LINE.discuss),
  ];
  /** C4 played right: Ms. Sara crouches beside the group that needs support. */
  const support = (): Beat[] => [{ state: 's11-sara-helps-meera', cam: 'sara', board: 'solution', warm: true, wait: 1.2 }, say('sara', LINE.fits)];
  /** Alya's realisation: "22… not 12!" then Hessa's own words from the C3 variant A scene. */
  const oops = (): L => {
    const q = quote(c3.recovery.variants![0].scene[0]);
    return { ...LINE.not12, en: `${LINE.not12.en} ${q?.en ?? ''}`.trim(), ar: `${LINE.not12.ar} ${q?.ar ?? ''}`.trim() };
  };
  return {
    intro: [
      // before the bell: the class chatting, Ms. Sara waiting by the board
      { state: 's6-bell-chatter', cam: 'wide', board: null, wait: 1.4 },
      { cam: 'class', cap: m.intro[0], wait: 0.6 },
      { state: 's0-base', wait: 0.9 },
    ],
    show: (i) => {
      if (i === 0) return [{ state: 's0-base', cam: 'sara', board: null, wait: 1.0 }];
      // Ms. Sara at the board: she and the whole board in one frame
      if (i === 1) return [{ state: 's0-base', cam: 'teach', board: 'equation', wait: 1.8 }, say('sara', LINE.warmUp)];
      if (i === 2) return [
        { state: 's0-base', cam: 'class', board: 'equation', wait: 1.0 },
        { state: 's1-alya-hand', cam: 'sara+alya' }, say('alya', LINE.alya17),
        { cam: 'dana+meera' }, say('dana', LINE.dana7, true),
      ];
      return [{ state: 's0-base', cam: 'class', board: 'solution', wait: 1.0 }, { cam: 'sara' }, say('sara', LINE.groups, true)];
    },
    effective: (i) => {
      if (i === 0) return [{ state: 's5-board', cam: 'teach', board: 'intention', warm: true, wait: 2.0 }, say('sara', LINE.goal)];
      if (i === 1) return thinkDiscuss();
      if (i === 2) return [
        { state: 's2-sara-asks', cam: 'sara+alya' }, say('sara', LINE.howDid),
        { state: 's3-alya-unsure', wait: 0.6 }, say('alya', LINE.together),
        say('sara', LINE.check),
        { state: 's4-alya-oops', cam: 'alya', wait: 0.8 }, say('alya', oops()),
        ...solved(),
        { cam: 'wide' }, say('sara', LINE.thinking),
      ];
      return support();
    },
    less: (i, _run, a) => {
      if (i === 0) {
        // the class starts without knowing what it is learning
        const asks = quote(c1.recovery.scene[0]);
        return [{ state: 's7-class-lost', cam: 'class', wait: 1.4 }, { cam: 'alya' }, ...(asks ? [say('alya', asks)] : [])];
      }
      // answers all at once, before anyone has thought
      if (i === 1) return [{ state: 's9-boards-up', cam: 'class', board: null, cap: c2.recovery.scene[0], wait: 1.4 }];
      if (i === 2) {
        const picks = a.kind === 'dropdown' ? a.picks : ['', ''];
        const tell = quote(c3.recovery.choice!.options.find((o) => !o.effective)!.text);
        const line = picks[0] === 'dc' && tell ? tell : picks[1] === 'mem' ? LINE.remember : LINE.moreQs;
        return [{ state: 's0-base', cam: 'sara+alya' }, say('sara', line), { state: 's3-alya-unsure', wait: 0.6 }, say('alya', LINE.why17, true)];
      }
      return [{ state: 's3-alya-unsure', cam: 'alya', board: 'solution' }, say('alya', LINE.tooHard, true)];
    },
    recoveryIntro: (i, run) => {
      const rec = recoveryOf(run, m.challenges[i]);
      if (i === 2) {
        // C3 variant A: Alya names the operation mix-up; B: Dana is right but can't say why
        const line = quote(rec.scene[0]);
        return run.variant === 'B'
          ? [{ state: 's0-base', cam: 'dana+meera', board: 'equation' }, ...(line ? [say('dana', line)] : [{ cap: rec.scene[0] }])]
          : [{ state: 's4-alya-oops', cam: 'sara+alya', board: 'equation' }, ...(line ? [say('alya', line)] : [{ cap: rec.scene[0] }])];
      }
      if (i === 0) return [{ state: 's7-class-lost', cam: 'class', cap: rec.scene[1] ?? rec.scene[0], wait: 1.0 }];
      if (i === 1) return [{ state: 's9-boards-up', cam: 'class', board: null, cap: rec.scene[1] ?? rec.scene[0], wait: 1.0 }];
      return [{ state: 's0-base', cam: 'class', board: 'solution', cap: rec.scene[0], wait: 1.0 }];
    },
    recoveryOutcome: (i, run, effective, optionText) => {
      const spoken = optionText ? quote(optionText) : undefined;
      const ask: Beat[] = spoken ? [{ state: 's2-sara-asks', cam: 'sara+alya' }, say('sara', spoken)] : [];
      if (!effective) {
        if (i === 0) return [...ask, { state: 's7-class-lost', cam: 'alya' }, say('alya', LINE.lost, true)];
        // the sequence still doesn't give clear evidence: answers arrive all at once again
        if (i === 1) return [{ state: 's9-boards-up', cam: 'class', board: null, wait: 1.6 }];
        if (i === 3) return [{ state: 's3-alya-unsure', cam: 'alya', board: 'solution' }, say('alya', LINE.tooHard, true)];
        return run.variant === 'B'
          ? [...ask, { state: 's0-base', cam: 'dana+meera' }, say('dana', LINE.whySeven, true)]
          : [...ask, { state: 's3-alya-unsure', cam: 'sara+alya' }, say('alya', LINE.why17, true)];
      }
      if (i === 0) return [...ask, { state: 's5-board', cam: 'teach', board: 'intention', warm: true, wait: 2.0 }, say('sara', LINE.goal)];
      if (i === 1) return thinkDiscuss();
      if (i === 2) return [...ask, ...(run.variant === 'B' ? [] : [{ state: 's4-alya-oops', cam: 'sara+alya' } as Beat, say('alya', LINE.undo)]), ...solved()];
      return support();
    },
    branch: (b) => {
      const line = quote(b.scene[0]);
      const who = BRANCH_VOICE[b.id];
      return [{ state: 's0-base', cam: who ?? 'class', board: 'equation', wait: 1.0 }, ...(line && who ? [say(who, line)] : [{ cap: b.scene[0] } as Beat])];
    },
    branchOutcome: (effective) => [{ state: effective ? 's5-board' : 's3-alya-unsure', cam: 'class', board: effective ? 'solution' : 'equation', warm: effective, wait: 1.0 }],
    // the class and the solved board high in the frame; the results card sits over the floor
    results: (purposeful) => [{ state: 's5-board', cam: 'wide', board: 'solution', warm: purposeful, wait: 0.6 }],
    decide: (i) => ({ state: 's0-base', board: i === 0 ? null : i === 3 ? 'solution' : 'equation' }),
  };
}

/** The scene script of a scene-first mission. */
export const SCRIPTS: Record<string, (m: Mission) => SceneScript> = { math: mathScript };
