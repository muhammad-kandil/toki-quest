# Phase 1b mock: Alef-style device screens (for art-director review)

Our own flat drawings in Alef's UI language (lilac top bar, white rounded cards on light grey, teal accents, yellow
star chip, rounded sans). No Alef screenshots or Figma exports, no real student names, no lorem ipsum. Not built into
the game: the in-game captures are the live game (main 6d9749d) with the mock drawn on top in the browser.
Arabic screen text is a team draft and needs native review.

| File | What it shows |
|---|---|
| `phase1b-mock-en.png`, `phase1b-mock-ar.png` | the full contact sheets (screens + eight game frames, 390x844) |
| `screens-en.png`, `screens-ar.png` | the five screens at large size: 1 For You, 2 Activity player, 3 Pathways level report (Alya), 4 Pathways enrichment (Shaikha), 5 Present Mode. AR mirrors RTL |
| `game-<lang>-390-1-fan.png` | C1 card fan: cards A and C carry new pictures (a tablet with screen 1 / screen 3) |
| `game-<lang>-390-1-up-forYou.png`, `-1-up-report.png` | card A / card C raised, picture readable |
| `game-<lang>-390-2-room-forYou.png` | card A played: Alya's painted tablet lights with screen 1 (hand stays on top) |
| `game-<lang>-390-2-tab-forYou.png`, `-2-tab-report.png` | proposed camera push onto the tablet (cards A / C), so the screen reads |
| `game-<lang>-390-3-c4tray.png` | C4: each plan card has a tiny screen; a small laptop beside each table's faces, off |
| `game-<lang>-390-4-c4drag.png` | C4 mid-drag |
| `game-<lang>-390-6-c4placed.png` | C4 all placed: each laptop lights with its plan (Pathways practice = report, NCLE activity = activity player, Pathways enrichment = enrichment) |
| `game-<lang>-360-*.png` | the C4 frames at 360x640 (laptops scaled down to stay clear of the table names) |

## Built (main b76f49c)

Approved by the art director and built into the game. `phase1b-built-en.png` / `phase1b-built-ar.png` are contact sheets
of the real game; `built/` holds the captures (2x, JPEG): `game-<lang>-<width>-<frame>.jpg`. Changes from the mock:
AR "For You" is "مقترح لك" (needs native review); Alya's tablet uses a bolder screen (larger rows, kept in the lower
half, clear of her hand) and the camera moves in on it; laptops are dark when off, and light with a glow and the
table thud when a plan is handed over.
