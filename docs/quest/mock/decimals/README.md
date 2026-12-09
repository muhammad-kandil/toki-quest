# Every Minute Matters (Grade 5 Maths, decimals Launch): developer notes

The owner's storyboard is `docs/quest/source/decimals-launch.md` (kept word for word). The official storyboard's
overrides are listed at its end and win where the two differ. The strings for review are in
`docs/quest/drafts/decimals-strings.md`.

## How it is built
- The page is `public/play/decimals/` (served at `/toki-quest/play/decimals/`). Build it with
  `npm run build:decimals`, which runs `tools/quest/build-decimals.mjs`.
- The opening reuses the shared Maths v2 engine: the courtyard, karak table, wing lanyard, corridor, door, leaf turn
  and sun. `audio.js`, `pact.js`, `style.css` and `fonts/` are copied from `docs/quest/mock/v2/` and never edited.
  This folder's `style.css` is appended after the engine's.
- Files here:
  - `data.js`: strings (EN/AR, by wing), answer keys, cast, scene coordinates.
  - `cls.js`: the wing, shared with Maths.
  - `game.js`: the flow and the motion.
- Checks: `node tools/quest/check-decimals.mjs` runs inside `npm run ci:quest`. It checks:
  - English and Arabic exist for both wings.
  - The owner's lines are word for word, including the official C3 rows, options and key, and the C4 order.
  - C3 carries no draft flag, and `MEDIA.marketDayVideo` is null or an https URL (never a file in the repo).
  - The screen rules: titles 2-5 words, prompts under 10, options under 7, feedback one sentence.
  - Arabic uses Western digits and every Arabic line is flagged for review.
  - Every answer key points at a real id.
- Test jumps:
  - `?c=1`..`?c=4` and `?c=end` start in the room at that point.
  - `?intro=1` always plays the full opening.
  - `?class=f|m` picks the wing.
  - `?lang=en|ar` picks the language.
  - `?rm=1` forces reduced motion.

## Flow and motion
Scene timings are on the lesson clock (wall clock 7:30 to 7:40). The clock is the simulated ten minutes, not a
countdown: during a challenge it creeps on through that challenge's slot and stops short of the next. Between scenes
the Alef leaf turns, the clock hand moves (0, 2, 5, 7, 10) and the sun patch moves (`Pact.sun`). The official timing
guide (intro 30 s, C1 90 s, C2-C4 120 s each, closing 30 s) is the feel to aim for; the player sets the pace.
1. **The Classroom Awaits.**
   - The camera dollies in over three depths: room plate, students and teacher, desk edge.
   - The students settle one by one: a drop, then a squash.
   - The screen powers on with a scan line and the title types in.
   - The camera visits the clock as it sweeps to 7:30, then the ready caption shows.
2. **Spark Student Thinking.**
   - Market Day on the smart screen: two orange-juice jugs on a market table fill to 1.82 and 1.28 Liters with a
     slosh, and the labels count up. If `MEDIA.marketDayVideo` holds an Alef-hosted URL, that video plays instead.
   - C (correct): the teacher writes "1.82 ? 1.28" on the wall board, the students turn to each other, then two
     close-ups: the "hundredths" student thinks (two thought bubbles), the "same digits" student wonders aloud
     (bubble from the mouth). Back in the room the hands rise with an overshoot. "Prior knowledge activated!"
   - Other choices: the room dims, a student reacts, the class slumps and yawns, "Reveal student thinking first.",
     then the player retries (the tried option is struck out).
   - Other choices: the room dims, a student reacts, the class slumps and yawns, then the player retries (the tried
     option is struck out).
3. **Read the Classroom.**
   - Each student speaks in close-up (a crossfade with a slow push-in that keeps the mouth still): the bubble's
     tail grows from the mouth and the words type in. The bubble then becomes a card.
   - Drag (lift, then magnetic pull) or tap a card and then a box. The boxes glow teal.
   - Correct placements lock. Wrong ones return with the hint.
   - On success the notebook rises, the page turns and the three notes write in.
4. **Plan Your Next Move.**
   - The room glides towards the teacher and dissolves into her desk (`laptop.jpg`, shared by both wings): the
     karak steams, the camera pushes in to the laptop and the screen wakes on our own NCLE page: the instructional
     video "Same Digit, Different Value" and the interactive questions "Decimal's Value" (number line).
   - The dropdowns unfold like cards, three official options per row. A move that uses a resource lights its card.
   - On success the video is tagged "Phase 2" (selected, never played), the questions get a tick, the camera goes
     down to the clipboard and the chosen moves fly onto its Plan; a check stamp lands.
5. **Give Learning a Direction.**
   - Lines are drawn from each action to a purpose (drag or tap-tap).
   - Check locks the right links with a teal pulse. Wrong links fade with the hint.
   - The purposes are listed in the official order, with the caption "Give the learning a clear direction."
   - The smart screen turns to its whiteboard page and writes the learning intention and the success criteria
     line by line in marker.
6. **Mission Complete.**
   - The leaf turns to 10 minutes and the camera pulls back out of the room.
   - The thin ring draws, and four stars, one per challenge, pop in along it with the four checkpoints. It ends
     before Phase 2 begins.
   - "Ready for Phase 2" and the closing line follow. No confetti.

General motion rules:
- Ambient everywhere: the students breathe out of phase, light bands drift, laptop screens glow, the teacher sways.
- Motion uses only transform, opacity and clip-path.
- A tap settles the running beat.
- Reduced motion turns moves into short fades.
- Horizontal motion is mirrored in Arabic.

## Pedagogy notes (for the pedagogy team; never shown on screen)
- **Challenge 3 is official** (rows, options and key from the official storyboard; no draft flag).
- **Challenge 1:** the jugs are our own drawing of the Market Day moment. Alef's video and screens are not embedded
  or copied. The reactions to A, B and D are team drafts that show why skipping student thinking flattens a Launch:
  - A: another video.
  - B: the answer is given away.
  - D: the whole activity at once.
- **Challenge 2 key (storyboard):**
  - "Same digits": digit position misconception.
  - "Hundredths are greater than tenths": place value misconception.
  - "8 tenths is more than 2 tenths": accurate understanding.

## Art (the owner's set, Nano Banana)
- `public/quest/art/v2/decimals/{girls,boys}/class-g5.jpg`: 1200x896, the same room and camera in both. Seats (the
  same in both): front desk on the right = accurate, middle = "same digits", back by the window = "hundredths".
  The blank whiteboard (left wall) gets the date and the C1 question in marker; the dark smart screen gets Market
  Day and, in C4, the learning intention and success criteria. The wall clock is ours (drawn in code).
- Close-ups 896x1200: `cu-mariam.jpg`, `cu-huda.jpg`, `cu-noor.jpg` / `cu-khalid.jpg`, `cu-ahmed.jpg`, `cu-omar.jpg`
  (explaining, pointing, thinking). Their face and mouth points are in `SCENE.cu`.
- `public/quest/art/v2/decimals/laptop.jpg`: 896x1200, both wings. `SCENE.lapScr` (the blank screen),
  `SCENE.lapClip` (the clipboard's paper, which runs off the right edge) and `SCENE.steam` (above the karak).
- The build lists what has landed (`decart.js`) and the page asks only for those files.
- All coordinates are image px in `SCENE` (`data.js`). No text is drawn into the paintings; the game renders it.
