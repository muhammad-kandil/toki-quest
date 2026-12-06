---
name: reference-recon
description: Study a reference game or app to learn how it achieves an effect, then turn that into guidance for our game. Use when designing onboarding, pacing, choices, rewards or sharing and we want to learn from the best (for example Florence, Reigns, Ace Attorney, Duolingo). Learns patterns only; never copies designs, art or text.
---
# Reference recon

A studio skill written by Toki Studio (inspired by the recon stage of the public "replica" idea; no third-party code).

## Clean-room rule
We learn **how** something works and **why** it works. We never copy screens, art, wording, names or
layouts. Nothing from a reference appears in our game.

## Steps
1. **Pick the question first.** One narrow question per study, e.g. "How does Florence make a choice
   feel like an action?" or "What happens in Duolingo's first 20 seconds?"
2. **Gather evidence.** Web apps: open them in the browser and walk the flow, noting each screen and
   tap. Phone or console games: use gameplay videos, store screenshots and reviews. Record what you
   actually observed, with timestamps or screen names, and say what you could not see.
3. **Break the moment down:** what the player sees · what they do (the exact gesture) · how long it
   takes · what responds, and how fast · what they feel · what is deliberately absent (text, timers, menus).
4. **Extract the pattern** in one sentence that does not mention the reference
   ("the choice is made by doing the action itself, not by picking a label").
5. **Translate to our game:** one concrete proposal for Alef Classroom Quest, checked against the
   fixed rules in `CLAUDE.md` (Alef content exact, scene-first, no streak pressure, free tools).
6. **Output:** a half-page note in `docs/studio/recon/<reference>-<topic>.md` with the question,
   evidence, pattern, proposal and what remains unverified. Feed proposals into `design-arena`.

## Good first studies
- Florence: decisions as touch interactions.
- Reigns: one choice, immediate visible consequence, two-minute sessions.
- Ace Attorney: pressing a character on a contradiction.
- Duolingo: one-tap start, session length, finish and return (without streak pressure).
