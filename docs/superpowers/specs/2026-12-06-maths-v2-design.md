# Maths class v2: design (2026-12-06)

**Owner decision (Kandil, 16:46):** "create the perfect math class, no problem to start over. I want wow tomorrow, I'm testing with the team." This is the go-ahead to build. Deadline: a link his team can open on their phones on the morning of 2026-12-07 (Dubai).

**Why v2.** Kandil played the full mock and said "I don't feel the wow factor at all." Diagnosis: one wide view, faces about 40 px tall, tap then watch, a white result card after every beat, flat cross-fades.

**How this was decided.** Three evidence reports (players, rewards, teachers; every claim from a fetched page), then a three-person panel voted citing only that evidence. Sources and votes: `docs/studio/recon/2026-12-06-v2-evidence.md`.

## What does not change
- Alef's content, verbatim, from `src/quest/data/missions/math.ts`: four challenges, 25 XP each, readiness meter, "Purposeful Launch" at 75+ else "Developing Practice", recoveries. EN and AR.
- Painted look, Ms. Sara and the six girls, approved frames s0 to s17, corridor, campus, lesson-end.
- Zero money. No new libraries beyond GSAP. No streaks, no leaderboards, no individual reporting.
- Never: floating character busts, quiz-with-a-picture layout, anything static (all rejected by Kandil before).

## The loop, same for every challenge (about 90 seconds)
1. **Face.** Hard cut to a full-screen close-up painting of one student. One short line of situation. The teacher should think "I know this girl."
2. **Hands.** The task, done with fingers. A different verb in each challenge, each used once.
3. **Room.** Cut wide. The room plays out what was chosen, using the approved frames.
4. **Face again.** Cut back to the same student, changed. This is the pay-off, not a card.
5. **Tomorrow.** One line slides in under her: "Try this tomorrow: ...". XP lands as a small ink stamp in the corner (+25) and the readiness meter moves. No white result card. Tap to go on.

Wrong choice: steps 3 and 4 still play, showing what goes wrong (Alef's "less effective" text, then the recovery scene from the content). Then "Rewind" takes the player back to step 2. Nothing is locked; XP follows Alef's rule.

## The four tasks
| | Alef kind | Verb | How |
|---|---|---|---|
| C1 | MCQ | **Deal a card** | Four cards fan out at the bottom like a hand. Drag one up onto the room (or tap, then tap "Play"). The card flips and the room does it. |
| C2 | Order | **Arrange the panels** | Four comic panels, each a crop of a real frame with Alef's step text. Drag to reorder, press Play, and the room runs the panels in that order. A wrong order plays until the first step that is out of place, stumbles, and offers Rewind. |
| C3 | Two gaps | **Finish her sentence** | Ms. Sara's speech bubble with two holes. Bubble-shaped pieces sit below; drag a piece into each hole, it snaps, and she says the line. |
| C4 | Match | **Hand it out** | Top-down view of three group tables (Alef has three groups and three responses). Drag each response onto the right table; it lands with a soft thud and a girl's hand takes it. |

Every drag also works as tap-to-pick then tap-to-place (accessibility, and safety inside Telegram). Call `Telegram.WebApp.disableVerticalSwipes()` when available and set `touch-action: none` on draggables.

## Opening and ending
- **Opening (15 seconds, no tutorial):** campus, corridor push to the door (existing art), door opens, bell, cut to the first face. The privacy line sits on the first screen: "Nothing about you is reported. This is practice."
- **Ending:** the lesson-end painting as a class photo, warmer the better the session went. Over it: the title and XP total (Alef requires them), then the four "try this tomorrow" lines as one card with a Copy button, and "Play again to see the other paths" showing how many of the wrong-path scenes the player has seen (e.g. 1 of 4).
- **Return hook:** the next door on the campus glows "Opens soon". No dates, no reminders.

## Camera and motion (where the wow comes from)
- Cuts, not cross-fades: face, hands, room, face. A cut lands on a sound.
- Every close-up has a slow push-in (scale 1.00 to 1.06 over the hold) and a 2-layer parallax where the art allows.
- Wide shots drift (slow pan across the room) and never sit still.
- Cards, panels, pieces and items have weight: lift on touch (scale 1.05, shadow), follow the finger, spring to place, squash on landing.
- The stamp thumps; the meter fills with an overshoot.
- `prefers-reduced-motion`: cuts stay, pushes and springs become short fades.

## Sound
Existing repo sounds. Bell at the door, a sound on every cut, pick-up and drop sounds, a warm chord at each pay-off, room murmur that settles as the session goes well. Mute button always visible. No spoken dialogue.

## Art needed (painted by the CEO seat in Gemini, approved by the art director before use)
Full-frame close-ups, portrait 896x1200, same girls as `s0-base`, in `public/quest/art/closeups/math/`:
`c1-before` / `c1-after`, `c2-before` / `c2-after`, `c3-before` / `c3-after`, `c4-before` / `c4-after`, plus `c4-tables-top` (top-down, three group tables). Casting: C1 Dana (does not know what today is for, then does), C2 Meera (given time to think), C3 Alya (says 17, then explains her way to 7), C4 Shaikha (ready for more, then stretched). Recorded in the folder README. Until a painting arrives the build uses a labelled placeholder crop so work never waits on art.

## Where it lives
- Source: `docs/quest/mock/v2/`. Reuse from `mock/full/` anything that works (content build, saving, EN/AR, audio, frames-as-data). Rebuild the staging.
- Team link for tomorrow: published under GitHub Pages at `/toki-quest/play/maths/` (static folder, does not change the bot default or the coach game). Also republished as the private artifact.

## What the evidence decided, and what is a bet
Decided: "try this tomorrow" per challenge; wrong paths worth seeing with retry; recognisable student faces; each finger task used once; no added difficulty; no streaks or leaderboards; words stay; seven minutes or less; sound with mute.
Bets (no evidence either way, to be checked with the team tomorrow): XP as a small stamp instead of a card; warmth of the room as the session's mood; the Copy card.

## Order of work (so there is always something to show)
1. Shell: opening, the five-step loop with cuts, ending. Placeholders allowed.
2. C1 complete with real art, played on a phone-sized screen, both paths.
3. C2, C3, C4 in that order.
4. Sound pass, AR pass, reduced-motion.
5. Play it start to finish at 390x844 in EN and AR; screenshots beside every "done". Then publish.
If time runs out, ship what is complete and say plainly what is not.
