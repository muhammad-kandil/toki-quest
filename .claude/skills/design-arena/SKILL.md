---
name: design-arena
description: Pick the best design by competition instead of a single guess. Use when choosing a game interaction, screen layout, art direction, character design or line of copy and the first idea should not be trusted. Produces several genuinely different candidates, judges them against the studio's criteria, and returns one winner with reasons.
---
# Design arena

A studio skill written by Toki Studio (inspired by the public "arena" idea; no third-party code).

## When to use
Before a mock is built for any decision that shapes how the game feels: how a challenge is
played, how a scene is framed, how a result is shown, a character's look, a key line.
Do not use for bug fixes or mechanical work.

## Steps
1. **State the brief in three lines:** what the player should feel, what they do, what must not change
   (Alef's content and answers are fixed).
2. **Generate candidates from different strategies, not variations of one idea.** Default 6
   (use 3 for small decisions, up to 12 for a core mechanic). Give each a different lens, for example:
   first principles · steal from the best (Florence, Reigns, Ace Attorney, Duolingo) · inversion
   (what if the opposite?) · the laziest thing that works · the most tactile · the most cinematic ·
   what a tired teacher on a phone would want · what a ten-year-old would understand at once.
   Keep each candidate to five lines: the idea, the first five seconds, why it could win.
3. **Judge in rounds.** Score each candidate 1–5 on: alive (not a form), clear in three seconds,
   faithful to Alef's content, buildable with free tools, works at 390px in EN and AR.
   Drop the bottom half each round. In the final round, argue each finalist's weakness out loud.
4. **Declare one winner.** Say why it won, what was borrowed from the losers, and the main risk.
5. **Hand off:** a beat list an engineer can turn into a playable mock. The mock still goes to
   Kandil for approval before any build.

## Rules
- Keep it cheap: candidates are text, not code or images. Only the winner gets a mock.
- If two candidates are close, mock both in the smallest possible form and let the playtest decide.
