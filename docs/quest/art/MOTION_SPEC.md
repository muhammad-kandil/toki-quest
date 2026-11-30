# Alef Classroom Quest: motion spec

*Layla, art director, Toki Studio · 30 Nov 2026 · branch `quest-art`*

**Principle:** *the room is alive, the UI is calm.*
- People breathe, blink, look and react all the time, quietly.
- The camera moves slowly and on purpose.
- UI elements move once, quickly, then stop.
- Big motion is reserved for the three reward moments: the consequence, the stamp and mission complete.

Defaults:
- The engine is a **GSAP puppet rig in code**.
- **Rive** replaces the character layer only if the Cadet plan is bought. Its state machine is specified here so the switch is mechanical (§5).
- Everything degrades to the reduced-motion fallback (§4).

---

## 1. Tokens

Tokens live in `src/quest/motion.ts` and are mirrored as CSS custom properties.

| Token | Value | Use |
|---|---|---|
| `ease.out` | `cubic-bezier(.16, 1, .3, 1)` (GSAP `expo.out` feel) | Cards, sheets, reveals |
| `ease.io` | `cubic-bezier(.65, 0, .35, 1)` | Camera, arc glide, crossfades |
| `ease.breath` | `cubic-bezier(.37, 0, .63, 1)` (sine) | Idles |
| `ease.spring` | `back.out(1.6)` | Stamp, card snap, medal (once per moment) |
| `ease.settle` | `elastic.out(1, .55)` | Hand-raise top, card overshoot (subtle) |
| `dur.tap` | 120 ms | Press feedback (scale .97) |
| `dur.ui` | 220 ms | Selection, chips, re-flow |
| `dur.card` | 420 ms | Sheet rise, card deal (per card) |
| `dur.reveal` | 640 ms | Result card, line draw sequence |
| `dur.light` | 700 ms | Consequence light shift |
| `dur.camera` | 900–1400 ms | Push and pan |
| `dur.beat` | 3–6 s | One "show" beat (tap to skip) |
| `stagger` | 70 ms | Dealt cards, list rows |
| `dur.breath` | 3.6–4.4 s | Idle breathing (per-character offset) |
| `blink` | every 2.8–6.2 s (random, seeded), 130 ms close + 90 ms open | All characters with eyes |

---

## 2. Per-beat animation (Mission 01, every subject)

Each challenge runs **Show → Ask → Commit → Consequence → (Recovery) → Glide.** Times are from the start of the beat.

| Storyboard frame / beat | Plate and camera | Characters (rig actions) | UI | Sound · haptic |
|---|---|---|---|---|
| **1 · Enter** (intro) | P1-wide. Camera starts at 1.12× on the door and pans 6% to the board over 4.2 s, `ease.io`. Parallax: foreground ×1.4, plate ×1.0, back light pass ×0.7. | **Walk-in** (§3.1) from the door to the board mark, 2.6 s. Students: two **head turns** toward the door at 0.4 s and 0.7 s, staggered; D **blinks**. | HUD fades in at 2.8 s (40%). Title card rises at 3.0 s. "Start mission" at 3.6 s. | Bell (0 s), room tone up · none |
| **2 · Set the purpose** (C1 show) | Cut to P0-hero, slow push 1.00 → 1.05 over 5 s. | Teacher **turns to the board** (0.3 s), **points** (0.6 s, held). Students **look up** (0.5–0.9 s, staggered). | Board overlay (glass) shows the doc's situation line. Sheet rises at the end of the beat (or on tap). Cards **deal** (§3.10). | Soft whoosh on sheet |
| **Commit (any)** | Push 1.05 → 1.08 on the relevant person or object, 600 ms | Teacher **nod** (small) | The chosen card flies to the board (MCQ), the order locks (cards settle, 1 px shadow), pills glow (drop-down), lines pulse once (match). The sheet lowers 420 ms. | `step` · `impactOccurred('medium')` |
| **3 · Consequence: effective** | Light **warm** shift (§3.12). Camera pulls back 1.08 → 1.02, 900 ms. | Students **heads up** + two **nods** (offset 150 ms) + a small **smile** mouth. Teacher **warm smile**. | Result card rises (`dur.reveal`, spring 4 px). **+25 stamp** (§3.13), **XP count-up** (§3.14), **readiness fill** (§3.15), the pip fills teal. | `chime` (300 ms after the light) · `notificationOccurred('success')` |
| **3 · Consequence: less effective** | Light **cool** shift (18%, 600 ms). Camera eases to student A, 1.08×. | A: **confused look** (§3.8) → **hand-raise** (§3.7) → speech bubble (glass, the doc-derived line). B: **head turn** to A. Teacher: **concerned-kind**. | Result card with a rose edge, readiness +3, no stamp. "Recover the moment" primary. | `soft` · `notificationOccurred('warning')` |
| **Recovery** | Stay on A, then cut to P2-board | Teacher **turns**, **explains** (talk cycle §3.9), **points at board**. A: **aha** (eyes wide → smile) at completion. | Recovery task in the sheet. On completion: "Moment recovered" ring and the light returns to neutral (500 ms). No XP motion. | `tap` · `impactOccurred('light')` |
| **4 · Activate prior knowledge** (C2 show) | P4-ots, pan 4% across the class over 4 s | Teacher shoulder (painted) **breathes** via a small plate warp (§3.16). Students **write/think** loops. | Sheet with order wells. Drag physics §3.11. | Card movement ticks |
| **5 · Evidence emerges** | Cut to **F05**, Ken Burns push 1.00 → 1.06 / 6 s | Overlay rig blink layers on the painted faces (eye patches from the rig sheet, aligned per `map.json`) | Answers **write on** to the blank boards: stroke-reveal over 700 ms each, staggered 400 ms (`x + 5 = 12`, `x = 7`, `x = 17`, verbatim from the doc per subject) | Marker squeak (quiet) |
| **6 · Branching** (when a branch event is drawn) | **F06** with a slow push. A soft **route-glow** (two light paths over the plate, teal and lilac, 1.2 s) suggests the fork. No map UI copy. | Teacher **thinking** idle (hand to chin, eyes up-left) | A glass caption with the branch text. A choice card if the event is playable. | Subtle route cue |
| **7 · Uncover the misconception** (C3 show) | **F07**, slow pan between A and B (3%) | Blink overlays. A **leans forward**, B **shrinks** slightly (torso scale .98) | Mini-board answers write on, then the sentence sheet rises | — |
| **8 · Reveal the thinking** | **F08**. Shot/reverse: crossfade to the F07 crop on A's face (scale 1.25) and back, 900 ms each | A **explains** (talk cycle), then **aha** | A speech bubble types the student line (doc-derived) at 38 chars/s, captioned. | Short dialogue blip per bubble, reward chime on effective |
| **9 · Instructional move** | **F09**, push to the board 1.00 → 1.07 | Teacher pointing arm sweeps (overlay rig arm on painted shoulder; or the full rig on P2 if F09 drifts) | The **model working** writes on the board UI: e.g. `x + 5 − 5 = 12 − 5`, then `x = 7`. A "Misconception identified" teal chip settles. | Soft confirm |
| **10 · Match the response** (C4 show) | P6-groups. The camera **visits** each group 1.2 s apiece (pan + 1.06× push), then settles wide | Each group's lead student **looks up** when visited | Sheet rises with the match skin. Lines draw (§3.17). | `connect` per line |
| **11 · Different paths** | **F11** triptych. Panels **slide apart** 8 px from the centre with a 200 ms stagger, then a slow push on each panel in turn (1.2 s each) | — | Three labels (Support / Core / Enrichment) and the readiness meter animate to the new value | Calm pad |
| **12 · Mission complete** | **F12** header plate, push 1.00 → 1.04 / 8 s, then a gentle hold | Teacher rig overlay **breath** and **blink** on the painted hero (eye patch) | The foil card rises 640 ms, the title "Purposeful Launch" fades up, **XP total counts** 0 → N (1.2 s), the 4 summary rows stagger in, the achievement **medal pops** (spring), confetti-free light sparkle (6 motes, 1.6 s) | `badge` · `notificationOccurred('success')` |

**Clock glide** (after every consequence): the arc's clock glyph glides from the current slot start to the next (`ease.io`, 900 ms). The completed segment fills purple-300 → white over the same time. No ticking.

---

## 3. Action library

Every action is a GSAP timeline factory `act.<name>(rig, opts)` returning a timeline. They can be layered: idle always runs, actions blend on top.

| # | Action | Parts and keys | Duration · easing |
|---|---|---|---|
| 3.1 | **Walk-in** | Root `x` along a path (door → mark) with `y` bob ±3 px per step. Feet swap A/B every 330 ms. Torso rotate ±1.2° counter to the step. Arms swing ±8° opposite to the feet (the item-holding arm swings ±3°). Head stable with a slight look toward the board at 70%. Ends with a settle step (spring, 260 ms). | 2.4–2.8 s, `none` on `x` with a speed curve (ease-in 300 ms, ease-out 400 ms) |
| 3.2 | **Point at board** | R upper arm −62° → −70°, forearm −10°, hand swap → `point`. Head turns 12° toward the board, eyes `look` toward it. Hold, then a small 2° "tap" emphasis at 0.6 s. | 420 ms in (`ease.out`), hold, 360 ms out |
| 3.3 | **Head turn** | Head rotate ±10–16° + x shift ±4 px. The eyes lead the head by 80 ms (eye swap to look-left/right). | 380 ms `ease.io` |
| 3.4 | **Blink** | Eye swap open → half (40 ms) → closed (50 ms) → half (40 ms) → open. Double-blink 1 in 6. | 130 + 90 ms |
| 3.5 | **Breathe** (idle) | Torso scaleY 1.000 ↔ 1.012 from the waist pivot. Head y 0 ↔ −1.2 px. Shoulders (upper arms) rotate ±0.6°. Per-character period and phase offset (seeded), so the class never breathes in unison. | 3.6–4.4 s yoyo, `ease.breath` |
| 3.6 | **Nod** | Head rotate +7° → −2° → 0 (pivot at the neck), eyes half at the bottom | 520 ms; small nod 3° / 380 ms |
| 3.7 | **Hand-raise** | R upper arm 0° → −150°, forearm −20°, hand → `raised`. Torso lean +2° toward the raised side. A slight "wave" of the hand ±4° twice. | 480 ms `ease.out` + 220 ms `ease.settle` |
| 3.8 | **Confused look** | Brows → `knitted`, head tilt 9° with a 3 px drop, eyes → look-side then up, mouth → `hmm`. Optional hand to temple (student rig). | 600 ms, hold 1.2 s |
| 3.9 | **Talk cycle** | Mouth visemes from text: vowels → A/E or O, b/m/p → M, f/v → F, spaces → rest, at 9–11 visemes/s while a bubble types. Micro head bobs ±1.5° on stressed words (every 3–4 words). With no voice-over in v1, this is driven by the caption's characters. | Text length / 38 cps |
| 3.10 | **Card deal** (UI) | Each card from y +60 px, rotate ±3°, opacity 0 → its place (rotate 0), with a 2 px overshoot | 420 ms `ease.out`, stagger 70 ms |
| 3.11 | **Drag lift / snap** (UI) | Lift: scale 1.03, y −3, rotate toward the drag (max 1.5°), shadow grows. Others: y-shift with spring 220 ms. Snap: settle with a 4 px overshoot. | Lift 160 ms, snap 260 ms `ease.spring` |
| 3.12 | **Consequence light** | Effective: a `--q-consequence-warm` overlay opacity 0 → .45 + plate brightness 1 → 1.06 + board bloom (radial, .3) 0 → 1 → .6. Less effective: a `--q-consequence-cool` overlay 0 → .18 + plate saturate 1 → .92. Both return to neutral when the next beat starts (500 ms). | 700 / 600 ms `ease.io` |
| 3.13 | **Reward stamp** | From scale 1.6, rotate −14°, opacity 0 → scale 1, rotate −6°. Foil ring sheen sweep (gradient position 0 → 100%, 700 ms). A 4-mote burst. | 360 ms `ease.spring` + 700 ms sheen |
| 3.14 | **XP count-up** | The numeral tweens (`roundProps`) old → new over 800 ms. The star scales 1 → 1.25 → 1 at the end. Tabular figures, so nothing jumps. AR uses Arabic-Indic digits during the tween. | 800 ms `power2.out` |
| 3.15 | **Readiness fill** | The fill width tweens old → new %. A leading-edge highlight (8 px gradient) rides the edge. The numeral counts up. The "Simulated" tag never animates. | 900 ms `ease.io`, starting 200 ms after the XP |
| 3.16 | **Plate breath** (painted people) | For painted figures (OTS shoulder, frame heroes): a 2-point mesh warp (CSS `transform` on a masked copy) scaling 1.000 ↔ 1.008 at the chest, plus blink eye patches from the rig sheet | 4 s yoyo |
| 3.17 | **Match line** (UI) | An SVG path draws (`stroke-dashoffset` length → 0) with a teal glow underlay. The end socket pops (scale 0 → 1.2 → 1). Unlinking retracts (200 ms). | 280 ms `ease.out` |
| 3.18 | **Sentence re-flow** (UI) | The pill width animates from the measured old width to the new one, and the following words shift with it (FLIP) | 260 ms `ease.out` |
| 3.19 | **Arc glide** (HUD) | Covered in §2 | 900 ms `ease.io` |

**Camera and parallax.** Each plate is split at import into up to **three depth layers**:

| Layer | Content | Parallax factor |
|---|---|---|
| `back` | The plate | ×1.0 |
| `actors` | Rigs | ×1.15 |
| `front` | A foreground cut-out: desk edge, OTS shoulder, plant | ×1.4 |

- The cut-out is masked from the plate using a depth map: run Depth Anything V2 offline, threshold, inpaint the hole in `back` with Nano Banana Pro edit, and log it as a retry if needed.
- A **light pass** layer (window shafts, `screen` 30%) moves ×0.7, opposite to the pan.
- The camera is a container transform (`scale` and `translate`) only, on a composited layer. No filters during motion except the consequence overlay's opacity.

---

## 4. Reduced motion (OS setting or in-app toggle)

| Normal | Reduced |
|---|---|
| Camera push/pan, parallax, light pass drift | **Off.** Plates sit at a fixed crop that frames the beat. Cuts become 200 ms crossfades. |
| Walk-in | The teacher **appears at the mark** (200 ms fade). |
| Idle breathing, plate breath | **Off** |
| Blink | **Kept**, at a longer interval (8–12 s). Not a vestibular trigger, and it stops characters looking frozen. |
| Nod, hand-raise, head turn, point, confused | Replaced by a **pose swap** (final pose, 150 ms crossfade) |
| Talk cycle | Off. Mouth stays at `rest`. The caption appears whole. |
| Card deal, drag tilt, snap overshoot | Fade and place (150 ms). The drag still follows the finger (that is input, not animation), with no tilt. |
| Consequence light | Kept as a **static** tint (no fade, under 0.3 s), because it carries meaning |
| Stamp, sparkle, medal pop | The stamp appears in place. No motes. The medal fades in. |
| XP / readiness count-up | Jump to the final value. A text change is announced via `aria-live`. |
| Match line draw | The line appears whole |

Captions and every state change are announced (`aria-live="polite"`). No information is carried by motion alone.

---

## 5. Rig specifications

### 5.1 Shared skeleton (both runtimes)

```
root (feet midpoint)
└─ hips / skirt                (teacher: garment hem piece; seated student: chair-hidden)
   └─ torso                    pivot: waist centre
      ├─ neck → head           pivot: neck base · head pivot: jaw-neck joint
      │   ├─ face_base
      │   ├─ eyes   [open|half|closed|look_l|look_r|look_up]     (swap)
      │   ├─ brows  [neutral|raised|knit]                       (swap)
      │   ├─ mouth  [rest|AE|O|MBP|FV|smile|hmm]                (swap)
      │   └─ headwear_back (ghutra tails / shayla drape: separate for secondary motion, if sliced)
      ├─ upper_arm_R → forearm_R → hand_R [open|point|raised|hold]
      └─ upper_arm_L → forearm_L → hand_L [relaxed|hold_item]
   └─ foot_L / foot_R [A|B]    (teachers only)
```

- **Draw order** (back → front): headwear_back, upper_arm_L, forearm_L, hand_L, hips/skirt, torso, neck, head, face parts, upper_arm_R, forearm_R, hand_R. For "point at board" with the left side facing the board, swap the arm draw order via a flag.
- **Pivots** are read from `parts/<ID>/map.json` (`pivot: [x,y]` in part pixels), set once per sheet by the artist in the slicer UI.
- **Constraints:**

  | Bone | Limit |
  |---|---|
  | head | ±18° |
  | upper arm | −160°…+40° |
  | forearm | −120°…+5° |
  | torso | ±4° |
  | eyes / brows / mouth | swap only (no scaling) |

- **Secondary motion:** ghutra tails, shayla drape and lanyard follow the head/torso with a 90 ms lag and 0.6 damping (GSAP `quickTo` on rotation).
- **Size:** a teacher is 18–24 parts, a student A–C 16–20, a student D 6. Per scene ≤ 4 full rigs + ≤ 2 busts on screen, which is ≤ 90 DOM layers.

### 5.2 Default: GSAP puppet in code

- **Tech:** each part is an absolutely positioned `<img>` (PNG-8 with alpha) inside nested `<div>`s matching the skeleton. `transform-origin` comes from the pivots, and transforms only (`rotate`, `translate`, `scale`), so every layer is composited. iOS 12 works: GSAP 3.12+ ships ES5-compatible UMD, and we avoid CSS features outside the floor.
- **API** (`src/quest/rig/Puppet.ts`):
  - `const p = new Puppet(rootEl, map)`
  - `p.idle()` (breath + blink scheduler)
  - `p.play('point'|'nod'|'raise'|'confused'|'headTurn'|'walkTo'|'talk'|'aha'|'smile', opts)` returns a `gsap.core.Timeline`
  - `p.pose(name)` for reduced motion
  - `p.lookAt(x, y)`, `p.destroy()`
- **Mouth driver:** `talk(text, cps=38)` maps characters → visemes (`[aeiou] → AE/O`, `[bmp] → MBP`, `[fv] → FV`, space/punct → rest). Arabic letters map via a small table (ا،ى → AE; و → O; ب،م → MBP; ف → FV).
- **Performance:**
  - Rigs out of view are paused (IntersectionObserver).
  - Idle timelines are `gsap.ticker`-throttled to 30 fps on low-power devices (more than 2 long frames at boot).
  - No `filter` on rigs.
  - Plate and rigs share one composited container per scene.
- **Bundle:** GSAP core ≈ 23 KB gz. No plugins beyond `CustomEase`, which is free.

### 5.3 Option: Rive (only if the Cadet plan is bought)

- **Why:** better mesh deformation on garments and faces, a real state machine, artist-owned timing, and one `.riv` per character (~80–200 KB). The Cadet plan removes the "Made with Rive" splash per the direction.
- **Import:** the same sliced parts are imported into a Rive artboard per character (`T3-SARA.riv`), with bones matching §5.1. Abaya, kandura and shayla get **meshes** with 2–3 bones for sway. Faces use solo/switch layers for eyes, brows and mouth.
- **State machine `Main`**, controlled from code, with these inputs:

  | Input | Type | Effect |
  |---|---|---|
  | `walk` | bool | walk cycle; the position is driven by code |
  | `talk` | bool | viseme loop, or `viseme` number 0–6 when driven from code |
  | `lookX` | number −1..1 | head and eye look blend |
  | `point` | trigger | point at board |
  | `nod` | trigger | nod |
  | `raise` | trigger | hand-raise (students) |
  | `confused` | trigger | confused look |
  | `aha` | trigger | aha |
  | `smile` | trigger | smile |
  | `reduced` | bool | pose-swaps only |

- **Layers:** `Idle` (breath + blink, always on), `Body` (walk / point / raise / one-shots), `Face` (expressions), `Mouth` (visemes, overrides Face mouth).
- **Runtime:** `@rive-app/canvas` (WASM). On iOS 12 WASM works; the fallback when WASM init fails is the GSAP puppet with the same parts. Load one `.riv` per character on demand per mission.
- **Switch contract:** game code calls the same `Puppet` interface. `RivePuppet` implements it by setting inputs, so nothing above the rig layer changes.

---

## 6. Gesture and culture rules in motion

- Teachers point at **the board or materials**, never at a student. Calling on a student is an open-palm gesture toward them (`hand_R open`, forearm −30°).
- Items are handed over and received with the **right hand**.
- Seated poses keep feet down. No crossed legs showing soles.
- No touching between characters. The teacher crouches beside a group (F11) at arm's length.
- Celebration is warm and restrained: nods, smiles, a small clap at most (students, 2 claps). No jumping or high-fives.
- The less-effective outcome never shows distress: confusion is curious, not upset.

---

## 7. Motion test (gate before frames are generated)

Build one scene (Math, P0-hero) with the Ms. Sara rig and Alya / Dana / Shaikha rigs, then check:

1. The walk-in reads as walking (no sliding feet) at 390×844 and 320×568.
2. Point + talk + nod in sequence with no seams at the joints (15% overlap holds) at 2×.
3. Six characters idling (4 rigs + 2 busts) hold 60 fps on an iPhone 8 / Telegram iOS, and at least 50 fps on a mid-range Android, measured with `performance.now()` frame deltas over 10 s.
4. The reduced-motion toggle swaps every action to its pose within one frame.
5. RTL: the rigs don't mirror (the art isn't mirrored). Only the UI mirrors.
