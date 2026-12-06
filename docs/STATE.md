# State of the project (updated 2026-12-06)

## What is live
- Site: https://muhammad-kandil.github.io/toki-quest/ (bot: @TokiQuestBot). Default opens the **coach game**.
- New game test links: `?mode=quest`, or in Telegram `https://t.me/TokiQuestBot?startapp=quest`
  (needs the bot's main Mini App set in BotFather). Never remembered, so normal users don't land in it.
- `?mode=teacher` still opens the older "Every Classroom Has a Story" game (Ms. Mariam). It is retired; do not develop it.
- Private previews (claude.ai artifacts, Kandil's account): full Maths mission
  `https://claude.ai/artifact/VtKnRMDG2nWJjuhUWCCg2B`; approved one-minute mock `https://claude.ai/artifact/Y7UwG8Xm4JugGrHDZi78v8`.

## Alef Classroom Quest: where it stands
- **Design source:** `docs/quest/source/` (two Alef docs + storyboards). Six subjects, each
  "Mission 01 – The First 10 Minutes", four challenges (MCQ, order, drop-downs, match), 25 XP each.
- **Content:** all six missions written in EN + AR in `src/quest/data/missions/`. Doc text is verbatim;
  translations and team-written lines are flagged `needsNativeReview` / `draft`. See `docs/quest/CONTENT_NOTES.md`.
- **Maths (Ms. Sara) is the only playable class.** Scene-first, 12 painted moments in
  `public/quest/art/scenes/math/` (s0–s11), per-state head/board coordinates in `src/quest/scene/states.ts`,
  spoken lines in `src/quest/scene/script.ts`. The other five rooms show "Coming soon".
- **Kandil's verdict so far:** approved the scene-first mock ("yes it's better now"). He has not yet
  given feedback on the full Maths mission. Before that he rejected: a quiz-with-a-picture layout,
  floating character busts, and anything static.

## CEO playtest of the Maths mission: 6/10. Fix these first (Milestone 1)
1. **Decisions feel like a form.** C3 is a drop-down sentence and C4 abstract cards over a dark screen.
   Make them part of the scene (C3: tap who to ask, pick Ms. Sara's words from speech bubbles;
   C4: drag each girl's portrait to her next step). Alef's wording and answers stay exact.
2. **The branch "classroom moment" is broken:** a text card about a student nobody sees. The student must say it in the room.
3. **C4 groups show initials**, not the girls' portraits.
4. **The highlight ring misses Ms. Sara** in C3 and C4.
5. **Ms. Sara is static** (holding a tablet in most moments). Paint 2–3 new poses: walking, writing on the board, kneeling.
6. **Good choices all look the same.** Vary the reactions.
7. **Sound** is not in the quest yet (classroom ambience, bell, chimes, music; optional voices).
8. Prompts read like a test paper; keep the doc wording available but lead with the scene.
Then: mock → Kandil approves → build → playtest ≥ 8/10 → QA → Kandil.

**Status (2026-12-06): at gate 2, waiting for Kandil to approve the mock.**
- Vision and design choices: `docs/quest/M1_VISION.md`. Mock: `docs/quest/mock/m1/` (C3, a classroom moment, C4; about 3 minutes;
  `#moment` and `#c4` in the URL jump to a section). Played end to end at 390×844 and 360×640 with no errors.
- The mock covers fixes 1–4, 6 and 8, and placeholder sound for 7. Not covered: 5 (new Ms. Sara poses, needs Gemini on
  Kandil's laptop) and real sound files (Freesound needs a login).
- Do not build in `src/quest` until Kandil approves the mock.

## Milestone 2
The other five classes, one at a time, same pipeline: Science G8 (Mr. Omar, boys),
English G7 (Ms. Emma), Arabic G7 (Ms. Mariam), Social Studies G7 (Mr. Khalid), Islamic Education G7 (Mr. Ahmed).
Character specs: `docs/quest/art/CHARACTER_BIBLE.md`. Classes are single-gender, matching the teacher (team default).

## Art pipeline (free Gemini, Nano Banana 2)
Details in `docs/quest/art/cast/CAST_PROFILES.md`. What works:
- Do everything for a class in **one Gemini chat**, after a style-key image, on the fast "Everyday" model
  (the deep-thinking model stalls on images). Output is 896×1200.
- Paint one base scene with the whole class, then make each moment as an **edit**:
  "Keep the room, camera, light and every person's face and clothes identical. Change ONLY: …".
  Name each character by position and features. Ask for blank boards; the game writes on them.
- Describe ages and distinct features explicitly, or everyone looks alike.
- `npm run ci:quest` builds the change masks (`tools/quest/scene-masks.mjs`).
- Needs Kandil's laptop with Gemini signed in (work account). From a cloud session the laptop must be linked.

## Branches
- `main` = live. `quest` = development of this game (same as main at hand-over).
- `quest-cast` (art, mock, profiles) is merged. Old review branches (`rc`, `qa-*`, `layout-*`, `hessa-rc`,
  `layla-premium`, `quest-art`, `quest-content*`) are history only.

## Open items for Alef (not blockers for building)
- Confirm grades/topics, Pathways availability per subject, official Arabic terms (NCLE, Launch, Exit Ticket).
- Cultural calls: single-gender vs mixed classes, uniforms, abaya colour, Ms. Emma's head covering, male teachers' headwear.
- Native Arabic review of all flagged strings; approval for AI-made art and brand colours; the Telegram community link.
- Mr. Khalid (teacher) shares a name with Khalid in the Islamic Education story: rename one?

## Open items for Kandil
- Feedback on the Maths mission on his phone (Telegram link above).
- A real iPhone and Android test in Telegram.
- When to switch the bot's default to the new game.
