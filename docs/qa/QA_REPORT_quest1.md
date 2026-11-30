# QA report quest1: Alef Classroom Quest (`?mode=quest`)

- **Date:** 2026-11-30 · **QA:** Omar (Toki Studio)
- **Build under test:** `7893270297647698a06213706552cb8146f873af` ("Quest: Layla's art direction (skin, scene/camera, GSAP rig interface), Maths slice"), the tip of `origin/quest`. `qa-quest1` was created with `git fetch origin quest:refs/remotes/origin/quest && git checkout -B qa-quest1 origin/quest`, and HEAD was confirmed at `7893270`.
- **Specs used:**
  - `docs/quest/DIRECTION.md`
  - `docs/quest/source/SIX_SUBJECTS.md` and `MISSION01_STORYBOARD.md`
  - `docs/quest/art/*` (style, motion)
- **How it was run:**
  1. Faris's and Hessa's gates.
  2. An independent engine check of all 96 plans (16 per mission) and 10,000 seeds per mission.
  3. 10 exploratory Playwright runs at 320/360/390/412 in EN and AR, covering all 6 missions.
  4. A special-case script: recovery after a reload, reattempt feedback, Back and Enter, keyboard-only play, determinism.
  5. A Telegram SDK-bridge stub that applies the CloudStorage rules.
  6. Routing checks for coach and teacher modes.
  7. A by-eye content check of 2 missions.
- **WebKit is not available here: no iOS engine run.**

## Verdict: **FAIL: not ready to release (2 majors, both small, contained fixes)**

The core is sound:
- **Content:** all six missions match the docs (Hessa's check plus two missions by eye).
- **Scoring:** 25 XP on the first submission only, capped at 100; readiness 40 / +15 / +3; title at ≥ 75. Exact in every one of the 96 plans and in every UI run.
- **Recovery:** never adds XP or readiness.
- **Answer keys:** never reach the DOM.
- **Determinism:** the seeded shuffle is deterministic.
- **Storage:** CloudStorage keys are valid and saves are split into valid chunks.
- **Other modes:** coach mode and `?mode=teacher` are unchanged (teacher e2e 880/880).

Two things need fixing before release:
- **M-1:** the C2 recovery's feedback can steer the player wrong.
- **M-2:** the campus's primary button discards a saved run without asking.

| Severity | Count |
|---|---|
| Blocker | 0 |
| Major | 2 |
| Minor | 6 |
| Cosmetic | 1 (several labels) |

---

## 1. Regression

| Step | Result |
|---|---|
| `npm ci` | ok |
| `npm run ci:quest` (`tsc -p tsconfig.app.json`, `check:quest`, `test:quest`) | **pass.** "quest content OK", 33/33 engine tests |
| `tsc -p tsconfig.node.json --noEmit` | 0 errors |
| `vite build` (inside each e2e) | ok. The quest is its own lazy chunk; the main entry is unchanged apart from routing |
| `node tools/quest/e2e.mjs` | **all passed, 2234 checks, 6 missions** (about 24 min, first run) |
| `npm run ci:teacher` + `node tools/teacher/e2e.mjs` | **pass**: Content OK, 27/20/6 tests; **880/880** e2e. `?mode=teacher` unchanged |

## 2. Content against the source docs

- **`npm run check:quest` (Hessa) passes.** It checks:
  - structure (6 missions × 4 challenges, kinds and slots in the doc's order, 4 branch events, Pathways only in Maths/Science/English/Arabic);
  - a structured diff against `SIX_SUBJECTS.md`: C1 options, prompt and key; C2 order; C3 slot options, keys and template; C4 pairs; branch lines; achievement; grade and topic;
  - that every non-draft string occurs in the docs;
  - that every team-written string is `draft` + `needsNativeReview`.
  - 626 strings: 210 verbatim, 416 draft.
- **By eye**, against `SIX_SUBJECTS.md` §1 and §6:
  - **Science** (authored in English): topic, title and grade 8; C1 prompt, 4 options and key B; the C2 prompt "Mr. Omar will push the toy car and suddenly stop it. Arrange the actions.", its 4 cards and order setup → predict → demo → explain; the C3 student quote, template "Mr. Omar should use {1} to help students recognize that {2}." and both slots with keys; the C4 three pairs; the 4 branch lines; the achievement "Scientific Thinking Facilitator". **All match.**
  - **Islamic Education** (authored in Arabic): title "الأمانة في المواقف اليومية"; the Khalid stimulus verbatim; C1 «ما الممارسة الأنسب لبدء الحصة؟», 4 options and key ب; C2 cards and order (عرض → منح وقتًا → مناقشة → ربط); the C3 quote, template and both slots with keys; C4 pairs; branch lines; «ميسّر القيم والسلوك». **All match.** Maths wording follows `SIX_SUBJECTS.md` §3, which differs slightly from the storyboard. That's correct per the direction note; the storyboard supplies the C3 key, as the checker does.
- **Gaps in the checker** (not bugs; worth hardening):
  - The "verbatim" test is a substring match over a corpus that also includes `DIRECTION.md`, so a truncated prompt or option would still pass.
  - C2–C4 prompts and stimuli aren't compared field by field.
  - Translations can't be machine-checked (`needsNativeReview` covers them).

## 3. Scoring, readiness, titles (independent engine check, 6 missions × all 16 plans)

| First-try plan (C1–C4) | XP | Readiness | Title | Achievement |
|---|---|---|---|---|
| 0000 | 0 | 52 | Developing Practice | no |
| one right (4 plans) | 25 | 64 | Developing | no |
| two right (6 plans) | 50 | 76 | Developing | no |
| three right (4 plans) | **75** | 88 | **Purposeful Launch** | yes |
| 1111 | 100 | 100 | Purposeful Launch | yes |

- **0 failures** over 96 runs.
- A second submit never changes the score (first submission only).
- Recovery (2 attempts each, a miss then the effective move) never changes XP or readiness, and records `recovered` with `attempts: 2`.
- **In the UI** (10 runs): XP and readiness were checked after every consequence, every recovery and every branch, and on the results screen. All matched. The summary marks recovered challenges, and the achievement shows only at ≥ 75.
- **Branch events** (10,000 seeds per mission): about 80% of runs have one (79.7–80.0%). It plays after C2 or after C3, split evenly; never after C1 or C4; at most one per run. All 4 events are drawn evenly (about 2,000 each). No XP.
- **C3 variants:** A/B 50/50 per mission.
- **Shuffle quality:** the correct C1 option sits evenly across the 4 positions (about 1,000 of 4,000 each). The order task never starts solved (0 of 12,000).
- **Hints:** `hintLevel` is none → nudge → full → full. In the UI, the reattempt recoveries (C2, C4) show a nudge with flags after miss 1, the full hint and "Move on" after miss 2, then the effective attempt finishes. The decision recoveries (C1, C3 A/B) show the nudge with feedback and lock the tried option.

## 4. Exploratory runs

| Run | Mission · plan | Branch | Result | Notes |
|---|---|---|---|---|
| 320 EN, OS reduced motion | Science · 0000 | sci-b3 after C3 | 0 XP · 52 · Developing | all 4 recoveries; C3 variant B; `html.qs-reduce` set from the OS |
| 320 AR | Islamic · 1111 | isl-b2 after C3 | 100 · 100 · Purposeful + achievement | RTL HUD, pips, arc and stacked match mirrored |
| 360 EN | English · 0110 | eng-b2 after C3 | 50 · 76 · Developing | 360 is not covered by the e2e; two-column match works |
| 360 AR, reduced motion | Arabic · 1001 | ar-b2 after C2 | 50 · 76 · Developing | C3 variant A |
| 360 EN | Maths · 1110 | none | 75 · 88 · Purposeful | |
| 360 AR | Social · 0011 | soc-b2 after C2 | 50 · 76 · Developing | no Pathways in Social ✓ |
| 390 EN, reduced motion | Social · 0101 | soc-b2 after C2 | 50 · 76 · Developing | C3 variant B |
| 390 AR | Maths · 1100 | none | 50 · 76 · Developing | |
| 412 EN | Islamic · 1011 | isl-b2 after C3 | 75 · 88 · Purposeful | |
| 412 AR, reduced motion | Science · 0010 | sci-b3 after C2 | 25 · 64 · Developing | |

- **Every run, every screen:**
  - 0 console or page errors, 0 failed requests, 0 broken images, no horizontal scroll.
  - No tap target under 44 px; no unnamed controls.
  - `dir` correct.
  - **No Toki** (text, title, images, CSS).
  - **No key in the DOM.** The whole document was scanned, portals and the hidden native `<select>` included, at every challenge, recovery and branch. No correctness attributes, classes or key names were found before submission. The only `data-correct` is on the consequence card *after* submitting, and it reports the player's own result.
- **Meta, after each run:**
  - The notebook lists the run.
  - The Term Pass moved 2–4 stages.
  - The shop, the settings and browser Back from each meta screen all work.
- **Haptics** fire on taps, commits and rewards.

**Keyboard-only mission** (Science, 390 EN): every interaction works with Tab and Enter. That covers the MCQ, ▲▼ reorder, drop-down pills and picker, match tap–tap, Confirm and Continue. 100 XP, with a visible 3 px focus ring. Drag was exercised by the e2e (order and match at 390).

**Determinism** (Maths, seed 98114; C1 options, C1 recovery options, C2 cards, C3 slot lists, C4 groups and responses):

| Comparison | Result |
|---|---|
| Fresh profile, EN vs AR | identical |
| Fresh profile vs reload + Continue at C3 | identical |
| Seed 41029 | different orders |
| No `?seed`, 3 runs in a row | 3 different C1 orders |

## 5. Persistence, Telegram, routing

| Check | Result |
|---|---|
| CloudStorage (stub applies Telegram's rules), 12 full runs + an active run | 0 rejections. Key `toki_quest_v1`; the 5.4 KB save is split into `toki_quest_v1__0` (4000) and `__1`, with a 9-char head. No console warnings. |
| Second device (empty local, same cloud) | Notebook 12, pass 12/12, Continue resumes at C2 ✓ |
| Hanging cloud (iOS) | campus in 2.4 s (2.5 s load race) ✓ |
| Resume mid-mission | e2e (start of C2) and my runs (C3, after Back): same step, same orders, XP kept ✓. Mid-recovery: see m-1. |
| Coach mode | `?mode=coach`, and a bare fresh link: coach title, CTA, then the name screen; quest and teacher not mounted ✓ |
| `?mode=teacher` | teacher start screen, title "Every Classroom Has a Story" ✓ (plus e2e 880/880) |
| Title / loader before JS (bundle blocked) | quest "Alef Classroom Quest"; teacher unchanged; coach and bare "Toki's Coaching Quest" / "Loading Toki's Quest…" (unchanged) ✓ |

## 6. Bugs

Screenshots are in `docs/qa/shots-quest1/`.

| ID | Severity | Where | Steps | Expected | Actual | Shot |
|---|---|---|---|---|---|---|
| **M-1** | **major** | all missions, C2 recovery (also C4) | Maths seed 5: C1 right; C2 wrong; in the recovery submit a near miss (correct except the last two swapped: present, think, gaps, discuss). | The player's arrangement stays, with the out-of-place cards marked, so "the highlighted parts need another look" is true (storyboard: "let the player reorder the steps with a hint"). | The reattempt remounts (`key={tries}` in `Mission.tsx`), so the cards **reset to the starting shuffle** (think, gaps, discuss, present). The flags (`mismatches` of the *submitted* order: gaps, discuss) then sit on positions 2–3 of a different arrangement. In what's shown, "think" at 1 and "present" at 4 aren't highlighted but are wrong, so the help points the player away from the answer, and their near-correct order is lost. C4 also clears all pairs after a miss; less misleading, because the flagged groups are the wrong ones. | `M1-c2-recovery-reset-flags-390-en.png` |
| **M-2** | **major** | Campus | Start a mission and answer C1, leave (‹ twice, or Back), then on campus tap the big primary "Enter Ms. Sara's classroom". | The saved run continues, or a confirm before replacing it. | The room picker defaults to the saved run's subject, and the primary button calls `play()`. That starts a new run (intro, 0 XP) and **overwrites the saved one without a prompt**. The Continue card above it is the only safe path. The same happens when entering any other room while a run is saved (one `active` slot). | — |
| m-1 | minor | Recovery after a reload | C2 wrong → recovery → one miss (nudge) → reload → Continue → miss again. | The progressive help continues (the save has `attempts: 2`): full hint and "Move on". | The help uses component state (`tries`), not the saved `attempts`. After the reload, the second miss shows only the nudge, with no full hint and no "Move on". The recovery scene also replays. | — |
| m-2 | minor | Mission · Back | Mid-challenge, press browser/Android Back (or the Telegram BackButton). | Same as the HUD ‹: "Tap again to leave. Your mission is saved." | Leaves to campus at once. Progress is saved (Continue resumes the step), but unconfirmed selections are lost, and it's inconsistent with the HUD and the teacher-game Back rule. | — |
| m-3 | minor (a11y) | Drop-downs, match, HUD | Keyboard / screen reader. | Focus moves into the picker and Escape closes it; pairings and readiness are announced. | (1) The drop-down picker opens without moving focus (one Tab reaches it, since it is portaled), and **Escape does nothing**. (2) At ≥ 360 px a matched group's accessible name doesn't include its response, and responses carry no paired state, so a screen-reader user can't check the pairs before confirming (the stacked < 360 layout does show them). (3) The HUD readiness button's `aria-label="Readiness"` overrides its content, so the value and the "Simulated" label aren't announced. | — |
| m-4 | minor (copy) | AR UI strings | Play Mr. Omar's, Mr. Khalid's or Mr. Ahmed's room in Arabic. | Player-facing Arabic matches the role, or is neutral. | `strings.ts` always uses feminine imperatives (ابدئي المهمة، تابعي، اختاري استجابة، ادخلي صف {t}، اضغطي…) and ignores `teacher.gender`. "Move on" and "Continue" are both «تابعي». For the native reviewer. | — |
| m-5 | minor (balance) | Term Pass | Play each subject twice (e.g. once with one miss, once perfect). | A term-long track (DIRECTION §7). | 12/12 after **12 runs** (stub run: stage 12, 30 notes); one run moves 2–4 stages. Product call, as with the teacher game's rc2 m-A. | — |
| m-6 | minor | Routing | Open `?mode=quest`, then the bare bot link. | A coach who lands on a quest link can get back. | The mode is remembered (as `teacher` was), so the bare link opens the Quest, which has **no coach-mode link** (the teacher game had one on its start screen). Low risk while `quest` is a dev route; decide before any quest link is shared. | — |
| c-1 | cosmetic | 320–390 | Campus; HUD at 360. | Labels fit. | Ellipsis cuts: the campus brand "Alef Class…" (320 EN; also 360/390 EN and 320 AR); AR door-sign teacher lines at 320/360 (e.g. «المعلمة سارة · الصف ٧»); the HUD "CHALLENG…" at 360 EN. | `c1-campus-brand-clipped-320-en.png`, `c1-hud-label-clipped-360-en.png` |

Verified working (no bug): RTL mirroring of the HUD, pips, arc, back button and stacked match (`ok-c4-match-rtl-320-ar.png`); OS and in-game reduced motion; `?mode=teacher` and coach mode unchanged.

## 7. Release recommendation

1. Fix **M-1**: keep the player's submitted arrangement in the reattempt (seed the `Order`/`Match` from the last answer instead of remounting to the starting view), or flag positions instead of cards. Add an e2e check: near miss → only the misplaced cards are flagged, in the order shown.
2. Fix **M-2**: make the primary button continue the saved run for that room, or confirm before replacing it.
3. Then the minors: hint state from `attempts`, Back confirm, picker focus and Escape, match and readiness names, Arabic gender, Term Pass pacing, a coach link.
4. Re-run `npm run ci:quest`, `node tools/quest/e2e.mjs`, and this report's special-case checks, then a device pass on Telegram iOS and Android.
