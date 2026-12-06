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

## Close-ups
The build lists whatever is in `public/quest/art/closeups/math/` (jpg, webp or png) and uses a painting when its
name matches; otherwise it shows a crop of an approved frame with a "placeholder art" label. The game expects:

| File | Girl (as staged now) | Moment |
|---|---|---|
| `c1-before` / `c1-after` | Shaikha (glasses) | device open, waiting / knows what today is for |
| `c2-before` / `c2-after` | Meera | unsure about last term's work / mini-whiteboard up |
| `c3-before` / `c3-after` | Alya | holding up "17" (blank board, the game writes it) / the moment it clicks |
| `c4-before` / `c4-after` | Dana | finished early, looking round / working on something that fits |

If the folder README names a different girl for a challenge, change `who` and `line` for that challenge in `data.js`.
The wrong-path face reuses the `-before` painting. `c4-desks-top` is not wired: C4 draws its three desks in CSS
(Alef's content has three groups, not four).

## Team-written text (all flagged `draft: true` in `data.js`)
The four face lines, the four "Try this tomorrow" lines (drafted from Alef's "effective" text) and the UI strings,
in English and Arabic. Everything else on screen is Alef's wording from `math.ts`.

## Dev
`?c=3` starts at challenge 3, `?c=end&xp=75` shows the ending, `?rm=1` forces reduced motion, `?lang=ar|en`.
