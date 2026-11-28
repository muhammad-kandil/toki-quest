# Studio decisions after the design review (director, 2026-11-29)

Inputs: PRODUCT_REVIEW.md (Noor), ART_DIRECTION_REVIEW.md + layout/LAYOUT_REVIEW.md (Layla),
GAME_DESIGN_REVIEW.md (Yousef). Alef's scenario and content stay as written; these are
game-design, graphic and art decisions, made by the studio.

## Art
- **Painted Storybook**, cinematic and premium. **No flat art, no flat fallback** (client: "No flat... the game has to be sexy").
- Scene takes ~55–60 % of the phone, edge to edge; never a 2:1 strip. Premium UI system by Layla (docs/design/premium/).
- Art made in the Gemini app from Layla's ART_BRIEF; consistent cast; no text in images; no Toki in the teacher game.

## Session and pacing (target 6–8 minutes)
- Opening film auto-plays, tap to advance, skippable; after the first session it is replaced by a short **"Next morning"** beat: yesterday's plan pinned on the board, the student who still needs help highlighted.
- L01 hub: the three students + **one rotating object** per session (board / laptop / bookshelf); the laptop planning puzzle is optional.
- Arc **1 / 2 / 1 + E05 Tomorrow's Plan** (+ at most one random event per session). Fewer scenarios per session = more variety across replays; no scenario or line is cut.
- Remove the empty "Start Playing" card between opening and hub.

## Feel
- **The class reacts**: every decision plays a short in-scene moment first (student pose/expression, a speech bubble, ring update), then text.
- **Haptics** via Telegram HapticFeedback (selection on taps, impact on decisions, notification on discoveries/endings); optional sound by Rashid.
- **Detective play**: choices unlock after the first clue; the student's evidence profile of the day is named on the card so randomness reads as character.
- Tool discovery is a moment ("aha" card with motion + haptic), not a list item.

## Progression and rewards
- **Notebook** is the main progress view: each student's arc across sessions, paths, endings.
- **Term Pass** moves on meaningful firsts (first time a tool is used well, a new ending, a new evidence path, a Try-it-Monday marked done). **Alef tools are never Term Pass rewards** — they come from play only (Alef rule).
- **Shop** (client wants it): Ms. Mariam outfits, classroom decor, and **information power-ups only** — Rewind (shows the abandoned branch, then lets you re-choose), Second look, Parent call. Cut Extra 5 minutes and Teaching assistant (they buy outcomes). No Toki items.
- XP stays modest on the end card with "not a score of your teaching".

## Fix list from reviews
"Before the bell" on mid-lesson scenes; "2 of 1 clues"; "Grade 7 · Math"; certificate counts 0 and old title; Community empty state; all LAYOUT_REVIEW majors.
