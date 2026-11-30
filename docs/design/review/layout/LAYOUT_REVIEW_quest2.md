# Layout review: quest build 2

**Reviewer:** Layla (visual / layout lead), Toki Studio
**Build:** `quest` at **`360cac9`** (with `8467b54`): the fixes for [LAYOUT_REVIEW_quest1](LAYOUT_REVIEW_quest1.md) Q-01–Q-03 and minors, plus Omar's QA fixes.
**Contact sheet** (390, Maths, EN top / AR bottom): [quest2/contact.jpg](quest2/contact.jpg)

## Verdict: **PASS** (layout and motion gate for the stand-in build)

All three quest1 majors are closed and every quest1 minor is fixed. The regression sweep found no new majors. Two new minors (below) can ride with the next patch.

This verdict covers layout and motion on stand-in art. The painted plates, rigs and character acting are still to come, at the ART_BRIEF gates and the MOTION_SPEC §7 rig test.

## How this was checked

- `npm ci`, `npx vite build`, `vite preview --port 5917`, Playwright Chromium at DSF 2.
- **60 full runs:** 6 missions × 320×568 / 360×740 / 375×812 / 390×844 / 412×915 × EN/AR ([tools/quest-capture.cjs](tools/quest-capture.cjs)), the same matrix as quest1.
  - Each run covers an effective path, and a less-effective path with every recovery (scene, task, nudge, recovered) plus a forced branch event.
  - The Maths runs also cover the campus after a run, Notebook, Term Pass, shop and Settings.
  - That is about 2,800 screenshots, each audited for primaries below the fold, horizontal scroll, targets under 44 px, clipping and overlaps.
- **Motion:** real-speed recordings at 390 of intro → C1 less effective → consequence → recovery → C2 drag → effective consequence.
  - One run with motion on, on an idle machine; one with `prefers-reduced-motion: reduce` ([tools/quest-motion.cjs](tools/quest-motion.cjs), `REDUCED=1`).
  - Frames were read at 4 fps, with frame-difference on the plate region per 250 ms step.

## Re-check

### Q-01 · sticky Confirm: **fixed**

| viewport | challenge + recovery-task screens with Confirm below the fold (quest1 → quest2) |
|---|---|
| 320×568 | 104/120 → **0/144** |
| 360×740 | 101/120 → **0/144** |
| 375×812 | 41/120 → **0/144** |
| 390×844 | 7/120 → **0/144** |
| 412×915 | 0/120 → **0/144** |

(144 per viewport this time because nudge screens are now included.)

- The bar rides the sheet's bottom edge, with the order/match hint inside it, and the content scrolls under it.
- A pick scrolls the chosen card above the bar.
- Campus "Enter … classroom" and intro Start/Next are on screen at every size, in EN and AR.

![320 EN](quest2/Q01-sticky-confirm-320-en.jpg) ![360 AR](quest2/Q01-sticky-confirm-360-ar.jpg) ![375 EN Science](quest2/Q01-sticky-confirm-375-en-science.jpg)

### Q-02 · initial discs replace face crops: **fixed**

C4 group tiles show the class-colour disc pairs as specified (A+D, B+D, C+D), with Arabic initials in AR. There are no `art/scenes/` crops left in the UI layer, which the e2e also asserts. The boys' classes now read correctly.

![Islamic EN](quest2/Q02-discs-390-en-islamic.jpg) ![Science AR](quest2/Q02-discs-390-ar-science.jpg)

### Q-03 · motion: **fixed** (against MOTION_SPEC)

| item | quest1 | quest2 |
|---|---|---|
| Camera push / pan / drift (§2) | static after each beat settled | **Continuous.** The intro pan eases in and out, peaking mid-beat. The ask eases toward 1.08. The idle drift never freezes: 0 frozen 250 ms steps across intro, ask, consequence and recovery (quest1 froze for most of each beat). |
| Push to the speaker on less effective | none | Present: the plate cuts to the speaker crop and pushes in while her bubble types |
| Pull-back + board bloom on effective | none | Present: a 900 ms crossfade, then the pull-back. The warm bloom is subtle on the stand-in plate; it will tune with the real board. |
| Bubble pop + type-on (38 cps) | appeared whole | Present: "A" → "A student asks: 'What" → full line ![less](quest2/Q03-motion-less-bubble-typeon.jpg) |
| Dealt cards (§3.10) | fade | Implemented for MCQ, recovery and branch choices. At 4 fps I see the deal but can't time the 70 ms stagger exactly; the e2e checks it. |
| XP count-up, stamp, readiness fill | ok | ok (14 → 21 → 25 visible) ![effective](quest2/Q03-motion-effective.jpg) |
| Frame time (headless, software raster) | p50 16.7 / p95 100 ms | p50 16.7 / p95 33 / p99 67 ms, 31 long frames in 40 s. Fine for a headless run; the iPhone 8 check stays in the rig gate. |
| Reduced motion (§4) | n/a | **Correct:** the plate is still between beats, changes are cuts or short fades, there is no drift or push, and the bubble shows its line whole. |
| `?rigs=1` | flat SVG stand-ins in all builds | Dev-only (`import.meta.env.DEV`), not in the production bundle |

### quest1 minors: **all fixed**

| id | result |
|---|---|
| q-1 HUD label | shows "2/4" under 390 px; no clipping at 360/375 |
| q-2 campus title | fits (wraps under 400 px) |
| q-3 bubble over the C3 board | the bubble now sits clear of the mini-boards in Maths and Arabic |
| q-4 AR pill | «اختيار…» |
| q-5 No XP chip | under the content |

## Regression glance

Across all 60 runs:
- no horizontal scroll;
- no target under 44 px;
- no console errors;
- no off-screen text;
- every scenario plays to results in both paths.

The only clipping hits are screen-reader-only nodes, and bubbles extending into the scaled stage margin, which is invisible.

Omar's fixes changed nothing in the layout:
- the recovery keeps the player's answer;
- campus "Continue · Mathematics";
- picker focus and Escape;
- gender-neutral AR strings.

## New minors (not blocking)

| id | where | issue | fix |
|---|---|---|---|
| q2-1 | Less-effective consequence, **320×568**, EN + AR | The student's line ("A student asks: 'What are we expected to learn today?'") types under the result card, so only its first line shows. The next recovery scene repeats it, so nothing is lost, but the room-tells-first beat is muted. About 300 px sits empty under the card. ![](quest2/m-bubble-under-card-320-en.jpg) | Under `max-height: 640px` on the consequence step, start the result card below the stage (`margin-top: 0` instead of the −60 px overlap), or move the bubble's `top` so it sits fully above `stage height − 60 px`. |
| q2-2 | Any screen where the sheet scrolls, at 320–375 | When the page scrolls (e.g. C4 answered at 320) the HUD scrolls away with the stage, so XP, readiness and the 1–4 pips disappear. The storyboard asks for a persistent HUD. ![](quest2/m-hud-scrolls-away-320-en.jpg) | `.qs-hud { position: -webkit-sticky; position: sticky; top: calc(8px + env(safe-area-inset-top)); z-index: 60; }` inside the scrolling mission column, at its glass background. Or scroll only the sheet, not the document. |

Still flat and not blocking: Term Pass, the shop and the notebook have no painted headers or medallions yet (mocks 10–12).

Screenshots: [`quest2/`](quest2/) (10 files).
