# Layout review: rc3

**Reviewer:** Layla (visual / layout lead), Toki Studio
**Build:** `rc` at `a9f0d47` ("Teacher game rc2: Layla's layout majors R2-01..05 and Omar's QA"), `?mode=teacher`
**Previous:** [LAYOUT_REVIEW_rc2.md](LAYOUT_REVIEW_rc2.md) (branch `layout-rc2`)
**Release rule this round:** only regressions and majors block. The flat-remaining list from rc2 does not.

## Verdict: **FAIL for release**, with two small fixes

All five rc2 majors landed, and so did m1–m4, m6 and L-17. There are **two blockers**, both regressions caused by the rc3 changes:

| id | what | where |
|---|---|---|
| **R3-01** | Omar's re-pick puts his name tag on or over Ahmed's head. The scene reads "Omar" on the gesturing boy. This is a regression of L-01. | 320 EN+AR, 360 EN+AR (every hub and scenario scene) |
| **R3-02** | "The Misconception Ripple" needs 3 lines, so it is clamped with an ellipsis ("The / Misconceptio…"). This is a regression of L-02 at the 18 px threshold edge. | 360 EN (one of 22 titles) |

Both are a plates/placement data change and a one-line media query. Land them, re-run the 360×740 and 320×568 rows, and I'll pass the build.

---

## How this was checked

- `npm ci`, `npx vite build`, `vite preview --port 5913`, Playwright Chromium at DSF 2.
- **16 full runs**: 320×568, 360×740, 390×844 and 412×915 × EN/AR × seeds 32 and 6 ([tools/capture-rc2.cjs](tools/capture-rc2.cjs)). That is about 1,350 shots, covering start through campus, all sub-screens, the opening film, every scenario to the ending, the end card, session 2 (next morning) and a late save.
  - The script now taps the panel row when an object ring is intentionally hidden on short phones (rc3 behaviour).
  - Interaction types reached: investigate, match, event, order, pattern, plan, sort and hint. Compare was still not reached.
- **Scenario headers across all scenarios** ([tools/headers-rc3.cjs](tools/headers-rc3.cjs)): every one of the 22 universe titles (launch, facilitate, extend and random events) was rendered into the live hub header at all 4 widths in EN and AR. That is 176 combinations, each measured for line count, clipping, collision with the bell pill and back button, and eyebrow truncation. **175 pass. One fails (R3-02).**
  - A width sweep at 360–393 shows only 360–374 fail, because the 18 px rule stops at 359.
- Films at real speed at 390 EN/AR ([tools/films-rc2.cjs](tools/films-rc2.cjs)), plus the OPEN-01 subtitle at 320.
- There were no console errors, no horizontal scroll, and no visible "Toki" text on any screen (the shop's Toki fixture items exist in `dev/shopFixture.ts` but are filtered out by `TOKI_IN_TEACHER_GAME`).

Screenshots are in [`rc3/`](rc3/) (16 files): `R3-*` are the blockers, `fixed-*` and `open-*` are the re-checks, and `omar-*` and `toolkit-*` support the two decisions. Contact sheet: [rc3/contact.jpg](rc3/contact.jpg) (390, EN top, AR bottom).

---

## Re-check of rc2 items

| id | status | evidence |
|---|---|---|
| R2-01 start CTA above the fold | **fixed** | Primary bottom: 482 at 320×568, 654 at 360×740, 758 at 390, 829 at 412. Secondary is on screen everywhere. [rc3/fixed-R2-01-start-360-en.jpg](rc3/fixed-R2-01-start-360-en.jpg) |
| R2-02 L-01 on the stand-in | **fixed at 390/412, regressed at 320/360 → R3-01** | `focal.x 36` brings Ahmed fully into frame at every width. The new Omar coordinates cause R3-01. |
| R2-03 per-scenario thought and cues | **fixed** | "Mid-lesson. Who needs me right now?" (Time Squeeze) and "The lesson is closing. What will they take with them?" (extend). Amber Look appears only on the student who needs it, and the rest are quiet. [rc3/fixed-R2-03-thought-rows-s3-390-en.jpg](rc3/fixed-R2-03-thought-rows-s3-390-en.jpg) |
| R2-04 title at 320 | **fixed at 320** (all 22 titles, EN and AR, ≤ 2 lines); **360 EN regression → R3-02** | [rc3/fixed-R2-04-title-320-en.jpg](rc3/fixed-R2-04-title-320-en.jpg) |
| R2-05 no Toki | **fixed** | Term Pass reads "Ms. Mariam's outfit", the coach link reads "For DLIS coaches", and no Toki text appears anywhere in the teacher game. [rc3/fixed-R2-05-termpass-390-en.jpg](rc3/fixed-R2-05-termpass-390-en.jpg) |
| m1 campus teacher card | **fixed** | Name and class wrap at 320. The Pass ring has a caption. A long player name ("Mariam Al Hashimi") is still ellipsised at 360+, which is acceptable. |
| m2 toolkit link | **fixed, but see Decision 2** | |
| m3 ring and handoff, bubble over tags | **fixed** | |
| m4 film subtitles 20 px | **CSS fixed; content still open** | OPEN-01 is still **9 lines** at 320 EN (6 in AR). The narration split into ≤ 3-line cards hasn't happened. Minor, not blocking. [rc3/open-m4-film-subtitle-320-en.jpg](rc3/open-m4-film-subtitle-320-en.jpg) |
| m6 end card lesson HUD | **fixed** | Only a glass back button sits over the band. [rc3/fixed-m6-endcard-390-en.jpg](rc3/fixed-m6-endcard-390-en.jpg) |
| L-17 simulation label | **fixed at 390+**, still cut at 320–360 EN and 320 AR (`.t-laptop__bar`) | Minor. |
| L-03, L-04, L-05, L-07, L-08 | **still fixed** | No regressions in evidence, sort, Term Pass, campus or Community. |

Still open from rc2 and not in this patch (minor, not blocking): m5 toast over film subtitles ([rc3/open-m5-toast-on-subtitle-390-ar.jpg](rc3/open-m5-toast-on-subtitle-390-ar.jpg)), L-12 Arabic numerals, L-18 settings Close below the fold at 320 ([rc3/open-L18-settings-320-en.jpg](rc3/open-L18-settings-320-en.jpg)), L-23 `user-scalable=no`, L-33 single effect chip.

---

## Blockers

### R3-01 · Omar's tag lands on Ahmed · **320 and 360, EN+AR, every scene**

![320 EN](rc3/R3-01-omar-tag-on-ahmed-320-en.jpg) ![360 EN](rc3/R3-01-omar-tag-on-ahmed-360-en.jpg)

Omar's new head point (`x 30.5, y 40`) is 9.5 % of the plate to the right of Ahmed (`x 21`) and 11 % higher. At 320 and 360 the scene is height-fit, so Omar's head sits at y 120 / 172. That is inside the HUD clearance, so his tag flips **below** his head (`is-below`) and drops straight onto Ahmed's head:

| vp | Omar pill (x, y, w, h) | Ahmed head (approx.) | result |
|---|---|---|---|
| 320 | 72, 147, 81, 32 | ≈ 88, 153 | Omar's pill covers Ahmed's head. The two pills stack. |
| 360 | 113, 204, 81, 32 | ≈ 120, 216 | Omar's pill sits on the gesturing boy. The "Ahmed" pill now floats over the back row. |
| 390 / 412 | above the head | – | correct |

The e2e passes because it only checks pill against pill and stem against own figure. It never checks a pill against **another** student's head.

**Fix (data plus one placement mode, no art change):**
1. `plates.json` CLS-01, add a per-spot tag preference:
   ```json
   "ahmed": { …, "tag": "below" },
   "omar":  { …, "tag": "side-start" }
   ```
   - `below` is the existing `is-below` mode, forced at every width. Ahmed is front row, so his pill sits on his chest and desk, clear of every face.
   - `side-start` is a new mode in `PaintedScene`. The pill's vertical centre sits at `head.y − 8px`. Its inline-end edge is at `head.x − 10px` in LTR and mirrored in RTL (`head.x + 10px` is the inline-start edge). It has a 10 px horizontal stem (`.ps-tag__stem` rotated 90°, gradient towards the head) and keeps the 44 px hit area.
   - Checked against the captured boxes, with no pill crossing another head circle (r 22) or pill, or the HUD:
     - 320: Omar at x ≈ 31–112, y 96–128. Ahmed's head circle starts at y 131.
     - 360: x ≈ 58–139, y 148–180. Ahmed's head circle starts at y 194.
     - 412: x ≈ 76–157, y 188–220. Ahmed's head circle starts at y 249.
     - Ahmed's own pill (forced below) is at y 180+ / 231+ / 283+.
2. In `PaintedScene`, when there is no preference and `above` would hit the HUD, prefer `side-*` (away from the nearest tagged neighbour) over `below`. Use `below` only when both sides fail.
3. e2e: for every tag, its pill must not intersect any **other** tagged student's head circle (centre = head point, r = 22 px) at 320/360/390/412 × EN/AR. Add this next to the existing "tags clear of each other" check.

### R3-02 · "The Misconception Ripple" clipped at 360 EN

![R3-02](rc3/R3-02-title-ellipsis-360-en.jpg)

At 360 the title column is 165 px (back 44, bell pill 99, gutters). "Misconception" alone fills a line at 21 px Fraunces 600, so the title needs 3 lines and the 2-line clamp shows "The / Misconceptio…". The rc3 rule (18/1.12, 56 px bell) only applies ≤ 359 px. 375 px and up fit.

**Fix:** widen the breakpoint of the existing R2-04 rule from `max-width: 359px` to **`max-width: 374px`**: title 18px/1.12, bell pill 56 px, stage name dropped from the eyebrow. At 18 px "The Misconception" fits a 165 px line. No other title changes line count. e2e: run the all-titles header check ([tools/headers-rc3.cjs](tools/headers-rc3.cjs) logic) at 360 as part of the layout matrix, not only L01/L05.

---

## Decision 1 · Omar's pick on L1.jpg: **confirmed, with a portrait fix**

![plate](rc3/omar-pick-plate.jpg)

Faris's Omar is the boy at the back-left table by the windows, seen from behind (head `30.5, 40`, figure `30.5, 46.5`). **That is the right child for the stand-in:**
- He is the only boy on the window side who is not talking. The front-left boys are mid-conversation, and the window table is girls.
- "Sitting quietly by the window" and the opening's "Omar comes in last, looking back" both read on a figure turned away from the class.
- The head and figure points sit on his head and back to within a few plate pixels.

Keep `head` and `figure` exactly as they are. Placement is handled by R3-01, not by moving him.

**One data fix (not blocking):** his `focus` box (`19, 29, 24 × 26`) frames two girls' faces, so the cue-row portrait reads as the girl in the navy hijab, not Omar. Every looser crop catches one of the two girls beside him. Use:

```json
"omar": { "kind": "student", "head": {"x": 30.5, "y": 40.0}, "figure": {"x": 30.5, "y": 46.5},
          "focus": {"x": 26.5, "y": 37.0, "w": 6.5, "h": 9.0}, "tag": "side-start" }
```

That is plate px 318–396 × 333–414: his head and shoulders only. It is soft at 2× (about 1.3× upscale), which is fine for a stand-in.

![portrait now vs proposed](rc3/omar-portrait-now-vs-proposed.jpg)

## Decision 2 · Toolkit button: **visible word "Toolkit", no count on the button**

![toolkit button](rc3/toolkit-button-320-390-en-ar.jpg)

Omar is right that it needs the word. Its two siblings say "Library" and "Store", and an icon plus "5/13" is the only button of the three a first-time player has to decode (the briefcase reads as "work"). Faris was right to drop the count's truncation. Both can be had: **the count doesn't belong on this button.** It is already on the map's Staff room pin ("Staff room 5/13"), in the toolkit header ("5 of 13 found"), and in the button's `aria-label`.

Spec:
- `.ts-toolkit-btn` shows icon + `tx(S.toolkit)` ("Toolkit" / «الأدوات»), exactly like Library and Store.
- Remove `.ts-toolkit__short` from the visible label. Keep `aria-label="Toolkit, 5 of 13"` / «الأدوات، ٥ من ١٣».
- Under 360 px, icons hide for all three (existing rule). "Toolkit" is narrower than "Library" in Inter 600 14/12.5, so it fits at 320 with no ellipsis.
- e2e: all three quick links have `scrollWidth ≤ clientWidth` at 320/360 EN+AR.

This is not a release blocker. It can ride with R3-01/R3-02.

---

## Minors noticed this round (not blocking)

| id | where | issue | fix |
|---|---|---|---|
| R3-m1 | Start, 320 EN | Bottom-anchoring moved the eyebrow ("GRADE 7 · SCIENCE · A TEACHING STORY", two lines) up onto the bright part of the plate. The amber 300 on a light wall is about 2:1. | Under `max-height: 640px`: `.ps-start__art .ps__handoff { height: 80% }`, or `text-shadow: 0 1px 10px rgba(18,13,38,.7)` on `.ps-start__eyebrow`. |
| R3-m2 | Hub thought, 320×568 | The L01 thought clamps to "Where should I…". Story voice should not end on an ellipsis. | Under `max-height: 640px` the thought goes to 18px/1.25 and a 3-line clamp. |
| R3-m3 | Explore panel, quiet rows | Quiet rows show the name only, which leaves 60 px-tall empty cards. | Show the scenario cue in `--p-muted` 13.5 px (as specced in R2-03), or drop the row to 52 px. |
| R3-m4 | Header bell pill, 320 | "Before the bell" / "Mid-lesson" wrap to 2 lines inside the 56 px pill. | Allowed, but 11 px Inter 600, line-height 1.1 inside it reads cleaner. Or hide the label and keep the dots under 340 px. |

---

## Release summary

- **Blocking:** R3-01 (tag placement: two `plates.json` keys, one placement mode, one e2e check) and R3-02 (breakpoint 359 → 374).
- **Not blocking, same patch if possible:** Omar `focus` box, Toolkit word, R3-m1…m4, L-17 at 320–360, m4 content split, m5, L-12, L-18, L-23.
- **Flat-remaining** (rc2 list, items 1–12): unchanged, and not a blocker this round.
