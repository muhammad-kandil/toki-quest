# Layout review: rc5 (final before release)

**Reviewer:** Layla (visual / layout lead), Toki Studio
**Build:** `rc` at **`879356f`** ("Teacher game rc4: header breakpoint, tags clear the header, Omar's rc3 minors"). HEAD confirmed.
**Previous:** [LAYOUT_REVIEW_rc4.md](LAYOUT_REVIEW_rc4.md) (branch `layout-rc4`)
**Release rule:** only regressions and majors block.

## Verdict: **PASS for release**

R4-01 and R4-02 are fixed, the Omar dot fallback and above-placement behave as specified, and Omar's three minors landed. The regression pass over all screens at 320/360/375/390/412 × EN/AR found no regressions and no majors.

There is one new cosmetic-minor in a short-phone task scene (below), plus the minors carried from earlier rounds. None of them blocks release.

## What was checked

| check | method | result |
|---|---|---|
| **R4-01** long titles at 374–393 px | All 22 titles injected into the live header at 374, 375, 380, 384, 389, 390, 393 × EN/AR | **0 clipped.** Every title fits in ≤ 2 lines. ![375](rc5/R4-01-title-375-en.jpg) |
| **R4-02** tags clear the header | [tools/tags-rc5.cjs](tools/tags-rc5.cjs): each of the 22 titles injected, then a wait for the re-measure. Every tag pill was checked against the header box (title, eyebrow, back, bell), other students' heads (r 22), other pills and the scene edge, at 320×568, 360×640, 360×740, 375×667, 375×812, 390×844 and 412×915, in EN and AR. | **308 / 308 pass.** |
| Dot fallback for Omar at 320 | Same run | At 320×568 and 360×640, Omar is a side-l pill under 1-line titles and an **amber dot on his head** under 2-line titles (EN and AR). The dot is centred on the head (±10 px) with a 44 px hit area, and his name is in the cue row below. ![320 EN](rc5/R4-02-tags-dot-320-en.jpg) ![320 AR](rc5/R4-02-tags-dot-320-ar.jpg) |
| Omar above him from 360 up | Same run | At 360×740, 375×667, 375×812, 390 and 412 (EN and AR), Omar's pill is **above** his head on the wall, clear of both girls' faces (R4-m1 fixed). ![360×740](rc5/omar-above-360x740-en.jpg) ![375 AR](rc5/omar-above-375-ar.jpg) |
| Quote bubble vs header (m-B2) | First investigation and its consequence, seeds 32 and 6, at 320×568, 360×640, 360×740, 375×812, 390, 412 × EN/AR (48 states) | **0 on the header.** ![360×640 AR](rc5/bubble-clear-360x640-ar.jpg) |
| 320 start screen (m-F) | Regression runs | The tagline is no longer cut, the eyebrow reads on the scrim, and both buttons are above the fold. ![start](rc5/start-320-en.jpg) |
| 320 hub thought (m-F) | Regression runs | Mariam's question shows in full (3 lines) with no ellipsis, EN and AR. ![hub](rc5/hub-thought-320-en.jpg) |
| Simulation label (c-A) | Pattern scene at every size | Shown in full ("Simulation · not the real Alef platform"), no clipping in EN or AR. ![pattern](rc5/simulation-label-320-en.jpg) |
| **Regression glance** | [tools/capture-rc2.cjs](tools/capture-rc2.cjs): **20 full runs**, 320×568, 360×740, 375×812, 390×844 and 412×915 × EN/AR × seeds 32 and 6. Each run covers start, campus, settings, accessibility, notebook, toolkit, community, store, Term Pass, the opening film, every scenario (investigate, match, event, order, pattern, plan, sort, hint), the aha card, consequence, ending, end card, next morning and a late save. | No console errors, no horizontal scroll, every start CTA above the fold, no new overlaps or clipping. The Toolkit word and Omar's portrait still hold. |

## New minor (not blocking)

- **R5-m1 · Quote bubble line-clamp leaks on the 320 EN plan scene (Tomorrow's Plan, task scene).** The bubble is clamped to 1 line ("The lesson is over. Tomorrow…"), and the top of the next line ("starts now.") shows under the glass. The quote is repeated in full in the panel heading directly below, so nothing is lost.
  - Fix: below 2 lines of room, leave the bubble out, as m-B2 intended.
  - Otherwise set `padding-bottom: 0` on `.ps-say`, add the padding to a wrapper, and set `max-height: lines × line-height`.
  - ![plan](rc5/m-plan-bubble-clamp-320-en.jpg)

## Carried minors (not blocking, unchanged)

- OPEN-01 narration is 7 lines at 320 EN (6 in AR). The guide caps it at 3; this needs a content split.
- The XP toast can sit over a film subtitle.
- L-12: Arabic numerals in UI strings ("+80", "3/3").
- L-18: settings Close is below the fold at 320×568.
- L-23: `user-scalable=no`.
- Audit notes, not visible defects:
  - "Enter Grade 7 classroom" has an 8 px chevron overflow at 320 EN, but nothing is visibly cut.
  - The dot's invisible 44 px hit area reaches into the title box at 320 AR. The title is not interactive, so taps are unaffected.

The flat-remaining list from [LAYOUT_REVIEW_rc2.md](LAYOUT_REVIEW_rc2.md) (painted plates, aha moment, toolkit, Term Pass, store, community, notebook, campus map, glyphs) is still the art/redo backlog for the next round. It does not block this release.

Screenshots: [`rc5/`](rc5/) (11 files).
