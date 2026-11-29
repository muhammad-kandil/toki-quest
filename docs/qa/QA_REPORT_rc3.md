# QA report rc3: "Every Classroom Has a Story" (teacher game)

- **Date:** 2026-11-29 · **QA:** Omar (Toki Studio)
- **Build under test:** `a9f0d47e71b18cd8f75f5e26a3256d6f70f3c306` ("Teacher game rc2: Layla's layout majors R2-01..05 and Omar's QA (M-A, minors)"), the tip of **`origin/rc`**. `qa-rc3` was created with `git checkout -B qa-rc3 origin/rc`, and HEAD was confirmed at `a9f0d47`. The first plain `git fetch origin` in this worktree only refreshed the tracked branch, so `origin/rc` was fetched explicitly.
- **Scope:** retest of rc2 (`QA_REPORT_rc2.md`): M-A, m-A … m-E and c-1 … c-4, plus the Term Pass rebalance; the same regression and the 12 exploratory runs as rc2; Toki text in teacher mode, including the tab title and the pre-JS loader; coach mode after the new inline script in `index.html`; Term Pass across 3 sessions.
- **How it was run:** the same scripts as rc2 (Playwright Chromium on `vite preview`, plus a Telegram SDK-bridge stub that applies the CloudStorage rules). Added: a boot-only check with the app bundle blocked, so only the HTML and the inline script run; a 3-session Term Pass run in the UI; and a 1,000-player Term Pass simulation on the real engine. **WebKit is not available here: no iOS engine run.**

## Verdict: **PASS (release candidate), with minors**

- **B1 is resolved.** `origin/rc` now carries all of the work.
- **M-A is fixed.** No Toki text, title or image anywhere in teacher mode.
- **Term Pass is rebalanced as specified:** 3 / 6 / 9 of 12 after sessions 1 / 2 / 3, never finished after session 2.
- **Coach mode is unchanged.**
- **No blockers or majors.** What remains is 4 minor and 3 cosmetic issues, mostly at 320 px or in copy. None of them stops play. Fix them in the next pass or accept them for the pilot.

The rc2 release condition still applies: a device pass on Telegram iOS and Android before shipping.

| Severity | Count |
|---|---|
| Blocker | 0 |
| Major | 0 |
| Minor | 4 |
| Cosmetic | 3 |

---

## 1. Regression

| Step | Result |
|---|---|
| `npm ci` | ok |
| `npm run ci:teacher` | **pass.** Content OK; engine 27/27, universe 18/18, storage 6/6 |
| `tsc -p tsconfig.app.json --noEmit` / `tsconfig.node.json` | **0 errors** / **0 errors** |
| `vite build` | ok. Same warning as before (main chunk > 500 kB): 990 kB / 310 kB gz, unchanged |
| `node tools/teacher/e2e.mjs` | **all passed, 665 checks.** The first run had 2 timing failures ("opening beats in order", Next-morning stage detached) while the machine's load average was about 24 on 2 cores (other sessions running browsers). At normal load it passed in full. Both are film-timing races at `filmspeed=8`, not product bugs. |
| Telegram / CloudStorage (M3 regression) | Still fixed. 0 KEY_INVALID, keys `toki_*`. Migration of old `toki:` keys works in the teacher and coach games; a second device resumes to the exact clue. Telegram Back still closes the event first, then asks to confirm, then leaves (the confirm expires after 3 s). A hanging cloud reaches the start screen in 1.8 s. |

## 2. Exploratory matrix (12 runs)

Same runs as rc2: 320×568, 390×844 and 412×915 × EN/AR × seeds 41029 and 98114. Reduced motion was on in half the runs, and the films were watched in half and skipped in the other half.

| Runs | Path → ending | Session XP | Term Pass after session 1 | Result |
|---|---|---|---|---|
| 41029 × 3 sizes × EN/AR | L01>L02>F03>E02>E05 → END-D | +410 | 3 of 12 | pass |
| 98114 × 3 sizes × EN/AR | L01>L05>F04>F01>R05>E03>E05 → END-D | +490 | 3 of 12 | pass |

- **Every run:**
  - 0 console or page errors, 0 failed requests, 0 broken images, no horizontal overflow.
  - `dir=rtl` on every AR screen.
  - Toasts styled and on screen.
  - Exact resume after Back and after a reload.
  - The Next-morning film plays in session 2.
  - E05 is last, with ≤1 random event per session.
  - Reduced motion gives stills only when it is on.
- **New at 320 px (by design, R2):** rings for classroom objects are hidden in the scene on screens under 640 px tall. The objects are reached through the **Board / Laptop / Books chips** under the student list (`.ps-obj`). L02 (the board event) and the pattern tasks were completed that way in all 4 runs at 320 px.
  - The rc2 harness tapped scene hotspots only, so it first stalled at 320 px. It was updated to use the chips, which is what a player does. This is not a product bug.
  - The e2e does not cover the object chips at 320 px; adding a check there is worth it.
- **One intermittent harness failure:** 320 AR seed 98114 timed out on a click after the end card in 2 of 3 runs while the machine was loaded. The same configuration passed **3 of 3** times run on its own, and the screen at the failure was a correct end card. Treated as harness timing; listed for awareness only.

## 3. Focused checks requested for rc3

### 3.1 No Toki text in teacher mode (tab title, loader, every screen)

The boot-only check blocked the JS bundle, so only `index.html` and its inline script ran.

| URL / stored mode | Tab title | Loader line |
|---|---|---|
| `?mode=teacher` (en-US) | Every Classroom Has a Story | Every Classroom Has a Story |
| `?mode=teacher` (ar-AE browser) | لكل صفّ حكاية | لكل صفّ حكاية |
| no `?mode`, stored `toki:mode=teacher` | Every Classroom Has a Story | same |
| no `?mode`, stored teacher + Arabic save | لكل صفّ حكاية | same |
| `?mode=teacher&seed=5`, stored `coach` | Every Classroom Has a Story | same |

- **After React mounts**, the title follows the language: it changes on the EN/AR toggle and survives a reload.
- **Body text:** 0 occurrences of "Toki" / "توكي" on any teacher screen in all 12 runs, including the start screen, campus, every scenario, films, end card, toolkit, notebook, community, store and Term Pass (and in a 3-session Term Pass run).
- **Ms. Mariam's outfits** now read "Ms. Mariam's outfit" / "زيّ الأستاذة مريم".
- **The coach link** reads "Coach mode · For DLIS coaches".
- **Images and network:** no image, CSS background or request referencing Toki. **M-A is fixed.**

### 3.2 Coach mode unchanged

| Check | Result |
|---|---|
| `?mode=coach`: tab title / loader | "Toki's Coaching Quest" / "Loading Toki's Quest…" (unchanged) |
| No `?mode`, no storage (DEFAULT_MODE) | coach game, coach title ✓ |
| Stored `coach`; or `?mode=coach` over stored `teacher` | coach title and loader ✓ |
| Coach title screen → CTA → name screen ("Before Toki sets off…") | ✓, 0 errors (`ok-coach-390.png`) |
| Teacher Settings → Switch to coach game → reload | coach, remembered ✓ |
| Coach CloudStorage migration (`toki:save` → `toki_save`) | ✓ |
| `src/App.tsx` and other coach code | not touched by `a9f0d47` |

The inline script matches `pickMode()` in `src/main.tsx` for every valid URL. There is one edge it reads differently, listed as c-B.

### 3.3 Term Pass across 3 sessions

Played in the UI with three different choice patterns. Stage after each session:

| Run | S1 | S2 | S3 | End-card line | Firsts credited (priority: ending, plan, tools, students) |
|---|---|---|---|---|---|
| 41029 EN, choices 0/1/2 | 3 | **6** | 9 | +3 each session | END-D, plan, 1 tool · END-B, 2 tools · 3 students |
| 98114 AR, choices 0/0/0 | 3 | **6** | 9 | +3 each session | END-D, plan, 1 tool · 3 tools · 1 tool, 2 students |
| 41029 EN, choices 2/1/0 | 3 | **6** | 9 | +3 each session | END-B, plan, 1 tool · 2 tools, 1 student · END-D, 2 tools |

The Term Pass screen after session 2 reads "6 of 12 stages", with no certificate. **The pass is not finished after session 2**, and the cap of 3 per session holds.

**Simulation (1,000 players, real engine + `creditSession`, seeded random choices, all 3 students read every session):**
- Everyone is at **6/12 after session 2**.
- Sessions to finish: 4 → 37%, 5 → 25%, 6 → 15%, 7 → 10%, 8 → 6%, 9–23 → 7%.
- 0 players stuck after 30 sessions.
- The median is 5 sessions, which fits "about 4–5". The tail comes from m-A below.

## 4. Retest of the rc2 issues

| rc2 ID | Status | Note |
|---|---|---|
| B1 `origin/rc` not pushed | **Fixed** | `origin/rc` = `a9f0d47` |
| M-A Toki named | **Fixed** | §3.1 |
| m-A Term Pass 9/12 after session 1 | **Fixed** | 3/6/9; see the new m-A for the tail |
| m-B 320 px scenario header | **Mostly fixed** | Titles now wrap to 2 lines without an ellipsis; the stage name is dropped under 360 px ("SESSION 1"); "Before the bell" shows its label. **Still open:** the student quote bubble overlaps the second title line on task scenes (m-B2). |
| m-C 320 px campus card / toolkit label | **Fixed** | Name and class fit (EN+AR); the toolkit button has an icon and an accessible label. |
| m-D tap targets < 44 px | **Fixed** | Filters, store tabs, Claim and the end-card pass line are all 44 px tall. The toolkit "All" chip is 43×44 (cosmetic). |
| m-E community title cut at 390 px | **Fixed** | — |
| c-1 laptop bar label clipped at 320 px | **Not fixed** | see c-A |
| c-2 "Your mission is saved" | **Fixed** | "Paused. Your place is saved." |
| c-3 AR sign side | **Fixed** | "+490" and the XP toasts are isolated as LTR |
| c-4 AR session term | **Fixed** | "اكتملت الجلسة" |

## 5. Bugs

Screenshots are in `docs/qa/shots-rc3/`.

| ID | Severity | Where | Steps | Expected | Actual | Shot |
|---|---|---|---|---|---|---|
| m-A | minor (balance) | all | Simulation, §3.3. Or: in session 1, discover 3+ tools while the ending and plan take two of the three credits. | A finding counts toward the pass even if the cap was reached that session. | `creditSession` doesn't record candidates that miss the cap, and `tool-found` only lists tools **new in that session**. A tool found in a capped session can never count later, so about 7% of players need 9–23 sessions. Students do carry over, because they are re-listed every session. Suggest keeping capped-out firsts as pending credit for the next session. | — |
| m-B2 | minor | 320×568 / EN | Seed 41029: L01 → L02 "What Do We Know?", open the board event (pattern task). | The header is readable. | In the task scene, the student quote bubble ("Where have you seen something dissolve?") covers the second line of the title ("Know?") and the STAND-IN ART tag. Leftover of rc2 m-B. | `m-task-bubble-320-en.png` |
| m-F | minor | 320×568 / EN | Open the start screen; open the L01 hub. | Key lines readable in full. | (1) The R2-01 fold clamps the start tagline to 3 lines: "…Alef tools unlo…" loses the pitch line ("Alef tools unlock when you have a reason to use them"). The eyebrow "GRADE 7 · SCIENCE · A TEACHING STORY" wraps onto busy art with weak contrast. (2) The hub thought is clamped: "Five minutes before we begin. Where should I…" (the question is cut). AR fits. | `m-start-tagline-320-en.png`, `m-hub-thought-320-en.png` |
| m-G | minor (copy) | all / EN+AR | Campus → Term Pass. | The header matches the new rule (first-time discoveries, ≤3 a session). | The banner says "Term 1 · one step per lesson" (`content.ts:126`). The intro says "Stages move when you teach, try an idea for real, or share" (`strings.ts:157`, AR too). Trying an idea and sharing no longer move the pass, and the "How stages move" list lower down says otherwise. | `m-termpass-copy-en.png` |
| c-A | cosmetic | 320 / EN+AR | Pattern task, class-view laptop. | Full label. | "Class view · Simulation · not the real Alef platform" still wraps into a one-line bar and is clipped (rc2 c-1). | `m-task-bubble-320-en.png` (bottom) |
| c-B | cosmetic | — | Open `?mode=teachers` (or any value starting `teacher…`). | Title matches the game shown. | The inline regex `mode=(teacher\|coach)` has no end anchor, so it sets the teacher title and loader, while `main.tsx` (exact match) opens the coach game. Unlikely URL; a one-character fix (`(?:&\|$)`). | — |
| c-C | cosmetic | EN | End card. | "Term Pass +3". | "▲ Term Pass +3 lesson" reads oddly now that steps aren't lessons. | — |

## 6. Not covered / follow-ups

- **No iOS/WebKit engine run.** A device pass on Telegram iOS and Android is still required: CloudStorage sync across two real devices, haptics on hardware, the inline title script inside the Telegram webview.
- Add an e2e check at 320×568 that reaches an object event through the `.ps-obj` chips. The suite currently tests the chips at no size.
- Endings seen in the UI: END-D and END-B. END-A and END-C are covered by the unit tests and the e2e END-C path.
