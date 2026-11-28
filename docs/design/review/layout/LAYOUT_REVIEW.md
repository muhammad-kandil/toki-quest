# Layout review: release candidate

**Reviewer:** Layla (UI / visual design), Toki Studio
**Build:** `rc` at `f0fc03c` ("Fix art-review bugs …"), teacher game `?mode=teacher`
**Scope:** layout quality of what exists. This is not the art-direction decision.

## How this was checked

- `npx vite build && npx vite preview --port 5911`, Playwright Chromium, DSF 2.
- Viewports 320×568, 390×844, 412×915, each in EN and AR. Seeds 32 and 6. That is 12 full runs from a clean save through start, campus, settings, accessibility, notebook, toolkit, community, shop and Term Pass (empty), then the opening film (every beat), L01, every scenario to the ending film, the end card, every campus screen again, and a late-term save for shop and Term Pass.
- A separate run (`tools/late.cjs`) covered a Term Pass with mixed states, the certificate (claimed at stage 12, with a long name), the settings sheet, and Larger text.
- Interaction types covered: investigate, compare, match, event (choice only) and plan on seed 32; investigate, sort, hint, order, pattern, match and plan on seed 6. All eight types were seen in all six viewport and language combinations.
- Each screenshot was audited automatically for horizontal page scroll (none found anywhere), clipped text (`scrollWidth/Height > client`), elements off the viewport, tap targets under 44 px and overlapping labels. Then I read every screen by eye. Scripts are in `tools/`; they write to a scratch folder, so set the paths before running them.
- Red boxes in `shots/` mark the problem. Blue boxes (L-01 only) mark which student is which.

**Severity.** *Major* means it looks broken or misleads on a screen every player sees, at a supported viewport. *Minor* is a visible defect or token violation that doesn't block reading. *Cosmetic* is polish.

---

## Faris's question: initials on discs, labels between students

**Verdict: yes, it is ambiguous on every phone width, and worst at 320.** The markers moved off the faces in `f0fc03c` (`SCENE_SPOTS` ahmed/sara/omar x = 26.5 / 45.5 / 64.5, y = 58). Each 48 px white disc and the name label under it now sit about halfway between a student and the next one:

| 390 EN (CSS px) | figure x-range | disc centre | label x-range |
|---|---|---|---|
| Ahmed | 38–98 (centre 68) | 103 | 76–130 → overlaps **Sara** (112–172) by 18 px |
| Sara | 112–172 (centre 142) | 177 | 157–197 → overlaps **Omar** (186–246) by 11 px |
| Omar | 186–246 (centre 216) | 252 | 229–274 |

At 390, Ahmed's disc centre is 35 px from Ahmed and 39 px from Sara. At 320 the "Ahmed" label (58–112) covers 20 px of Sara's body and "Sara" (126–166) covers Omar's. The discs are 48 px on a 160 px-tall scene, so they also cover the back-row students and the bottom of the board. The same applies in AR because the art is not mirrored. That part is correct, but the ambiguity is the same. See **L-01**.

![L-01 at 320](shots/L01-markers-320-en.png)
![L-01 at 390](shots/L01-markers-390-en.png)
![L-01 at 390 AR](shots/L01-markers-390-ar.png)

---

## Per-screen findings

### Start screen

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-06 | major | 320×568 EN+AR | The primary CTA "Continue where you stopped" starts at y≈730, below the 568 fold. The first screen holds the title twice (bar and card `h2`), the scene and three paragraphs. At 320 the CTA label also wraps to two lines. | Drop the duplicate: `.ts-start__title { display:none }` when `.ts-start__name` is visible, or remove it from the bar. Under `@media (max-height: 640px)`: `.ts-start__scene { display:none }` (or `max-height: 96px; overflow:hidden`) and `.ts-start__rule, .ts-start__lesson { display:none }`. Add `.ts-start__actions .t-btn { width:100%; white-space:normal }` and stack them, so the CTA lands above the fold. |
| L-35 | cosmetic | all | The "Session seed (for QA)" disclosure is part of the main card, between the CTAs and the footer. | Render it only with `?seed` or a dev build. If it stays, move it under the prototype note with `--t-fs-xs` and `--t-muted`. |
| L-30 | cosmetic | all | The 13-item toolkit grid in 4 columns leaves one orphan tile, and "Locked" is repeated 13 times. | Use 5 columns at ≥390 (`grid-template-columns: repeat(auto-fill, minmax(64px,1fr))`). Replace the per-tile "Locked" with one caption under the grid. |

![L-06](shots/L06-start-320-en.png)

### Opening film (OPEN-01 … OPEN-05)

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-25 | minor | 320 EN+AR | The timeline segment "05" is clipped (24 px box for a 27 px label). | `.ts-cine__seg { padding: 0 3px; text-overflow: clip }` and give each segment `min-width: 28px`, or hide labels under 28 px. |
| L-26a | cosmetic | 390/412 | About half the viewport under the subtitle tray is empty indigo. | Make `.ts-cine` a column flexbox with `justify-content:center`, or let `.ts-cine__stage` grow to `max-height: 55vh` before the tray. |

RTL is correct on the film: the timeline runs from the right, Skip sits on the left, the Next chevron points left (one flip), and the speaker tag sits at the start.

### L01 hub and scenario scenes (all moments)

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-01 | **major** | all viewports, EN+AR | The student disc and label sit between two students. Each label overlaps the next student's body. See the section above. | Anchor the **label** to the figure, not the marker: label x = 17.5 / 36.5 / 55.5 % (figure centres), placed under the desk. Put the disc **above the head** at the same x, with y ≈ 40 % (clear of face and board), instead of at the shoulder. Under 400 px use `.ts-adv.is-universe .t-hot { --t-hot-size: 36px }` and `--t-fs-2xs` initials. The 44 px tap area can come from `::before { left:-4px; right:-4px; top:-4px; bottom:-4px }`. Add an e2e check: label centre within ±10 px of figure centre. |
| L-02 | **major** | 320 EN+AR | The scenario title is truncated to "The First Five …" / "الدقائق الخمس ا…" on every scene, and the eyebrow "SESSION 1 · LAUNCH" wraps to two lines. The "Before the bell" pill (min-width 96) takes the space. | `.ts-adv__title { white-space: normal; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; line-height: var(--t-lh-tight) }` and `.ts-adv__heading .t-eyebrow { white-space:nowrap; overflow:hidden; text-overflow:ellipsis }`. At `max-width: 359px`: `.ts-adv__clock { min-width:0; padding:6px 8px } .ts-bell__label { display:none }`, keeping the meter. |
| L-10 | minor | 320, 390 | The object "?" flags collide with their name tags ("Board", "Books"). At 320 the Books flag is clipped by the scene's right edge (`.ts-scene` scrollWidth 329 vs 320). | Under the `.ts-adv.is-universe .t-hot--object` names-on-top rule, move the flag to the bottom corner: `.t-hot--object .t-hot__flag { top:auto; bottom:-8px }`. Move `SCENE_SPOTS.bookshelf.x` inwards so ring + flag stay at least 4 px inside 100 %. |
| L-15 | minor | all | When every student is done, "Continue the lesson" is the only way forward but is styled as a ghost button. | Make `.ts-scn__continue` primary (`t-btn`, not `t-btn--ghost`), full width. |
| L-09a | minor | all | Object hotspots are 42 px (`--t-hot-obj`), below `--t-tap` (44). | `--t-hot-obj: 44px`, or keep the 42 px ring visual with a 44 px hit area via `::before`. |
| L-26b | cosmetic | 390/412 | The dock sheet ends at about y 495–540 and leaves 300–350 px of sand under a hard shadow edge (hub, scenario card, result). | `.ts-adv.is-universe .ts-dock { min-height: calc(100vh - 50vw - 90px) }`, or end the sheet without a shadow so it reads as page, not card. |

![L-02 and L-10 at 320](shots/L02-L10-header-scene-320-en.png)
![L-02 at 320 AR](shots/L02-header-320-ar.png)
![L-15](shots/L15-continue-ghost-390-en.png)

### Scenario (moment) cards

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-27 | cosmetic | all | The title shows twice (header and card). "Launch" shows four times (rail, eyebrow, chip, meta). "Start Playing" is Title Case while every other button is sentence case. | Card: drop the meta line's stage segment, and keep the header eyebrow without the title on this state. Button copy: "Start playing". |

### Interactions

**Investigate (clue / evidence cards)**

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-03 | **major** | 320 EN | Opened evidence card labels "HIS EXPLANATION" / "HIS PREDICTION" overflow the 90 px card. The "N" crosses the border because 11 px uppercase with 0.08em tracking doesn't fit. The three cards also have different heights and are vertically centred, so the tops are ragged (closed and open, all widths). | `.ts-clues { align-items: stretch }` and `.ts-clues .t-clue__inner, .ts-clues .t-clue__face, .ts-clues .t-clue__back { height:100% }`, or `align-items:flex-start` at minimum. `.ts-clues .t-clue__face .t-clue__label { letter-spacing: 0.02em; overflow-wrap:anywhere }`. Under 360 px either stack the cards (`flex-direction:column`, full-width rows) or set `font-size: 10px` with no tracking. |
| L-11 | minor | all interactions | Locked choices use `.t-choices-locked .t-btn--choice { opacity: .45 }`, which takes the title and sub-line to about 2:1 contrast. Teachers have to read these to know what they're gathering evidence for. | Keep the text readable: `opacity:1; color: var(--t-locked-ink)` (4.1:1 on `--t-bg-2`), with `--t-muted` for the sub-line, `border-style: dashed`, and a lock glyph. |
| L-12 | minor | AR, many screens | Numerals are mixed. UI strings use Western digits ("0 من 3 أدلة", "الجلسة 1", order slots 1–4, Term Pass stages, "+3 بطاقات شكر", "المهمة 01"). Content uses Arabic-Indic ("٢٠٠ غ", "+٨ بطاقات"). Both systems often appear on the same screen. | Pick one system for AR (content already uses Arabic-Indic). Format every number through one `fmtNum(lang)` (`toLocaleString('ar-EG')`), including `fmt()` placeholders, `t-num` spans and generated reward titles. |

![L-03](shots/L03-evidence-320-en.png)
![L-11](shots/L11-locked-choices-390-en.png)
![L-12](shots/L12-numerals-390-ar.png)

**Compare**

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-22 | minor | all | Page A and Page B cards have different heights and are vertically centred, so the tops are ragged (same cause as L-03). | `.ts-compare { align-items: stretch }`. |
| L-34 | cosmetic | all | Page text uses `--t-display` at `--t-fs-md` with about 1.9 line-height. Every other evidence text is body face at `--t-fs-xs`/`sm`, so the type scale is inconsistent. | `.ts-compare__text { font-family: var(--t-body); font-size: var(--t-fs-base); line-height: var(--t-lh-body) }`. |

**Match**

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-28 | cosmetic | all | A single evidence card keeps `min-height: var(--t-clue-h)` (148 px) for one line of text, which leaves a large empty white box. The copy also reads "1 of 1 clues" and "look at 0 more". | Inside `.ts-clues` with one child, `min-height: 0`. Pluralise, and hide the "look at N more" line at 0. |

Match rows themselves line up correctly at every width, and in RTL the columns mirror.

**Sort** (and Plan, which uses the same buckets)

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-04 | **major** | 320 EN+AR, tight at 390 EN | Four `display:table-cell` buckets at about 70 px each leave the cards about 50 px wide. Words overflow the card edges ("yesterday's", "something", "vanishes.", "students"; AR "للمستعدين"), and the text breaks to one word per line. Plan (3 buckets) only just fits at 320. | Under 480 px, switch `.ts-buckets` from table to a 2×2 grid: `display:grid; grid-template-columns:1fr 1fr; grid-gap:8px` (grid is allowed on the iOS 12 floor), with `.ts-bucket { display:block }`. Cards get `overflow-wrap:anywhere`. Plan uses `grid-template-columns:1fr` under 360 px. |

![L-04 EN](shots/L04-sort-320-en.png)
![L-04 AR](shots/L04-sort-320-ar.png)

**Order, Hint, Plan.** No layout defects beyond L-11 and L-12. Order slots, numbers and drag handles mirror correctly in AR.

**Pattern**

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-17 | minor | 320 EN | The window bar label "Simulation · not the real Alef p" is cut off. This label is the product-boundary disclaimer, so it must be readable. | Let the bar wrap: `white-space:normal`, or move the disclaimer chip under the bar under 360 px. |
| L-09b | minor | all | Pattern chips are 27–28 px tall. | `min-height: var(--t-tap)` on `.ts-pat`, with `padding: 8px 12px`. |

![L-17](shots/L17-pattern-320-en.png)

### Outcome and tool-discovery card (result)

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-33 | cosmetic | 320 | The effect chip "Ahmed · understanding ↑ · engagement ↑" wraps inside a pill and becomes a rounded blob, with "↑ ·" left at the line end. | Render the effects as separate chips (one per variable), or use `border-radius: var(--t-r-sm)` when wrapped. |

The accent bar, chip order and "+30" mirror correctly in AR.

### Ending film

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-13 | minor | all; arrow in AR | The single timeline segment shows the raw ending code "D". The board's before→after arrow points right in AR. | Label the segment with the ending's short title, or leave it unlabelled. In `[dir=rtl]`, flip the board arrow glyph only (`scaleX(-1)` on that `<g>`). |

![L-13](shots/L13-ending-390-ar.png)

### End card

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-14 | minor | all | There are two filled primaries: "Play a new session" and "Back to campus". The "Term Pass +1 lesson" badge sits flush on the "Your path through this lesson" heading, and section headings have no top margin after the chips. | Make "Back to campus" `t-btn--ghost` (or a link). Give section `h2` `margin-top: var(--t-s-6)` and the badge `margin-bottom: var(--t-s-2)`. |
| L-21 | minor | all | Path chips: when a row wraps, the "›" separator is left alone at the start or end of a line (also in the notebook). | Put the separator inside the following chip's wrapper (`white-space:nowrap` on `sep + chip`), or draw it as `::before` on each chip except the first. |
| L-31 | cosmetic | 320 | Tool cards nested in the end card use centred multi-line text beside a left icon, with doubled gutters. The text column is about 150 px. | Use start-aligned text and `.ts-endcard .ts-res { margin-left:-8px; margin-right:-8px }`, or drop the outer card padding under 360 px. |

![L-14](shots/L14-endcard-actions-390-en.png)

### Campus

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-07 | **major** | 320 EN+AR, worse with Larger text | The HUD class pill is clipped: the "Session" chip runs under the ⚙ button (193–281 vs 266). "Toolkit · 5 found" wraps into a tall blob (four lines with Larger text). The bottom Teacher / Session cards are cut off by the fold (page height 650 on a 568 viewport). | `.ts-classes__label` gets `overflow:hidden; text-overflow:ellipsis` and lower flex priority than the chip (`.ts-classes .t-chip { flex-shrink:0 }`). `.ts-toolkit-btn { white-space:nowrap }`, showing only "◆ 5/13" under 360 px. Under `max-height: 640px`, shrink `.ts-map__frame` to fit `100vh` minus the HUD so the bottom cards sit on screen. |
| L-09c | minor | all | HUD pills (Term Pass 36 px, Toolkit 38 px) are below `--t-tap`. | `min-height: var(--t-tap)`. |
| L-19 | minor | AR + Larger text | A Latin teacher name in an RTL card is truncated from the wrong end ("…an Al Hashimi"). "جلسات مكتملة: 0" wraps, leaving the number on its own line. | Use `dir="auto"` or `unicode-bidi: plaintext` on `.ts-teacher__name`. Keep the label and count together with `white-space:nowrap`. |
| L-29 | cosmetic | EN | "1 sessions taught". | Pluralise. |
| L-26c | cosmetic | 390/412 | 180–220 px of empty sand under the map. | Let the map frame fill the remaining height. |

![L-07](shots/L07-campus-320-en.png)
![L-07 with Larger text](shots/L07-campus-largetext-320-en.png)
![L-19](shots/L19-ar-name-largetext-390-ar.png)

### NCLE Toolkit (staff room)

The header fix from `f0fc03c` holds: the back button no longer collides with the title, and the chevron is correct in RTL. Remaining:

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-09d | minor | all | Stage filter chips are 36 px tall. | `min-height: var(--t-tap)`. |
| L-31b | cosmetic | 320 | The body indents under the 44 px icon, leaving about 200 px for text. Chip rows wrap unevenly. | Under 360 px, place the icon inline with the title and let the body use the full card width. |

### Notebook (library)

Only L-21 (orphaned path separators) and L-12 (AR "الجلسة 1"). Student rows and session pages lay out cleanly at every width.

### Community

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-08 | **major** | all | After a completed session the screen still shows only "Finish a lesson to open its topic here." That is one 50 px card on an otherwise blank page, reached from a campus pin and from the end card's "Share with the community". The classroom-universe sessions don't feed it. *This is content wiring, not pure layout, but the result is a dead screen.* | Wire the session ending to a topic. Failing that, design a real empty state: illustration, one sentence on what appears here and when, and a primary "Back to campus". Or hide the pin until there is content. |
| L-24 | minor | 320 EN | The header title is truncated: "Alef Teachers Com…". | Allow two lines in `.ts-sub__title` under 360 px (`white-space:normal; -webkit-line-clamp:2`, with `font-size: var(--t-fs-lg)`), or shorten to "Community". |

![L-08](shots/L08-community-390-en.png)

### School store (shop)

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-36 | cosmetic | all | Every item card carries a full-width filled teal price button, so there are four or more equal primaries per screen. | Make the price a ghost/outline button, and fill it only for the selected or affordable item. |

The tabs mirror in AR, and the note count sits at the start. The tabs are 40 px tall (L-09: `min-height: var(--t-tap)`).

### Term Pass

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-05 | **major** | 320 EN; 390/412 AR with long titles | The cards have a fixed `height: var(--t-pass-card-h)` (124 px) and `overflow:hidden`. When a title wraps to two lines, the Claim button covers the kind line ("Community spotlight", "Monday planner page" show their tops above the button), and titles clamp at `max-height: 2.5em`. | `.t-pass-card { height:auto; min-height: var(--t-pass-card-h); display:flex; flex-direction:column }` and `.t-pass-claim { margin-top:auto }`. Keep both lanes equal per row with `align-items:stretch` on the row. |
| L-16 | minor | all | `.ts-pass-kind` is 9 px, below the scale floor `--t-fs-2xs` (11 px). | `font-size: var(--t-fs-2xs)`. Hide it under 360 px rather than shrinking it. |
| L-09e | minor | all | `.t-pass-claim` is 30 px tall. | `min-height: 36px` inside the card plus a 44 px hit area via `::before`, or `--t-tap`. |

![L-05 EN](shots/L05-termpass-320-en.png)
![L-05 AR](shots/L05-termpass-390-ar.png)

### Certificate

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-20 | minor | all, dark screens | The toast uses `--t-indigo-deep`, the same colour as the certificate page, so it has no edge. At 320 it sits on the "Copy to share" button and, in AR, over the footer line. | `.t-toast { border: 1.5px solid rgba(255,255,255,.35) }`, or a light variant on dark screens. Raise it above the CTA with `bottom: calc(88px + var(--t-safe-bottom))` when a bottom CTA is present. |
| L-32 | cosmetic | all | The eyebrow still uses the old app name "Ms. Mariam's School · Term 1 · one step per lesson" and wraps to two lines. Large empty indigo area below at 390/412. *Data note, outside layout:* the stats read 0 because they come from `save.completed` adventures, not universe sessions. | Use the universe name and a shorter eyebrow ("Term 1"). Centre the certificate vertically. |

A long name (31 characters) wraps cleanly over two or three lines in EN and AR.

![L-20](shots/L20-toast-cert-320-en.png)

### Settings sheet and Accessibility

| id | sev | where | what's wrong | fix |
|---|---|---|---|---|
| L-18 | minor | 320×568 | The sheet is taller than the viewport, so "Close" is below the fold. The "Names and descriptions to be verified by Alef" chip overflows the About card's right edge. | `.ts-modal__sheet { max-height: calc(100vh - 24px); overflow-y:auto; -webkit-overflow-scrolling:touch }` with Close in a sticky footer. The chip gets `white-space:normal; max-width:100%`. |
| L-23 | minor | global | The viewport meta has `user-scalable=no`, which blocks pinch-zoom (WCAG 1.4.4) even though Larger text exists. | Remove `user-scalable=no`. Telegram already prevents accidental zoom of the webview chrome. |

The Accessibility screen itself is clean in both languages: switches sit at the end, and Larger text reflows without clipping.

![L-18](shots/L18-settings-320-en.png)

### Global and cross-screen

- **Safe areas.** The top inset is applied to every header (`.ts-adv__bar`, `.ts-sub`, `.ts-hud-top`, `.ts-start__bar`, `.ts-cine`), and the bottom inset to the dock, screen and toast. No issue. The only exception: `.ts-cine` has no bottom inset, which doesn't matter while the tray sits high.
- **Scroll traps.** None. No inner scroller, and no horizontal page scroll at any viewport (`scrollWidth` = viewport on all 700+ captures).
- **Sub-pixel vertical clipping.** `.ts-sub__title`, `.ts-teacher__name` and `.ts-adv__title` report `scrollHeight` 3–4 px over their box because of `overflow:hidden` plus `line-height: 1.1`. I checked at 2× and no glyphs are visibly cut in EN or AR. Low risk for Arabic diacritics: give `line-height: 1.25` to these three if Baloo Bhaijaan replaces the fallback font.
- **RTL mirroring.** Correct across the board: back chevrons, Next, the stage rail, the timeline, accent bars, icon tiles, chip separators, Term Pass lanes and modal content. The open items are L-12 (numerals), L-13 (arrow), L-19 (Latin name ellipsis), and the `+N` signs, which come out visually as "N+" when the string is generated with Western digits. Fixing L-12 settles those.

---

## Counts

| severity | count | ids |
|---|---|---|
| major | 8 | L-01, L-02, L-03, L-04, L-05, L-06, L-07, L-08 |
| minor | 17 | L-09 (a–e), L-10, L-11, L-12, L-13, L-14, L-15, L-16, L-17, L-18, L-19, L-20, L-21, L-22, L-23, L-24, L-25 |
| cosmetic | 11 | L-26 (a–c), L-27, L-28, L-29, L-30, L-31, L-32, L-33, L-34, L-35, L-36 |

## Verdict: **FAIL for release**

Layout fails on seven majors that every player meets: the scene markers (L-01), the truncated header at 320 (L-02), evidence and sort cards overflowing at 320 (L-03, L-04), the Term Pass Claim button covering text (L-05), the start CTA below the fold at 320×568 (L-06), and the campus HUD at 320 (L-07). Each one is a CSS or coordinate change with no redesign. When those seven land and pass a 320/390/412 × EN/AR rerun, I would pass the build. L-08 (empty Community) can ship only if the pin is hidden or a designed empty state replaces the single line. Minors and cosmetics can follow in a patch.
