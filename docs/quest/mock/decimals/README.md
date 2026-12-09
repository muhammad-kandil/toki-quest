# Every Minute Matters (Grade 5 Maths, decimals Launch): developer notes

The owner's storyboard is `docs/quest/source/decimals-launch.md` (kept word for word). The strings for review are in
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
  - The owner's lines are word for word.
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
Scene timings are on the lesson clock (wall clock 7:30 to 7:40). Between scenes the Alef leaf turns, the clock hand
moves (0, 2, 5, 7, 10) and the sun patch moves (`Pact.sun`).
1. **The Classroom Awaits.**
   - The camera dollies in over three depths: room plate, students and teacher, desk edge.
   - The students settle one by one: a drop, then a squash.
   - The screen powers on with a scan line and the title types in.
   - The camera visits the clock as it sweeps to 7:30, then the ready caption shows.
2. **Spark Student Thinking.**
   - The Market Day bottles fill to 1.82 L and 1.28 L with a slosh, and the labels count up.
   - C (correct): the students turn to each other, think bubbles pop, one student wonders aloud, and the hands rise
     with an overshoot.
   - Other choices: the room dims, a student reacts, the class slumps and yawns, then the player retries (the tried
     option is struck out).
3. **Read the Classroom.**
   - Each student speaks: the bubble's tail grows from the mouth and the words type in. The bubble then becomes a card.
   - Drag (lift, then magnetic pull) or tap a card and then a box. The boxes glow teal.
   - Correct placements lock. Wrong ones return with the hint.
   - On success the notebook rises, the page turns and the three notes write in.
4. **Plan Your Next Move.**
   - The camera pushes in on the teacher's laptop and the screen wakes.
   - The dropdowns unfold like cards.
   - The chosen moves fly onto the Plan clipboard. The video is tagged "Phase 2" (selected, never played) and a
     check stamp lands.
5. **Give Learning a Direction.**
   - Lines are drawn from each action to a purpose (drag or tap-tap).
   - Check locks the right links with a teal pulse. Wrong links fade with the hint.
   - The board writes the learning intention and the success criteria line by line in marker.
6. **Mission Complete.**
   - The leaf turns to 10 minutes and the camera pulls back out of the room.
   - The thin ring draws, and the four checkpoints light in turn along it and in the list.
   - "Ready for Phase 2" and the closing line follow. No confetti.

General motion rules:
- Ambient everywhere: the students breathe out of phase, light bands drift, laptop screens glow, the teacher sways.
- Motion uses only transform, opacity and clip-path.
- A tap settles the running beat.
- Reduced motion turns moves into short fades.
- Horizontal motion is mirrored in Arabic.

## Pedagogy notes (for the pedagogy team; never shown on screen)
- **Challenge 3 options and key are a DRAFT.** The storyboard names the rows but gives no options. On the owner's
  direction, every row offers the same three options:
  - Ask students to explain their comparison
  - Assign the instructional video (Phase 2)
  - Assign the interactive questions

  The key:
  - Explore student reasoning: explain.
  - Address misconceptions: the video, assigned for Phase 2 and not played in the Launch.
  - Check understanding: the interactive questions.
- **Challenge 1:** the bottles are our own drawing of the Market Day moment. Alef's video and screens are not
  embedded or copied. The reactions to A, B and D are team drafts that show why skipping student thinking flattens
  a Launch:
  - A: another video.
  - B: the answer is given away.
  - D: the whole activity at once.
- **Challenge 2 key (storyboard):**
  - "Same digits": digit position misconception.
  - "Hundredths are greater than tenths": place value misconception.
  - "8 tenths is more than 2 tenths": accurate understanding.

## Art (the owner is painting it)
- Expected in `public/quest/art/v2/decimals/girls/` and `.../boys/`:
  - `class-g5.jpg`: 1200x896, the three students.
  - Close-ups at 896x1200: `mariam.jpg`, `huda.jpg`, `noor.jpg` / `ahmed.jpg`, `omar.jpg`, `khalid.jpg`.
  - `board.jpg`.
  - `laptop.jpg`: a blank screen.
- The build lists what has landed (`decart.js`) and the page asks only for those files. Until then it uses the Maths
  paintings.
- When `class-g5.jpg` lands, recalibrate `SCENE` in `data.js`: seats, screen quad, whiteboard quad, clock, laptops
  and sun. No code change is needed.
- When `laptop.jpg` lands, add its screen quad and lay `.dlscr` on it. Until then a laptop is drawn in code over the
  blurred room.
