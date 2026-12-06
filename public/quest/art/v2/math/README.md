# Maths class art, v2 (Venba-inspired bold graphic style)

Chosen by Kandil on 2026-12-06 ("venba style"), replacing the soft storybook look for the v2 build.
All files 896x1200 JPEG, painted in Gemini, no text inside. Reviewed twice by the art director; only approved files are here.

| File | What it is | Use |
|---|---|---|
| `room.jpg` | Base wide. Ms. Sara by the board; front row left to right: Meera, Dana, Alya (centre), Shaikha (glasses); two girls at the back | Establishing shot, neutral room |
| `w1-goal.jpg` | Ms. Sara shows the goal on the board (target and ticks icon), class looks up | C1 effective |
| `w2-lost.jpg` | Class working without knowing why, Alya's hand half up | C1 less effective |
| `w3-boards.jpg` | Mini-whiteboards up, balance icon on the board | C2 effective |
| `w4-explain.jpg` | Two-shot (not a wide): Ms. Sara crouches beside Alya, who explains | C3 effective; cut to it like a close-up |
| `w6-end.jpg` | Golden end of the first ten minutes | Ending |
| `k1-before.jpg` / `k1-after.jpg` | Dana close-up: unsure, then focused | C1 face |
| `k2-before.jpg` / `k2-after.jpg` | Meera close-up: rushed, then proud with her board | C2 face |
| `k3-before.jpg` / `k3-after.jpg` | Alya close-up: puzzled, then "oh!" | C3 face |
| `k4-before.jpg` / `k4-after.jpg` | Shaikha close-up: bored, then absorbed | C4 face |
| `k4-tables.jpg` | Top-down, three group tables | C4 drop targets (top, middle, bottom table) |

Rules for the build:
- Before/after pairs share framing: swap in place with a pop, never cross-fade. k4 tablet changes shade between the pair; cover with the pop.
- Wides share one camera: cut or swap between them freely.
- No old soft-storybook frames (s0 to s17, corridor, campus, lesson-end) on screen next to these; the styles clash. Until corridor and campus are repainted, open on a colour-block title wipe straight into `room.jpg`.
- Palette for UI, taken from the paintings: turmeric #F2B441, coral #EE7B5A, terracotta #B8553A, deep teal #1F4F4D, plum #4A2A52, lilac #B9A3D6, cream #FBF3E4. Cards, panels, stamps and wipes use flat shapes in these colours, with subtle grain.
- Painting recipe and prompts: see `docs/quest/art/cast/CAST_PROFILES.md`, section "v2 style".

## Update 2026-12-06 evening (Kandil's notes)
Kandil: some girls had no eyebrows, one girl had three hands in a wide, the wides looked weaker than the close-ups, and anything on a board must be real writing.
- `w1-goal`, `w2-lost`, `w3-boards`, `w6-end` are now MEDIUM SHOTS (same file names, new pictures). They no longer share a camera with `room.jpg`: cut to them, do not swap in place. `w3-boards`: crop to the top 60% in the engine.
- `k1-before` / `k1-after` repainted with eyebrows.
- `room.jpg` is only a one to two second establishing shot.
- **Real writing, rendered by the game, never painted.** Every board and mini-whiteboard in the paintings is empty on purpose. The game writes on them with a hand-writing style font, in EN or AR, drawn stroke by stroke (clip or stroke-dash reveal), skewed to the board's angle:
  - `w1-goal` big board: the learning intention and success criteria for "Solving One-Step Linear Equations" (team-written, flag as draft).
  - `w3-boards` three mini-whiteboards: the girls' answers to x + 5 = 12 from Alef's evidence (Alya 17, Dana 7; Meera team-written, draft).
  - `w4-explain` Alya's board: 17, then she corrects it to 7 as she explains.
  - Measure each board rectangle from the image and store it as percentages beside the file name.

## Update 2026-12-06 night: consistency pass (supersedes the tables above where they differ)
Kandil found the girls looked different between close-ups and group shots. Every group shot was repainted with the girls' close-ups attached as references, skin tone corrected in code where needed, and each girl compared across all her frames by the art director.
- **Removed:** `room.jpg` (the game opens straight on `w1-goal`, Ms. Sara at the board) and `k4-tables.jpg` (C4 tables are drawn as flat UI shapes in the palette).
- `w2-lost.jpg` is now Alya alone raising her hand: pair it with Alef's recovery line "What are we expected to learn today?".
- `w3-boards.jpg`: Meera, Alya, Dana, all smiling, boards empty for real writing.
- `w6-end.jpg`: Shaikha, Meera, Ms. Sara.
- `k1` (Dana) and `k2` (Meera) pairs repainted; Meera now has eyebrows.
