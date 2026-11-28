# Layout review: rc2 (premium skin)

**Reviewer:** Layla (visual / layout lead), Toki Studio
**Build:** `rc` at `e952278` ("Teacher game: premium skin by default"), `?mode=teacher`
**Compared against:** [STYLE_GUIDE.md](../../premium/STYLE_GUIDE.md), [ART_BRIEF.md](../../premium/ART_BRIEF.md), mocks 01–13, and the eight majors in [LAYOUT_REVIEW.md](LAYOUT_REVIEW.md).
**Contact sheet (390, EN top, AR bottom):** [rc2/contact.jpg](rc2/contact.jpg)

## Verdict: **FAIL for release**

Six of the eight old majors are fixed, and the skin is a real step up: painted hub, glass HUD, paper panel, sealed evidence cards, 2×2 sort wells, auto-height Term Pass cards, a campus sheet that fits 568 px. But five majors remain or are new, and one of them breaks the client's hard rule ("never Toki in the teacher game"):

| id | what | where |
|---|---|---|
| **R2-01** | Start: primary CTA below the fold (regression of L-06) | 360×740 EN |
| **R2-02** | L-01 still open on the stand-in: Ahmed half out of frame, tags read as crowd kids | 320–412, EN+AR |
| **R2-03** | Mariam's thought and the cue rows show L01 text on every scenario; every row says "Look" | all, EN+AR |
| **R2-04** | L-02 regression: scenario title and eyebrow cut with an ellipsis | 320 EN |
| **R2-05** | "Toki" on screen: Term Pass "Toki outfit / زيّ توكي", start footer "Toki's Coaching Quest" | all, EN+AR |

These are CSS, data and string fixes, with no redesign. With them landed and a 320/360/390/412 × EN/AR re-run passing, layout would pass. That is not the same as the product bar, though: Toolkit, Term Pass, Store, Notebook, Community, the tool "aha", the speech bubble and the ending film are still flat or only recoloured (see **Still flat** below). The client's "no flat, the game has to be sexy" is not met until that list is done.

---

## How this was checked

- `npm ci`, `npx vite build`, `vite preview --port 5912` (base `/toki-quest/`), Playwright Chromium at DSF 2.
- **4 viewports × 2 languages × 2 seeds = 16 full runs** ([tools/capture-rc2.cjs](tools/capture-rc2.cjs)). Each run starts from a clean save and goes through: start, campus, settings, accessibility, notebook, toolkit, community, store, Term Pass, every opening-film beat, the L01 hub, every scenario to the ending, the end card, every sub-screen again, session 2 (card, next-morning film, hub), then a late save (Term Pass stage 8, 24 notes) for Term Pass and the store. That is about 85 shots per run and 1,360 in total.
- Films at real speed (ending film, end card, next morning) at 320 and 390 in EN and AR: [tools/films-rc2.cjs](tools/films-rc2.cjs).
- Interaction types reached: investigate, match, event, order, pattern and plan (seed 32), plus sort and hint (seed 6). **Compare was not reached** on either seed, so it is not re-checked here (L-22/L-34 stay open).
- Every shot was audited automatically for horizontal scroll (none anywhere), clipped text, off-screen text, tap targets under 44 px, label overlaps and primaries below the fold. Then I read every screen by eye.
- No console or page errors in any run.
- Red boxes in `rc2/` mark the problem. File prefixes: `M*` majors, `L0*` re-checks, `F-*` flat, `m-*` minors.

---

## Re-check of L-01 … L-08

| id | rc1 | rc2 | notes |
|---|---|---|---|
| L-01 label/disc ambiguity | major | **still major → R2-02** | Mechanics fixed: one glass pill per student, centred on figure x, stem ±10 px (e2e passes). But on the stand-in plate the read is still wrong: see R2-02. |
| L-02 title clipped at 320 | major | **regressed → R2-04** | "The First Five Minutes" now wraps to 2 lines. "Help Without Giving It Away" and "SESSION 1 · FACILITATE" are still cut at 320 EN. |
| L-03 evidence labels overflow | major | **fixed** | Full-width stacked paper cards, sealed state dashed amber, nothing clipped at 320 EN/AR. [rc2/L03-evidence-320-en.jpg](rc2/L03-evidence-320-en.jpg) |
| L-04 sort 2×2 under 480 | major | **fixed** | 2×2 wells at every width (plan stacks to 1 column at 320). No word overflow EN/AR. [rc2/L04-sort-320-ar.jpg](rc2/L04-sort-320-ar.jpg) |
| L-05 Term Pass fixed height | major | **fixed** | Cards are auto-height and Claim never covers text. The kind line now says "Toki outfit": see R2-05. [rc2/L05-termpass-320-en.jpg](rc2/L05-termpass-320-en.jpg) |
| L-06 start CTA below fold at 320×568 | major | **fixed at 320, regressed at 360 → R2-01** | 320×568: CTA bottom 552. 360×740 EN: bottom 751. [rc2/L06-start-320-en.jpg](rc2/L06-start-320-en.jpg) |
| L-07 campus top bar at 320 | major | **fixed** (residual minor R2-m1) | No collisions, and the sheet with its one primary is on screen at 568. Teacher name and class line are ellipsised at 320. [rc2/L07-campus-320-en.jpg](rc2/L07-campus-320-en.jpg) |
| L-08 Community dead screen | major | **fixed (layout)**, flat | A finished session is now a topic with a share text and action. The empty state has a scene, a sentence and "Back to campus". Both are flat (see Still flat). [rc2/L08-community-topic-390-en.jpg](rc2/L08-community-topic-390-en.jpg) |

---

## Majors

### R2-01 · Start CTA below the fold · **360×740 EN** (also the secondary at 320×568 EN)

![R2-01](rc2/M1-start-cta-fold-360-en.jpg)

`.ps-start__body` flows from `padding-top: 44vh`, so the CTA lands wherever the copy ends. At 360×740 EN that is 687–751, which is 11 px below the fold. The `max-height: 640px` rule only rescues 568. 360×740 is the most common Android viewport we have. AR passes (bottom 696) only because its copy is shorter.

**Fix:** bottom-anchor the body, as the style guide says for mock 01.
```css
.ps-start { display: -webkit-box; display: -webkit-flex; display: flex;
  -webkit-box-orient: vertical; -webkit-flex-direction: column; flex-direction: column; min-height: 100vh; }
.ps-start__body { margin-top: auto; padding: 24px 24px calc(20px + env(safe-area-inset-bottom)); }   /* drop the 44vh */
.ps-start__actions { margin-top: 20px; }
@media (max-height: 760px) {
  .ps-start .ps-start__title { font-size: 34px; }
  .ps-start__tag { font-size: 16px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .ps-start .ps-start__rule { display: none; }
}
```
Wrap the art, the bar, `.ps-start__body` and the actions in one `min-height:100vh` flex column. Then move `.ts-start__seed`, `.ts-start__across`, `.ts-start__note` and the coach link into a footer **after** that column, so they scroll in below the fold and never push the CTA down. **Acceptance:** both buttons (paper primary and glass secondary) have bottom ≤ viewport height − 16 px at 320×568, 360×640, 360×740, 390×844 and 412×915, in EN and AR. Add 360×740 to the e2e `layout()` matrix.

### R2-02 · L-01 still ambiguous on the stand-in plate · **all widths, EN+AR**

![R2-02 at 390](rc2/M2-L01-hub-ahmed-edge-390-en.jpg) ![R2-02 at 320](rc2/M2-L01-hub-crowded-320-en.jpg)

`L1.jpg` is a **4:3 landscape** plate with about 16 children. The brief asks for **3:4 portrait** with three hero students. With `focal.x = 46` the cover crop at 360–412 shows only 58–63 % of the plate width (from about 18 % to 78 %), so Ahmed (`figure.x 21.5`) sits at fx = 33–40 px. He is half cut off by the left edge, and his tag sits over the back-row boy. Omar's tag (`is-below`) lands on the head of the front-right boy. At 320 the scene is 300 px tall and holds four markers in one 190 px band (Ahmed, Sara, Omar and the books ring), and the pills cover back-row faces. A teacher cannot tell who "Sara" is.

**Fix now (stand-in):**
- `plates.json` `CLS-01.focal.x`: **46 → 36**. This keeps 21.5–62 % inside the action-safe box at every width (visible span ≥ 58 %, so the left edge is ≤ 15 % and the right edge ≥ 73 %). `teacher` (76 %) then falls outside the hub crop. It isn't a hub tag, so keep it for films only.
- Re-pick `head`/`figure` for all three with `docs/design/premium/tools/hotspot-picker.html` on the actual children, not estimates. Ahmed = the gesturing boy, front left (about x 21.5, y 52). Sara = the girl in the white hijab, front centre (about x 44, y 56). Omar = the boy in the back row by the window or corridor, alone, so "sitting quietly by the window" is true in the art.
- Under `max-height: 640px`: hide the object ring on the art (`.ts-scene .ps-ring { display:none }`). The object row in the panel already carries it, as the style guide says for short phones. Tags then never exceed 3 per scene.
- Add an e2e check: each tag's figure x lies inside `[24 px, sceneWidth − 24 px]`.

**Real fix (art):** the commissioned CLS plates (3:4, three lit hero students, background children softened and desaturated per ART_BRIEF §4). Until those land, L-01 can only be mitigated.

### R2-03 · Every scenario shows L01's thought and cues, and every row says "Look" · **all, EN+AR**

![R2-03](rc2/M3-stale-thought-rows-s3-390-en.jpg)

In the explore panel, `.ps-thought` is always `S.exploreTitle` ("Five minutes before we begin. Where should I start?") and the cue rows always show `student.idle` from L01. So "Time Squeeze" (mid-lesson), "Find the Missing Piece" and the session 2 hub all open on the before-the-bell thought, with Ahmed "already has his notebook out". The pill shows amber **Look** for every student not yet looked at, even when only the laptop is pulsing. The panel contradicts the scene title and sends the player to the wrong target. This is the story voice on the screen every player sees most.

**Fix:**
- Thought: `scenario.thought ?? adv.intro ?? S.exploreTitle`. Content owners write one line per scenario, Fraunces italic 20/1.3 [Naskh 500 21/1.65] in `--p-indigo`, clamped to 2 lines.
- Cue text: a per-scenario cue (`event.cue` for the student it is `on`), falling back to `idle`.
- Pill states: **Look** (amber, `.ps-pill`) only when `needs`. **Looked into** (teal, `.is-done`) when looked. Otherwise no pill, and the row at `opacity: .72` with cue text in `--p-muted`. Object row: the amber dot only on pulsing objects (already correct).
- Acceptance: in seed 32 S3 (Time Squeeze), the only amber pill or dot is on the laptop.

### R2-04 · Scenario title and eyebrow cut at 320 · **320×568 EN** (AR fits)

![R2-04](rc2/M4-L02-title-ellipsis-320-en.jpg)

"Help Without Giving It…" and "SESSION 1 · FACILIT…". The title column is about 150 px, because the clock pill (dots only at 320) still takes about 84 px, plus the 44 px back button and the gutters. At 21 px Fraunces, a 4-word title needs 3 lines.

**Fix:**
```css
@media (max-width: 359px) {
  .ts-adv.is-universe .ts-adv__title { font-size: 18px; line-height: 1.12; }
  .ts-adv.is-universe .ts-adv__clock { min-width: 0; width: 56px; padding: 0 8px; }
  .ts-adv.is-universe .ts-adv__heading .t-eyebrow { letter-spacing: .08em; }
  .ts-adv.is-universe .ts-adv__heading .t-eyebrow .ts-stage-name { display: none; } /* the rail already says the stage */
}
```
The eyebrow becomes "SESSION 1". The stage is shown on the rail directly above. Keep the 2-line clamp. Acceptance: every scenario title in `universe` fits in 2 lines at 320 EN/AR (the e2e should loop over all titles, not only L01's).

### R2-05 · "Toki" in the teacher game · **all viewports, EN+AR**

![R2-05 Term Pass](rc2/M5-toki-termpass-390-en.jpg) ![R2-05 start footer](rc2/M5-toki-coachlink-390-en.jpg)

- Term Pass reward kind for Ms. Mariam's abaya reads **"Toki outfit" / "زيّ توكي"** (`strings.ts` passKind `outfit`). → `t('Ms. Mariam’s outfit', 'زيّ الأستاذة مريم')`.
- Start footer: "Coach mode · For DLIS coaches: Toki’s Coaching Quest" (`coachModeHint`). → `t('For DLIS coaches', 'لمدرّبي DLIS')`. Better still, move the coach switch to Settings only (it is already there).
- Dead strings `shopOutfits` ('Toki outfits'), slot `toki` and `toki-hat` are not rendered in rc2. Delete them so they can't come back.
- **My mocks are wrong here too:** mock 11 shows "Toki outfit / Teal cap Toki" and mock 12 has a "Toki" store tab. I will re-render 11 and 12 with Ms. Mariam's outfits and classroom decor only, so Faris doesn't build from them.
- Add an e2e text check: `document.body.innerText` contains no `/toki|توكي/i` in teacher mode (excluding the URL).

---

## Minors and cosmetics

| id | sev | screen | vp / lang | issue | fix |
|---|---|---|---|---|---|
| R2-m1 | minor | Campus HUD | 320 EN+AR; late save at all widths | "Ms. Mar…", "Grade 7 · Sc…", "الأستاذة …"; a long player name is cut at every width. | `.ps-campus .ts-teacher__name { white-space: normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; font-size:16px; line-height:1.15 }`, `.ts-teacher__meta { white-space: normal }` under 360 px. Give the Term Pass ring a label (`aria-label` plus a visible "Pass" caption under 360 px: 11 px Inter 600), because "0/12" next to "0/13" reads as the same thing. |
| R2-m2 | minor | Campus sheet | 360–412 EN+AR | Quick link "Toolkit …" / "الأدوات 5…" is ellipsised. | Drop the word: show the icon plus "5/13" at every width (`.ts-toolkit__long { display:none }`), with `aria-label="Toolkit 5 of 13"`. |
| R2-m3 | minor | Hub, task scenes | 320 EN+AR | The object ring sits on the handoff and overlaps the first line of the thought, and on the consequence `h3`. The glass speech bubble covers Ahmed's tag. | Clamp ring y to `sceneHeight − 150px (handoff) − 17px`. Hide tags while a bubble is shown (`.ps-scene.has-bubble .ps-tag { opacity: 0 }`). |
| R2-m4 | minor | Opening film | 320 EN (6 lines at 390) | OPEN-01 subtitle runs **10 lines** at 23 px. The guide caps it at 3. [rc2/m-film-subtitle-320-en.jpg](rc2/m-film-subtitle-320-en.jpg) | Content: split the narration into ≤ 3-line cards (about 90 characters). CSS: `@media (max-width:359px), (max-height:640px) { .ts-cine__line { font-size: 20px; line-height: 1.3 } }`. |
| R2-m5 | minor | Ending film | all | The XP toast sits on the subtitle. [rc2/m-toast-on-subtitle-390-en.jpg](rc2/m-toast-on-subtitle-390-en.jpg) | Queue toasts while `.ts-cine` is mounted, and show them on the end card. |
| R2-m6 | minor | End card | all | The in-lesson HUD (stage rail, back chevron, lesson title) sits on the header band above "Evidence to Action", so there are two titles. | Mock 08: only a glass close (×) and replay, at 44 px. Hide `.ts-adv__bar` in `.ts-endcard` state. |
| L-12 | minor (open) | End card, Term Pass, campus, toasts | AR | Still Western digits ("460+", "3/3", "1 :جلسات مكتملة", "+80"). [rc2/m-numerals-endcard-390-ar.jpg](rc2/m-numerals-endcard-390-ar.jpg) | One `fmtNum(lang)`, as specified in rc1. |
| L-18 | minor (open) | Settings | 320×568 | Close is below the fold. Language toggle is 34 px. [rc2/m-settings-close-320-en.jpg](rc2/m-settings-close-320-en.jpg) | `max-height: calc(100vh - 24px); overflow-y:auto`, a sticky Close, and a 44 px segmented control. |
| L-17 | minor (open) | Pattern laptop | 320–360 EN+AR | "Simulation · not the real Ale…" is cut. | `white-space: normal` on `.t-laptop__bar`. |
| L-24 | minor (wider) | Community header | 360–390 EN | "Alef Teachers Commu…" is now cut at 390 too. | 2-line serif title per the guide, or "Community". |
| L-33 | cosmetic (open) | Outcome | all | One chip "Ahmed · understanding ↑ · engagement ↑" with Unicode arrows. | One chip per effect, Ink & Lamplight up/down glyph. |
| L-11 | cosmetic | Locked choices | all | Readable now, but serif titles at about 3:1 on sand. | `--p-muted` on the title, `--p-stone-800` on the sub-line, dashed well and lock line as in the guide. |
| L-23 | minor (open) | global | – | `user-scalable=no` still in `index.html`. | Remove it. |
| L-35 | cosmetic | Start | with `?seed` | The QA seed disclosure still shows (dev only). | OK as long as it's gated on `?seed`/dev. Keep it below the fold (R2-01 footer). |

---

## Still flat: Faris's next list (paint or redo)

Ordered by how many players see it. "Stand-in" means the layout is right and only the painting is missing.

| # | screen | what's flat now | target | owner |
|---|---|---|---|---|
| 1 | **Every scene and film** | One stand-in plate (`L1.jpg`, 4:3, about 16 kids) for the hub, all scenarios, all five opening beats, every ending and the next-morning film. Scenario changes don't change the picture. | Commissioned 3:4 plates per ART_BRIEF (CLS-01…, OPEN-01…05, END-A…D, MORN), three hero students, with plate-specific `plates.json`. | art + Faris |
| 2 | **Tool discovery "aha"** | An inline paper card under the outcome, `?` Unicode medallion, no dim/blur, no bloom, no foil, no teal "Add to my toolkit", and the toast overlaps it. [rc2/F-aha-inline-390-en.jpg](rc2/F-aha-inline-390-en.jpg) | Mock 06: full-screen moment (scene blur 3 px + 62–82 % night, `--p-bloom`, foil-edged paper card, teal medallion with the Ink & Lamplight tool icon drawing itself, amber "Try it Monday" note, one teal CTA plus "Keep playing"), 1.6 s sequence. | Faris |
| 3 | **Speech bubble on art** | A white rectangle with an indigo border (comic style). [rc2/F-bubble-flat-390-en.jpg](rc2/F-bubble-flat-390-en.jpg) | Glass bubble per the guide: `--p-glass` + blur, Fraunces italic 18/1.3 white, 14 px radius, a 10 px tail toward the speaker's head, max-width 78 %. | Faris |
| 4 | **Ending film** | Same plate. Eyebrow-only "Ending · Evidence to action". No "The next morning" time card, no foil seal, no serif title, no amber light wipe. [rc2/F-ending-film-390-en.jpg](rc2/F-ending-film-390-en.jpg) | Mock 07: time card, seal pop (spring), Fraunces 600 title, italic narration, one progress line, wipe. Puzzle ending uses the cool wipe. | Faris + art (END plates) |
| 5 | **NCLE Toolkit** | Recoloured rc1 list: no painted header, `▭`/`?` glyph tiles, "Not found yet / Being written" repeated per tile, chips at 36 px. [rc2/F-toolkit-390-en.jpg](rc2/F-toolkit-390-en.jpg) | Mock 10: 208 px painted header (staff room), 13-segment found meter, 44 px segmented stage filter, paper tiles with stage medallions plus Ink & Lamplight tool icons, embossed silhouettes for unfound with **one** caption. | Faris + art (staff-room header) |
| 6 | **Term Pass** | Gold ribbon banner (old), Unicode glyphs (❦ ☐ ❡ ◆ ✦), a glossy teal Claim on **every** card (8 equal primaries), "Claim" set in the serif. [rc2/L05-termpass-320-en.jpg](rc2/L05-termpass-320-en.jpg) | Mock 11: painted header, lit vertical track, paper cards, teal ring only on ready cards, Claim 36 px Inter 600 with a 44 px hit area, locked cards dimmed paper "After lesson N", Ink & Lamplight icons. | Faris |
| 7 | **School store** | Flat diamond glyph thumbnails, a full-width teal price button on every item (L-36). [rc2/F-store-390-en.jpg](rc2/F-store-390-en.jpg) | Mock 12 (after I remove its Toki tab): painted still-life thumbnails (art brief §7), ghost price, fill only for the selected affordable item, "In your room". | art (thumbnails) + Faris |
| 8 | **Community** | Flat vector classroom illustration in the empty state, plain paper topic card with a textarea. [rc2/F-community-empty-390-en.jpg](rc2/F-community-empty-390-en.jpg) | Painted noticeboard plate as a 208 px header, topic as a paper card with the ending seal, quoted post in the serif, one primary. | art (noticeboard) + Faris |
| 9 | **Notebook (library)** | Letter discs "A / S / O" instead of portraits, plain cards. [rc2/F-notebook-320-en.jpg](rc2/F-notebook-320-en.jpg) | Painted library header, portrait crops (same as the cue rows), session pages as paper with path chips. | Faris |
| 10 | **Campus map** | Stand-in sand map with no buildings under the pins. The pins stack one per row, so it reads as a menu over sand. [rc2/F-campus-390-en.jpg](rc2/F-campus-390-en.jpg) | Commissioned campus plate with the five places painted where the pins sit, and pins anchored to them (not one per row). | art + Faris |
| 11 | **End card band** | Correct structure, but the lesson HUD sits on the band (R2-m6). Tool rows use the `?` glyph. [rc2/F-endcard-390-en.jpg](rc2/F-endcard-390-en.jpg) | Mock 08: close/replay only, Term Pass row "+1 step", numbered path chips, Ink & Lamplight tool icons. | Faris |
| 12 | **Glyphs everywhere** | Unicode `?`, `▭`, `↑`, `❦`, `◆` remain in aha, toolkit, end card, Term Pass, store and outcome chips. | Replace them all with the `icons.tsx` set (69 icons, style guide §5). | Faris |

---

## Screenshots kept (`rc2/`, 27 files)

- Majors: `M1-start-cta-fold-360-en`, `M2-L01-hub-ahmed-edge-390-en`, `M2-L01-hub-crowded-320-en`, `M3-stale-thought-rows-s3-390-en`, `M4-L02-title-ellipsis-320-en`, `M5-toki-termpass-390-en`, `M5-toki-coachlink-390-en`
- Re-checks: `L03-evidence-320-en`, `L04-sort-320-ar`, `L05-termpass-320-en`, `L06-start-320-en`, `L07-campus-320-en`, `L08-community-topic-390-en`
- Flat: `F-aha-inline-390-en`, `F-bubble-flat-390-en`, `F-toolkit-390-en`, `F-store-390-en`, `F-community-empty-390-en`, `F-notebook-320-en`, `F-ending-film-390-en`, `F-endcard-390-en`, `F-campus-390-en`
- Minors: `m-settings-close-320-en`, `m-film-subtitle-320-en`, `m-numerals-endcard-390-ar`, `m-toast-on-subtitle-390-en`
- `contact.jpg`: 13 key screens at 390, EN and AR.

The full capture set (about 1,360 shots plus audit JSON) is reproducible with the two scripts in `tools/`: `node tools/capture-rc2.cjs <w> <h> <en|ar> <seed> <outdir> [port]` and `node tools/films-rc2.cjs <w> <h> <lang> <outdir> [port]`, against `vite preview` on port 5912. Playwright is resolved from `NODE_PATH`.
