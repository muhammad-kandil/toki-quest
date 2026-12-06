# Milestone 1 vision: decide in the room (Maths, Ms. Sara)

Gate 1 brief, 2026-12-06. Mock (gate 2): `docs/quest/mock/m1/index.html`. Nothing is built until Kandil approves the mock.

## What the player feels and does
The teacher stays inside Ms. Sara's classroom the whole time. They watch a girl get it wrong, decide
what Ms. Sara does by touching things in the room, and then watch the class react. No screen looks
like a test paper. Alef's questions, options and answers are unchanged.

## The three moments in the mock
1. **C3, Uncover the Misconception.** Alef's sentence ("Ms. Sara should use … to encourage students to …")
   sits over the ceiling with two gaps. First gap: the camera holds on Ms. Sara and her three options rise as
   her bubbles; picking one changes her pose at once. Second gap: the camera pans to the girls and their three
   options rise. A gold phrase can be tapped to change it. "Ms. Sara does it" plays the result in the room.
2. **Classroom moment.** Ms. Sara writes 12 = x + 5. Alya says the doc's line out loud in her own bubble.
   The two doc options rise as Ms. Sara's bubbles. The good one is played on the board (the sides swap).
3. **C4, Every Student Matters.** Three portraits sit on the girls' heads, each tagged with Alef's group text.
   The player drags each girl to one of Alef's three responses (or taps the girl, then the step).
   The result visits each girl: Ms. Sara kneels by Alya, Dana and Shaikha each react differently.

## How the design was chosen (design-arena, text only)
Brief: feel like running a class, not filling a form; touch the room; Alef's content fixed.

**C3 (6 candidates):** A sentence built from bubbles in the room · B tap a student, then pick Ms. Sara's quoted
words · C swipe cards · D tap Alya's whiteboard to "press" the evidence · E the two drop-downs (today) ·
F every option plays a short preview of the room.
B rewrites Alef's options as quotes, so it fails on faithfulness. C and E are still forms. F gives the answer away.
**Winner A**, with F's preview kept for Ms. Sara's pose only, and D's ring on whoever the gap is about.
Risk: it is still two taps on lists; the life comes from the camera and the pose change.

**C4 (6 candidates):** A drag the girls to the steps · B drag the steps onto the girls · C visit each girl and
pick her step · D move girls between labelled tables · E tap-to-pair list (today) · F Ms. Sara hands out tablets.
B hides the girls under a thumb-sized text card. C turns one match into three quizzes. D and F need new art.
**Winner A**, with E's tap-tap kept as the accessible path and C's visit used for the result.
Risk: on a phone one girl stands for a group, and only three girls fit in frame (Meera is off screen).

**Classroom moment (3):** student speaks in the room (winner) · narrator caption · portrait cut-in.

## Covered by the mock, against the eight fixes in STATE.md
| Fix | In the mock |
|---|---|
| 1. Decisions feel like a form | C3 and C4 as above |
| 2. Branch moment is a text card | A student says it; the board shows it |
| 3. C4 shows initials | Portraits cut from the painting |
| 4. Ring misses Ms. Sara | Ring is placed from her head in the live camera |
| 6. Good choices look the same | Three different pay-offs: lit board, swapped equation, a visit to each girl; small reaction marks |
| 7. Sound | Placeholder synth only (bell, bubble pop, chimes), with a mute button |
| 8. Prompts read like a test | Scene line leads; "Alef's wording" opens the doc prompt |

## Not in the mock
- **5. New Ms. Sara poses** (walking, writing on the board, kneeling by a desk). They need Gemini on
  Kandil's laptop. The mock reuses the twelve existing paintings.
- **Real sound.** Freesound needs a login to download, so Kandil has to fetch the CC0 files or sign in himself.
- Arabic. The mock is English only, like the approved one. Team-written lines are drafts for Hessa.
- C1 and C2 are unchanged from the current build.

## Known weak spots (CEO playthrough at 390×844 and 360×640)
- In C4 Dana sits at the left edge of the frame, so her portrait partly covers her. On a 360×640 phone her tag touches the first step card.
- "I can already do these…" and the other miss lines are team-written and need a natural-dialogue pass in Arabic.
- The synth sounds are stand-ins, not the target quality.

## Full mock (2026-12-06, second pass): `docs/quest/mock/full/`
The first mock was not approved: Kandil asked for a full one. This one runs start to results, C1 to C4 plus the classroom moment, in English and Arabic.
- **Motion:** 17 painted states as masked cross-fades over `s0`. Ms. Sara steps to the board (s12), writes (s13, s14, text appears at her marker), kneels by Alya (s15), Alya gets it (s16). GSAP camera, living patches (breathing, nods, listeners turn to the speaker), window light and dust.
- **Sound:** the repo's CC0 files only, inlined and decoded by WebAudio after the first tap.
- **Arabic:** toggle and full RTL; team lines went through natural-dialogue and the arabic-editor. Still drafts for a native reviewer.
- **Fixed:** Dana's portrait (group tokens), 360 px width, Meera in frame (letterbox wide shot in C4).
- **Rebuild assets:** `python3 docs/quest/mock/full/build.py` from the repo root. Test hooks: `?lang=ar`, `?at=c2|c3|moment|c4|results`, `#fast`.
- **CEO playthrough:** 390x844 and 360x640, EN and AR, effective and less-effective paths with every recovery, no errors. Score 8/10.
- **Honest limits:** poses cross-fade (no in-between drawings); sound was not heard, only wired; no real phone or Telegram test; Google fonts not checked in the sandbox; the playtest-lead has not scored it.

## Full mock, third pass (2026-12-06): approved frames and the recon recommendations
- **Frames are data.** `build.py` finds every `sN-*.jpg` in the scene folder; `motion.js` lists the frames per motion (`toBoard`, `write`, `toAlya`, `gotIt`) and the head positions of new frames. Swapping or adding a frame is a file drop, a rebuild and an edit to `motion.js`.
- **Final Maths art:** s12 to s17 from main (6bbcb58). The s14 to s15 jump is covered by a camera move and a slower fade.
- **Recon (docs/studio/recon/florence-duolingo.md), all eight applied:** 1 moves rise from Ms. Sara and one tap plays them; 2 C2 steps are dragged (or tapped) onto the board with a rising note; 3 C3 assembles Ms. Sara's bubble from Alef's phrases and she acts when it is complete; 4 in C4 the girl reacts on the drop; 5 one signature reaction per girl (Alya bounce, Dana slow nod, Shaikha lean, Meera shy tilt); 6 blur-and-dim focus with a push-in replaces the ring; 7 cross-fades, drift, breathing, warm/dim grading; 8 ambience bed, one sampled note for Ms. Sara and one for the class, a played closing scene, one celebration, next-class tease, no streak.
- **Limits:** the two "instruments" are repo samples (`device-chime`, `glass-clink`) played at pitch, not real instrument recordings; Alef's C3 sentence is third person, so the bubble holds the plan and Ms. Sara then speaks a team line; sound still not heard; no real phone test; playtest-lead has not scored it. CEO score 8/10.

## Design sign-off rule (Kandil, 2026-12-06)
Nothing that changes the design goes into the mock without a director's sign-off recorded here: who decided, why, and what was rejected.
- **Approved and in the mock:** the approved frames s12 to s17 and the eight recon recommendations (third pass above).
- **Proposals awaiting the game designer and art director, NOT in the mock:** (a) vector animation in code for non-character motion (XP burst, celebration, title reveal, badge and button feedback); (b) one accent colour flooding in on pay-offs, with a muted less-effective path; (c) the seven Florence gameplay-frame points in `docs/studio/recon/florence-duolingo.md`.
- (a) and (b) were applied and published for a short time on 2026-12-06 (commit f1e6cfd), then reverted on Kandil's process correction. (c) was coded but never committed or published. The mock is back at the third pass (commit 845ccc6).

### Sign-off log
| Date | Change | Decided by | Why | Rejected |
|---|---|---|---|---|
| 2026-12-06 | 1. No HUD during scenes: 44 px dark-glass home circle, four 6 px pips at 60%, 40 px glass chevron 200 ms after a line ends. XP per challenge (25), counted up on the result card in #E9B949 over 1.2 s. Readiness keeps "Simulated". | Game designer + art director | The class is the screen; a score in view turns it into a test | Persistent XP pill, progress pill, "Tap to skip" text |
| 2026-12-06 | 2. C3: the teacher fills Ms. Sara's light-glass bubble with Alef's phrases verbatim; two sky wells, lilac-paper chips, 260 ms back.out(1.6). Tested at 390 px in Arabic RTL. | same | Alef's wording stays exact and the act is hers | Dashed wireframe bubble |
| 2026-12-06 | 3. Background chatter: wordless light-glass bubbles with glyphs (…, ?, =, x), 70%, two at once at most, 150 ms stagger. Evidence lines stay worded and named. | same | Life without fake dialogue | One colour per girl |
| 2026-12-06 | 4. Alef's challenge title as a 1.6 s lower third over the live scene. | same | Never leave the room | A separate chapter card |
| 2026-12-06 | 5. Quiet pause: 0.8 s at most, once per challenge at most, skippable, off in reduced motion (used once, after the C3 decision). | same | A breath, not a stall | Longer stills |
| 2026-12-06 | 6. Plain choices are Ms. Sara's moves in Alef's exact wording; press-and-release selection. | same | A mis-tap must not cost 25 XP | Rewriting options as spoken lines; instant tap |
| 2026-12-06 | 7. Non-character motion: GSAP on DOM/SVG only. | same | Weight and consistency | Lottie, outlined icons, line confetti |
| 2026-12-06 | 8. Pay-off light: radial #FFF4D6 soft-light 0 to .45 over 700 ms on Alya's head, brightness 1 to 1.06. Less-effective path gets no heavier; the girls' reactions carry it. | same | One accent, only on pay-offs | Desaturating the less-effective path |
| 2026-12-06 | 9. Full-bleed painting stays. | same | The painting is the game | Framed scene panel with a touch sheet |
| 2026-12-06 | 10. Idle life limits: drift 1.00 to 1.03 over 14 s, at most 1.5% translate; window light .25 to .35 over 8 s; breathing 1.000 to 1.008 inside figure masks, two figures at most; all idle stops in cross-fades and reduced motion. | same | Alive, never swimming | Whole-painting breathing, head sway |
| 2026-12-06 | 11. 85 to 120 s per challenge is a target, never a visible timer; save after every challenge. | same | Pace is ours to keep, not the player's to watch | On-screen timer |
| 2026-12-06 | 12. Ending: one celebration that includes the title moment at 75 XP or more; no streak; next class teased only if it has a date. | same | One earned moment | Streak counter, undated tease |
| 2026-12-06 | A. Scoring: the first decision sets a challenge's 25 XP; recovery is always offered and played, unscored; replaying the mission can raise the best score. | Kandil, on the designer's recommendation | Matches Alef's doc ("Each correct challenge earns 25 XP"; "Incorrect choice: offer recovery") and keeps the title meaningful | XP for recovery |
| 2026-12-06 | B. Takeaway: one "try this tomorrow" line per challenge, from Alef's own tool and wording, as a played recap. Lines by content-lead through natural-dialogue, EN/AR, draft. | Kandil, on the directors' recommendation | Practical value the teacher can use the next day | A score table |
| 2026-12-06 | C. Reason to return: the campus remembers (lit door, a girl greets by what happened last time, untried moves are marked). | Kandil, on the directors' recommendation | Return for the class, not for points | Streaks, daily nudges |
| 2026-12-06 | Place paintings corridor-door, lesson-end, campus-map used under the rules in `public/quest/art/places/README.md`. | Art director | Her binding usage rules | Cover-cropping or panning the campus; repainting warmth |

### Where the mock departs from the letter of the list (for the directors)
- The home circle follows the reading direction (top-right in Arabic). It reloads to the campus, which resumes from the last saved challenge.
- Language and sound buttons appear only at decisions and cards, not while a scene plays.
- Plain choices still rise from Ms. Sara into the lower part of the painting; they are not placed between the characters.
- Pace has not been timed against the 85 to 120 s target.
- The C3 helper line ("Build Ms. Sara's move from Alef's phrases") from the third pass is still shown.

## CEO playthrough fixes and the board rule (2026-12-06)
CEO played the published mock: 7/10, below the gate. Fixed in `docs/quest/mock/full/` (decided by the CEO; Kandil added items 8 to 10 and the board rule from his own screenshot):
- Corridor is seen: 0.7 s hold, 1.9 s push, door sound, 0.8 s cross-fade.
- Decision screens dim the room less; C4 frames the three groups above the slots.
- C1 and the classroom moment: options rise from Ms. Sara one at a time (120 ms) and preview her pose on press.
- Walks use two frames each (s12 then s13 to the board, s15 then s16 to Alya) with a camera follow.
- Clipboard report: no copy or clipboard call exists in the mock or in GSAP; copy, cut, drag and select are now blocked at document level. Not reproduced here.
- Campus sheet is anchored to the bottom. Alya's "22... not 12!" lead-in stays (content-lead: clear, keeps Alef's line intact).
- Layout fits 320x568 and up: sized from the visual viewport, compact under 700 px tall, lists scroll inside themselves with the confirm pinned.
- **Board rule (Kandil):** everything the game writes on the board sits inside the painted blackboard rect for the current state and camera, clipped to it, shrunk to fit, with no panel, border or shadow, and never over a person. The four C2 steps are written on the board itself (rect 426,517,190,104) with the camera framing the board under the question and Ms. Sara beside it. While ordering, Ms. Sara previews with s14, s8, s2 and s3 (the frames that leave that rect clear); s10 and s9 still play in the lesson itself. Board writing hides whenever a speech bubble, the C3 bubble or a group tag would cover it. Rejected: a floating step panel; short labels in place of Alef's wording.
- Checked by script at 488x753, 390x844, 360x640 and 320x568, EN and AR, both paths: nothing clipped, no board text over a head. At 320 wide the board text is about 10 to 11 px.

## Audio decision for Maths (2026-12-06)
Who: sound designer and game designer consulted, CEO decided. Why: in C3 the player authors Ms. Sara's words, so a recorded voice would make them someone else's. Rejected: spoken dialogue in Maths.
- **Voice:** no spoken dialogue. Wordless voiced reactions only: opening (murmur settling as she steps forward), C1 (a thinking "hmm"), C2 (a small "oh" on the last correct step), C3 (the class answering together after the assembled line), C4 (each girl's own reaction on her drop), pay-off (Alya's "oh!" with the warm light), closing (cheer and the bell).
- **Rule:** sound never gates progress; every reaction is under 1.2 s, plays over the motion, and a tap cuts it. Captions always on; no information in audio only.
- **Music map:** campus = music/map; corridor = amb/corridor alone; class = amb/class-working + music/thoughtful; decision = music/serious; pay-off = level-complete stinger then music/warm; results = world-complete then title. Levels: music 0.18, ambience 0.10, SFX 0.5. Cross-fade 1.2 s, in 1.5 s, out 0.8 s; loop points from `public/audio/music/loops.json`. Not used: amb/staffroom, amb/playground.
- **UX:** one Sound button, 0.2 s ramp, aria-pressed, choice kept in localStorage (try/catch); audio suspends when the page is hidden; silent looping clip unlocks iPhones on silent.
- **In the mock:** all of the above is wired (`engine.js` sound section, `build.py`; beds and music load after the first tap from `music.js`). The "hmm" and "oh" are rendered with tools/audio's English Kokoro voice, pitched up (`docs/quest/mock/full/react/`).
- **Departures and open points:** (1) the C2 "oh" plays in the lesson play-out, when Ms. Sara spots the gap, not while the player is ordering, so sound cannot give away the answer before the plan is run; (2) we own no laughter recording, so the closing uses kids-cheer-soft with the bell; (3) amb/bell: by measurement the file is one continuous 5.8 s ring, so the game plays only its first 1.4 s with a fade; (4) nobody has heard any of this yet: it was built in a session with no audio output, so levels, the reactions and the bell need a human ear before the build.
- **Separate trial:** `docs/quest/audio-trial/` holds sample spoken lines for judging later; they are not in the game. English is rendered; Arabic is blocked here (model host not reachable).

## Playtest-lead score after the fixes (2026-12-06): 7/10, gate not passed
Played at real speed at 390x844 (effective EN, less-effective AR with every recovery), C2 also at 488x753 and 360x640. No errors, nothing clipped. Sections: corridor 7.5, C1 7.5, C2 6.5, C3 6, classroom moment 8, C4 8, results 6.5, campus return 7.5. Sound not judged (no audio in the session).
Top problems, in order of cost. Items marked (D) change the design and need the directors' sign-off before anyone applies them:
1. (D) Weak-path results make a giant "0 / 100 XP" the hero after every recovery was played, over the same happy room as a 100 XP run.
2. (D) C3 reads as a form: three stacked panels, Ms. Sara's bubble covers her own head and speaks of her in the third person.
3. (D) Every beat ends in a white result card with Readiness and "Simulated"; the weak path gets two per challenge and the hint gives the answer.
4. C2: the steps show twice (small on the board, again in the list); at 360x640 the room is a 230 px strip; Alya looks anxious (s3) before anything has happened; the wrong order plays out on the same "17" image as the right one.
5. Motion: walks are dissolves with a doubled Ms. Sara; Alya's whiteboard pops up, down, up; the board flips from blackboard to lit screen.
Also: the AR recovery card uses the masculine dual for two girls; the first-run campus sheet has about 180 px of empty space; on replay the "tried" dot gives away the right answer after a perfect run.

## CEO second playthrough: fixes (2026-12-06)
Decided by the CEO from his own weaker-path run of the published build.
- **Resume (blocker):** a reload in the middle of a mission, and Continue on the campus, now cut straight to the saved decision: no campus, no corridor, no replayed lead-in. C1 is saved from the moment the class starts; steps already placed in C2 are kept; the language is kept. Republishing still makes the viewer reload open pages (the host does this; a page cannot refuse it), so the rule for us is: batch changes and republish as rarely as possible.
- **C2 wrong order (major):** the less-effective play-out now plays the four steps in the order the player chose, with Alef's wording as the caption for each, then the room shows it is not working (s7, puzzled, no boards up). About 20 s at reading speed, every beat skippable. Rejected: reusing the boards-up picture.
- **C2 hint (major):** "Present, think and respond, discuss, then identify gaps" is Alef's and is the answer, so it now shows only on the card after the retry. Open for the directors: the hints on C1, C3 and C4 cards still show before the retry.
- Board list keeps 12 px clear of Alya's shayla (rect 426,517,190,97). Ordering previews use only frames where Alya's whiteboard is white (s14, s0, s2). The C2 retry is labelled "Recovery · no XP" like C1's.
- Earlier the same day (playtest items 4 and 5): a placed C2 step leaves the list and lives on the board only, with "Undo last step"; when Ms. Sara changes place between frames the game cuts under a 0.3 s blur and never blends, so there is never a second Ms. Sara.

## CEO eye-check of the QA sheets: overlap rules (2026-12-06)
Decided by the CEO from six contact sheets. These are now engine rules, not per-beat fixes:
- A speech bubble never covers any face, a raised hand, a held-up whiteboard, the home button or the question panel. It keeps its spot while that is clear and otherwise takes the nearest clear spot, tail still to the speaker. Raised hands and boards are data per painting (`HANDS` in engine.js: s1, s9, s17).
- C4 group tags sit side by side without overlapping each other and move above any face that is not their own group's, Ms. Sara's included.
- A camera framing that names people keeps the head and shoulders of everyone named in frame at every width; the C3 recap frames Ms. Sara and Alya together.
- First-visit campus sheet hugs its content; the "already tried" mark is a labelled tick.
