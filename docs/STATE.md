# State of the project (updated 2026-12-06, evening)

## Every Minute Matters (Grade 5 decimals Launch) is built on `claude/decimals-launch` (2026-12-09)
- The owner's storyboard: `docs/quest/source/decimals-launch.md`, with the official storyboard's overrides at its end
  (C1 feedback, the official C3 options and key, the C4 order and caption, four stars at the end, the timing guide).
  The page: `public/play/decimals/` (`npm run build:decimals`). It reuses the Maths v2 opening engine unchanged.
  Developer notes: `docs/quest/mock/decimals/README.md`.
- The cast is same-gender: Ms. Sara with Mariam, Huda and Noor; Mr. Saeed with Khalid, Ahmed and Omar.
- Arabic is a draft that needs native review (`docs/quest/drafts/decimals-strings.md`).
- Art: the owner's set is wired (class plates, six close-ups, the shared laptop desk).
- Alef's Market Day video (owner-approved) plays on the smart screen in C1, then our drawn jugs. A narrator reads
  five lines (EN/AR, `public/quest/media/decimals/vo/`), each with its caption; Arabic audio needs native review.
- Not on `main`. The bot default is unchanged.

## Maths v2 is built and live for the team test (2026-12-07)
- **Link for the team:** https://muhammad-kandil.github.io/toki-quest/play/maths/ (`?lang=ar` for Arabic). A static page
  under `public/play/maths/`; it does not change the bot default or the coach game.
- **Playtest round 3, Daniel (EN, 7/10), items 14-16 done:** C4 placed plans carry a neutral "handed out" paper mark; right
  (tick) or wrong (cross) shows only after Hand them out. C4 Rewind nudge no longer gives the answer away (draft, EN/AR). Pacing: a tap
  finishes typing or board writing at once and the next tap moves on; pay-off holds can be tapped through. Item 17 (recovery options)
  is a proposal only: `docs/quest/drafts/recovery-options-v2.md` (options are Alef's text; needs Alef's agreement).
- **Playtest round 3 (Fatima AR 8/10, Huda 7.5/10), 13 items done:** C3 right path: Alya says the both-sides method in her own
  bubble (draft), her 17 fades to grey (no strike), then she writes the working; C2 present step and thumbnail show the prerequisite
  12 − 5 = ? (x + 5 = 12 stays the lesson's new concept); C4 recovery outlines only the tables that got the wrong plan and a caption
  names them (draft); window-light band removed everywhere; C2 prompt camera keeps Ms. Sara's face clear of text and a denser scrim;
  i chip after punctuation; girls'-class feminine forms and gender-neutral player address in our AR lines (Alef's masculine
  strings listed in `docs/quest/mock/v2/AR-GENDER-ALEF.md`, unchanged); Eastern digits in C2 badges, the Try-this-tomorrow list,
  the C4 header and live captions; points counter hidden until the first points; recovery letter keeps its circle on gold;
  C3 full stop stays with the last gap and filled gaps shrink; C3 button AR "تابع"; board writing shrinks to fit its board;
  Play again restarts at the classroom opening.
- **Live-play fixes after Phase 2, done:** C2 Present Mode thumbnail and present step (x + 5 = 12), girls write during think time;
- **Phase 1b, built:** Alef's platform on devices in our style (`alef.js`): cards A and C show For You / the Pathways report; when A or C is played, Alya's tablet lights with a bolder version and the camera moves in; C4 plan cards carry tiny screens and each table's laptop (dark when off) lights with its plan, with a glow and the table thud. AR "For You" = "مقترح لك" (needs native review).
- **Ending title + C2 gaps picture + sound pass 2, done:** the ending title wraps clear of the mute button; C2 "Identify gaps" has its own picture (Ms. Sara with boards 17 and 7). Sound pass 2 (code only): nothing important below 200 Hz (cut is a noise whoosh, stamp and thud get a wooden knock, wrong-path note an octave up, flick/pencil/room bed high-passed, settled bed +5 dB), per-play pitch jitter, soft noise taps for pick and snap, richer pay-off chord with a short tail, typing tick every 5th character, level changes, and a stagger so sounds don't stack. Review WAVs re-rendered on `claude/sound-review`. 
  Present Mode redrawn (lilac frame, title bar with the lesson title, white content area, easel-icon pill; card B uses the easel icon),
  frame kept clear of Ms. Sara's hand; balance labels under the pans; C4 real faces only and plain cream plan cards; drag starts on
  an i chip (a tap opens its note); Alya's C3 board writing fills the board; ending ignores taps for 400 ms.
- **Phase 2 (art director approved), done:** close-ups k1-k4 blink and glance, drawn in code (no new art). EYES map in data.js
  (per file, % of image; almond lids with crease-to-cheek colour on k1/k2), blink 60/40/80 ms every 3-5 s with occasional doubles,
  glance 4-6 px + 0.5 deg to the right once per hold at most; off under reduced motion. Phase 3 (layered hands) not started.
- **Phase 1 (approved mockups), done:** C4 tables per mockup (faces on the table edge, drop slots, plum tray),
  Present Mode title slide (no invented goal lines) and Present Mode frame once it is used, C1 card pictures, speech bubbles
  (typed, Ms. Sara teal, girls cream, never over a face), idle breathing on every painting, sound pass, optional anonymous
  feedback card (endpoint empty, stored locally), Arabic maths (س, Eastern digits, RTL, Playpen board font; see v2 README),
  C3 board shows the both-sides working. Phase 2 (blinks and glances) waits for Kandil's eye art.
- **Playtest round 2 (veteran coach + Kandil on Android), items 9–25 done:** quieter XP and 'Back on track',
  our own reasoning nudges instead of hints (draft), C3 open question then Alya answers (draft), C4 tables redrawn
  (faces above, drop zones on the table, highlighted groups on recovery), C1 cards peek above the gesture bar,
  close-ups at 100% with no light shapes, lesson title slide on the Present Mode board until the goal is shared.
- **Source:** `docs/quest/mock/v2/` (see its README). Spec: `docs/superpowers/specs/2026-12-06-maths-v2-design.md`.
  Build: `node tools/quest/build-play.mjs`.
- **What plays:** opening (campus, corridor, bell), four challenges in the face, hands, room, face, "try this tomorrow"
  loop (deal a card, arrange the panels, finish her sentence, hand it out), wrong paths with recovery and Rewind,
  the ending with the Copy card. EN and AR, reduced motion, sound with mute.
- **Art:** the Venba-inspired v2 paintings in `public/quest/art/v2/math/` only (Kandil's choice, 2026-12-06). No old
  soft-storybook frame appears in this page. UI uses the paintings' palette, flat shapes and grain.
- **Not done / to check on a real phone:** all fifteen v2 paintings are in and no placeholder is left. Sound levels
  have not been judged by ear. The private artifact copy was not republished. Branch events (`math-b1..b4`) are not in v2.
- **Evening pass (Kandil's art notes):** the story plays on the medium shots (`w1-goal`, `w2-lost`, `w3-boards`, `w4-explain`,
  `w6-end`); `room.jpg` is a 1.5 s establishing shot. Every board is written by the game in a handwriting font (Caveat,
  Playpen Sans Arabic, both OFL, in `docs/quest/mock/v2/fonts/`), revealed stroke by stroke. Board rectangles are in
  `BOARD_RECTS` (percent) and the content in `WRITES`, both in `data.js`. Board prose (learning intention, three success
  criteria) and Meera's board are team drafts.
- **Night consistency pass:** `room.jpg` and `k4-tables.jpg` are gone; the game opens on `w1-goal`, C4 tables are flat
  SVG shapes drawn in `data.js` (`TB`, `TABLES`). `w2-lost` (Alya alone, hand up) carries Alef's recovery line. Board
  rectangles re-measured from the new paintings. `w3-boards` is framed on its top 60%.
- **Draft text awaiting review:** four face lines and four "Try this tomorrow" lines, EN and AR, in `data.js`.
- The old React Maths mission (`?mode=quest`) is unchanged and is now the previous version.

## What is live
- Site: https://muhammad-kandil.github.io/toki-quest/ (bot: @TokiQuestBot). Default opens the **coach game**.
- New game test links: `?mode=quest`, or in Telegram `https://t.me/TokiQuestBot?startapp=quest`
  (needs the bot's main Mini App set in BotFather). Never remembered, so normal users don't land in it.
- `?mode=teacher` still opens the older "Every Classroom Has a Story" game (Ms. Mariam). It is retired; do not develop it.
- Private previews (claude.ai artifacts, Kandil's account): full Maths mission
  `https://claude.ai/artifact/VtKnRMDG2nWJjuhUWCCg2B`; approved one-minute mock `https://claude.ai/artifact/Y7UwG8Xm4JugGrHDZi78v8`.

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

## CEO playtest of the Maths mission: 6/10. Fix these first (Milestone 1)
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

## Milestone 2
The other five classes, one at a time, same pipeline: Science G8 (Mr. Omar, boys),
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
