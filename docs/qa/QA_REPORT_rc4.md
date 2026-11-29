# QA report rc4 (final): "Every Classroom Has a Story" (teacher game)

- **Date:** 2026-11-29 · **QA:** Omar (Toki Studio)
- **Build under test:** `879356f77b9f6e49510d6d81f0aa3236bfc1b126` ("Teacher game rc4: header breakpoint, tags clear the header, Omar's rc3 minors"), the tip of `origin/rc`. `qa-rc4` was created with `git fetch origin rc && git checkout -B qa-rc4 origin/rc`, and HEAD was confirmed at `879356f`. Changes since rc3 (`a9f0d47`): `6e9c671` (R3-01 tag placement, R3-02 header breakpoint) and `879356f` (R4 and the rc3 minors).
- **Scope:** retest of every rc3 minor (m-A, m-B2, m-F, m-G, c-A, c-B, c-C and the chip check); the same full regression, 12 exploratory runs and coach-mode check as rc3; the 1,000-player Term Pass simulation against the release rule **"every player finishes in ≤ 8 sessions"**.
- **How it was run:** the same scripts as rc2 and rc3 (Playwright Chromium on `vite preview`, plus a Telegram SDK-bridge stub that applies the CloudStorage rules). Added this round: a tag/quote-bubble check on every scene and event. The Term Pass simulation runs on the real engine with the real `creditSession` and the same candidates as `SessionScreen.finishSession`. **WebKit is not available here: no iOS engine run.**

## Verdict: **FAIL: not ready to release**

Every rc3 minor is fixed, and the regression and exploratory runs are clean:

- 879/879 e2e checks pass.
- All 12 runs complete with 0 errors.
- There is no Toki text in teacher mode.
- Coach mode is unchanged.
- M1–M3 still hold.

The release rule for the Term Pass is **not met**:

- **Random play:** 999 of 1,000 simulated players finish in ≤ 8 sessions. One needs 12. Over 5,000 players, 2 exceed 8 (12 and 9).
- **Consistent choice styles never finish.** The pass stops at 8–10 of 12 for good, so the certificate can't be reached (M-1).

The cause is a fixed pool of first-time credit, not a code defect in the pending fix: pending credit works as designed. Closely tied to it, the choice that discovers tools is almost always shown first and options are never shuffled (M-2).

Both need a product decision and a small engine change. After that, re-run only the Term Pass simulation and the e2e; the rest of this report stands.

| Severity | Count |
|---|---|
| Blocker | 0 |
| Major | 2 (M-1 release rule not met; M-2 answer-position bias, existed before rc4) |
| Minor | 1 |
| Cosmetic | 1 |

---

## 1. Regression

| Step | Result |
|---|---|
| `npm ci` | ok |
| `npm run ci:teacher` | **pass.** Content OK; engine 27/27, universe 18/18, storage 6/6 |
| `tsc -p tsconfig.app.json --noEmit` / `tsconfig.node.json` | **0 errors** / **0 errors** |
| `vite build` (inside the e2e) | ok. Same warning as before (main chunk > 500 kB) |
| `node tools/teacher/e2e.mjs` (run in the background, about 8 min) | **all passed, 879 checks**, including the new object-chip checks at 320, 360, 375, 390 and 412 in EN and AR. As in rc3, a first run under a load average of about 21 (other sessions' browsers) aborted after 67 checks: film-timing races at `filmspeed=8` ("opening beats in order" missing OPEN-04, then waiting for the Next-morning film). It passed in full at normal load. |
| Telegram / CloudStorage | M3 still fixed: 0 KEY_INVALID, `toki_*` keys, migration in the teacher and coach games, exact resume on a second device. Telegram Back closes the event first, then asks to confirm, then leaves (the confirm expires after 3 s). A hanging cloud reaches the start screen in 1.8 s. |

## 2. Exploratory matrix (12 runs)

320×568, 390×844 and 412×915 × EN/AR × seeds 41029 and 98114. Reduced motion was on in half the runs, and the films were watched in half and skipped in the other half. Each run covered:

1. Start.
2. Campus.
3. Opening film.
4. Hub.
5. Back ×3 mid-event.
6. Resume.
7. Reload and resume.
8. Every scenario.
9. Ending film.
10. End card.
11. Session 2 Next-morning film.
12. In-app ‹ ×2.
13. Toolkit, notebook, community, store and Term Pass.

| Runs | Path → ending | Term Pass after session 1 | Result |
|---|---|---|---|
| 41029 × 3 sizes × EN/AR | L01>L02>F03>E02>E05 → END-D | 3 of 12 | pass |
| 98114 × 3 sizes × EN/AR | L01>L05>F04>F01>R05>E03>E05 → END-D | 3 of 12 | pass |

- **Every run:**
  - 0 console or page errors, 0 failed requests, 0 broken images, no horizontal overflow.
  - `dir=rtl` on every AR screen.
  - Toasts styled and on screen.
  - Exact resume after Back and after a reload.
  - E05 is last, with ≤1 random event.
  - Reduced motion gives stills only when it is on.
  - At 320 px, the objects were reached through the `.ps-obj` chips.
- **Tags (R3-01 / R4-02), checked on every scene and every open event:**
  - **No tag pill overlaps the header** (title, back, bell) or another tag, and every tag stays in the scene with a ≥44 px hit area.
  - At 390 and 412 the tags are above or below the head.
  - At 320 they move to the side (Sara on the right of the art, Omar on the left) or become a dot on the head (Omar in EN, where the longer title takes the room). The name is in the row under the scene.
  - The art isn't mirrored in AR, and the sides follow the art.
- **AR XP toast:** the computed direction is `rtl` and "+190" sits at the start of the line (c-3 still fixed).

## 3. rc3 minors: retest

| rc3 ID | Status | Evidence |
|---|---|---|
| m-A tools lost when the cap is hit | **Fixed as designed.** Capped-out firsts are kept in `pass.pending` and credited first in later sessions (UI: pending after S1 = 3 tools + 3 students, drained in S2/S3). Nothing found is lost. The remaining tail is a different cause: M-1. | §4 |
| m-B2 quote bubble over the title (320) | **Fixed.** The bubble never overlaps the header (0 hits on any event in the 4 runs at 320 px). Where there isn't room, it is dropped and the line heads the panel. A side effect is listed as m-1. | `ok-task-header-320-en.png` |
| m-F start tagline / hub thought cut (320) | **Fixed.** The full tagline is shown ("…Alef tools unlock when you have a reason to use them."); the eyebrow has a shadow and scrim; the hub thought shows the whole question (3 lines). | `ok-start-320-en.png` |
| m-G Term Pass copy | **Fixed.** Banner "Term 1 · up to 3 steps a session"; intro "Stages move on first-time discoveries: a tool, a student read, a new ending, a plan completed. Up to 3 a session." (EN + AR) | — |
| c-A laptop label clipped (320) | **Fixed.** "Simulation · not the real Alef platform" wraps inside the bar. | `ok-task-header-320-en.png` |
| c-B `?mode=teachers` | **Fixed.** The coach title and loader now match the coach game that opens. | §5 |
| c-C "+3 lesson" | **Fixed.** "Term Pass +3 steps / +1 step / +2 steps"; AR "مسار الفصل +3 خطوات". | — |
| Chip check in the e2e | **Added and passing** at 5 widths × EN/AR. | e2e |

## 4. Term Pass: simulation and 3-session run

**3 sessions in the UI** (3 choice patterns): the stage is **3 → 6 → 9** in every run. After session 2 the screen reads "6 of 12 stages", with no certificate. The 3-per-session cap holds.

**Simulation: 1,000 players, seeded random choices** (as in rc3), all 3 students read each session:

| Measure | Result |
|---|---|
| Stage after session 1 / 2 | 3 (all) / 6 (all) |
| Finished in session 4 / 5 / 6 / 7 / 8 | 903 / 72 / 16 / 8 / 0 |
| **Finished after session 8** | **1 (player 770, session 12)**: the rule is not met |
| Not finished after 30 sessions | 0 |
| Largest single-session gain / largest pending queue | 3 / 9 |

Extended to 5,000 players: **2 exceed 8 sessions** (12 and 9). One player reached only 5 of 12 after session 2.

**Trace of player 770:**
- s1–s3: 0 → 8, the pending queue drains as designed.
- s4: one new tool, → 9.
- s5–s7: **0 gain** (no new ending, no new tool).
- s8: END-D plus a tool, → 11.
- s9–s11: **0 gain**.
- s12: a tool, → 12.

**Consistent choice styles** (same 1,000 players, always the same option position):

| Style | Finished ≤ 8 | Never finished (30 sessions) | Stops at |
|---|---|---|---|
| always the 1st option | 1,000 (all in session 4) | 0 | — |
| always the 2nd option | 18 | **957** | 10 (926), 9 (27) |
| always the 3rd option | 0 | **1,000** | 9 (969), 8 (29) |

## 5. Toki and coach mode

**Tab title and pre-JS loader** (app bundle blocked; only the HTML and inline script run):

| Case | Title / loader |
|---|---|
| `?mode=teacher` (EN / AR browser) | "Every Classroom Has a Story" / "لكل صفّ حكاية" |
| Stored teacher mode; with an Arabic save | EN / AR title, as above |
| Arabic chosen on the start screen, then reload | AR title before React mounts (3/3) |
| `?mode=coach`; no mode and no storage; stored coach; `?mode=coach` over stored teacher | "Toki's Coaching Quest" / "Loading Toki's Quest…" (unchanged) |
| `?mode=teachers` | coach title, matching the coach game that opens (c-B fixed) |

- **Teacher screens:** 0 occurrences of "Toki" / "توكي" in all 12 runs and the 3-session runs. No Toki image, background or network request.
- **Coach mode is unchanged:**
  - `?mode=coach` opens the coach title screen, then the CTA, then the name screen ("Before Toki sets off…"), with 0 errors.
  - The default with no mode or storage is coach.
  - Settings → Switch to coach game is remembered.
  - Coach save migration (`toki:save` → `toki_save`) works.
  - `879356f` doesn't touch the coach code.

## 6. Bugs

Screenshots are in `docs/qa/shots-rc4/`.

| ID | Severity | Where | Steps | Expected | Actual | Shot |
|---|---|---|---|---|---|---|
| **M-1** | **major (release rule)** | engine / Term Pass | Run the simulation in §4 (any seed policy), or play several sessions in a consistent style (e.g. mostly the second option). | Every player finishes the 12-stage pass in ≤ 8 sessions. | Random play: 999/1,000 ≤ 8; 2 of 5,000 need 9–12. Consistent styles: 957–1,000 of 1,000 **never finish** and stop at 8–10 of 12, so the term certificate is unreachable. Cause: credit comes only from a fixed pool of firsts (4 endings, 1 plan, 3 students, tools discovered). The pending fix stops losses but can't add credit, so once a player's style keeps producing the same ending and no new tools, sessions earn 0. **Suggested fix (product call):** a guaranteed floor, e.g. ≥1 step for any completed session that earned none, or credit for a first new scenario / evidence path. Then re-run this simulation with all 4 policies. | — |
| **M-2** | **major (design; existed before rc4)** | all scenarios | Look at the option order in any event; or compare tone by option position in `UNIVERSE`. | The best option isn't predictable from its position. | Options are shown in data order (`offeredChoices` keeps the order; the panel doesn't shuffle). Across 98 choice slots, the **1st option is "good" in 23 of 28 events**, and the 1st position holds 18 of the 37 tool discoveries. A teacher who learns "tap the first option" plays optimally without reading the evidence, which defeats the game's evidence-first design. It also produces the M-1 split: always-first finishes in 4 sessions, other styles never finish. Suggest a seeded shuffle of the offered options per encounter (same seed → same order, so QA and resume stay deterministic). | — |
| m-1 | minor | 320×568 / EN+AR | EN seed 98114: E05 "Tomorrow's Plan", open the laptop event. AR seed 98114: F-scenario pattern task ("«٢٠٠ غ من الماء…»"). | The quote bubble shows whole lines, or is dropped. | The new clamp (m-B2) sets `-webkit-line-clamp` to 1 line, but `max-height` allows about 1.5 lines. So the ellipsis line ("The lesson is over. Tomorrow…") has the top half of the next line ("starts now.") showing beneath it. The bubble also covers the STAND-IN ART tag. Nothing is lost (the full line heads the panel); it looks broken. Set `max-height` to whole lines (clamp × line-height + padding), or drop the bubble when it can't show 2 full lines. | `m-bubble-clamp-320-en.png`, `m-bubble-clamp-320-ar.png` |
| c-1 | cosmetic | all | Toolkit → filter chips. | ≥44×44 px. | "All" chip is 43×44 (1 px short). | — |

## 7. Release recommendation

1. Fix **M-1** (a floor so every player can finish) and **M-2** (a seeded option shuffle). Re-run `passsim` with random, always-1st, always-2nd and always-3rd choices; the release rule needs all four ≤ 8 sessions. Then run the e2e.
2. Fix m-1 when convenient; it isn't release-blocking on its own.
3. Device pass on Telegram iOS and Android (still not covered here): CloudStorage sync between two devices, haptics, the inline title script in the webview.
