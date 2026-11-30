# QA report quest2: Alef Classroom Quest (`?mode=quest`)

- **Date:** 2026-11-30 · **QA:** Omar (Toki Studio)
- **Build under test:** `360cac9a18d5d6bfce5471eb1073d358304e6f6d` ("Quest: QA quest1 fixes (M-1 recovery keeps the player's answer, M-2 campus Continue)"), the tip of `origin/quest`. `qa-quest2` was created with `git fetch origin quest:refs/remotes/origin/quest && git checkout -B qa-quest2 origin/quest`, and HEAD was confirmed at `360cac9`.
- **Changes since quest1** (`7893270`):
  - `8467b54`: Layla's layout review. Q-01 sticky Confirm, Q-02 cast medallions, Q-03 living camera.
  - `360cac9`: fixes for quest1 M-1, M-2, m-1 to m-4, m-6 and c-1.
- **How it was run:**
  1. The gates and both e2e suites.
  2. The quest1 retest script at 390 EN, 320 AR and 360 EN.
  3. 8 exploratory runs at 320/360/390 × EN/AR over all 6 missions, sampling the camera at every challenge.
  4. A keyboard focus audit of the sticky bar.
  5. The Telegram CloudStorage stub and routing checks.
- **WebKit is not available here: no iOS engine run.**

## Verdict: **PASS (release candidate for the quest route)**, with 1 minor and 1 cosmetic

- **Both quest1 majors are fixed** and hold after a reload, in EN and AR, at 320/360/390.
- **All six quest1 minors and c-1 are fixed, except m-5** (Term Pass pacing). m-5 was a product call and is unchanged.
- **Regression is clean:**
  - `ci:quest` passes.
  - The quest e2e passed **4151/4151** and the teacher e2e **880/880**.
  - Coach mode is unchanged.
  - `?mode=quest` is no longer remembered.
- **The new sticky Confirm bar and camera work as specified**, and the camera is still under OS and in-game reduced motion.
- **One new accessibility minor** (m-7): on small phones, Tab can put focus on a control hidden behind the sticky bar. It's a small CSS/JS fix and doesn't block release.
- **Before shipping:** a device pass on Telegram iOS and Android.

| Severity | Count |
|---|---|
| Blocker | 0 |
| Major | 0 |
| Minor | 2 (m-7 new; m-5 open by decision) |
| Cosmetic | 1 |

---

## 1. Regression

| Step | Result |
|---|---|
| `npm ci` | ok |
| `npm run ci:quest` | **pass.** tsc; "quest content OK" (626 strings: 210 verbatim, 416 draft); 33/33 engine tests. Mission data is unchanged since quest1. |
| `tsc -p tsconfig.node.json --noEmit` | 0 errors |
| `node tools/quest/e2e.mjs` (background) | **all passed, 4151 checks, 6 missions**, first run (49 min; the load average reached about 21 from other sessions mid-run) |
| `npm run ci:teacher` + `node tools/teacher/e2e.mjs` | **pass**, 27/20/6 tests and **880/880** e2e. `?mode=teacher` unchanged |
| CloudStorage (Telegram-rules stub), 12 runs + an active run | 0 rejections. `toki_quest_v1` chunked (`__0` 4000 + `__1` 1384). Second device resumes at C2. A hanging cloud reaches the campus in 2.3 s. |
| Coach mode | Bare link and `?mode=coach`: coach title, CTA, then the name screen. Quest and teacher not mounted. Boot title and loader unchanged ("Toki's Coaching Quest" / "Loading Toki's Quest…"). |
| **`?mode=quest` not remembered** | After `?mode=quest`, the bare link opens **coach**; storage holds no `toki:mode` after any quest run. A **stale `toki:mode=quest`** from a quest1 build is ignored (coach opens). Boot title for `?mode=quest`: "Alef Classroom Quest". |

## 2. quest1 retest

Checked at 390 EN, 320 AR and 360 EN (all three identical unless noted).

| quest1 ID | Status | Evidence |
|---|---|---|
| **M-1** recovery reattempt resets | **Fixed** | Maths C2 near miss (present, think, gaps, discuss): the cards **stay as submitted**, and only **gaps and discuss** (positions 3–4) are flagged, with the nudge. **After a reload:** the same step, straight back to the task with the same arrangement, the same 2 flags and the nudge. A second, different near miss (think and present swapped) flags exactly those two, then the full hint and "Move on". Recovered with XP unchanged (25). C4: the swapped pairs stay paired, only the two wrong groups are flagged, and it's identical after a reload. Exploratory runs: a fully reversed C2 order stays as submitted, with all 4 flagged. (`ok-M1-near-miss-kept-flags-390-en.png`) |
| **M-2** Enter replaces a saved run | **Fixed** | With a saved Maths run, the campus primary reads **"Continue · Mathematics"** («المتابعة · الرياضيات») and resumes at C2 with 25 XP. Picking Science and tapping Enter shows **"Your saved Mathematics run will be replaced."**, and the button changes to "Tap again to start a new run". Going back to the Maths room clears the warning. A second tap starts Science. |
| m-1 hints reset after a reload | **Fixed** | See M-1: the hint level comes from the saved attempts; after a reload it opens on the task with the nudge, and the next miss gives the full hint and "Move on". |
| m-2 Back leaves at once | **Fixed** | Browser/Android Back mid-challenge: the first press stays and shows "Tap again to leave. Your mission is saved." (AR «لمسة أخرى للخروج. المهمة محفوظة.»); after 3 s a press re-arms; the second press reaches campus. |
| m-3 a11y | **Fixed** | The picker takes focus on open, **Escape closes it** and focus returns to the pill. A matched group is named "…, matched with: <response>", and a live region announces "Matched: … with …". Readiness is announced as "Readiness 55%, simulated". A full Science mission by keyboard scores 100. |
| m-4 AR gendered UI | **Fixed** | Arabic UI strings are gender-neutral («بدء المهمة»، «المتابعة»، «اختيار استجابة»، «دخول صف …»), and "Move on" («تخطٍّ إلى التالي») differs from "Continue". An Arabic UI-text scan for feminine and masculine imperatives on every screen of 4 AR runs found **0**. |
| m-5 Term Pass pacing | **Open (product call, unchanged)** | Still 12/12 after 12 runs (stub run). |
| m-6 quest remembered / no way back | **Fixed** | See §1. Settings has **"Back to coach mode"** (`/toki-quest/?mode=coach`, 44 px), which opens coach, and the bare link stays on coach. |
| c-1 clipped labels | **Fixed** | No clipped text on any screen in 8 runs (320/360/390). The campus brand and Arabic door signs wrap, and the HUD shows "2/4" under 390 px. |

## 3. New in this build: sticky Confirm (Q-01) and camera (Q-03)

| Check | Result |
|---|---|
| Confirm visible without scrolling | **In the viewport on every challenge and recovery screen** in all 8 runs, including 320×568: 48 screens checked, 0 failures. The e2e also checks the primary is on screen at every challenge and recovery, adding 360×740 and 375×812. |
| Tap / pointer picks | All picks in 8 runs plus 3 retest runs committed fine, with the bar never blocking a tap target (Playwright clicks would fail on a covered target). The bar's gradient lip only fades content above it (screenshots). |
| **Keyboard focus vs the bar** | **Fails on small phones**: see m-7. |
| Camera moving | Normal motion: layer transforms change on every challenge's ask beat (4/4 in 4 runs; drift plus sway, parallax per layer). Speech bubbles type in. |
| Camera under **OS** reduced motion | Still on every challenge (4/4 in 4 runs); `html.qs-reduce` set; bubbles show whole. |
| Camera under the **in-game** setting | Still; `qs-reduce` set; bubbles whole. |
| Stand-in rigs | Dev-only (`import.meta.env.DEV`); not in the production build. |

## 4. Exploratory runs

| Run | Mission · plan | Branch | Result | Camera |
|---|---|---|---|---|
| 320 EN, OS reduced motion | Science · 0000 | sci-b3 after C3 | 0 · 52 · Developing; all 4 recoveries, C3 variant B | still ×4 |
| 320 AR | Islamic · 1111 | isl-b2 after C3 | 100 · 100 · Purposeful + achievement | moving ×4 |
| 320 AR | Social · 1010 | none | 50 · 76 · Developing | moving ×4 |
| 360 EN | English · 0110 | eng-b2 after C3 | 50 · 76 · Developing | moving ×4 |
| 360 AR, reduced motion | Arabic · 1001 | ar-b2 after C2 | 50 · 76 · Developing; C3 variant A | still ×4 |
| 360 EN, reduced motion | Islamic · 0011 | isl-b2 after C3 | 50 · 76 · Developing | still ×4 |
| 390 EN | Social · 0101 | soc-b2 after C2 | 50 · 76 · Developing | moving ×4 |
| 390 AR, reduced motion | Maths · 1100 | none | 50 · 76 · Developing; C3 variant B | still ×4 |

- **Every run:** XP and readiness were correct after every consequence, recovery and branch (25 per first-try right answer, readiness 40/+15/+3, the title at ≥ 75). Recovery and branches never added XP.
- **Every screen in every run:** no console or page errors, no failed requests, no broken images, no horizontal scroll, no clipped text, no target under 44 px, no unnamed control, correct `dir`, **no Toki**, **no answer key in the DOM** (full-document scan).
- **Meta, after each run:** notebook, Term Pass (2–3 stages), shop, settings; browser Back returns to campus from each.

## 5. Bugs

Screenshots are in `docs/qa/shots-quest2/`.

| ID | Severity | Where | Steps | Expected | Actual | Shot |
|---|---|---|---|---|---|---|
| **m-7** | minor (a11y, new) | 320×568 EN/AR; 360×740 EN | Science seed 7: at each challenge, focus the HUD ‹ and press Tab through the sheet. | A focused control is never hidden (WCAG 2.4.11): the page scrolls it above the sticky bar, like `revealAboveBar` does for taps. | Tab scrolls the control into view **under** the sticky Confirm bar. | `m-focus-under-sticky-bar-320-en.png` |
| m-5 | minor (open, product call) | Term Pass | Play each subject twice. | A term-long track. | 12/12 after 12 runs (unchanged since quest1). | — |
| c-2 | cosmetic | 320 AR campus | Look at the door signs. | «الصف ٨» kept together. | The teacher/grade line can break between «الصف» and the digit, leaving «٨» alone on a line (e.g. «المعلم عمر · الصف / ٨»). A no-break space before the grade number fixes it. | `c-ar-grade-split-320-ar.png` |

How much of the focused control m-7 hides:

| Viewport | Control | Hidden |
|---|---|---|
| 320 EN | C2 reorder arrows | 99% |
| 320 EN | C1 option D | 56% |
| 320 AR | C2 arrows | up to 100% |
| 320 AR | C1 option | 72% |
| 320 AR | C4 group card | 69% |
| 360 EN | C4 response card | 46% |
| 390 AR | — | clean |

To fix m-7, either set `scroll-padding-bottom` to the bar's height on the scroller, or call `revealAboveBar` on `focusin` inside the sheet.

## 6. Recommendation

The quest route is ready to go to the device pass on Telegram iOS and Android. Fix m-7 (one rule or handler) and c-2 alongside, then re-run `node tools/quest/e2e.mjs`. Adding a Tab-focus check to the e2e would keep m-7 covered. m-5 stays a product decision.
