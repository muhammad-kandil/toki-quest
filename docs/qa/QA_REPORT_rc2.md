# QA report rc2: "Every Classroom Has a Story" (teacher game)

- **Date:** 2026-11-29 · **QA:** Omar (Toki Studio)
- **Build under test:** `e952278` ("Teacher game: premium skin by default"), the tip of the **local** `rc` branch. See B1: `origin/rc` is still at `920417d` and has none of the work below.
- **Scope:** retest of the 2026-11-29 report (M1–M3 and the minors), full regression, and exploratory passes on the premium skin.
- **How it was run:** `npm ci`, then `npm run ci:teacher`, `tsc -p tsconfig.app.json`, `tsc -p tsconfig.node.json`, `vite build` and `node tools/teacher/e2e.mjs`. After that, `vite preview` with Playwright Chromium:
  - 12 exploratory cells: 320×568, 390×844 and 412×915 × EN/AR × seeds 41029 and 98114. Reduced motion was on in half the cells, and the films were watched in half and skipped in the other half.
  - A Telegram SDK-bridge stub that applies the CloudStorage rules.
  - A targeted evidence script.
  - WebKit is not available here, so there was no iOS engine run.

## Verdict: **FAIL**

The product fixes are solid. M1, M2 and M3 are fixed and hold in every cell. There are no console errors, no broken images and no Toki imagery. Two things stop the release:

1. **B1 (process blocker):** none of the fixes are on `origin/rc`. A release cut from the remote branch today would ship the build that failed last time.
2. **M-A (major):** Toki is still **named** in the teacher game. The Term Pass labels Ms. Mariam's outfits "Toki outfit" / "زيّ توكي".

Both fixes are small. After a push and a one-string fix, this build is a PASS candidate, pending the device pass on iOS and Android Telegram.

| Severity | Count |
|---|---|
| Blocker | 1 (process: B1) |
| Major | 1 |
| Minor | 5 |
| Cosmetic | 4 |

---

## 1. Retest of the previous report

| ID | Was | Now | Evidence |
|---|---|---|---|
| **M1** toast outside the app root | invisible and unstyled | **Fixed.** Every toast in all 12 cells was inside `.teacher-app`, in the viewport, with background `rgb(35,27,69)` (XP, tool discovered, leave-confirm). | explore `toasts`; e2e "toast visible and styled (QA M1)" ×6 |
| **M2** Back mid-scenario lost progress | one Back went straight to campus and progress restarted | **Fixed.** Browser/hardware Back (popstate) and the Telegram `back_button_pressed` both work: (1) the first press closes the open event; (2) the second arms "Leave the lesson? Your place is saved. Press Back again to leave."; (3) the third leaves. The arm expires after 3 s, after which a press re-arms instead of leaving. The in-app ‹ is also two-tap. Resume is **exact** after Back, after a reload, and on a second device from CloudStorage: the same scenario opens with the same clue revealed (1/3 open). | all 12 cells; `tg.mjs` |
| **M3** CloudStorage keys with ':' | every cloud call rejected | **Fixed.** Keys are `toki_teacher_v1`, `toki_teacher_universe_v1` and `toki_save` (coach). The stub saw 0 KEY_INVALID and 0 VALUE_TOO_LONG. **Migration works in both games:** old `toki:teacher:universe:v1` resumes the session and is copied to cloud plus the new local key; the coach game's old `toki:save` is copied to `toki_save`. A second device (empty localStorage, same cloud) resumes. A hanging cloud (iOS) reaches the start screen in 1.6 s. Long values are chunked (storage tests 6/6). | `tg.mjs`; `ci:teacher` storage tests |
| m1 markers on faces at 320 | on Ahmed's and Omar's faces | **Fixed on the hub.** Tags sit above the head, or below the chin under the HUD, at 320, 390 and 412 (e2e L-01 ×6). The title-clipping half of m1 is **still open on other scenarios at 320** (see m-B). | `ok-hub-390-ar.png` |
| m7 QA seed field shown | visible to every teacher | **Fixed.** Hidden unless `?seed=` or `?qa=1` (0 seed fields on a plain `?mode=teacher` load in all 12 cells). | explore `qaSeedVisibleWithoutParam: 0` |
| m8 822 KB of audio preloaded | fetched on the start screen | **Fixed.** 0 KB of audio before the first tap in all 12 cells. | explore `audioBeforeTapKB: 0` |
| m3 tap targets < 44 px | hotspots 42, chips 27–36 | **Partly fixed.** Scene hotspots are now ≥44 (44×44 objects, 66–92×44 tags). The rest are still under 44: see m-D. | — |
| m2 campus HUD below the fold (320) | page 650–668 px on 568 | **Fixed.** The campus is exactly 568 px tall; "Session 1" is no longer clipped. The name in the teacher card is now truncated instead (m-C). | `m-campus-name-clip-320-en.png` |

## 2. Regression

| Step | Result |
|---|---|
| `npm ci` | ok |
| `npm run ci:teacher` | **pass.** Content OK; engine 27/27, universe 18/18, storage 6/6 |
| `tsc -p tsconfig.app.json --noEmit` / `tsconfig.node.json` | **0 errors** / **0 errors** |
| `vite build` | ok. Same warning as before (main chunk > 500 kB): `index-*.js` is 989 kB / **310 kB gz**, up from 297 kB. The coach game is still in the teacher entry. |
| `node tools/teacher/e2e.mjs` | **all passed, 455 checks**: EN/AR runs, coverage seeds 6 and 37, layout ×6, coach mode |

## 3. Exploratory matrix (12 cells)

Every cell ran this flow, with audits on every screen (horizontal overflow, clipped text, off-screen controls, tap targets, broken images, Toki in DOM/CSS/text/network, `dir`):

1. Start.
2. Campus.
3. Opening film.
4. L01 hub.
5. Back ×3 mid-event.
6. Resume.
7. Reload and resume.
8. Every scenario.
9. Ending film.
10. End card.
11. "Play a new session", which plays the Next-morning film.
12. In-app ‹ ×2.
13. Toolkit, notebook, community, store and Term Pass, with browser Back from each.

| Cells | Path → ending | Scen. | Session XP | Random events | Result |
|---|---|---|---|---|---|
| seed 41029 × {320, 390, 412} × {EN, AR} | L01>L02>F03>E02>E05 → END-D | 5 | +410 | 0 | pass |
| seed 98114 × {320, 390, 412} × {EN, AR} | L01>L05>F04>F01>R05>E03>E05 → END-D | 7 | +490 | 1 (R05) | pass |

- **DECISIONS batch:**
  - E05 was last in every run, with ≤1 random event per session.
  - Choices stay locked until the first clue, then unlock (checked in every cell).
  - The Next-morning film plays at the start of session 2 (12/12).
  - The class reacts (e2e).
  - Haptics fire: about 17 tap, 7–9 decide and 5–6 success per session, and `web_app_trigger_haptic_feedback` reaches the Telegram bridge.
  - The store lists outfits, accessories and information power-ups only. No extra time or teaching assistant.
  - Term Pass moves on firsts (see m-A).
- **Premium skin:**
  - Films are full bleed at every size (320×568, 390×844, 412×915).
  - The hub is 58% of the height at 390 and 412, and 53% at 320 (300 px floor under 640 px tall, which is by design).
  - The end card has the painted header band (e2e).
  - No broken images in any cell.
- **Reduced motion:**
  - With the OS setting on, the opening and ending films render as stills (`is-still`) in all 6 rm cells. With it off they are not stills in all 6 non-rm cells.
  - The in-game Accessibility toggle also gives stills.
- **RTL:**
  - `dir=rtl` was set on every AR screen, and there was no horizontal overflow on any screen in any cell.
  - The back chevron and the phase rail are mirrored, and the end-card stats are mirrored.
  - The painted scene is not mirrored, which is correct: the tags stay on their students.
- **Toki imagery:** none. No image, CSS background or network request referencing Toki or a mascot in 12 cells. Toki is still **named** in text (M-A).
- **Console / network:** 0 console errors, 0 page errors, 0 failed requests in all cells and in the Telegram runs.
- **Coach mode:**
  - `?mode=coach` opens the coach title screen, and the teacher app is not mounted.
  - Settings → Switch to coach game works and is remembered on reload.
  - The coach CTA leads into the coach flow.
  - `?mode=teacher` returns to the teacher game.
  - 0 errors.
- **Back elsewhere:**
  - Back during the opening film returns to campus, and re-entering replays the film.
  - Back from each sub-screen returns to campus.

## 4. Bugs

Screenshots are in `docs/qa/shots-rc2/`.

| ID | Severity | Where | Steps | Expected | Actual | Shot |
|---|---|---|---|---|---|---|
| **B1** | **blocker (process)** | repo | `git fetch origin`; `git log origin/rc..rc` | `origin/rc` contains Faris's work | `origin/rc` = `920417d`. The 20 commits from `ed78c06` (QA M1–M3) to `e952278` (premium skin) exist only on the local `rc` and are **not pushed**. QA was run on local `rc`, and `qa-rc2` is based on it. Push `rc` before any release cut, then re-run `e2e.mjs` on the pushed tip. | — |
| **M-A** | **major** | all sizes / EN+AR | Campus → Term Pass (ticket button) → scroll to stage 3 or any Ms. Mariam outfit card. | No Toki in the teacher game. | The reward-kind line reads **"Toki outfit"** / **"زيّ توكي"** under Ms. Mariam's abayas (2 cards per language). Source: `S.rewardKind.outfit` in `src/teacher/strings.ts:181`. Also in the teacher game: the start screen's coach link reads "For DLIS coaches: Toki's Coaching Quest" (product call: it names the *other* game). The pre-JS loader still reads "Loading Toki's Quest…", and the `<title>` is "Toki's Coaching Quest" (`index.html`, old c2). `S.shopOutfits` ("Toki outfits") is still defined but not shown. | `M-termpass-toki-outfit-en.png`, `M-termpass-toki-outfit-ar.png` |
| m-A | minor (balance) | all | Play session 1 with either seed, then open Term Pass. | A term-long pass. | **9 of 12 stages after the first session** in every cell (end card "Term Pass +9"). That follows the PASS_FIRSTS rules: each new scenario+profile path is a first. But the pass will be complete in session 2, so the "term" framing and the 12-stage pacing don't hold. Content/design decision. | — |
| m-B | minor | 320×568 / EN | Seed 98114: play L01 and L05, then open F04 "Help Without Giving It Away" (also F01 "Make Thinking Visible"). | Title fits in 2 lines and the header is readable (L-02). | In the focus/task scene (200–240 px tall): (1) the title is clamped mid-word ("Help Without Giving It…"); (2) the eyebrow is cut ("SESSION 1 · FACILIT…"); (3) the student's quote bubble overlaps the second title line and the STAND-IN ART tag; (4) the right-hand "Before the bell" pill shows only its dots, with no label. The e2e L-02 check only covers the L01 hub, so this is not caught. AR titles fit. | `m-title-clip-320-en.png` |
| m-C | minor | 320 / EN+AR | Open the campus. | Teacher card readable; toolkit button labelled. | The name and class line truncate: "Ms. Mar…", "Grade 7 · Sc…" (AR "الأستاذة مريم" also cut by 3 px). The toolkit button in the sheet reads only "0/13", with no word saying what it counts. | `m-campus-name-clip-320-en.png` |
| m-D | minor (a11y) | all | Audit tap targets. | ≥44×44 px. | Still under 44: toolkit filter chips 36 px; store tabs 40 px; Term Pass "Claim" 36 px (up to 9 on screen after session 1); end-card "▲ Term Pass +9" line 36 px. | — |
| m-E | minor | 390 / EN | Campus → Community board. | Title fits. | "Alef Teachers Community" is cut with an ellipsis (302 px of text in a 290 px box). 412 px and AR fit. | — |
| c-1 | cosmetic | 320 / EN+AR | Pattern task, class-view laptop. | Full label. | "Class view · Simulation · not the real Alef platform" wraps to 2 lines in a 1-line bar and is clipped (old c3). | — |
| c-2 | cosmetic | all | Leave a lesson with the in-app ‹. | Copy for the session game. | The toast still reads "Paused. Your mission is saved." / "مهمتك محفوظة" (old c1). "(once per adventure)" strings are still in `strings.ts:166–168`. | — |
| c-3 | cosmetic | AR | End card, XP toasts. | "+410". | Rendered "410+" and "30+ نقطة…": the sign lands on the wrong side under bidi. Needs an LTR isolate on the number. | — |
| c-4 | cosmetic | AR | End card. | One term for "session". | Header "الجلسة 1" next to "اكتملت الحصة 1" on the same card. Worth an Arabic reviewer's look. | — |

## 5. Not covered / follow-ups

- **No WebKit/iOS engine run** (not installed here). A device pass on Telegram iOS and Android is still required, especially for CloudStorage sync between two real devices and haptics on hardware.
- **Low risk to watch:** the teacher load races each read against 2.5 s. A chunked universe save (over 4 kB, after many sessions) on a slow iOS cloud would need several sequential reads inside that window, and on timeout the game starts from a fresh universe. Re-check once a long-history save exists.
- Endings seen in the UI were END-D only (first-choice play). The other endings are covered by `universe.test.ts` and the e2e END-C path.
