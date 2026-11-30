# Alef Classroom Quest: style guide

*Layla, art director and UI lead, Toki Studio · 30 Nov 2026 · branch `quest-art`*

This is the visual system for the rebuild. It carries over the painted-storybook direction from the teacher game ([premium/STYLE_GUIDE.md](../../design/premium/STYLE_GUIDE.md)) and re-tunes it to Alef's palette: purple `#4b2e83`, teal `#008c8a`, light purple `#f2eefa` and light blue `#e9f1fc`.

- Content is fixed by [source/](../source/) and [DIRECTION.md](../DIRECTION.md).
- Characters are in [CHARACTER_BIBLE.md](CHARACTER_BIBLE.md), the art production list is in [ART_BRIEF.md](ART_BRIEF.md), and motion is in [MOTION_SPEC.md](MOTION_SPEC.md).
- Mocks are in [`mocks/`](mocks/), at 390×844 and DSF 2. Render them with `node docs/quest/art/mocks/render.cjs`.

The brief is *"best game ever, best animation, best everything."* In practice:

- The classroom is a living painting. People in it move and react to what you decide.
- The UI is a few beautiful, tactile objects sitting on that painting.
- There is **no flat UI**: no plain white boxes, no default form controls, no bare quiz screen.
- There is **no Toki** anywhere.
- There are **no imitation Alef screens**. Present Mode, Pathways and NCLE are named in text and drawn as our own generic "board" and "tablet" art, never as a copy of real Alef product UI or the Alef logo.

![contact sheet](mocks/contact.jpg)

---

## 0. Six rules

1. **Show, then ask.** Every challenge opens on 3–6 s of the classroom: someone moves, something appears on the board, a student reacts. Then the question card rises. The painting is the hero, and the question is a card held up to it.
2. **Two materials.** **Glass** sits on art: the HUD, speaker captions and board overlays. **Paper** sits off art: question cards, choice cards and results. Paper here is a cool lilac-white, not the old warm cream.
3. **Two voices.** A serif carries the story: the teacher's thoughts, student lines, titles and outcomes. A sans carries the instructions: prompts, options, buttons and counts. Option text is sans, because it is the doc's wording and must read as an instruction, not a mood.
4. **Brand colour has a job.**
   - Purple is the teacher's voice and the primary action.
   - Teal means "you did this well", the effective path, and the link in matching.
   - Light purple is the page and light blue is a well.
   - Gold is used only for XP and reward stamps.
   - Rose is used only for "less effective", and never reads as an error or the word "wrong".
5. **Story time, not a timer.** The 0–10 minute arc is narrative. It never counts down, never pulses red and never shows seconds.
6. **One primary per screen, one moving thing at a time.** Calm luxury, not a casino. Reward moments are big. Everything else settles and stays still.

---

## 1. Colour tokens

Tokens live in `src/quest/theme.css` as `--q-*`. The mocks use the same names ([mocks/quest.css](mocks/quest.css)).

### Brand and derived

| Role | Token | Hex | Use |
|---|---|---|---|
| **Alef purple** | `--q-purple` | **#4B2E83** | Primary buttons, headings on paper, teacher name, the "now" segment of the arc |
| Purple 900 | `--q-purple-900` | #24163F | Film night, dark HUD glass tint, ink on light purple |
| Purple 700 | `--q-purple-700` | #3A2368 | Primary button lower edge, pressed state |
| Purple 500 | `--q-purple-500` | #6A4BA8 | Icons on paper, secondary text on lilac |
| Purple 300 | `--q-purple-300` | #B9A6DD | Lines on dark, disabled ink on dark |
| **Light purple** | `--q-lilac` | **#F2EEFA** | The page (replaces warm paper) |
| Lilac hi | `--q-lilac-hi` | #FBF9FE | Card faces |
| **Alef teal** | `--q-teal` | **#008C8A** | Effective outcome, match lines, the teal stamp, the "found" state. AA text on white (4.6:1). |
| Teal 600 | `--q-teal-600` | #00706E | Teal text on lilac (5.9:1), pressed |
| Teal 300 | `--q-teal-300` | #5CC6C3 | Glow and line light on dark |
| Teal 100 | `--q-teal-100` | #D7F0EF | Effective tint fill |
| **Light blue** | `--q-sky` | **#E9F1FC** | Wells: slots, drop targets, the drop-down sentence field, the unfilled readiness track |
| Sky 600 | `--q-sky-600` | #3E6FB8 | Info, "simulated" tag ink |
| Gold | `--q-gold` | #E9B949 | XP numeral glow, stars, the reward stamp rim. **Reward only.** |
| Gold ink | `--q-gold-ink` | #7A5A0C | Gold as text (6.1:1 on lilac) |
| Rose | `--q-rose` / `--q-rose-ink` | #C9566C / #9B3349 | The less-effective outcome edge and its tint. Never a red X. |
| Ink | `--q-ink` | #21183A | Body text on lilac (14.8:1) |
| Muted | `--q-muted` | #5D5480 | Secondary text (6.9:1 on lilac) |
| Line / Line 2 | `--q-line` / `--q-line-2` | rgba(75,46,131,.12) / .22 | Card edges and dividers |

**Contrast rules.**
- Body text is `--q-ink` or `--q-muted`. Teal text is `--q-teal` on white or `--q-teal-600` on lilac.
- Gold is never body text.
- White on `--q-purple` is 10.6:1 and white on `--q-teal` is 4.6:1, so teal buttons use 600-weight labels at 16 px minimum.

### Light, gradients and scrims

| Token | Recipe | Where |
|---|---|---|
| `--q-scrim-top` | `#24163F` 70% → 0 over 180 px | Behind the HUD on every plate |
| `--q-handoff` | lilac 0 → 60 → 94 → 100% over 160 px | Plate → paper panel. There is no hard edge. |
| `--q-scrim-film` | `#24163F` 0 → 55 → 92% over the bottom 440 px | Subtitles on cinematic beats |
| `--q-window-light` | Warm white radial from the window side, `screen` blend at 35% | Unifies plates. This is the "morning in Abu Dhabi" light. |
| `--q-consequence-warm` | `#FFF4D6` radial, `soft-light`, 0 → 45% | Effective consequence: the room brightens |
| `--q-consequence-cool` | `#3A2368` multiply 0 → 18%, plus 8% desaturate | Less-effective consequence: the room dims slightly. Never dark, never red. |
| `--q-foil` | 135°: teal → `#B9A6DD` → gold | 1.5 px edge on reward stamps, the mission-complete card and achievement badges only |
| `--q-grain` | Inline SVG fractal noise. Multiply at 8% on lilac, screen at 6% on dark. | The whole app, so painted plates and UI share one surface |

### Subject accents

Each classroom has one accent. It is used only in the campus door sign, the subject chip and the mission-intro rule. Everything else stays brand.

| Subject | Accent | Board motif (painted, not text) |
|---|---|---|
| Science G8 (Mr. Omar) | Teal #008C8A | Toy car on a ramp, motion arrows |
| English G7 (Ms. Emma) | Sky #3E6FB8 | Open book, speech marks |
| Mathematics G7 (Ms. Sara) | Purple #4B2E83 | Balance scale, x |
| Arabic G7 (Ms. Mariam) | Plum #7A3E8E | Tree, reed pen |
| Social Studies G7 (Mr. Khalid) | Desert gold #B5832C | Coastline and dune map |
| Islamic Education G7 (Mr. Ahmed) | Deep green #2E7D5B | Geometric star pattern (no calligraphy, see Character Bible Q-09) |

---

## 2. Type

| Voice | English | Arabic |
|---|---|---|
| Story: titles, teacher thought, student lines, outcomes, cinematic subtitles | **Fraunces** 400 italic, 500, 600 | **Noto Naskh Arabic** 500, 600 |
| Interface: prompts, options, buttons, HUD, counts | **Inter** 400, 500, 600 | **IBM Plex Sans Arabic** 400, 500, 600 |

These faces carry over from the premium direction and are already self-hosted. Fraunces gives a warm "picture book for grown-ups" voice next to the geometric purple. Naskh matches it for Arabic.

The Alef wordmark is never set in these faces and never drawn. We don't reproduce the logo.

### Scale (EN; AR in brackets)

| Style | Font | px / line height | Notes |
|---|---|---|---|
| Display | Fraunces 600 | 36 / 1.05 | Mission title on intro and complete. 30 under 360 px. [Naskh 600 34 / 1.45] |
| H1 | Fraunces 600 | 26 / 1.12 | Challenge title on the question card. [Naskh 26 / 1.45] |
| Subtitle (film) | Fraunces 400 italic | 22 / 1.3, ≤ 3 lines | [Naskh 500 21 / 1.7] |
| Thought | Fraunces 400 italic | 19 / 1.32 | The teacher's inner line, beside her portrait. [Naskh 500 20 / 1.65] |
| Student line | Fraunces 500 | 17 / 1.3 | In glass speech bubbles on art. [Naskh 600 18 / 1.55] |
| Prompt | Inter 600 | 17 / 1.35 | The doc's question, verbatim. [Plex 600 18 / 1.6] |
| Option | Inter 500 | 15.5 / 1.38 | The doc's option text, verbatim, never truncated. [Plex 500 16.5 / 1.6] |
| Body | Inter 400 | 15 / 1.5 | [Plex 400 16 / 1.7] |
| HUD numerals | Inter 600 tabular | 15 | XP and readiness. AR uses Arabic-Indic numerals via `fmtNum`. |
| Eyebrow | Inter 600 | 11, +0.14em, caps | [Plex 600 12.5, no tracking, no caps] |
| Caption / meta | Inter 500 | 12.5 | The 11 px floor applies only to the "Simulated" tag. |

- **Numerals.** AR uses Arabic-Indic everywhere (٢٥ نقطة خبرة, ٤٠٪). Signs are bidi-isolated, so `+٢٥` keeps the plus at the start. Equations stay Latin, LTR-isolated, even in AR: `x + 5 = 12`.
- **Arabic line height** is never below 1.45 for Naskh, so harakat don't clip.
- **Verbatim content** (prompts, options, cards, group and response text) is never shortened to fit. Cards grow. If a layout can't hold it, the layout changes (stacked cards, scrolling sheet), not the text.

---

## 3. Materials

| Material | Recipe | Where |
|---|---|---|
| **Paper card** | `--q-lilac-hi`, 1 px `--q-line`, radius 20, shadow: inner 1 px white top light + `0 14px 30px -16px rgba(36,22,63,.35)`. Grain shows through. | Question sheet, option cards, result rows |
| **Lifted card** | Paper card plus `0 24px 48px -18px rgba(36,22,63,.45)`, translateY(-3px), rotate(±0.8°) | A picked-up drag card, the selected MCQ card |
| **Well** | `--q-sky` with inset shadow `inset 0 2px 4px rgba(36,22,63,.08)`, radius 14, 1.5 px dashed `rgba(62,111,184,.35)` when empty | Order slots, drop-down fields, match sockets |
| **Glass (dark)** | `rgba(36,22,63,.46)`, `-webkit-backdrop-filter: blur(18px) saturate(1.3)`, 1 px `rgba(255,255,255,.22)`, radius 18. Fallback without blur: `rgba(36,22,63,.82)`. | HUD, speaker captions, Skip, board overlays |
| **Glass (light)** | `rgba(251,249,254,.78)` + blur 18, ink text | Bright plates (campus), student speech bubbles |
| **Sheet** | Paper at 96% + blur 20, top radius 28, grabber, inner top light | The question sheet that rises over the plate |
| **Foil reward** | 1.5 px `--q-foil` ring + 40 px gold/teal glow | Reward stamp, achievement badge, mission-complete card. **Only these.** |
| **Medallion** | Radial purple (or teal for effective), inner top highlight, inner bottom shade | Achievement icons, subject icons |

**Buttons.**
- **Primary:** purple gradient `#5A3A99 → #4B2E83 → #3A2368`, 54 px, radius 16, white Inter 600 16, with a teal chevron. One per screen.
- **Confirm** (after a choice is made) is the primary. Before a choice it is a sky well with muted text, "Choose an answer". It never looks disabled-grey.
- **Ghost:** 1.5 px `--q-line-2`, purple text.
- **On dark:** the primary turns lilac-paper with purple text.

---

## 4. Screen anatomy

```
┌──────────────────────────────┐ 0
│ status / Telegram header 47  │
│ ┌ HUD glass ───────────────┐ │ 54
│ │ ‹  ● ● ○ ○   ⭑ 50  ▮▮▮▯ 58│ │      challenge pips · XP · readiness (simulated)
│ │ ├──┼────●──┼────┼────┤    │ │      0–10 min story arc, ticks at 2·5·7
│ └──────────────────────────┘ │ ~118
│                              │
│      PAINTED PLATE           │      people move here (rig layers)
│   (3:4 cover, focal point)   │
│ ▒▒▒▒ handoff 160 px ▒▒▒▒▒▒▒▒ │ ~44–50%
│ ┌ question sheet (paper) ──┐ │
│ │ CHALLENGE 2 · 2–5 MIN    │ │
│ │ Build the sequence (H1)  │ │
│ │ prompt (verbatim)        │ │
│ │ [ interaction skin ]     │ │
│ │ [ Confirm  › ]           │ │
│ └──────────────────────────┘ │ 844 − 34
└──────────────────────────────┘
```

| State | Plate height | Notes |
|---|---|---|
| Beat (show) | 100% | Full bleed. The HUD is shown dimmed, subtitles sit on `--q-scrim-film`, and tap advances. |
| Question (ask) | 44–50% (min 280 px) | The sheet rises (`--q-dur-sheet`). The plate pushes in 1.06× on the relevant object or person. |
| Consequence | 62% | The sheet drops to a result card. The plate plays the reaction and the light shift. |
| Campus | 100% | Painted hub, doors as hotspots, bottom sheet. |
| Mission complete | 38% header plate | Hero shot of the teacher, with a foil card overlapping the seam. |

**Short phones (`max-height: 640px`).** The plate drops to 240 px during the question, and the sheet scrolls internally with a sticky Confirm. Confirm is always visible.

**RTL.** The UI mirrors and the art doesn't. The HUD's arc runs right → left in AR, and so do the pips. Equations and the XP star don't mirror.

---

## 5. The HUD

One glass bar, 64 px tall, under the safe area. It sits on art and fades to 40% during cinematic beats.

| Element | Spec |
|---|---|
| **Back** | 44 px glass circle, chevron (`.flip` in RTL). The first press asks "Leave the mission? Your place is saved." |
| **Challenge pips (1–4)** | Four 10 px dots, 8 px apart. Done = teal, filled. Done less effectively = teal ring, not filled (honest, not punishing). Now = white with a 3 px teal halo. Ahead = `rgba(255,255,255,.35)`. Label for AT: "Challenge 2 of 4". |
| **Story arc (0–10 min)** | A 2 px track under the pips, full HUD width minus 32 px. **Ticks at 2, 5, 7 and 10** (the doc's slots). The current segment is lit purple-300 → white. A small clock glyph rides the arc to the current slot's *start* and glides to the next slot when a challenge is confirmed (900 ms, `--q-ease-io`). Caption on the right: "Minute 2–5" / «الدقيقة ٢–٥». No countdown and no seconds. |
| **XP** | Gold star + tabular numeral "50". Max is 100 and is shown only on the complete screen. On a reward the numeral counts up (see Motion) and the star pops once. |
| **Readiness (simulated)** | A 58 × 8 px pill track in `--q-sky` with a teal fill and the numeral "58%". Directly beneath it: **"Simulated"** / «محاكاة» in 11 px caps. That label is always visible. Tapping the meter opens a sheet that explains it's a game mechanic, not a measure of real students (the doc's wording). Start 40, +15 effective, +3 less effective. |

Order LTR: back · pips/arc (centre, flexible) · XP · readiness. RTL mirrors. Under 360 px the readiness numeral hides (the fill stays) and the arc caption moves under the arc.

---

## 6. The four interaction skins

All four share the question sheet:
- **Eyebrow:** "CHALLENGE 1 · 0–2 MIN".
- **H1:** the challenge title. Fraunces is allowed here because a title is story.
- **Prompt:** verbatim, Inter 600 17.
- **The skin**, then **Confirm**.

Rules for every skin:
- Options are **shuffled per run** (seeded).
- Answer keys never reach the client UI layer.
- The first submission scores; recovery never adds XP.
- Every target is ≥ 44 px.

### 6.1 MCQ: choice cards

- **Deal-in.** Four paper cards fly in from the sheet's bottom edge, staggered 70 ms, settling with a 2 px overshoot.
- **Card.**
  - Full-width, radius 18, min-height 64, padding 14/16.
  - At the start edge: a 32 px letter medallion in the well colour (A/B/C/D in EN, أ/ب/ج/د in AR) **for reference only**. The letters are assigned *after* shuffling.
  - The option text is verbatim Inter 500 15.5, wrapping to any height.
- **Select.** The card lifts (Lifted card), its edge becomes 2 px purple, the medallion fills purple with a white letter, and the other cards drop to 92% opacity. Tapping another card moves the selection with a 180 ms crossfade.
- **Confirm.** The primary button wakes up ("Confirm move ›"). On confirm:
  1. The chosen card flies up toward the board on the plate (0.5 s arc).
  2. The sheet lowers.
  3. The consequence plays.
- **Never.** No radio dots, no green ticks or red crosses on the cards. The outcome is told by the room (§7).

### 6.2 Drag cards: order the sequence

- Four numbered **wells** (1–4) stacked vertically, 64 px min, sky-blue, dashed when empty. The step number is in a purple-500 circle at the start edge.
- The four shuffled **cards** start *in* the wells in shuffled order. This is a reorder, not a fill: it is quicker on a phone and nothing is ever "missing".
- **Lift.** On a long-press (180 ms) or immediate drag, the card rises (Lifted card), tilts 1.5° toward the drag direction, and a soft shadow grows.
- **Move.** Other cards slide out of the way with a 220 ms spring and a light `selectionChanged` haptic per slot crossed.
- **Snap.** On release the card settles into its slot with a 4 px overshoot and an `impactOccurred('light')`.
- **Accessible alternative.** Each card has ▲ ▼ buttons side by side at its end edge (44 × 44 each, lilac chip; the disabled one keeps its box at 30% opacity; accepted in LAYOUT_REVIEW_quest1 D1) that move it one slot, with the same animation. There is also a VoiceOver rotor action: "Move up / Move down".
- A drag handle (⋮⋮) at the end edge signals draggability. In RTL the handle and buttons sit on the left.

### 6.3 The sentence drop-down

- The doc's template is set as a **sentence in the serif** (Fraunces 400, 20 / 1.5), because it is the teacher's reasoning. The two blanks are **inline pills** (sky well, dashed, 40 px tall, inline-block, min-width 120) that read "choose…" / «اختر…».
- **Tap a pill.** A bottom sheet rises with that blank's three options as paper cards (Inter 500), verbatim and shuffled. Tapping one closes the sheet. The pill fills with the choice in purple Inter 600, the sentence **re-flows around it** (a 260 ms width transition), and the dashed edge becomes solid purple. Both pills filled wakes Confirm.
- **Native alternative.** Each pill is a real `<select>` under the hood (visually hidden) for screen readers and keyboard users, so the doc's "actual drop-down menus" are true.
- AR: the sentence is RTL Naskh, the pills sit in reading order, and a long option wraps the pill to a second line rather than truncating.

### 6.4 Match lines

- **Two columns.** The three student-group tiles sit at the start edge, each with a 3-face portrait strip from the class (cast per Character Bible), plus the group text verbatim. The three response cards sit at the end edge, shuffled.
- **Tap a group.** It lifts and its socket (a 12 px ring at the inner edge) glows teal.
- **Tap a response.** A **glowing line** draws from socket to socket:
  - 2.5 px `--q-teal`, with a 6 px `--q-teal-300` blur underlay.
  - It draws as an SVG path with `stroke-dashoffset` over 280 ms on a gentle S-curve.
  - Haptic `impactOccurred('soft')` and the `connect` sound.
- Dragging from socket to socket also works, with the line following the finger.
- Tapping a connected pair again unlinks it (the line retracts 200 ms). Each group takes one response. Re-pairing moves the line.
- **Narrow screens.** Stacked mode: under 360 px, or whenever a text would exceed 4 lines in its column, the layout becomes **group → chip row**. Each group card shows a "Choose a response" well that opens the response sheet (as in §6.3). Lines are replaced by a teal link chip. Same semantics, nothing truncated.
- Confirm wakes when all three are linked.

---

## 7. Consequence and recovery (visual)

| Outcome | Plate | Card | Sound / haptic |
|---|---|---|---|
| **Effective** | `--q-consequence-warm` fades in over 700 ms. Students' heads lift, two nod (rig, see Motion). A small light bloom sits on the board. | A result card rises: teal 4 px start edge, eyebrow "Effective decision", serif line (the doc's `effective` text), **+25 XP stamp** (foil, rotates in −8° → 0°), readiness +15 fill. | `chime` · `notificationOccurred('success')` |
| **Less effective** | `--q-consequence-cool` (18%, 600 ms). One named student voices the confusion in a glass speech bubble, with a confused look and head tilt. | Rose 4 px edge, eyebrow "Less effective", serif line (`lessEffective`), readiness +3, **no stamp**. A purple primary, "Recover the moment ›", opens the recovery scene. | `soft` cue · `notificationOccurred('warning')`, never `error` |
| **Recovery scene** | Same plate, push-in on the student who spoke. Teacher hint caption. | A playable reattempt or choice per the storyboard spec (C1–C4, C3 variant A/B). On completion: "Moment recovered", a teal ring, **no XP**. | `tap` |

The room tells the result first, then the card confirms it. No red, no X, no "Wrong!".

---

## 8. Screens (what each mock decides)

| Mock | Decisions |
|---|---|
| **01 Campus / subject picker** | A painted top-down-ish campus at morning light with six classroom doors, each a light-glass sign: subject, grade, teacher portrait, "4 challenges · 100 XP", plus status (new / Purposeful Launch / Developing Practice). One featured "Continue" sheet. No leaderboard (direction §6). |
| **02 Mission intro** | Full-bleed classroom plate with the teacher entering (cinematic beat 1). Display title "The Equation Challenge", topic, grade, the teacher's name. The intro text is verbatim from the doc in a glass caption. Primary "Start mission". HUD shown at 0 XP, readiness 40, arc at 0. |
| **03 C1 MCQ** | The plate is pushed in on the teacher beside a blank painted board. Four dealt cards, one selected, Confirm awake. |
| **04 C2 Order** | An over-the-shoulder plate. Four wells with cards, one lifted mid-drag with ▲▼ shown. |
| **05 C3 Drop-down** | The plate shows two students' mini-whiteboards (17 and 7). This is painted, and the equation numbers are overlaid by UI, not painted. The serif sentence has one pill filled and the option sheet open on the second. |
| **06 C4 Match** | Group tiles with face strips, response cards, two lines drawn and the third pending. |
| **07 Consequence** | The warm room with heads up, result card, +25 stamp, readiness 40 → 55 animating, the teal pip filled. |
| **08 Mission complete** | Hero header plate, foil card: "Purposeful Launch", 100 XP, a 4-row challenge summary (teal ring / filled), simulated readiness 40 → 100, the subject achievement badge, Replay (ghost) + "Next classroom" (primary). |

EN mocks use **Mathematics (Ms. Sara)** and AR mocks use **Arabic (Ms. Mariam)**. Both use the docs' verbatim text, so RTL is tested on content authored in Arabic.

How the mocks are built:
- They are data-driven: [`mocks/quest.html`](mocks/quest.html)`?s=<screen>&lang=<en|ar>`, rendered by [`mocks/render.cjs`](mocks/render.cjs) to `01-campus-en.png` … `08-complete-ar.png` plus [`mocks/contact.jpg`](mocks/contact.jpg).
- Lines the team wrote (not in the docs) carry `data-draft` in the HTML, for Alef review:
  - the C1 caption;
  - the Arabic C1/C2 titles and C2 prompt;
  - the student bubbles;
  - the Arabic effective line, since the Arabic doc has no effective/less-effective text.
- The painted art is **stand-in**: crops of the retired game's classroom scenes, with no Toki. It is there only to show composition. The production plates come from [ART_BRIEF.md](ART_BRIEF.md).
- The complete screen shows a 75 XP run (one challenge recovered) on purpose, so the honest "Recovered" row and the ≥ 75 = Purposeful Launch rule are both visible.

---

## 9. iOS 12 floor and Telegram

- Carried from the premium guide: no flex `gap`, no `aspect-ratio`, no `:is/:where`, no `color-mix`, no `inset`; `-webkit-` backdrop-filter and mask with solid fallbacks; JPEG plates (no WebP); conic gradients behind `@supports`.
- Telegram:
  - Haptics on commits and rewards only, rate-limited (80 ms).
  - `CloudStorage` keys sanitised.
  - Header colour set to `--q-purple-900` on beats and `--q-lilac` on paper screens.
  - The back button is mapped to our Back.
- Sound is optional. Every cue has a caption or visual twin.
