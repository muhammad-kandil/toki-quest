# Maths v2 sound review

Every sound in Maths v2 (`docs/quest/mock/v2/audio.js`, live at main 4bf5245, **sound pass 2**), rendered exactly as the game plays it,
for review by the sound designer and by Gemini.

- Every sound is rendered by the game's own sound engine (`Snd.Engine` in `audio.js`) driving an `OfflineAudioContext`
  in headless Chromium: same synths, filters, levels and per-play pitch jitter, no extra gain, no normalising.
- **Recorded sounds** are the game's own CC0 files (`public/audio/`), with the game's filters and `VOL` level.
- Format: WAV, 44.1 kHz, 16-bit, stereo. "Peak" is the loudest sample (1.0 = full scale), so the files can be compared
  with each other as the player hears them.

## Requested sounds

| File | Sound (key in audio.js) | Where it plays | Peak |
|---|---|---|---|
| `01-bell.wav` | school bell, file `amb/bell.mp3` (`bell`), -3 dB | the first tap on the start screen; "play again" | 0.126 |
| `02-cut.wav` | synth `cut`: soft noise whoosh, 120 ms, band-passed 450-1500 Hz | every hard cut between shots in the room | 0.086 |
| `03-pick-up.wav` | synth `pick`: a soft filtered noise tap | picking up or tapping a card, panel, piece or plan; opening an "i" note; a feedback answer | 0.064 |
| `04-drop-card-played.wav` | page turn, file `items/page-turn.mp3` (`flip`), low-passed 5 kHz, -5 dB | C1 card played into the room; C3 pieces submitted | 0.283 |
| `05-table-thud.wav` | synth `thud`: click + wooden knock (triangle 600 Hz + noise click 1 kHz), no 95 Hz sine | C4: a plan lands on a table | 0.404 |
| `06-panel-snap.wav` | synth `snap`: two soft noise taps | C2 panel dropped into place, swap, "Run it"; the before/after face pop; "Copy" on the ending | 0.083 |
| `07-bubble-pop.wav` | synth `bpop`: 660 Hz ±8% per play, no glide | a speech bubble appears | 0.105 |
| `08-typing-ticks-5s.wav` | synth `tick`, 5 s, ±10% per tick | a bubble types itself: 35 characters a second, one tick on every 5th non-space character (the game's rule, on a sample line) | 0.026 |
| `09-stamp.wav` | synth `thump`: click + wooden knock, no low sine | the "+25 XP" stamp after a first-time right answer | 0.335 |
| `10-meter-fill.wav` | synth `meter`: sine + 2x partial | the readiness meter rises | 0.111 |
| `11-payoff-chord.wav` | synth `warm`: chord + 5 cent copy, 2x layer 0.06, 1.3 kHz bell partial, short soft tail | the pay-off: the girl's face changes after a right answer; feedback sent | 0.331 |
| `12-wrong-path-note.wav` | synth `low`, an octave up (440/349 Hz) with soft 2x partials | a less effective choice plays out; C2 run stops at a wrong step | 0.147 |
| `13-room-murmur-start-20s.wav` | room bed: `amb/class-lively.mp3` 0.18 + `amb/class-quiet.mp3` 0.10, high-passed 200 Hz, looped, with the game's fade-in | the start of a run (readiness 40) | 0.081 |
| `14-room-murmur-settled-20s.wav` | room bed: lively 0.02 + quiet 0.39 (+5 dB), high-passed 200 Hz | a settled class (readiness 100) | 0.232 |
| `07b-bubble-pop-x5-jitter.wav` | synth `bpop` five times in a row | shows the per-play pitch jitter | 0.121 |
| `11b-payoff-stamp-meter.wav` | `warm`, then `thump` 1.45 s later, then `meter` 0.5 s after | the pay-off as the game stacks it (stamp and meter staggered, meter ducked under the stamp) | 0.301 |
| `15-playthrough-c1-right-60s.wav` | the real game's output, recorded live | 60 s of a real play: opening, C1 right path (card B, Present Mode, pay-off, stamp), into C2. Timings in `15-playthrough-log.txt` | 0.40 |

## The other sounds the game plays

| File | Sound | Where it plays |
|---|---|---|
| `x-card-flick.wav` | file `items/paper-flick.mp3` (`flick`), high-passed 250 Hz | the start tap; C1 cards dealt; C2 panels passing each other while dragging |
| `x-card-back.wav` | synth `back`: a soft noise swell | a card, piece or plan returns to the hand |
| `x-hush.wav` | synth `hush`: dropped in pass 2 (silent file) | the class goes quiet (C1 right path, C3 beat) |
| `x-rewind.wav` | synth `rewind`: soft filtered-noise reverse swell | "try another way" after a wrong path |
| `x-marker-squeak.wav` | file `items/marker-squeak.mp3` (`marker`) | each line written on a board |
| `x-kids-whisper.wav` | file `items/kids-whisper.mp3` | the class drifts (wrong paths) |
| `x-kids-answer.wav` | file `items/kids-answer.mp3` | students answer (C2 discuss, C3) |
| `x-pencil.wav` | file `items/pencil-write.mp3`, high-passed 250 Hz | C2 think time |
| `x-paper.wav` | file `items/paper-rustle.mp3`, -3 dB | the "Try this tomorrow" card slides up; each challenge's set-up line; C3 beat; C4 "Hand them out" |
| `x-tablet-tap.wav` | file `items/tablet-tap.mp3`, softened 25 ms attack | devices (C1 wrong path) |
| `x-chatter.wav` | file `items/chatter-burst.mp3` | the opening, as the intro lines begin |
| `x-level-complete.wav` | file `music/level-complete.mp3` (`done`), -2 dB | the ending screen |

## Notes for the reviewers

- Nothing plays before the first tap (browsers require it).
- Pass 2 also staggers sounds in the game: the bell waits 0.35 s after the start flick, the chatter 0.8 s after the bell;
  a page turn never fires in the same frame as a pick; the stamp waits 0.15 s after the chord, the meter 0.15 s after the
  stamp and plays at 60% while the stamp rings. Noise-based sounds vary a little in peak from render to render.
- Re-render: serve `public/` on port 8765, then `node tools/quest/sound-review/sound.mjs <dir>` and
  `node tools/quest/sound-review/mix.mjs <dir>` (Playwright).
