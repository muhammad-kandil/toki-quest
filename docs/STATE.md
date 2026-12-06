# State of the project (updated 2026-12-06)

## What is live
- Site: https://muhammad-kandil.github.io/toki-quest/ (bot: @TokiQuestBot). Default opens the **coach game**.
- New game test links: `?mode=quest`, or in Telegram `https://t.me/TokiQuestBot?startapp=quest`
  (needs the bot's main Mini App set in BotFather). Never remembered, so normal users don't land in it.
- `?mode=teacher` still opens the older "Every Classroom Has a Story" game (Ms. Mariam). It is retired; do not develop it.
- Private previews (claude.ai artifacts, Kandil's account): full Maths mission
  `https://claude.ai/artifact/VtKnRMDG2nWJjuhUWCCg2B`; approved one-minute mock `https://claude.ai/artifact/Y7UwG8Xm4JugGrHDZi78v8`.

## Full Maths mock: gate 2, not passed yet (2026-12-06)
- Link (private): https://claude.ai/artifact/45oXQCLbr5kipkGUeSEFEz. Source: `docs/quest/mock/full/`.
- CEO 7/10, fixes applied, then playtest-lead 7/10. The gate is 8. The list of what costs the score, and which items need the directors, is at the end of `docs/quest/M1_VISION.md`.
- Audio decision for Maths is recorded there too and wired into the mock. Nobody has heard it yet.
- Next: directors rule on results framing, the C3 bubble and the result cards; fix C2 and motion; a person listens to the sound.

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

## CEO playtest of the Maths mission: 6/10. Fix these first (part of Milestone 1, see the scope decision below)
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

**Status (2026-12-06): at gate 2, the full mock is waiting for Kandil.**
- The first mock (`docs/quest/mock/m1/`) was not approved; Kandil asked for a full one.
- Full mock: `docs/quest/mock/full/` (intro, C1 to C4, classroom moment, results; EN/AR; real repo sounds; uses the new frames
  s12 to s16). Details, test hooks and honest limits: `docs/quest/M1_VISION.md`, last section.
- Third pass: approved frames s12 to s17 as final Maths art, frames as data (`motion.js`), all eight recon recommendations applied.
- Fourth pass: the signed-off list, campus, corridor entry, played recap, results hero, saving after every challenge.
- CEO score 8/10. Not done: playtest-lead score, hearing the sound, a real phone. Nothing is built in `src/quest` yet.
- Kandil's standing instruction: launch things right away, do not wait for permission.

## Scope decision (Kandil, 2026-12-06): Milestone 1 is "Maths, complete game"
Before any other class, Kandil wants the FULL game experience for Maths, approved end to end. Milestone 1 is no longer
only the eight fixes. After the mock is approved, the Maths build must cover the whole journey a teacher has:
1. Opening and campus (Maths the only open room, the others "Coming soon").
2. Entering Ms. Sara's class.
3. The full mission (C1 to C4 and the classroom moment, with recoveries).
4. Results and title.
5. What the teacher takes away: notebook, Term Pass, thank-you notes.
6. The reason to come back.
7. Replay, EN/AR, sound, and saving.
Gates are unchanged: mock approved, build, playtest 8/10 or more, QA, Kandil.

### Decided 2026-12-06 (Kandil said proceed; directors' recommendations; log in `docs/quest/M1_VISION.md`)
- **Scoring:** the first decision on a challenge sets its 25 XP. Recovery is always offered and played, but unscored. Replaying the mission can raise the best score.
- **Takeaway:** one "try this tomorrow" line per challenge, from Alef's own tool and wording, shown as a played recap, not a score table.
- **Reason to return:** the campus remembers (lit door, the girls greet by what happened last time, replay opens the paths not taken). No streaks, no daily nudges.
- Twelve director-signed design items and the three place paintings (`public/quest/art/places/`) are in the mock. No open decisions remain from that list.

## After Kandil approves Maths end to end: the other five classes
One at a time, same pipeline: Science G8 (Mr. Omar, boys),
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
