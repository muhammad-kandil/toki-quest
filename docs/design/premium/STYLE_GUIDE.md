# Premium style guide: "Painted Storybook"

*Layla, art director and UI lead, Toki Studio · 29 Nov 2026 · branch `layla-premium`*

This is the direction we build to. The studio director signed it off, and it has no flat fallback. The client brief was: *"No flat... the game has to be sexy."* The painted scenes come from the Gemini app (see [ART_BRIEF.md](ART_BRIEF.md)). This document covers everything around those paintings: the colour, type, materials, icons, motion, sound and haptics, and how UI sits on art.

Tokens live in `src/teacher/theme.css` as `--p-*`. Setting `data-skin="premium"` on `.teacher-app` also remaps the legacy `--t-*` names, so existing screens move over with no code change. Mocks are in [`mocks/`](mocks/), at 390×844 and DSF 2. Run `node docs/design/premium/mocks/render.cjs` to re-render them.

| | | | |
|---|---|---|---|
| ![start](mocks/01-start.png) | ![film](mocks/02-film-open.png) | ![hub](mocks/03-hub-l01.png) | ![hub ar](mocks/13-hub-ar.png) |
| ![investigate](mocks/04-investigate.png) | ![sort](mocks/05-sort.png) | ![discovery](mocks/06-discovery.png) | ![ending](mocks/07-film-ending.png) |
| ![end card](mocks/08-endcard.png) | ![campus](mocks/09-campus.png) | ![toolkit](mocks/10-toolkit.png) | ![term pass](mocks/11-termpass.png) |
| ![shop](mocks/12-shop.png) | ![icons](mocks/icons-sheet.png) | | |

Every picture in the mocks is labelled **stand-in art**. Those are existing repo images (`public/art/scenes/*.jpg`, `public/story/**/*.jpg`, `public/art/map/background.jpg`), cropped to show composition only. Some of them contain Toki, the coach-game mascot. That's the stand-in, not the direction: the production paintings have no mascot.

---

## 0. Five rules

1. **The painting is the hero.** UI frames it and never competes with it. A scene takes the top 55–60% of the phone, edge to edge, and fades into the paper panel without a seam. There is no letterbox and no 2:1 strip.
2. **Two materials only.** On paintings we use **glass**: dark, blurred and lightly bordered. Off paintings we use **paper**: warm, grainy and lit from above. Flat white boxes and flat purple bars are out.
3. **Two voices.** A serif carries the story: Ms. Mariam's thoughts, names, titles and endings. A quiet sans carries the instructions: what to tap, counts and buttons. If a line is an instruction, it is never in the serif.
4. **Colour means something.** Amber means "look here / now", teal means "found / good", and rose means "needs care". Indigo is ink and light. Students never wear brand colours. Nothing is coloured just to decorate it.
5. **Restraint is the luxury.** One primary button per screen, one accent per icon, one moving thing at a time. We aim for the calm of Monument Valley's UI and the warmth of Florence, not a casino.

---

## 1. Layout over painted art

```
┌──────────────────────────┐  0
│ status bar (safe-top 47) │
│ ▔▔▔▔ stage rail ▔▔▔▔▔▔▔▔ │  50   3 px segments, amber = now
│ (‹)  EYEBROW         (⏰) │  60   glass 44 px buttons, serif title ≤ 2 lines
│      Scene title          │
│ ░░░░ top scrim ░░░░░░░░░ │ ≤170
│                          │
│     PAINTED SCENE        │       hotspot tags above heads
│     (cover, focal point) │
│ ▒▒▒▒ handoff gradient ▒▒ │ ~420  150 px fade into paper
│ (◉) Mariam's thought     │ ~430  panel starts 60 px inside the fade
│ ┌ student row ────────┐  │
│ ┌ student row ────────┐  │
│ ┌ student row ────────┐  │
│ [Board] [Laptop] [Shelf] │
└──────────────────────────┘  844 − safe-bottom 34
```

| State | Scene height | Token | Notes |
|---|---|---|---|
| Hub / playable scene | 58vh (min 300 px) | `--p-scene-h` | Full cast visible. Hotspots live. |
| Investigation (one student) | 46vh | `--p-scene-h-focus` | The camera pushes in on the student (1.05–1.3×). Their line sits on the art in a glass bubble. |
| Task (sort, match, order, plan, compare, pattern) | 38vh | `--p-scene-h-task` | The camera settles on the object that triggered it (the laptop, the board). The crop is at most 1.4:1, never a strip. |
| Film (opening, endings) | 100vh | none | Full bleed. Subtitles sit on the film scrim. |
| Campus | 100vh | none | The painted map fills the screen. A glass-paper sheet sits at the bottom. |
| Sub-screens (toolkit, Term Pass, store, notebook) | 208 px header plate | none | A painted header fades to paper behind the title. |

- **Cropping.** Plates are painted 3:4 portrait (see the art brief) and drawn with `background-size: cover` from a per-plate **focal point** (`focal.x/y` in `plates.json`). All hotspots sit inside the *action-safe box*, x 6–94% and y 14–86%. That way a 320×568 crop (≈0.94:1 scene) and a 412×915 crop (≈0.75:1) both keep every student.
- **Top scrim.** `--p-scrim-top`, 170 px. It holds white text at at least 4.5:1 over any plate. Painters keep the top 12% of each plate calm (ceiling, wall).
- **Handoff.** `--p-handoff`, 150 px. It runs from transparent to `--p-paper`. The panel overlaps it by 60 px, so the first line of the panel (Mariam's thought, in ink) sits on at least 78% paper. There is never a hard sheet edge or a drop shadow between scene and panel (fixes L-26b).
- **Short phones (`max-height: 640px`).** The scene drops to `--p-scene-h-min` (300 px), the thought clamps to 2 lines, and the object row folds into the scene as markers only. The panel is bottom-anchored, so the primary CTA is always above the fold (fixes L-06).
- **Safe areas.** Top: `env(safe-area-inset-top)` plus 3 px for the rail. Bottom: 34 px on notch phones. Telegram's own header is hidden in fullscreen. When it isn't, the rail drops under it.

### Hotspots: one tag per person, on the person

The current markers sit between two students (L-01). Instead:

- **Student tag**: a glass pill, 32 px tall with a 44 px hit area, made of an amber dot and the name. It is centred on the **figure's x** and sits just **above the head**, with a 12 px stem that fades down towards the head. It never covers a face. Once the student has been looked at, the dot turns teal.
- **Breath**: a soft lamplight pool (`--p-breath`, screen blend) sits behind each unread student, the size of their torso. See Motion for how it moves.
- **Objects**: a 34 px glass ring with a line icon and a 44 px hit area. They have no text label on the art. Their names appear in the object row under the student rows.
- **Cue rows** replace the six chips. Each row has a portrait crop of the student from the same plate, the name in the serif, and the visible cue in sans ("Rereading yesterday's worksheet"), with a status at the end. The art cue and the text cue always match.
- **Coordinates.** Record them in plate percentages (see the art brief, section 6). The runtime maps them through `cover` maths. An e2e check asserts that each tag's centre is within ±10 px of the figure centre.

---

## 2. Colour with depth

### Palette

| Role | Token | Hex | Use |
|---|---|---|---|
| Night | `--p-night` | #120D26 | Film background, ending fade |
| Ink 900 | `--p-ink-900` | #1A1433 | Start screen, primary button base |
| Ink | `--p-ink` | #231B45 | Body text (16:1 on paper) |
| **Alef indigo** | `--p-indigo` | #3B2A78 | Headings, Mariam's thought, icon ink |
| Indigo 500 / 300 / 100 | | #5B47A8 / #A99BE0 / #ECE8F7 | Icons / foil and dark-mode ink / wells |
| **Alef teal** | `--p-teal` | #2AD7BE | Found, good, claim, discovery medallion. **Fill only.** |
| Teal ink | `--p-teal-ink` | #0B7466 | Teal as text (5.7:1) |
| **Alef orange (amber)** | `--p-amber` | #F5A623 | Look here, next, now, hotspot dot |
| Amber 300 | `--p-amber-300` | #FFD38A | Lamplight, accents on dark |
| Amber ink | `--p-amber-ink` | #8A5200 | Amber as text (6.4:1) |
| Rose | `--p-rose` / `-ink` | #D9546A / #A8334A | Needs care. Never "wrong". |
| Sky | `--p-sky` / `-ink` | #5B8FD9 / #2A64B0 | Insight outcome, Launch-stage tools |
| Paper | `--p-paper` | #FBF6EC | Page |
| Paper hi | `--p-paper-hi` | #FFFDF8 | Cards |
| Sand / Sand 2 | | #F3EAD9 / #EADFCB | Wells, segmented controls, empty tracks |
| Stone / 600 / 800 | | #D6C8B0 / #9A8A70 / #5E5243 | Rules / section labels / small text on sand |
| Muted | `--p-muted` | #5E5584 | Secondary text (6.8:1 on white) |

Contrast rules: body text is `--p-ink` or `--p-muted`, never `--p-stone-600` (that one is for 11 px caps labels only). Teal and amber are fills; as text they use their `-ink` versions.

### Light, gradients and scrims

| Token | What it does |
|---|---|
| `--p-scrim-top` | Night at 66% → 0 over 170 px. It sits behind the HUD on every plate. |
| `--p-handoff` | Paper 0 → 55 → 92 → 100% over 150 px. The scene melts into the panel. |
| `--p-scrim-film` | Night 0 → 55 → 90% over the bottom 430 px of a film. Subtitles sit here. |
| `--p-vignette` | A 120 px inset night shadow. It pulls the eye to the middle of a plate. |
| `--p-lamp` | Amber radial from the window corner, screen-blended. It warms stand-ins and harmonises plates from different sessions. |
| `--p-bloom` | The tool-discovery light behind the card. |
| `--p-breath` | The hotspot light pool. |
| `--p-dusk` | Start-screen and certificate background behind the art. |
| `--p-foil` | Teal → lilac → amber at 135°. It's the 1.5 px edge on tool cards, ending seals and the certificate. It's the one "precious" material, and only rewards get it. |
| `--p-grain` | Inline SVG fractal noise (no file). Multiply at 10% on paper, screen at 6% on dark. It goes over the whole app, so flat UI and painted plates share one surface. |

---

## 3. Type

| | English | Arabic |
|---|---|---|
| Story voice (titles, names, Mariam's thoughts, endings, film subtitles) | **Fraunces** 400 italic, 500, 600 | **Noto Naskh Arabic** 500, 600 |
| Interface (instructions, buttons, counts, labels) | **Inter** 400, 500, 600 | **IBM Plex Sans Arabic** 400, 500, 600 |

**Why.**
- **Fraunces** is a "soft" old-style serif: warm, a little bookish, with real italics. It reads as *picture book for grown-ups* rather than corporate. Its italic is the voice of Ms. Mariam's inner monologue. It replaces Baloo 2, whose rounded weight read as a kids' app (art review §1.8). Lora is the fallback stack: same family of warmth, less character.
- **Inter** is already shipped and stays. It is neutral, has tabular figures, and holds up at 11 px.
- **Noto Naskh Arabic** is a true Naskh, the book hand Gulf teachers read every day. It has correct letter joins, full harakat support and comfortable x-height on a phone. It sits beside Fraunces in tone (a calligraphic serif voice), where Baloo Bhaijaan is playful. We rejected Amiri: beautiful, but its small eye and tall ascenders get cramped at 18–21 px on phones.
- **IBM Plex Sans Arabic** is already shipped. Its metrics and stroke match Inter's, so UI in mixed-language strings doesn't jump.

**Self-hosting.** Use `@fontsource/fraunces` (latin 400, 400-italic, 500, 600 at about 18–23 KB each), `@fontsource/noto-naskh-arabic` (arabic 500, 600 at about 57 KB each) and the existing Inter and Plex packages. WOFF2 works on iOS 12. Use `font-display: swap`. Arabic Naskh loads only when `lang=ar`, by importing it in the AR string chunk or with a `unicode-range`. Latin users never download it. Copies are in `mocks/fonts/` for the mocks. Licence: all are OFL 1.1.

### Scale (EN; AR in brackets)

| Style | Font | Size / line height | Notes |
|---|---|---|---|
| Display | Fraunces 500 | 44 / 1.02, −0.025em | Start title. Italic word in amber-300. |
| Film subtitle | Fraunces 400 italic | 27 / 1.28 [Naskh 500 25 / 1.7] | Max 3 lines. Bottom 112 px above safe area. |
| H1 | Fraunces 600 | 30 / 1.08 | Sub-screen titles, end-card title (32). |
| Scene title (HUD) | Fraunces 600 | 21 / 1.12, 2-line clamp [Naskh 22 / 1.35] | Fixes L-02: no ellipsis at 320. |
| H2 | Fraunces 600 | 22 / 1.15 | Interaction headings. |
| Thought | Fraunces 400 italic | 20 / 1.3 [Naskh 500 21 / 1.65] | Mariam's inner voice, always beside her portrait. |
| Name | Fraunces 600 | 18 / 1.15 [Naskh 600 18 / 1.45] | Students in rows, items, tools (17). |
| Body | Inter 400 | 15 / 1.5 [Plex 16 / 1.7] | |
| Cue / secondary | Inter 400 | 13.5 / 1.35 [Plex 14] | `--p-muted` |
| Button | Inter 600 | 16 [Plex 17] | Sentence case always ("Start playing", fixes L-27). |
| Eyebrow | Inter 600 | 11, +0.14em, caps [Plex 12.5, no tracking, no caps] | Teal-ink on paper, teal on art, amber-300 on film. |
| Meta / caption | Inter 500 | 12–12.5 | Floor is 11 px. Nothing smaller (fixes L-16). |

- **Numerals.** EN uses Inter's tabular figures. AR uses **Arabic-Indic everywhere** through one `fmtNum(lang)` (fixes L-12), including clocks (٧:٤٠), counts and `+N` (written `+٣` with an LRM/RLM pair so the sign stays at the start).
- **Arabic line height** is never below 1.35, including display. That gives Naskh's descenders and harakat room (fixes the sub-pixel clipping note in the layout review).
- **Latin names inside RTL** get `unicode-bidi: plaintext` (fixes L-19).

---

## 4. Materials

| Material | Recipe | Where |
|---|---|---|
| **Paper card** | `--p-paper-hi`, 1 px `--p-line` border, radius 18, `--p-card-shadow` (an inner top light of 1 px white at 95%, plus a long soft indigo shadow −14 px spread). Grain shows through. | Rows, evidence, stats, items |
| **Lifted card** | Same, with `--p-card-shadow-2`. When selected: a 1.5 px amber border, a 4 px amber halo at 18%, `translateY(-2px) rotate(-0.6deg)`. | Selected sort card, chosen item |
| **Sealed card** | Paper gradient #FFFAF0 → #F6ECD9, 1.5 px dashed amber at 45%, no shadow, with an amber icon tile and "Look ›". | Unopened evidence. It replaces the flip card, so text is never cut (L-03). |
| **Well** | `--p-sand` with `--p-well` inset shadow, radius 14–16. | Sort bins, segmented controls, empty slots, toolkit "still to find" |
| **Glass (dark)** | `--p-glass` with `-webkit-backdrop-filter: var(--p-glass-blur)`, a 1 px white 20% border and `--p-glass-shadow`. **Fallback:** `--p-glass-solid` when `@supports` fails. | Everything on paintings: HUD, tags, rings, the speech bubble, film controls |
| **Glass (light)** | `--p-glass-light`, ink text, `--p-indigo-100` icon chip. | Bright plates (campus, daylight exteriors) |
| **Sheet** | Paper at 94% with an 18 px blur, radius 26, an inner top light, and a long shadow. | Campus "next lesson", settings, confirmations |
| **Foil reward** | A 1.5 px `--p-foil` ring around paper or a night medallion, plus a 30–60 px amber glow. | Tool card, ending seal, certificate. **Only these.** |
| **Medallion** | Radial teal (or amber or sky by stage), an inner top highlight, an inner bottom shade, and a 6–8 px tinted halo. | Tool icons, the discovery hero |

**Buttons.**
- **Primary** is lit indigo (`--p-btn`): 54 px tall, radius 16, white Inter 600, with an amber chevron. There is one per screen.
- **On dark screens**, primary becomes paper (`--p-btn-paper`) with ink text.
- **Teal** is reserved for "add to toolkit" and "claim", the moments of gain.
- **Ghost** has a 1.5 px `--p-line-2` border.
- **Locked choices** keep full-contrast text in a dashed well with a lock line above (fixes L-11).

---

## 5. Iconography: "Ink & Lamplight"

One custom set, drawn in-house. Masters are in [`mocks/icons.js`](mocks/icons.js) and the sheet is [`mocks/icons-sheet.png`](mocks/icons-sheet.png). It replaces every Unicode glyph (✎ ⌂ ✉ ◆ ◎ ▲ ?).

- **Grid:** 24 px, 2 px padding, round caps and joins.
- **Stroke:** 1.75 px at 20–24 px, 2.0 at 16–18, 1.6 at 32, 1.5 at 48 (medallions). The colour is `currentColor`.
- **One accent shape** per icon, filled with `--i-accent` (amber by default). It turns teal on found or done, and white inside medallions. The accent is the "lamp": the place your eye lands.
- **No fills, no gradients, no emoji,** and no text inside icons.
- **RTL:** only directional icons mirror (back, next, skip, extend, exit-ticket, gaze), via `.flip`. Everything else stays.

**The full list (69):**

| Group | Icons |
|---|---|
| Navigation and system (17) | back, next, close, skip, play, pause, replay, settings, sound, mute, haptic, language, access, info, lock, check, plus |
| Economy and meta (11) | xp, note (thank-you note), toolkit, notebook, map, community, store, pass (Term Pass), certificate, bell (before the bell), clock |
| Investigation and scene objects (15) | look, evidence, student, speech, thought, tablet, desk, page, gaze, board, laptop, books (bookshelf), window, beaker, scale |
| NCLE tools (13) | present-mode, gamification, need-help, see-why, ai-helper, practice, teams, assign, class-progress, exit-ticket, show-my-learning, exam-prep, pathways |
| Campus places (8) | office, library, staffroom, classroom, yard, canteen, noticeboard, store |
| Outcomes, stages and event kinds (11) | good, mixed, care, insight · launch, facilitate, extend · flag (early finisher), quiet (low participation), spark (new event), bolt (unexpected); needs-help reuses need-help |
| Ending badges (4) | end-evidence (Evidence to Action), end-opportunity (An Unexpected Opportunity), end-launch (Purposeful Launch), end-puzzle (The Unfinished Puzzle) |

The illustrator finalises these as one SVG sprite (`src/teacher/icons.svg`, inlined at boot). Two things need a second pass: `exam-prep` needs its accent, and `canteen` needs balance.

---

## 6. Motion language

**Principle: the room breathes, the UI settles.** Paintings move slowly and continuously. UI moves once, quickly, and stops.

| Token | Value | Use |
|---|---|---|
| `--p-ease-out` | cubic-bezier(.16, 1, .3, 1) | Cards, sheets, reveals: fast start, long settle |
| `--p-ease-in-out` | cubic-bezier(.65, 0, .35, 1) | Camera moves, crossfades |
| `--p-ease-breath` | cubic-bezier(.37, 0, .63, 1) | Sine for breathing and drift |
| `--p-ease-spring` | cubic-bezier(.34, 1.36, .64, 1) | Medal pop, tool card landing (once per moment) |
| `--p-dur-tap` | 120 ms | Press: scale .97, shadow flattens |
| `--p-dur-ui` | 240 ms | Toggles, tabs, chip state |
| `--p-dur-card` | 420 ms | Card in or out, sheet, panel content |
| `--p-dur-reveal` | 640 ms | Evidence unseal, outcome card |
| `--p-dur-crossfade` | 900 ms | Plate to plate |
| `--p-dur-aha` | 1600 ms | The whole discovery sequence |
| `--p-dur-breath` | 3600 ms | Hotspot breathing period |
| `--p-dur-drift` | 14 s | Idle Ken Burns |
| `--p-stagger` | 60 ms | Lists |

**Scenes: parallax and drift.**
- **Idle drift.** Each plate drifts 1.00 → 1.035 scale with a 6 px pan toward its focal point over 14 s, then alternates back. It runs on a `transform` only, on its own composited layer.
- **Parallax (two-layer, no tilt sensors).** For each plate the art brief asks for a matching **light pass**: window shafts and dust motes on near-black, used with `mix-blend-mode: screen`. It sits above the plate and drifts at 1.6× the plate's speed in the opposite direction. That gives depth without cut-out characters. When a panel scrolls, the plate translates at 0.4× the scroll (it settles behind the paper).
- **Camera.** Moves between hub, focus and task use `--p-ease-in-out` over 700 ms. The crop pushes in on the student's focal box while the scene height animates 58 → 46vh. On return, the camera pulls back to the same frame the player left from.

**Character "breath" on hotspots.** We can't rig paint, so we fake life with light and lens:
1. **The light pool** (`--p-breath`) behind each unread student scales 0.94 ↔ 1.06 and fades 0.55 ↔ 0.9 on `--p-dur-breath` with the sine ease. Each student is offset by 1.2 s, so the room never pulses in unison.
2. **Micro-lens.** A copy of the plate is clipped to the student's figure box with `-webkit-mask-image: radial-gradient(...)` (iOS 12 supports the prefixed mask). It scales 1.000 ↔ 1.012 from the figure's base on the same breath, which reads as a chest rising.
3. **The tag** bobs 1.5 px.

Once the student has been looked at, all three stop and the dot turns teal. Under reduced motion, there is no pool animation; the dot simply glows.

**Card reveals.**
- **Panel content:** rows rise 12 px and fade in, staggered 60 ms, over `--p-dur-card`.
- **Evidence unseal:** the dashed edge draws solid (border-color, 240 ms). The sealed face slides up 8 px and fades out while the evidence text types in by line (opacity per line, 60 ms stagger). Then the icon tile cross-fades amber → teal. Total 640 ms. There is no 3D flip: flips crop text and fail on iOS 12 `backface-visibility` with nested transforms.
- **Outcome card:** rises from the panel with a 4 px overshoot (spring), and its tone stripe wipes in from the start edge.

**The tool-discovery "aha" (1.6 s, tap to skip to the end state).**

| t (ms) | What happens |
|---|---|
| 0 | The outcome lands. Haptic `notificationOccurred('success')`. Sound `discover`. |
| 0–300 | The scene blurs 0 → 3 px and dims to 62–82% night. The music ducks. |
| 150–700 | The amber **bloom** grows from the student who unlocked it (scale .4 → 1). Slow conic rays rotate 6°. Five motes drift up. |
| 300–900 | The **card** rises 40 px with scale .92 → 1 (spring). Its foil edge brightens as a moving gradient position. |
| 700–1100 | The **icon draws itself**: `stroke-dashoffset` 60 → 0 on the medallion icon, then the accent dot pops (scale 0 → 1.2 → 1). A light tick of haptic `impactOccurred('soft')`. |
| 1100–1600 | The name, stage, "what" and "Try it Monday" fade up, staggered. The teal CTA appears last. |
| On "Add to my toolkit" | The card shrinks toward the toolkit counter on the HUD. The counter ticks (5 → 6) with `selectionChanged()`. |

**Films (opening and endings).**
- **Beats** cross-fade at 900 ms, never as hard cuts, except OPEN-04's push-in, which is the one deliberate cut.
- **Ken Burns** per beat follows the storyboard (5% push, 135% push-in, pull-back).
- **Subtitles** fade up 8 px over 420 ms after each cut, then hold. The speaker eyebrow leads by 120 ms.
- **Into an ending:** an "amber light wipe". A soft `--p-amber-300` gradient sweeps across at 30% opacity over 900 ms while the plate cross-fades, which reads as morning light coming in. Then the ending seal pops (spring) and the title fades up.
- **Ending → end card:** the plate scales down into the end card's header band (shared-element style, 640 ms). The seal travels to its place on the card.
- **The Unfinished Puzzle** uses a cooler wipe (sky at 20%) and no seal pop. It is a quieter resolve.

**Reduced motion.** There is no drift, breath, parallax or rays. Cross-fades last 200 ms. Discovery shows its end state with the bloom static. Films show stills and keep their subtitles.

---

## 7. Sound and haptics per interaction

Sound uses the existing Web Audio cues in `src/audio/sfx.ts`: soft, short and tonal, with music out of the classroom. Haptics use `Telegram.WebApp.HapticFeedback`. Both are optional and respect the mute and Haptics settings. Every cue has a visual twin.

| Interaction | Sound (`sfx` cue) | Haptic |
|---|---|---|
| Any button press | `tap` | `impactOccurred('light')` |
| Tab, segment or filter change | none | `selectionChanged()` |
| Tap a student tag / object ring | `step` | `impactOccurred('soft')` |
| Camera pushes in to a student | room tone ducks (`duckRoom(true)`) | none |
| Unseal one piece of evidence | `discover` (short) | `impactOccurred('light')` |
| All evidence seen, choices unlock | `evidenceAll` | `notificationOccurred('success')` |
| Pick up a card (sort, order, match) | `tap` | `impactOccurred('rigid')` |
| Drop in the right place (when checked) | `correct` | `impactOccurred('medium')` |
| Drop in a place that's not right | `lookAgain` (a question, not a buzzer) | `notificationOccurred('warning')` |
| Choose an action (commit) | `step` | `impactOccurred('medium')` |
| Outcome: good / insight | `correct` | `notificationOccurred('success')` |
| Outcome: mixed / needs care | `risk` (soft minor) | `notificationOccurred('warning')`. **Never** `error`. |
| Bell clock passes a minute | none | `selectionChanged()` |
| Bell runs out | `door` | `impactOccurred('heavy')` |
| **Tool discovery** | `discover`, then `reveal` swell | `notificationOccurred('success')`, then `impactOccurred('soft')` on icon draw |
| Add to toolkit (counter ticks) | `tap` | `selectionChanged()` |
| Film beat advance | `wipe` (very low) | `impactOccurred('soft')` |
| Skip film | none | `impactOccurred('light')` |
| Ending reveal (seal pops) | `badge` (about 1.2 s) | `notificationOccurred('success')` |
| End card stats count up | none | `selectionChanged()` once at the end |
| Campus pin tap / travel | `travel` | `impactOccurred('light')` |
| Term Pass claim | `badge` (short variant) | `notificationOccurred('success')` |
| Store purchase | `correct` | `impactOccurred('medium')` |
| Not enough notes | `lookAgain` | `notificationOccurred('warning')` |
| Certificate | `quest` (heard once) | `notificationOccurred('success')` |

Haptics are rate-limited to one per 80 ms, and `selectionChanged` to one per 120 ms. When `HapticFeedback` is missing (browser or old client), the call does nothing.

---

## 8. Screen notes (what each mock decides)

| Mock | Decisions |
|---|---|
| **01 Start** | Full-bleed morning plate, dusk fade, title in Fraunces with an amber italic word. One paper primary ("Continue the morning" plus a meta line) and one glass secondary. The language toggle and sound sit in the top glass. No seed, no toolkit grid and no duplicate title (L-06, L-30, L-35). Bottom-anchored, so it fits 568 px tall. |
| **02 Opening film** | Full bleed. Five thin progress segments with no labels (L-25). Skip as a 44 px glass pill. The speaker eyebrow and italic subtitle sit on the film scrim. A light "thought" made of three motes, not a drawn bubble. No empty indigo (L-26a). |
| **03 / 13 Hub (EN / AR)** | 58vh plate. Tags sit above heads on figure x (L-01). Cue rows show portraits. Objects are a quiet row. The title can wrap to 2 lines (L-02). The AR mirrors the UI only; the art is not mirrored. Numerals are Arabic-Indic. |
| **04 Investigate** | Push-in on Ahmed, with his line as glass on the art. Evidence is stacked as full-width paper cards (no flip, no truncation: L-03). The next clue is a sealed card. Locked choices stay readable (L-11). |
| **05 Sort** | Tap-to-place: the selected card lifts. Bins are a 2×2 grid of wells at every width (L-04), with `overflow-wrap: break-word`. The target bin glows amber. Live count, and the scene settles on the laptop. |
| **06 Discovery** | Dimmed and blurred scene, bloom, foil-edged paper card, teal medallion. "Try it Monday" sits in an amber note. One teal CTA plus "Keep playing". |
| **07 Ending film** | Full-bleed next-morning plate, "The next morning" time card, foil seal, serif title, italic narration. One unlabelled progress line (L-13). |
| **08 End card** | The ending plate as a header band and the seal on the seam. Stats in one card. Term Pass progress with "+1 step" spaced from the heading (L-14). Path chips are numbered with no separators, so nothing is orphaned (L-21). One primary, "Back to campus", and a ghost "New session" (L-14). |
| **09 Campus** | Painted map, full bleed. Light-glass pins at 44 px with icon chips (L-09c). The HUD has the teacher chip, a Term Pass ring and settings (no overflow at 320: L-07), and it reads **Grade 7 · Science**. A bottom sheet shows the next lesson and quick links. No empty sand (L-26c). |
| **10 Toolkit** | Painted header, a 13-segment found meter, and a segmented stage filter at 44 px (L-09d). Found tools are paper tiles with stage-coloured medallions. Unfound tools are embossed silhouettes with **one** caption (L-30). |
| **11 Term Pass** | Two lanes around a lit vertical track. Cards are auto-height (L-05). The kind label is at least 11 px (L-16). Claim is 36 px with a 44 px hit area (L-09e). Ready cards have a teal ring; locked cards are dimmed paper with "After lesson N". |
| **12 Store** | "Thank-you notes only" stated in the header. A segmented tabs bar at 44 px. Item cards use painted still-life thumbnails. The price is a ghost button; only the selected affordable item fills (L-36). Owned items read "In your room". |

**Layout-review items fixed by system rather than by a mock:**
- **L-08:** Community gets an illustrated empty state (the noticeboard plate plus one sentence and "Back to campus"), or its pin hides until there is content.
- **L-17:** The pattern disclaimer wraps.
- **L-18:** The settings sheet is a scrolling sheet with a sticky Close.
- **L-20:** The toast is light paper on dark screens.
- **L-22 and L-34:** Compare cards stretch and use the body face.
- **L-23:** `user-scalable=no` is removed.
- **L-24:** Sub-screen titles are two-line serif.
- **L-28:** Single evidence cards have no minimum height.
- **L-29:** Pluralisation fixed.
- **L-31:** Icons go inline under 360 px.
- **L-32:** The certificate uses the universe name and is vertically centred.
- **L-33:** One chip per effect.

---

## 9. iOS 12 floor (Telegram on old iPhones)

- No flex `gap` (use margins), no `aspect-ratio` (use padding-top boxes or fixed heights), no `:is` / `:where`, no `color-mix`, no `inset` shorthand.
- `backdrop-filter` needs the `-webkit-` prefix. Wrap it in `@supports ((-webkit-backdrop-filter: blur(1px)) or (backdrop-filter: blur(1px)))`, otherwise use `--p-glass-solid`.
- `mask-image` needs `-webkit-mask-image` (micro-lens breath, toolkit fades).
- `mix-blend-mode: screen` and `multiply` are fine. Turn the grain off under `prefers-reduced-transparency` and on low-power devices (more than 2 long frames on boot).
- `repeating-conic-gradient` is **not** on iOS 12. The discovery rays fall back to bloom only (`@supports (background: conic-gradient(red, red))`).
- JPEG plates only (no WebP on iOS 12). Load one plate at 1080 px wide at q≈78; preload the next plate during the current beat.
