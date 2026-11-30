# Layout review: quest build 1

**Reviewer:** Layla (visual / layout lead), Toki Studio
**Build:** `quest` at **`7893270`** ("Quest: Layla's art direction …, Maths slice"). HEAD confirmed. Route `?mode=quest`.
**Measured against:** [STYLE_GUIDE](../../../quest/art/STYLE_GUIDE.md), [MOTION_SPEC](../../../quest/art/MOTION_SPEC.md), [CHARACTER_BIBLE](../../../quest/art/CHARACTER_BIBLE.md) and the mocks in `docs/quest/art/mocks/`.
**Contact sheet** (390, Maths, EN top / AR bottom): [quest1/contact.jpg](quest1/contact.jpg)

## Verdict: **FAIL**

There are three majors:

- One layout major, on every challenge on small phones.
- One cultural major, on every C4.
- One motion major against the team's own "show, then ask / animated consequences" decision.

The build is close to the mocks. The skin, HUD, the four interaction skins, consequence cards, recovery, the branch event and results all read as designed in EN and AR. Neither layout fix is a redesign. The motion major can be closed to an acceptable interim level without new art (spec below).

## How this was checked

- `npm ci`, `npx vite build`, `vite preview --port 5916`, Playwright Chromium at DSF 2.
- **60 full runs:** all 6 missions × 320×568, 360×740, 375×812, 390×844 and 412×915 × EN/AR ([tools/quest-capture.cjs](tools/quest-capture.cjs), drivers from `tools/quest/e2e.mjs`). Each run plays two sessions:
  - **Effective path** (seed 11): campus, campus with a room selected, intro beats, C1–C4 ask + answered (C3 picker open), effective consequence ×4, results.
  - **Less effective path** (seed 12, branch b1 forced after C2): less-effective consequence ×4, every recovery (scene, task, nudge after a miss, recovered), the branch event (scene, choice, outcome), and Developing Practice results.
- Maths runs also cover the meta screens: campus after a run, Notebook, Term Pass, Staff shop and Settings.
- In total that is about 2,800 screenshots. Each one was audited for horizontal scroll, clipped text, off-screen text, targets under 44 px, label overlaps, and primaries below the fold.
  - Screen-reader-only `.qs-sr` nodes and the intended picker-over-sheet overlap are excluded.
  - Result: **no horizontal scroll, no undersized targets, no console errors.**
- **Motion:** two real-speed video recordings at 390 (default, and `?rigs=1`) of intro → C1 less-effective → consequence → recovery → C2 drag → effective consequence ([tools/quest-motion.cjs](tools/quest-motion.cjs)). I read the frames at 4 fps with frame-difference measurement on the plate. The frame times are headless/software and only indicative.

---

## Majors

### Q-01 · Confirm is below the fold on challenge and recovery screens · 320, 360, 375 (and 390 on C4 recovery) · EN + AR, all six missions

![320 EN C1](quest1/M1-confirm-below-fold-320-en-c1.jpg) ![360 AR C4](quest1/M1-confirm-below-fold-360-ar-c4.jpg)

On a challenge or recovery-task screen, the primary (Confirm move / Lock the sequence / Confirm the sentence / Link all three groups) is off-screen:

| viewport | challenge + recovery-task screens with Confirm below the fold |
|---|---|
| 320×568 | 104 / 120 |
| 360×740 | 101 / 120 |
| 375×812 | 41 / 120 |
| 390×844 | 7 / 120 (C4 recovery task/nudge) |
| 412×915 | 0 / 120 |

The page scrolls, so the button is reachable. But at 320 the C1 Confirm is at 751 px on a 568 px screen. On 360×740, the most common Android size, a player taps an answer and sees nothing happen. STYLE_GUIDE §4 says *"Confirm is always visible"*, with the sheet scrolling internally under a sticky Confirm.

**Fix:**
```css
/* the plate gives way first on short phones (STYLE_GUIDE §4) */
@media (max-height: 820px) { .qs-mission .qs-stage { height: 30vh; min-height: 200px; } }
@media (max-height: 640px) { .qs-mission .qs-stage { height: 200px; } }
/* Confirm rides the bottom edge whenever the sheet is taller than the screen */
.qs-sheet .qs-confirm-bar {
  position: -webkit-sticky; position: sticky; bottom: 0; z-index: 3;
  margin: 12px -18px 0; padding: 10px 18px calc(10px + env(safe-area-inset-bottom));
  background: linear-gradient(180deg, rgba(251,249,254,0) 0%, rgba(251,249,254,.96) 28%, #fbf9fe 100%);
}
```
- Wrap `.qs-confirm` (and the C2 hint line above it) in `.qs-confirm-bar`, in Interactions.tsx and the recovery task panel.
- On picking an MCQ option (and on the last pairing or the second pill), scroll the sheet so that the selected card is visible above the bar.

**Acceptance:** `.qs-confirm` bottom ≤ innerHeight on every `challengeN` and recovery-task step, at 320×568 / 360×740 / 375×812 / 390 / 412, EN and AR. Add this to `tools/quest/e2e.mjs` `layoutOk`.

The same applies to the campus "Enter … classroom" button at 320×568 (12/12 runs) and to intro "Start mission" at 320 (5 runs): cap the door-sign grid at `max-height: calc(100vh - 300px)` with its own scroll, and stick the sheet primary.

### Q-02 · Match-tile faces: girls in hijab in the boys' classes, and an uncovered girl in every class · all widths, EN + AR, all six missions (deviation 2)

![Islamic EN](quest1/M2-match-faces-girls-in-boys-class-390-en-islamic.jpg) ![Science AR](quest1/M2-match-faces-390-ar-science.jpg) ![the six crops](quest1/M2-faces-source-L1.jpg)

All six missions crop the same six faces from stand-in `L1.jpg` (`FACES` in `art/manifest.ts`). This breaks the Character Bible in two ways:

1. **Science, Social Studies and Islamic Education are boys' classes** (Q-01 default), but their C4 groups show girls in shayla. In Islamic Education the cue under the group is about a student called Ali or Hamad.
2. Crop 5, used for **Group 3 in every class**, is a girl with uncovered hair in a pinafore. That contradicts our own modesty rule (bible §1) on a screen every player sees.

The faces are the only people in the UI layer, so this is not "just stand-in art" the way the plates are.

**Decision: deviation not accepted.** The fix, until the student D busts / A–C rigs land (`parts/S-*`):
- Replace the photo crops with **cast medallions**:
  - a 28 px circle in the class accent;
  - the student's initial from `ROOMS[subject].cast` (Arabic initial in AR);
  - 2 px white ring, two per tile as now (Group 1 = A + D, Group 2 = B + D, Group 3 = C + D, per bible §3).
- Keep the `faces` code path behind `PRODUCTION[subject]`, pointing at `parts/<S-ID>/bust.png` (head crop from `map.json`). Never use crops from a shared scene again.
- e2e check: in every mission, `.qs-mg .faces span` has no `background-image` containing `art/scenes/`.

### Q-03 · The room does not move · default build, all missions

![consequence frames](quest1/M3-motion-consequence-frames.jpg)

Measured on the 390 recordings:

| MOTION_SPEC item | build | |
|---|---|---|
| Light shift on consequence (§3.12) | warm / cool overlay present (`data-light`), about 700 ms | ok |
| Result card rise, stamp, XP count-up, readiness fill (§3.13–15) | present, timings close to spec | ok |
| Sheet rise / card deal (§3.10) | sheet rises with the cards; at 4 fps I could not see the 70 ms stagger or the ±3° settle | check |
| Drag lift / tilt / snap (§3.11) | ![drag](quest1/ok-drag-lift-tilt-snap.jpg) lift, purple edge, shadow, neighbours slide, snap | ok |
| Camera push / pan per beat (§2), parallax | the plate settles once on a beat change, then is **static**: frame-difference ≈ 0 for the rest of each beat, intro included. The 4 layers exist, but no drift or push runs. | **major** |
| Characters: blink, breathe, head turns, nods, confused look, hand-raise (§3.1–3.9) | **none in the default build.** The rigs exist only under `?rigs=1`. The less-effective beat is a static plate plus a bubble, so "a student voices the confusion" has no student acting. | **major** |
| `?rigs=1` | ![rigs](quest1/M3-rigs1-standin.jpg) flat SVG silhouettes (round heads, flat fills) over painted children; they render and idle | OK as the QA harness only. Must never ship. |

DIRECTION §3 says *"Consequences are animated, not just text … heads up, nods, warm light"*. The client's bar is "best animation". Real character motion needs the rig parts (ART_BRIEF gate 5), but the plate-level motion doesn't.

**Interim fix (no new art), required for this gate:**
1. **Camera:**
   - Every beat runs MOTION_SPEC §2 on the `back` layer: push 1.00 → 1.05 over the beat (5 s, `ease.io`); the intro pans 6% over 4.2 s.
   - Every challenge "ask" eases from 1.05 to 1.08 on the focus point, which `manifest.ts` already has as `x,y`.
   - The `front` layer moves ×1.4 and the light pass ×0.7, opposite.
   - Idle drift 1.00 ↔ 1.03 / 14 s while a sheet is up.
2. **Consequence push:**
   - Less effective: push 1.08× toward the speaking student's side (the bubble's `side`) in 600 ms.
   - Effective: pull back to 1.02 in 900 ms, plus the board bloom (§3.12: radial .3, 0 → 1 → .6).
3. **Bubble:** pops with `ease.spring` (from scale .9, 360 ms) and types its line at 38 cps (§3.9) instead of appearing whole.
4. **Card deal:** MCQ and recovery choices deal in (§3.10).
5. **Reduced motion:** all of the above off, as per §4.

**Acceptance:** on the 390 recording, plate frame-difference stays > 0 throughout each beat (no frozen stretch over 1 s), and the reduced-motion run has 0.

Character acting moves to the rig gate (MOTION_SPEC §7) when parts land. `?rigs=1` stays QA-only.

---

## Faris's deviations

| # | deviation | decision |
|---|---|---|
| D1 | Order arrows are 44×44 side by side instead of 40×44 stacked | **Accepted.** ![320 EN](quest1/D1-order-arrows-side-by-side-320-en.jpg) ![320 AR](quest1/D1-order-arrows-320-ar.jpg) They are true 44 px targets, easier to hit than my stacked pair, and the handle hides under 360 px, which was the right trade. At 320 the card text gets about 130 px and wraps to 3–4 lines, but nothing is clipped and Q-01 handles the height. One condition: the disabled arrow (▲ on card 1, ▼ on card 4) keeps its 44 px box at 30% opacity, as now, so the cards stay aligned. STYLE_GUIDE §6.2 is updated to match the build. |
| D2 | Match faces cropped from one stand-in scene for all subjects | **Not accepted:** see **Q-02** for the fix. |

## Minors (not blocking)

| id | screen | where | issue | fix |
|---|---|---|---|---|
| q-1 | HUD | 360, 375 EN (all missions) | "CHALLENGE 2/4" is ellipsised ("CHALLENGE …") | Under 390 px show the number only: `2/4` (it is already hidden under 360). AR fits. |
| q-2 | Campus top bar | 360, 390 EN | "Alef Classroom Qu…" is cut | 15 px title + subtitle hidden under 400 px, or allow 2 lines. ![](quest1/m-campus-title-clip-360-en.jpg) |
| q-3 | Recovery C3 scene | Maths and Arabic, all widths | Alya's speech bubble sits on her own mini-whiteboard, so the evidence is hidden | When a board is shown, put the bubble on the opposite `side` and at least 12 px below the board. ![](quest1/m-bubble-covers-board-390-en-math.jpg) |
| q-4 | C3 sentence | all | The empty pill reads "Choose…" (EN) / «اختاري…» (AR, feminine imperative) | AR: use the neutral «اختيار…» (Character Bible Q-15). |
| q-5 | Branch event | all | The "No XP: a moment to practise" chip sits above the title and crowds the eyebrow | Move it under the choice, as in recovery. |
| q-6 | Term Pass / shop / notebook | all | Plain paper list rows and flat colour dots, not the painted header and medallions of mocks 10–12 | Flat-remaining; not a blocker this round. |

The rest matches the mocks:
- campus door signs and Continue sheet;
- intro title card and kind chips;
- MCQ medallions;
- sentence pills and picker;
- match sockets and S-curve lines;
- the foil stamp, readiness "Simulated" label and recovered rows on results;
- Arabic-Indic numerals and RTL mirroring (pips, arc, arrows, lines) in all six missions.

---

## Screenshots (`quest1/`, 14 files)

`contact.jpg`, `M1-*` (2), `M2-*` (3), `M3-*` (2), `D1-*` (2), `ok-drag-*`, `m-*` (3). Reproduce with `node docs/design/review/layout/tools/quest-capture.cjs <w> <h> <en|ar> <mission> <keys.json> <outdir> [port]` (keys from `npx vite-node tools/quest/dump-keys.ts`) and `quest-motion.cjs <keys.json> <outdir> [port] [&rigs=1]`.
