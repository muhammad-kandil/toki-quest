# QA report rc5 (final release check): "Every Classroom Has a Story" (teacher game)

- **Date:** 2026-11-29 · **QA:** Omar (Toki Studio)
- **Build under test:** `9eb866802a10b7cfe9f88f628593a20f9dea750a` ("Teacher game rc4 QA: shuffled options (M-2), finishable Term Pass (M-1)"), the tip of `origin/rc`. HEAD of `qa-rc5` was confirmed at `9eb8668`.
  - In this worktree, `git fetch origin rc` updates only FETCH_HEAD, so the first checkout landed on the stale `879356f`. I fetched `+refs/heads/rc:refs/remotes/origin/rc` and checked out again.
- **Changes since rc4** (`879356f`), one commit:
  - **M-1:** a "reflection" step when a finished session earns nothing.
  - **M-2:** options shown in a seeded order per encounter (`shuffleKeyed`, key `seed:code:eventId`); card trays for sort and match also shuffled.
  - **m-1:** the quote bubble shows only whole lines, at least 2, or is dropped.
  - **c-1:** filter chips have a minimum width of 44 px.
- **How it was run:**
  - Same scripts as rc2–rc4 (Playwright Chromium on `vite preview`, the Telegram SDK-bridge stub).
  - **An independent Term Pass simulation** (`passsim5.ts`, QA's own, not Faris's tests). It uses the real engine and the real `creditSession`, with candidates rebuilt here exactly as `SessionScreen.finishSession` builds them, including `reflection: session-N`. Choices are picked by **displayed** position, using the UI's shuffle key.
- **WebKit is not available here: no iOS engine run.**

## Verdict: **CONDITIONAL PASS: ready to release once product accepts one Term Pass outcome (M-1b); otherwise a one-line change**

- **Everything the release check specified passes.**
  - **Term Pass:** all **12** requested simulation sets (random, always-1st, always-2nd, always-3rd × all 3 / 1–2 / exactly 1 student read, 1,000 players each) finish **within 8 sessions**. The worst case is exactly 8: 1 player, always-2nd with 1 student read. Nobody gets stuck.
  - **Shuffle:** deterministic (same seed, fresh profile, EN/AR, reload + resume). Keyboard focus order matches visual order. Always-1st no longer plays perfectly: good picks fall from 99% to 50%.
  - **Regression and m-1/c-1:** e2e 880/880 on the first run. m-1 and c-1 are fixed. All 6 exploratory runs are clean. Coach mode is unchanged. No Toki in teacher mode.
- **One finding goes beyond the requested policies.** After the shuffle, a fixed *position* no longer means a fixed *teaching style*, so I also simulated a **consistently weak teacher**: always a non-good option that discovers nothing, whenever one is offered.
  - Everyone finishes; the M-1 plateau is gone.
  - But **163/1,000 (all 3 read), 559/1,000 (1–2 read) and 827/1,000 (1 read) need 9–10 sessions**, over the 8-session rule.
- **The decision:**
  - **Accept:** this persona finishes in ≤ 10 sessions, so the rule applies to the four requested policies. **PASS.**
  - **Or a one-line engine change:** top up to 2 steps instead of applying the floor only at 0. A QA what-if of a floor of 2 has every persona finish in ≤ 6 sessions. Then re-run `passsim5.ts`.

| Severity | Count |
|---|---|
| Blocker | 0 |
| Major | 1 (M-1b: 8-session rule for the consistently weak style; a product decision) |
| Minor | 0 |
| Cosmetic | 1 |

---

## 1. Regression

| Step | Result |
|---|---|
| `npm ci` | ok |
| `npm run ci:teacher` | **pass.** Content OK; engine 27/27, universe **20/20** (2 new), storage 6/6 |
| `tsc -p tsconfig.app.json --noEmit` / `tsconfig.node.json` | **0 errors** / **0 errors** |
| `vite build` (inside the e2e) | ok. Same warning as before (main chunk > 500 kB) |
| `node tools/teacher/e2e.mjs` (background, about 8 min, load average about 1.1) | **all passed, 880 checks, first run**, including the new "options are shuffled per encounter: 41 of 65 encounters out of data order (M-2)" |
| Telegram / CloudStorage | Still fixed: 0 KEY_INVALID, `toki_*` keys, migration in the teacher and coach games, exact resume on a second device. Telegram Back closes the event first, then asks to confirm, then leaves (the confirm expires after 3 s). A hanging cloud reaches the start screen in 1.8 s. |

## 2. Term Pass: independent simulation

1,000 players per row; seeded random play per player; the real engine and the real `creditSession`; 30-session ceiling.

- **Reads:**
  - **all3:** the 3 students are credited every session (Faris's assumption).
  - **one-two:** a seeded 1 or 2 per session.
  - **one:** exactly 1 per session.
- **Policy position** is the **displayed** position after the shuffle.

| Policy | Reads | Finished in session 4 / 5 / 6 / 7 / 8 | Max | > 8 | Never | Good picks |
|---|---|---|---|---|---|---|
| random | all3 | 878 / 107 / 13 / 2 / 0 | 7 | 0 | 0 | 50.4% |
| random | one-two | 847 / 126 / 24 / 3 / 0 | 7 | 0 | 0 | 50.4% |
| random | one | 768 / 190 / 38 / 4 / 0 | 7 | 0 | 0 | 50.4% |
| always-1st | all3 | 887 / 94 / 18 / 1 / 0 | 7 | 0 | 0 | 50.2% |
| always-1st | one-two | 852 / 124 / 21 / 3 / 0 | 7 | 0 | 0 | 50.2% |
| always-1st | one | 789 / 170 / 39 / 2 / 0 | 7 | 0 | 0 | 50.2% |
| always-2nd | all3 | 851 / 125 / 21 / 3 / 0 | 7 | 0 | 0 | 49.4% |
| always-2nd | one-two | 808 / 161 / 25 / 6 / 0 | 7 | 0 | 0 | 49.4% |
| always-2nd | one | 746 / 202 / 47 / 4 / **1** | **8** | 0 | 0 | 49.4% |
| always-3rd | all3 | 880 / 98 / 22 / 0 / 0 | 6 | 0 | 0 | 50.2% |
| always-3rd | one-two | 842 / 128 / 29 / 1 / 0 | 7 | 0 | 0 | 50.1% |
| always-3rd | one | 765 / 195 / 35 / 5 / 0 | 7 | 0 | 0 | 50.1% |

**All 12 requested sets: everyone finishes within 8 sessions.** Stage after session 2 is 6 for 98–100% (4–5 for the rest, all in the 1–2 or 1 read variants).

**Contrast and personas:**

| Policy | Reads | Finished in (sessions: players) | Max | > 8 | Good picks | Tool picks |
|---|---|---|---|---|---|---|
| always-1st **without** the shuffle (rc4 behaviour) | all3 | 4: 1000 | 4 | 0 | **99.0%** | 77.6% |
| best (always a tool-finding / good option) | all3 / one-two / one | ≤ 5 / ≤ 5 / ≤ 6 | 6 | 0 | 93.2% | 79.9% |
| **weakest** (always non-good, no discovery) | all3 | 7: 1 · 8: 836 · **9: 163** | 9 | **163** | 13.9% | 7.6% |
| **weakest** | one-two | 7: 1 · 8: 440 · **9: 475 · 10: 84** | 10 | **559** | 13.9% | 7.6% |
| **weakest** | one | 8: 173 · **9: 556 · 10: 271** | 10 | **827** | 13.8% | 7.6% |
| weakest, **what-if floor of 2** (QA model only) | all3 / one | ≤ 6 / ≤ 6 | 6 | 0 | — | — |

**Trace of the worst weakest player** (1–2 read), stage per session:

| Session | Stage | Note |
|---|---|---|
| s1 | 0 → 3 | |
| s2 | → 4 | |
| s3 | → 5 | reflection |
| s4 | → 6 | |
| s5 | → 7 | |
| s6–s10 | 7 → 12 | reflection each session |

The floor fires in 59–66% of this persona's sessions. It only applies when a session earns **0**, so sessions that earn exactly 1 (one student read) get no top-up, and the pace stays at about 1 step a session.

## 3. M-2: shuffle checks in the UI

| Check | Result |
|---|---|
| Same seed, fresh profile (41029, EN), the three hub events | Ahmed `4,5`, Sara `5,4`, Omar `0,1` (`data-choice` order) |
| Same seed, fresh profile, **Arabic** | identical orders ✓ |
| Same seed, **reload + resume** (Sara's event restored open; Ahmed reopened) | identical orders ✓ |
| Different seeds (98114, 7, 123456) | orders differ (e.g. Sara `6,7` / `1,0` / `7,6`) ✓ |
| Card tray (L02 sort on seed 98114): two fresh profiles, plus reload + resume with the task open | `a3,a1,a4,a2` all three times; options `2,0,1` all three times ✓ |
| **Keyboard / focus order = visual order = DOM order** | For each event: Tab sequence from the first option = DOM order = order sorted by on-screen position (EN and AR) ✓. The container is `display:block`, and no option has a CSS `order` ✓ |
| Always-1st no longer optimal | Good picks 99.0% → 50.2%; tool-finding picks 77.6% → 41.5% (sim). The e2e counts 41 of 65 encounters out of data order. |

Note: the options use a stateless key, so their order can't drift. The card trays use the scenario's own seeded random generator, so their order depends on the order of earlier draws in that scenario visit. It matched in every reload/resume tried here, but the stateless key is the more robust choice if trays ever need the same guarantee.

## 4. Exploratory runs (6) and coach mode

| Run | Path → ending | Term Pass S1 | Result |
|---|---|---|---|
| 320 EN 41029 (films watched) | L01>L02>F03>E02>E05 → END-D | 3/12 | pass |
| 320 EN 98114, reduced motion | L01>L05>F04>F01>R05>E03>E05 → END-D | 3/12 | pass |
| 320 AR 98114 | same path → END-D | 3/12 | pass |
| 320 AR 41029, reduced motion, films watched | L01>L02>F03>E02>E05 → END-D | 3/12 | pass |
| 390 EN 98114 | L01>L05>F04>F01>R05>E03>E05 → END-D | 3/12 | pass |
| 390 AR 41029, reduced motion, films watched | L01>L02>F03>E02>E05 → END-D | 3/12 | pass |

- **Every run:**
  - 0 console or page errors, 0 failed requests, 0 broken images, no overflow.
  - No clipped text.
  - No tap target under 44 px (the toolkit "All" chip is no longer flagged).
  - No tag or bubble under the header.
  - No Toki.
- **Flows:** exact resume after Back and after a reload; the Next-morning film in session 2; reduced motion gives stills only when it is on.
- **3 sessions in the UI** (3 choice patterns): Term Pass 3 → 6 → 9; "6 of 12 stages" after session 2, with no certificate.
- **Tab title and loader:**
  - Teacher: "Every Classroom Has a Story" / "لكل صفّ حكاية".
  - Coach and default: "Toki's Coaching Quest" / "Loading Toki's Quest…".
  - `?mode=teachers` shows the coach title.
- **Coach mode is unchanged:** title, then CTA, then the name screen, with 0 errors. The default is coach. Settings → coach is remembered. Coach save migration works.

## 5. m-1 and c-1 spot checks (320)

| Check | Result |
|---|---|
| Task scenes where < 2 whole lines fit (E05 laptop EN; AR F-pattern "«٢٠٠ غ من الماء…»") | The bubble is **dropped** and the line heads the panel. There is no half-line, and the STAND-IN ART tag moved to the top ✓ |
| Focus scenes (hub students), 320 and 390, EN and AR (12 bubbles) | Shown with 2–10 whole lines; **never clamped**; a whole number of lines; never over the header ✓ |
| c-1 toolkit filter chips | All ≥ 44 × 44 ✓ |

## 6. Bugs

| ID | Severity | Where | Steps | Expected | Actual | Shot |
|---|---|---|---|---|---|---|
| **M-1b** | **major (release rule; product decision)** | engine / Term Pass | `POLICY=weakest READS=one-two N=1000 vite-node passsim5.ts` (QA scratch script; the model is in §2). In play: choose a weak option at every decision for several sessions. | Every player finishes within 8 sessions. | The four requested policies pass. A consistently weak teacher always finishes but needs 9–10 sessions in 16–83% of cases, depending on how many students they read. The reflection floor gives +1 only when a session earns 0. **Options:** accept ≤ 10 for this persona, or make the floor "at least 2 steps per finished session" (QA what-if: max 6 sessions for every persona). | — |
| c-1 | cosmetic | 320×568 / EN | Seed 41029, L01 hub, tap Sara. | The quote bubble is clear of labels. | With Sara's event open, her 2-line bubble overlaps the STAND-IN ART tag (the other 11 bubbles checked at 320/390 are clear of it). It goes away when final art replaces the stand-in tag. | — |

## 7. Release recommendation

1. **Product decision on M-1b.** If ≤ 10 sessions for a consistently weak player is acceptable, **release this build** after the device pass. If not, change the floor to 2 steps, re-run `passsim5.ts` (all policies × reads plus weakest) and the e2e, and release.
2. **Before shipping:** a device pass on Telegram iOS and Android (not covered here). Check CloudStorage sync between two devices, haptics, the inline title script in the webview, and the shuffle order after a real app restart.
