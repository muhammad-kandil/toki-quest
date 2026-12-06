# Maths v2 (the build for the team test, 2026-12-07)

Spec: `docs/superpowers/specs/2026-12-06-maths-v2-design.md`. Plan: `docs/quest/plans/2026-12-06-maths-v2.md`.
Live: `https://muhammad-kandil.github.io/toki-quest/play/maths/` (add `?lang=ar` for Arabic).

## Build and publish
`node tools/quest/build-play.mjs` writes `content.js` from `src/quest/data/missions/math.ts` (Alef's text is never
retyped here) and copies this folder, GSAP and the fonts to `public/play/maths/`. Pushing `main` deploys it.
Nothing outside `public/play/maths/` is served by this page, and it does not touch the bot default or the coach game.

## Files
`data.js` staging (faces, frames, cameras, team-written lines, UI strings) · `stage.js` shots and camera ·
`tasks.js` the four finger tasks · `game.js` the flow · `audio.js` sound · `style.css`.

## Art
The page uses only the v2 paintings in `public/quest/art/v2/math/` (bold graphic style; rules in that folder's README).
The build lists the folder in `content.js`; a painting that is not there yet falls back to a labelled crop of a wide.

| Challenge | Face | Wides used |
|---|---|---|
| C1 | Dana, `k1-before` / `k1-after` | `room`, `w1-goal` (effective), `w2-lost` (less effective, recovery) |
| C2 | Meera, `k2-before` / `k2-after` | `room` + board text, `w1-goal`, `w3-boards` with answers written on; `w2-lost` for the stumble |
| C3 | Alya, `k3-before` / `k3-after` | `room`, `w1-goal`, `w4-explain` (two-shot), `w2-lost` |
| C4 | Shaikha, `k4-before` / `k4-after` | `k4-tables` is the play surface (top, middle, bottom table = Alef's three groups in order) |
| Ending | | `w6-end` |

When `k3-*` and `w4-explain` are pushed, run the build and publish: no code change is needed.
Before/after pairs swap in place with a pop on the pay-off. The opening is a colour-block title and wipe into `room`.
The old soft-storybook frames (s0 to s17, corridor, campus, lesson-end) are not used anywhere in this page.

## Team-written text (all flagged `draft: true` in `data.js`)
The four face lines, the four "Try this tomorrow" lines (drafted from Alef's "effective" text) and the UI strings,
in English and Arabic. Everything else on screen is Alef's wording from `math.ts`.

## Dev
`?c=3` starts at challenge 3, `?c=end&xp=75` shows the ending, `?rm=1` forces reduced motion, `?lang=ar|en`.

## Real writing on boards
The paintings' boards are empty. `Stage.write(key)` writes on them: `BOARD_RECTS` in `data.js` holds each board's rectangle in percent of the image, `WRITES` holds the lines. Maths lines are written once; in AR they go through `toArabicMaths()` (data.js) and are written right to left. Prose lines are team drafts. Fonts: Caveat, Playpen Sans Arabic and Nunito (OFL), in `fonts/`.

`alef.js` (Phase 1b) draws Alef's platform as simplified screens in our flat style (For You, activity player, Pathways report, Pathways enrichment, Present Mode; never screenshots), scaled into devices: C1 card pictures A and C, Alya's tablet in `w2-lost` (`DEVICES` holds its corners and the hand mask) and the C4 table laptops, which light up when a plan is handed over. Its Arabic strings are team drafts for native review.

## Arabic maths (display rule, Phase 1)
One helper, `toArabicMaths()` in `data.js`, is used everywhere in AR: Eastern Arabic digits (٠–٩), س for x, equations
read right to left ("س + ٥ = ١٢"). Board handwriting in AR uses Playpen Sans Arabic. Alef's source text is never changed;
the conversion happens at display time only. **Needs native review** (Alef AR strings that contain an equation, shown converted):
C3 evidence "x + 5 = 12" (math.ts:116), variant A question "x + 5" (math.ts:181), branch "x + 3 = 10, x = 13" (math.ts:276),
"12 = x + 5" (math.ts:339), "3x + 5 = 20" (math.ts:376). Feedback card AR strings are also marked `arReview`.

## Feedback
`FEEDBACK_ENDPOINT` in `data.js` is empty: answers stay in `localStorage` (`mv2_feedback`). The payload has the game,
language, day and the three answers only: no name, id, score or Telegram data.
