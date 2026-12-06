# M1 mock QA: PARTIAL, stopped on Kandil's instruction (2026-12-06)

The moment-by-moment pass was stopped before it finished because the direction is under revision.
This folder is kept as a record of the mock as it stood. **Nothing here is a pass.**

- Build under test when stopped: commit `788abe3` (mock in `docs/quest/mock/full/`). Some sheets may still
  come from earlier builds of the same day; they were being rebuilt when the pass was stopped.
- Captured: 213 beats in the script's list, 188 of them with all four variants (390x844 and 360x640, EN and AR);
  about 1,095 screenshots; 74 contact sheets in `sheets/` (`sheet_index.json` maps beat to sheet).
- Scripted checks only (`analysis.json`, one entry per beat, checks numbered 1 to 12 as in the brief;
  `analysis-summary.txt` is the one-line-per-beat view): 129 beats have at least one scripted flag.
  Flags per check: 1 overlap 35, 2 clipping 8, 4 Alef text 7, 5 speaker 13, 6 camera 18, 7 doubled/missing 26,
  8 tap target under 44 px 80, 9 skip/hang 11, 11 sound cue 13. These are raw script output: not triaged,
  not given a severity, and not confirmed by eye. Many will be false positives or by-design (for example the
  language and sound pills are 32 px tall on almost every decision screen).
- Review by eye: the QA agent wrote no report and no record of which sheets it had looked at, so **every beat
  counts as "not reviewed"**. The only eye review on record is the CEO's of six sheets (twelve findings, listed in
  `docs/quest/M1_VISION.md`).
- Not answered: E-036 (EN 390 showing a different moment from the other three variants).
- Not verified at all: sound by ear, a real phone, Telegram, the intended fonts.
- `driver/` holds the agent's capture and analysis scripts as it left them (unreviewed, paths point at its
  scratch folder).
