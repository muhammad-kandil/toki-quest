# Alef Classroom Quest — team direction (rebuild)

Decision (Kandil, 2026-11-30): rebuild the teacher game from the two Alef docs in
`source/`. **The scenarios are content: keep them exactly.** Subjects, teachers,
situations, questions, options, answer keys, sequences, misconceptions, groups,
responses, branching events and achievements are all fixed by the docs. Game design, art and
animation are the team's call: aim for the best game, not a transcription.
The Ms. Mariam / dissolving universe is retired. Reuse its engine pieces,
premium painted style, Telegram/storage/i18n plumbing and QA harness where they fit.

## What we keep from the docs (verbatim)
- 6 subject missions, "Mission 01 – The First 10 Minutes" (Launch):
  - Science G8 (Mr. Omar)
  - English G7 (Ms. Emma)
  - Mathematics G7 (Ms. Sara)
  - Arabic G7 (Ms. Mariam)
  - Social Studies G7 (Mr. Khalid)
  - Islamic Education G7 (Mr. Ahmed)
- 4 challenges each, in the doc's order and time slots: 0–2, 2–5, 5–7, 7–10.
- Scoring: 25 XP per core challenge, first submission only, capped at 100. Results:
  ≥75 = Purposeful Launch, otherwise Developing Practice. Each subject also has its
  achievement.
- Simulated readiness meter: start 40, +15 for an effective decision, +3 for a less effective one.
  Always labelled as simulated.
- Recovery scenes from the storyboard spec (C1–C4 incorrect, C3 variants A/B).
  Recovery never adds XP.
- Branching events: 4 per subject.
- Pathways appears only in Maths, Science, English and Arabic. Social Studies and Islamic
  Education use NCLE resources and teacher-led differentiation.
- Arabic and Islamic Education are authored in Arabic (RTL). The other four are
  authored in English. Every mission is playable in both languages; translations are
  marked `needsNativeReview`.

## Team design decisions (what's best)
1. **Show, then ask.** Every challenge opens on a short animated classroom beat with
   students and evidence before the question appears. No bare quiz screens.
2. **Interactions are the doc's four types, made tactile:**
   - MCQ: choice cards dealt in, shuffled, with a confirm step.
   - Drag-and-drop: lift, tilt and snap cards, with up/down buttons as the alternative.
   - Drop-downs: a sentence that assembles itself.
   - Matching: tap a group, then a response, and a glowing line is drawn; dragging also works.
   - Options and cards are shuffled, seeded per run. Answer keys never reach the UI.
3. **Consequences are animated, not just text.** After an effective decision the class
   brightens: heads up, nods, warm light. After a less effective one the room dims slightly,
   a student voices the confusion, and the recovery beat plays as a playable scene
   (the doc's "production enhancement" is in scope).
4. **Branching events** (doc lists 4 per subject): at most one per run, chosen with a
   seeded draw and appearing between C2 and C4 as a short playable moment.
   This gives replay variety; there is no XP on top of the cap.
5. **Clock = story time**, never a countdown. The HUD shows the challenge, the 0–10
   minute arc, XP and readiness.
6. **Leaderboard: not in v1.** It conflicts with the brief (curiosity, ownership,
   meaningful progression, not points). Revisit as an opt-in community feature.
7. **Meta (keep from before):**
   - Campus hub with 6 classrooms, one per subject.
   - Free Term Pass that advances on firsts.
   - Shop paid with earned Thank-you notes: teacher outfits, classroom decor and
     information power-ups only.
   - Notebook of runs.
   - No streaks, no energy, no pay.
8. **Art: premium painted storybook**, recoloured toward Alef's palette (purple
   #4b2e83, teal #008c8a, light purple #f2eefa, light blue #e9f1fc). Consistent
   characters per subject, modern UAE classroom, no Toki, and no copying of
   real Alef screens. The storyboard images are reference only.
9. **Animation (best possible):**
   - Characters are painted as layered parts with Nano Banana Pro and rigged.
   - Rive if the Cadet plan is bought (no splash screen); otherwise GSAP puppet rigs in code.
   - Motion includes walk-ins, pointing at the board, head turns, blinks/breathing, hand-raises,
     nods and confused looks.
   - Camera: push-ins and pans on painted plates, with parallax layers.
   - Full reduced-motion fallback.
10. **Telegram:** haptics on commits and rewards, CloudStorage saves (sanitised keys),
    full RTL, ≥44px targets, sound optional with captions.

## Route
`?mode=quest` while in development. At release it replaces `?mode=teacher` (the bot
link decision comes later). The coach game stays untouched.

## Content data contract (`src/quest/data/missions/<subject>.ts`)
```ts
type L = { en: string; ar: string; needsNativeReview?: boolean };
interface Mission {
  id: 'science'|'english'|'math'|'arabic'|'social'|'islamic';
  grade: number; topic: L; title: L;            // e.g. "The Mystery of Motion"
  teacher: { id: string; name: L; gender: 'f'|'m' };
  intro: L[];                                     // scene-setting beats, verbatim from doc
  stimulus?: L;                                   // passage/situation shown (verbatim)
  pathways: boolean;
  challenges: [MCQ, Order, Dropdown, Match];
  branches: BranchEvent[];                        // 4, from the doc
  achievement: L;
}
interface Base { id: string; slot: '0-2'|'2-5'|'5-7'|'7-10'; title: L; prompt: L;
  effective: L; lessEffective: L; recovery: Recovery; }
interface MCQ extends Base { kind: 'mcq'; options: { id: string; text: L }[]; correct: string; }
interface Order extends Base { kind: 'order'; cards: { id: string; text: L }[]; correctOrder: string[]; }
interface Dropdown extends Base { kind: 'dropdown'; template: L; // with {1} {2}
  slots: [{ options: {id:string;text:L}[]; correct: string }, { options: {id:string;text:L}[]; correct: string }]; }
interface Match extends Base { kind: 'match'; groups: { id: string; text: L }[];
  responses: { id: string; text: L }[]; pairs: Record<string,string>; }
interface Recovery { scene: L[]; task: 'reattempt'|'choose'; hint?: L; }
interface BranchEvent { id: string; text: L; scene: L[]; choice?: { prompt: L;
  options: { id: string; text: L; effective: boolean; feedback: L }[] }; draft: true; }
```
Anything not in the docs (recovery dialogue, branch-event playable choices,
English/Arabic translations) is written by the team and flagged `draft: true` /
`needsNativeReview` so Alef can verify it.
