# Reference recon: Florence, Duolingo, visual-novel staging (2026-12-06)

Public sources only (articles and interviews; no gameplay video watched, no code read).

## Florence (primary)
- The gesture is the action: rub to brush teeth, unpack boxes, shake Polaroids. Nothing is picked from a list.
- Speech is assembled: jigsaw pieces form a speech bubble; puzzles get easier as the dates go well, bubbles turn sharp in arguments.
- A mechanic returns with a twist (unpacking later becomes packing).
- Little animation on purpose; mood comes from colour and music.
- Music is the voice: piano is Florence, cello is Krish.
- 20 short chapters, 30 to 40 minutes in total, so about 2 minutes each.
- Unverified: how chapters end, per-piece sounds, frame counts, absence of fail states.

## Duolingo
- One tap to start; sessions of 3 to 5 minutes.
- Right: green banner, positive sound, Continue. Wrong: soft banner showing the right answer, gentle sound, progress still advances.
- Characters react in character to correct answers.
- An animation closes the session, bigger on milestones, with a share card.
- Duolingo itself says a rigid streak can backfire. We take the celebration and leave the loss-aversion.

## Visual-novel staging (Of Sense and Soul devlog)
- Speaker brightens, others dim.
- Body tweens on still figures: bounce for surprise, lean in to whisper, stretch when laughing.
- Push in on a figure while the background blurs and darkens.
- Hard cuts for tension, quick pans for banter. Skip mouth flaps on detailed faces.

## What we take for Maths, Milestone 1
1. MCQ: choices are Ms. Sara's possible moves, rising from her. A tap plays the move at once, no confirm step.
2. Drag-order (C2): drag the steps onto the board in the room; each drop lands with a rising note.
3. Sentence gaps (C3): the player assembles Ms. Sara's speech bubble from Alef's exact phrases; when complete she says it.
4. Matching (C4): drag each girl's portrait to her next step; on the drop that girl reacts in the scene.
5. Give each student one signature reaction (bounce, lean, slow nod) and rotate them.
6. Focus: dim the class and push in on the decider with background blur instead of a ring. Reduced motion uses a cut.
7. Alive on few frames: painted poses cross-faded, slow camera drift, breathing scale, mood colour grading.
8. Sound and ending: ambience bed, one instrument for Ms. Sara and one for the class, gentle wrong sound; end on a played closing scene and one celebration, tease the next class, no streak counter.

## Sources
- https://gamedeveloper.com/audio/designing-i-florence-i-to-convey-the-ineffable-feeling-of-being-in-love
- https://gamedeveloper.com/design/moments-from-florence
- https://www.milanote.com/the-work/lead-designer-of-monument-valley-deconstructs-his-latest-game-florence
- https://www.wshu.org/culture/2018-06-21/kevin-penkins-intimate-conversational-soundtrack-for-florence
- https://blakecrosley.com/guides/design/duolingo
- https://developer.apple.com/news/?id=jhkvppla
- https://blog.duolingo.com/how-duolingo-streak-builds-habit
- https://forsythiaproductions.itch.io/of-sense-and-soul/devlog/480454/sprites-camera-action-vn-cinematography-in-of-sense-and-soul

## Gameplay frames (Florence, 2026-12-06)
Eight frames of a full playthrough video (frames only, no sound, about the first 14 minutes).
1. **No HUD during play.** Only a tiny home icon top-right and one small next arrow bottom-right. No score, XP or progress bar.
2. **Layout.** The scene sits in a framed panel with generous empty space; the thing you touch sits below it in the thumb zone.
3. **Chapter cards.** Each chapter opens on a clean card ("chapter 4. crash") with one small illustration. Pace is about 85 seconds per chapter (chapter 4 at 5:30, chapter 10 at 13:40).
4. **The speech puzzle.** An empty dashed bubble outline with visible slots at the bottom, filled with pieces. The other person's bubbles are plain colour blobs with no words, one colour per speaker.
5. **Plain choices** (the phone call with her mother) are two in-character lines placed between the two characters' panels, not a list under a question.
6. **One tiny new way to touch per chapter** (collage from shapes, shaking a photo).
7. **Quiet beats.** A still frame of her at a table where nothing happens for a moment.

**Status:** proposals only. Not applied to the mock. The game designer and art director are reviewing them; only a signed-off list recorded in `docs/quest/M1_VISION.md` gets built.
