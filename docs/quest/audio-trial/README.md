# Voiced key lines: trial only (not in the game)

Six sample lines so Kandil and Arabic-speaking colleagues can judge whether voiced key lines are
worth adding later. The decision for Maths stands: no spoken dialogue in the game.

| file | who | line | voice |
|---|---|---|---|
| `en-sara-1.mp3` | Ms. Sara | "How did you get your answer? Walk us through it." | Kokoro af_heart |
| `en-sara-2.mp3` | Ms. Sara | "What is happening to x in x + 5? How can we undo it?" | Kokoro af_heart |
| `en-alya-1.mp3` | Alya | "I added 5 instead of subtracting 5." | Kokoro af_bella, pitched up |
| `ar-sara-1.mp3` | المعلمة سارة | not rendered yet | Piper Emirati female |
| `ar-sara-2.mp3` | المعلمة سارة | not rendered yet | Piper Emirati female |
| `ar-alya-1.mp3` | علياء | not rendered yet | Piper Emirati female, pitched up |

Notes
- Wording: Alya's line is Alef's own (Challenge 3). Alef's documents give Ms. Sara no spoken lines,
  so her two are the mission's recovery questions (team-written, flagged draft in
  `src/quest/data/missions/math.ts`). Tell us if different lines should be trialled.
- Arabic: the Piper Emirati voice is hosted on huggingface.co, which this session's network does not
  allow, so the three Arabic clips are not rendered. They can be rendered by the existing
  *Render audio* workflow or in a session with that host allowed.
- None of the clips has been heard by a person yet (rendered in a session with no audio output).
