# Layout review: rc4

**Reviewer:** Layla (visual / layout lead), Toki Studio
**Build:** `rc` at `6e9c671` ("tag placement (R3-01), narrow header breakpoint (R3-02)"), `?mode=teacher`
**Previous:** [LAYOUT_REVIEW_rc3.md](LAYOUT_REVIEW_rc3.md) (branch `layout-rc3`)
**Release rule:** only regressions and majors block. Flat-remaining items don't.

## Verdict: **FAIL for release** (two small blockers, both from my rc3 numbers)

Faris implemented R3-01 and R3-02 exactly as I specced them. Both specs had a gap:

| id | what | where | root cause |
|---|---|---|---|
| **R4-01** | "The Misconception Ripple" is still cut to "The / Misconceptio…" | **375–389 px EN** (iPhone SE / 8 / 12–13 mini width) | In rc3 I wrote "375 px and up fit". My sweep measured width, not lines. 375–389 still needs 3 lines at 21 px. |
| **R4-02** | Omar's side tag sits on the scenario title | **320×568 AR** (on "ابحثي عن القطعة الناقصة" and "ساعدي دون أن تعطي الحل"); touching in EN | My side placement (head.y − 8) was checked against heads and pills, not against the header box. At 320 the scene is 300 px tall and Omar's head is at y 120, inside the band a 2-line title reaches. |

Everything else that was asked for passes. With the two fixes below and a re-run of the 320×568 and 375×812 rows, I would pass the build.

## What was checked

- `npx vite build`, `vite preview --port 5914`, Playwright Chromium at DSF 2.
- **16 full runs** (320×568, 360×740, 390×844, 412×915 × EN/AR × seeds 32 and 6, [tools/capture-rc2.cjs](tools/capture-rc2.cjs)) across all screens. No console errors and no horizontal scroll.
- **All 22 scenario titles** in the live header at the 4 review widths × EN/AR ([tools/headers-rc3.cjs](tools/headers-rc3.cjs)): **176 / 176 pass**.
- An extra width sweep at 359–400 and every title at 375/380/384/389, as built and with the fix injected. This found R4-01.
- A tag probe at 8 viewports (320×568, 360×640, 360×740, 375×667, 375×812, 390, 412, 430) × EN/AR. It checks every pill against other students' heads (r 22), other pills, object rings, the scene edge and the HUD.

## Re-check

| item | result |
|---|---|
| R3-01 Omar's tag on Ahmed | **fixed.** Ahmed's tag sits below his head (on his chest and desk) and Omar's tag sits beside his head at every viewport. No pill covers another tagged head or pill, and nothing leaves the scene, at all 16 probes. [rc4/ok-tags-390-en.jpg](rc4/ok-tags-390-en.jpg), [rc4/ok-tags-390-ar.jpg](rc4/ok-tags-390-ar.jpg), [rc4/ok-tags-360-en.jpg](rc4/ok-tags-360-en.jpg). New issue at 320: **R4-02**. |
| R3-02 header at 360 | **fixed at 320–374** (all 22 titles, EN+AR). Still open at 375–389: **R4-01**. |
| Omar portrait focus | **fixed.** The cue-row portrait is now Omar's head and shoulders only. [rc4/ok-omar-portrait-390-en.jpg](rc4/ok-omar-portrait-390-en.jpg) |
| Toolkit button word | **fixed.** It reads "Toolkit" / «الأدوات», like Library and Store, with no ellipsis at 320–412 EN/AR. [rc4/ok-toolkit-word-320-en.jpg](rc4/ok-toolkit-word-320-en.jpg), [rc4/ok-toolkit-word-320-ar.jpg](rc4/ok-toolkit-word-320-ar.jpg) |
| Regression glance | Start, campus, settings, notebook, toolkit, community, store, Term Pass, all 8 reached interaction types, outcome/aha, ending, end card and next morning: **no new defects** against rc3. CTAs are above the fold at every size (start primary bottom 482 / 654 / 758 / 829). |

## Blockers

### R4-01 · Long title clipped at 375–389 px EN

![R4-01](rc4/R4-01-title-ellipsis-375-en.jpg)

**Fix:** in `premium.css`, change both `@media (max-width: 374px)` narrow-header blocks (the title/clock/eyebrow rules and the `.ts-bell__label` rules) to **`@media (max-width: 389px)`**.

Verified by injecting exactly those rules: all 22 titles fit in ≤ 2 lines at 375, 380, 384 and 389, in EN and AR. 390+ already fits at 21 px. Add **375×812** to the e2e layout matrix so the titles check runs there.

### R4-02 · Omar's side tag on the title at 320×568

![R4-02 AR](rc4/R4-02-omar-tag-on-title-320-ar.jpg) ![R4-02 EN](rc4/R4-02-omar-tag-touches-title-320-en.jpg)

At 320 the Omar pill is at y 96–128 (EN x 31–112, AR x 132–198). In AR a 2-line Naskh title runs to about y 140, so "عمر" sits over the second title line. In EN it touches the descender box of "Minutes". The header height changes with the title, so a fixed offset can't work.

**Fix:**
1. In the placement pass, add the **measured** header box (`.ts-adv__heading` ∪ `.ts-adv__back` ∪ `.ts-adv__clock`, + 4 px) to the obstacles every candidate must clear, alongside heads, pills and the scene edge. Re-run placement when the title changes, since each scenario has a different header height.
2. If no candidate clears every obstacle (this happens only on short phones, `max-height: 640px`), render that student as a **dot tag**: the 16 px amber dot with its glow at the head point and a 44 px hit area, with `aria-label` set to the name. No pill. The name is already in the cue row directly below the scene, and the row lights up when the dot is tapped. Today this applies only to Omar at 320×568 and 360×640.
3. e2e: for all 22 titles at 320×568 and 360×640, no `.ps-tag__pill` may intersect the header box. Extend the existing "tags never under the HUD" check from L01 to every scenario.

## Minor (not blocking)

- **R4-m1 · Omar's side pill covers a background child's face** (390+ EN: the girl in the white hijab, left; AR: the girl in the navy hijab, right). [rc4/m-omar-side-pill-on-background-face-390-en-ar.jpg](rc4/m-omar-side-pill-on-background-face-390-en-ar.jpg)
  - The art isn't mirrored, so a logical "start" side lands on a different face in each language.
  - Fix: make the preference an ordered list `"tag": ["above", "side-l"]`. Above works at 390+ (it was correct in rc3). Use physical (art-space) sides in `plates.json`, never logical ones.
  - The real fix is the commissioned plate, with clear air above each hero.
- Carried from rc3, unchanged:
  - OPEN-01 is still 9 lines at 320 EN.
  - The XP toast still sits over the film subtitle.
  - Still open: L-12 numerals, L-18 settings Close at 320, L-23 `user-scalable=no`, and the start eyebrow on bright art at 320 (R3-m1).
  - The thought still clamps to "…" at 320×568 (R3-m2).

Screenshots: [`rc4/`](rc4/) (10 files).
