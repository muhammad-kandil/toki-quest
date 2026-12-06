# Maths v2 sound review

Every sound in Maths v2 (`docs/quest/mock/v2/audio.js`, live at main bd70b69), rendered exactly as the game plays it,
for review by the sound designer and by Gemini.

- **Synthesised sounds** were rendered with an `OfflineAudioContext` in headless Chromium, running the game's own
  `tone()` and `SYN` code from `audio.js` at the game's levels (no extra gain, no normalising).
- **Recorded sounds** are the game's own CC0 files (`public/audio/`), decoded and played at the game's `VOL` level.
- Format: WAV, 44.1 kHz, 16-bit, stereo. "Peak" is the loudest sample (1.0 = full scale), so the files can be compared
  with each other as the player hears them.

## Requested sounds

| File | Sound (key in audio.js) | Where it plays | Peak |
|---|---|---|---|
| `01-bell.wav` | school bell, file `amb/bell.mp3` (`bell`) | the first tap on the start screen; "play again" | 0.18 |
| `02-cut.wav` | synth `cut` | every hard cut between shots in the room | 0.23 |
| `03-pick-up.wav` | synth `pick` | picking up or tapping a card, panel, piece or plan; opening an "i" note; a feedback answer | 0.15 |
| `04-drop-card-played.wav` | page turn, file `items/page-turn.mp3` (`flip`) | C1 card played into the room; C3 pieces submitted | 0.41 |
| `05-table-thud.wav` | synth `thud` | C4: a plan lands on a table | 0.36 |
| `06-panel-snap.wav` | synth `snap` | C2 panel dropped into place, swap, "Run it"; the before/after face pop; "Copy" on the ending | 0.20 |
| `07-bubble-pop.wav` | synth `bpop` | a speech bubble appears | 0.10 |
| `08-typing-ticks-5s.wav` | synth `tick`, 5 s | a bubble types itself: 35 characters a second, one tick at most every 85 ms, none on spaces (the game's rule, on a sample line) | 0.02 |
| `09-stamp.wav` | synth `thump` | the "+25 XP" stamp after a first-time right answer | 0.30 |
| `10-meter-fill.wav` | synth `meter` | the readiness meter rises | 0.08 |
| `11-payoff-chord.wav` | synth `warm` | the pay-off: the girl's face changes after a right answer; feedback sent | 0.24 |
| `12-wrong-path-note.wav` | synth `low` | a less effective choice plays out; C2 run stops at a wrong step | 0.12 |
| `13-room-murmur-start-20s.wav` | room bed: `amb/class-lively.mp3` 0.18 + `amb/class-quiet.mp3` 0.10, looped, with the game's fade-in | the start of a run (readiness 40) | 0.08 |
| `14-room-murmur-settled-20s.wav` | room bed: lively 0.02 + quiet 0.22 | a settled class (readiness 100) | 0.14 |
| `15-playthrough-c1-right-60s.wav` | the real game's output, recorded live | 60 s of a real play: opening, C1 right path (card B, Present Mode, pay-off, stamp), into C2. Timings in `15-playthrough-log.txt` | 0.40 |

## The other sounds the game plays

| File | Sound | Where it plays |
|---|---|---|
| `x-card-flick.wav` | file `items/paper-flick.mp3` (`flick`) | the start tap; C1 cards dealt; C2 panels passing each other while dragging |
| `x-card-back.wav` | synth `back` | a card, piece or plan returns to the hand |
| `x-hush.wav` | synth `hush` | the class goes quiet (C1 right path, C3 beat) |
| `x-rewind.wav` | synth `rewind` | "try another way" after a wrong path |
| `x-marker-squeak.wav` | file `items/marker-squeak.mp3` (`marker`) | each line written on a board |
| `x-kids-whisper.wav` | file `items/kids-whisper.mp3` | the class drifts (wrong paths) |
| `x-kids-answer.wav` | file `items/kids-answer.mp3` | students answer (C2 discuss, C3) |
| `x-pencil.wav` | file `items/pencil-write.mp3` | C2 think time |
| `x-paper.wav` | file `items/paper-rustle.mp3` | the "Try this tomorrow" card slides up; each challenge's set-up line; C3 beat; C4 "Hand them out" |
| `x-tablet-tap.wav` | file `items/tablet-tap.mp3` | devices (C1 wrong path) |
| `x-chatter.wav` | file `items/chatter-burst.mp3` | the opening, as the intro lines begin |
| `x-level-complete.wav` | file `music/level-complete.mp3` (`done`) | the ending screen |

## Notes for the reviewers

- Nothing plays before the first tap (browsers require it).
- The typing tick is very quiet at game level (peak 0.02); the bubble pop and meter fill are also soft (0.10, 0.08).
- Re-render: serve `public/` on port 8765, then `node tools/quest/sound-review/sound.mjs <dir>` and
  `node tools/quest/sound-review/mix.mjs <dir>` (Playwright).
