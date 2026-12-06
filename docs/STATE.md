# State of the project (updated 2026-12-06)

## Hand-over for the next session (written 2026-12-06)
**Direction under revision: Kandil found no wow factor. Do not build on this mock until the new direction is approved.**

Only one session edits this branch at a time. QA has been stopped and nothing is running: the branch is ready to hand over.

**Branch and commit.** `claude/kind-planck-1qftvy`. Latest mock commit: `788abe3`. Never push `main` (it deploys). No PR is open.

**Published versus pushed.**
- Published artifact (private, Kandil's account): https://claude.ai/artifact/45oXQCLbr5kipkGUeSEFEz, slug `18f71005-1a3a-45fd-b45c-3f571f08691b`, live version `1796552105-42b5`. It holds the mock as of commit `39d6fe9`.
- Pushed but NOT published: `65d2388` (resume straight to the saved beat, C2 wrong-order play-out, C2 hint after retry, 12 px board clearance, white-board preview frames, retry label) and `788abe3` (bubbles and tags keep off every face and raised hand, named cameras keep people whole, campus first-visit sheet, "tried" tick).
- Republish with `publish_files` (slug above, `base_version` = the live version; call `list_files` first). Files that change: `index.html`, `engine.js`, `game.js`, plus `audio.js`/`music.js`/`motion.js` only if rebuilt. A republish makes the viewer reload any open page, so batch changes and republish once.

**Open items and their exact state.**
1. **QA moment-by-moment pass: stopped on Kandil's instruction, partial.** See `docs/quest/qa/M1_MOCK_QA.md`: 213 beats captured (188 in all four variants), about 1,095 screenshots, 74 contact sheets, scripted flags on 129 beats (untriaged, no severities), no beat reviewed by eye by QA, no report. Nothing from it was fixed.
2. **E-036, EN 390 differs from the other three variants:** unanswered. QA was asked whether its capture caught a different moment or the game really differs. No root cause yet.
3. **Clipboard write when a C2 step is tapped, inside the published artifact viewer:** not reproduced, no root cause. Facts: no `clipboard`, `execCommand` or copy call exists in the mock files or in `gsap.min.js`; copy/cut/dragstart/selectstart are blocked at document level. It has only been seen in the real viewer, which a headless browser here cannot open.
4. **Playtest items 1 to 3 wait for the directors** (design changes, not to be applied without sign-off): weak-path results make "0 / 100 XP" the hero; C3 reads as a form and its bubble covers Ms. Sara's head; every beat ends in a result card with Readiness and "Simulated". Playtest-lead score is 7/10; the gate is 8.
5. **Hints on the C1, C3 and C4 less-effective cards still show before the retry.** Only C2's was moved to after the retry (CEO decision). The directors have not ruled on the others.
6. **Sound is unheard.** The audio map, reactions and levels are wired and checked by script only. A person must listen: levels, the rendered "hmm"/"oh" reactions, the bell (first 1.4 s of amb/bell).
7. **Real phone and Telegram: untested.** Everything was run in headless Chromium at 320 to 488 px wide. Google Fonts are blocked here, so the intended fonts have not been seen.
8. **Arabic native review: not done.** Translations and team-written lines are flagged `needsNativeReview`/`draft`. Playtest-lead noted a masculine dual on a recovery card for two girls.
9. **Arabic voice trial: not rendered.** `docs/quest/audio-trial/` has the three English clips; the Piper Emirati model is on huggingface.co, which this environment's network does not allow.
10. Smaller notes from playtest not yet acted on: Alya's whiteboard pops up/down between frames; the board flips from blackboard to lit screen (s5); the first decision's "tried" mark can give away the answer on replay.

**Where decisions are recorded.**
- `docs/quest/M1_VISION.md`: the sign-off rule and sign-off log (who decided, why, what was rejected), the CEO-playthrough fixes, the board rule, the audio decision, the playtest score and list, the second-playthrough fixes, the overlap rules.
- `docs/STATE.md` (this file): scope ("Maths, complete game" first), the three settled decisions (scoring, takeaway, reason to return).
- `public/quest/art/places/README.md`: the art director's binding rules for the three place paintings.
- `docs/studio/recon/florence-duolingo.md`: reference recon. Its gameplay-frames section is proposals; only what is in the sign-off log is decided.
- `docs/quest/mock/full/react/README.md` and `docs/quest/audio-trial/README.md`: how the reactions and trial lines were made.

**How to run things locally.**
- Mock: `cd docs/quest/mock/full && python3 -m http.server 8765`, open `http://localhost:8765/index.html`. Add `?lang=ar`; `&at=c2|c3|moment|c4|results` jumps to a challenge; `#fast` speeds it up for scripts. Rebuild generated files (art overlays, `content.js`, `audio.js`, `music.js`) from the repo root with `python3 docs/quest/mock/full/build.py`.
- Audit scripts (Playwright; they route the blocked GSAP CDN to `node_modules`), in `tools/quest/mock-audit/`, run with the server up:
  - `node playthrough.js <good|bad> <en|ar> <width> <height> <outdir> [fast]` plays campus to results and audits every screenshot (clipping, option lists, board text, bubbles and tags against every head and raised hand). `AT=c3` in the environment starts at a challenge.
  - `node c2-board.js <en|ar> <width> <height> <outprefix>` checks the C2 board at each step.
  - `node sound-map.js` logs scene, music, ambience, levels and loop points per scene.
  - `node resume-and-c2.js` checks reload-resume, the wrong-order play-out, the hint and the retry label (expects an `fx/` folder for its screenshots).
- QA driver: the qa-lead agent's scripts as it left them are in `docs/quest/qa/driver/` (unreviewed). The page exposes `QALOG` (every line, question, card, pose and sound cue), `keepClear()` and `HANDS` for overlap checks.

**What the next session must do first, in this order.**
1. Read `CLAUDE.md` and `docs/studio/SKILLS.md` (which skill is used at which gate, and the nine rules).
2. Confirm which of the skills named there are visible in the session, and say so. The session that wrote this could see none of the new plugins.
3. Load `superpowers:using-superpowers`.
4. `superpowers:systematic-debugging` on the two unresolved items: the clipboard write in the artifact viewer (item 3) and E-036 (item 2). Root cause first, no guessed fixes.
5. `superpowers:verification-before-completion` on every claim: name the command or screenshot looked at, per item.
6. `design-arena` (run BEFORE building; six candidates, judged) on C1, C3 and the result cards, for the directors.
7. `design:design-critique` and `design:accessibility-review` on the decision screens and result cards, from QA's screenshots.
8. `audit-suite:web-animation-design` plus `hzblj-skills:gsap-timelines` on Ms. Sara's walks and the camera moves.
Later: `superpowers:requesting-code-review` on `engine.js` and `game.js`; when Kandil approves the mock, `superpowers:writing-plans` for the full Maths journey and `superpowers:test-driven-development` for the build. Nothing is built in `src/quest` before that approval.

**Rules that bite (full list in `docs/studio/SKILLS.md`).**
- Never use `audit-suite:web-design-guidelines`: it downloads its rules at run time.
- From `hzblj-skills` use only the motion skills. Never its agents, code-style skills or scripts.
- Alef's content is outside every skill: no skill rewrites scenarios, questions, options or answer keys.
- A skill gives options and findings. The directors decide, and the decision is recorded in `docs/quest/M1_VISION.md`.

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
