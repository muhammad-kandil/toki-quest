# Alef Classroom Quest: art brief (Nano Banana Pro production list)

*Layla, art director, Toki Studio · 30 Nov 2026 · branch `quest-art`*

This brief covers every painted image the rebuild needs, the exact prompts that make them, and how we keep six teachers and 24 students looking the same across about 200 generations.

- The prompts are not hand-typed. They are assembled from fixed blocks by [`tools/build-prompts.mjs`](tools/build-prompts.mjs) into [`prompts/prompts.jsonl`](prompts/prompts.jsonl): one job per line, with `id`, `out` path, `aspect`, `size`, `seed`, `refs[]` and `prompt`.
- Character blocks live in [`prompts/descriptors.json`](prompts/descriptors.json) and match [CHARACTER_BIBLE.md](CHARACTER_BIBLE.md).
- Change a block once and re-run the script. Never edit a prompt line by hand.

```
node docs/quest/art/tools/build-prompts.mjs     # rewrites prompts/*.json(l) and prompts/SUMMARY.md
```

---

## 1. Model and settings

| | |
|---|---|
| Model | **Nano Banana Pro** (Gemini 3 Pro Image, API id `gemini-3-pro-image-preview`), via AI Studio / Vertex AI, so seeds, aspect and size are controllable. The Gemini app is fine for exploration but not for the production run. |
| Aspect | Plates, frames and campus: **3:4** portrait. Turnarounds: 16:9. Rig sheets and props: 4:3. |
| Size | **2K** for plates and frames (the long edge is about 2048 px; we export 1080 px wide JPEG at q≈78 for the app, iOS 12 safe). **4K** for hero plates, the campus hub, teacher turnarounds and every rig sheet (parts are cut out and must stay crisp at 2× on a 390 pt screen). |
| References | Up to 14 per request are supported. We use **≤ 5**: the style key + the plate + one turnaround per cast member. More references dilute likeness. |
| Seed | Every job has a fixed `seed` (set as `generationConfig.seed`). Seeds make re-runs *close*, not pixel-identical, so the approved output itself becomes the reference for everything downstream (§2). |
| Text | None. Every image is text-free (`AVOID` block). All words, numbers, equations and Arabic are UI overlays. |

---

## 2. Consistency method

Each request carries three locks. Each one alone drifts; together they hold a face across about 200 images.

1. **Reference images.**
   - The **style key** `K1-classroom` (generated first and approved) goes on every classroom plate.
   - The **hero plate** `P0-hero` of each subject goes on that subject's other plates and frames.
   - The **approved turnaround** of every character in shot goes on frames and rig sheets.
   - Turnarounds are approved at a gate (§4) **before** any frame is generated.
2. **Seed.**
   - Teachers use `4101x1–4106x6`, students `420xxx`, plates `430xxx`, frames `440xxx`.
   - A retry uses `seed + 1000` and is logged in `public/quest/art/LOG.csv` (id, seed, refs, accepted y/n, note).
3. **Fixed descriptor block.**
   - Each character's block (CHARACTER_BIBLE §2–3) is pasted verbatim, prefixed by its ID: `[T3-SARA] Ms. Sara, an Emirati female…`.
   - The global `STYLE`, class rule and `AVOID` blocks are also verbatim.
   - Shot text changes. Blocks never do.

**Prompt anatomy** (every job):

```
STYLE: … (fixed)
ROOM:  … (fixed per subject)
CAST:  [ID] block … (fixed per character, only for frames)
SHOT:  … (the only free text)
Single-gender boys'/girls' class: … (fixed per subject, Q-01)
AVOID: … (fixed)
```

---

## 3. Production list

The totals come from the generated [`prompts/SUMMARY.md`](prompts/SUMMARY.md).

| # | Category | What | Per subject | Count | Size | Output path |
|---|---|---|---|---:|---|---|
| K | Style keys | `K1-classroom` (empty classroom, *the* style reference), `K2-courtyard` | – | 2 | 2K | `public/quest/art/style/` |
| C | Campus hub | `hub` (six doors with subject accents), `hub-back` (sky parallax), `hub-front` (palm fronds on chroma) | – | 3 | 4K / 2K | `public/quest/art/campus/` |
| X | Props sheet | Toy car + cube, 4 mini-whiteboards, map, folders, tablets, pointer, stylus, globe | – | 1 | 4K | `public/quest/art/props/` |
| T | Turnarounds | 6 teachers + 18 students (A–C). Front, ¾, side, back + 3 head close-ups | 4 | 24 | 4K / 2K | `public/quest/art/characters/<ID>/turnaround.png` |
| R | Rig sheets | Teachers: `body` + `face` (2 each). Students A–C: one combined `rig` sheet. Students D: `bust` | 6 | 36 | 4K (busts 2K) | `public/quest/art/parts/<ID>/` |
| P | Classroom plates | **P0-hero** (3:4, 4K, clean UI space) + **P1-wide, P2-board, P3-desks, P4-ots, P5-evidence, P6-groups** (6 plates) | 7 | 42 | 4K + 2K | `public/quest/art/plates/<subject>/` |
| F | Cinematic key frames | **F03e, F03l, F05, F06, F07, F08, F09, F11, F12** (storyboard frames, characters painted in) | 9 | 54 | 2K | `public/quest/art/frames/<subject>/` |
| | **First pass** | | | **162** | 118 at 2K · 44 at 4K | |
| | Planned retries | 30% turnarounds and rigs, 15% plates and frames, 50% style, 1 props | | 35 | | |
| | **Total** | | | **≈ 197** | | |

Subjects: `science` (Mr. Omar), `english` (Ms. Emma), `math` (Ms. Sara), `arabic` (Ms. Mariam), `social` (Mr. Khalid) and `islamic` (Mr. Ahmed).

### 3.1 The six plates per subject (+ hero)

Plates are **stages**: the teacher and students A–C are *animated rigs composited on top*, so their spots are left empty. Background students (D and extras) are painted in, softly out of focus.

| Plate | Shot | Used by storyboard frame |
|---|---|---|
| **P0-hero** (4K) | Eye level from the back third, facing the blank board. Teacher spot empty, top 18% calm for the HUD, bottom 40% quiet for the sheet. | Every question screen; F2 Set the purpose |
| P1-wide | From inside the door with a clear walking path to the board | F1 Entering (teacher walk-in rig) |
| P2-board | The board fills the upper centre, with standing space on the right | F2, F9 alt; recovery scenes |
| P3-desks | Three hero desks, chairs empty | F3 (rig reactions), every consequence |
| P4-ots | Over the teacher's right shoulder (teacher painted, soft) | F4 Activate prior knowledge, F10 Match |
| P5-evidence | Top-down desk with the subject's evidence props, all writing surfaces blank | F5 base, C3 overlays (equations, passage lines and answers are UI) |
| P6-groups | Three separated table groups | F10, F11 alt, branch events |

### 3.2 The 12-frame storyboard per mission: what is painted and what is composed

| Frame | Source | New image? |
|---|---|---|
| 1 The first 10 minutes | P1-wide + teacher walk-in rig + camera push | No |
| 2 Set the purpose | P0-hero / P2-board + teacher pointing rig; board overlay is UI | No |
| 3 Consequence | **F03e** (effective) / **F03l** (less effective) + rig blink/nod on top | **2** |
| 4 Activate prior knowledge | P4-ots + sheet | No |
| 5 Evidence emerges | **F05**: students showing blank boards/tablets; answers are UI | **1** |
| 6 Branching path | **F06**: teacher thinking close-up | **1** |
| 7 Uncover the misconception | **F07**: two-shot A + B with conflicting answers | **1** |
| 8 Reveal the thinking | **F08**: A explains over the teacher's shoulder | **1** |
| 9 Instructional move | **F09**: teacher at the board pointing; the model working is UI | **1** |
| 10 Match the response | P4-ots / P6-groups + sheet | No |
| 11 Different paths | **F11**: triptych, support / core / enrichment | **1** |
| 12 Mission complete | **F12**: hero portrait (header plate) | **1** |

**Recovery scenes** (C1–C4 incorrect, C3 variants A/B) reuse F03l, F07, F08 and P2-board with rig acting. **Branching events** (4 per subject, at most one per run) are played on P3/P6 with rigged students and a glass speech bubble. **No new images**: this is what keeps the count under 200.

### 3.3 Character deliverables for rigging

- **Turnaround** (on a flat light-lilac background) is the likeness reference. It is approved before anything else uses it.
- **Teacher `body` sheet** (flat chroma background):
  - head with neck stub;
  - torso + garment to hem (abaya or kandura skirt) as one piece;
  - feet in two walking positions;
  - upper and lower arm left and right (sleeves included);
  - hands: right open, right pointing, right raised, left relaxed, left holding the signature item.
  - Every part carries **15% overlap at joints with rounded joint ends**.
- **Teacher `face` sheet:**
  - face base with no eyes, brows or mouth;
  - eye pairs: open, half, closed, look left, look right, look up;
  - brow pairs: neutral, raised, knitted;
  - mouths: rest, A/E, O, M/B/P, F/V, smile, "hmm".
- **Student A–C `rig` sheet:** seated torso, head, arms and hands (open, pointing, raised, relaxed, holding), plus eyes (open/half/closed/up), brows and mouths (rest, open, O, smile, "hmm") on one 4K sheet.
- **Student D `bust`:** head and shoulders seated, eyes open/closed, mouth rest/smile, brows neutral/knitted.
- **Chroma.** `#00FF00` by default. **`#FF00FF`** for Mr. Ahmed and any student with green props, so the keyer never eats a green lanyard or pencil case.

**Post-process** (`tools/slice-parts`, to be written by Faris; spec here):
1. Chroma key with a 2 px choke.
2. Run `rembg` on the edge for hair and fabric.
3. Auto-crop each connected component.
4. Name the parts by grid order against a per-sheet JSON map that the artist fills in once (`parts/<ID>/map.json`: `{ "head": [x,y,w,h], … }`).
5. Export PNG-8 with alpha (iOS 12) at 1× and 2×.
6. Pivot points go in the same JSON, read by the rig (MOTION_SPEC §5).

---

## 4. Order of work and approval gates

1. **K1, K2.** Gate: the style key is signed off by Layla and Kandil. Everything inherits it.
2. **Teacher turnarounds (6).** Gate: likeness, dress and culture review, with **Alef answers to Q-01…Q-05 needed here**.
3. **Student turnarounds (18).** Same gate.
4. **P0-hero × 6**, then P1–P6. Gate: the empty hero spots line up with the rig anchors, and UI space is respected.
5. **Rig sheets (36)**, then slice and assemble one teacher and one student rig in code. Gate: the motion test in MOTION_SPEC §7 passes.
6. **Frames (54).**
7. **Campus (3) and props (1).**

For each gate, put three candidates side by side, choose one, and log it. If a likeness drifts: reject, rerun at `seed+1000` with the approved image *first* in `refs`, and do not edit the descriptor.

---

## 5. Example prompts (exactly as generated)

Full set: [`prompts/prompts.jsonl`](prompts/prompts.jsonl) (162 lines). Four representative jobs follow.

### 5.1 `math-P0-hero` · 3:4 · 4K · seed 430200 · refs `style/K1-classroom.jpg`

```
STYLE: premium painted storybook illustration for a mobile game; soft gouache-and-digital painting with visible but fine brush texture; warm natural morning light from tall windows, gentle rim light, soft ambient occlusion; clean readable shapes, slightly stylised proportions, expressive but not cartoonish faces; calm palette of warm whites, soft lilac (#f2eefa) and pale sky blue (#e9f1fc) walls and shadows, with small accents of deep purple (#4b2e83) and teal (#008c8a) in decor only; modern UAE government school, Abu Dhabi, contemporary furniture, interactive board, tablets.
ROOM: a Grade 7 girls' mathematics classroom with small mini-whiteboards with coloured rims on the desks, a blank interactive board, a wall poster of a simple balance scale shape with no text, geometric shape mobiles hanging near the windows.
SHOT: Hero plate. Eye-level view from the back third of the room looking towards the blank interactive board, the teacher's spot beside the board left EMPTY (the teacher is animated and composited), the three front-row hero desks (left, centre, right of the middle ground) have tablets on them but the chairs are EMPTY, because animated characters will be composited there; only quiet background students sit further back, softly out of focus.
Composition for a 9:16-style phone game screen: keep the top 18% calm (ceiling and upper wall, no faces) for a translucent HUD, and keep the bottom 40% visually quiet (floor, desk tops, soft focus) because a UI sheet will cover it; the subject of interest sits between 20% and 58% of the image height.
Single-gender girls' class: every student is a girl wearing a white shayla fully covering the hair, a white long-sleeved blouse and a long grey pinafore school dress; no boys in the room.
AVOID: any text, letters, numbers, words, logos, signage, watermarks, captions or UI anywhere in the image (boards, books, screens, badges and posters are blank or show simple shapes only); no real people, no portraits of leaders, no religious calligraphy; no anime eyes, no 3D render look, no photorealism; no extra fingers, no distorted hands; no mascots or cartoon creatures.
```

### 5.2 `T3-SARA-turn` · 16:9 · 4K · seed 410303 · refs `style/K1-classroom.jpg`

```
STYLE: … (as above)
CHARACTER TURNAROUND SHEET of ONE person: Ms. Sara, an Emirati female mathematics teacher around 30, medium height and average build with poised posture; soft oval face, light-olive skin, dark brown almond-shaped eyes, defined eyebrows, warm confident smile with a small dimple on the left cheek; wearing a flowing black abaya with subtle deep-purple embroidery on the cuffs and front placket, a black shayla wrapped neatly with a thin deep-purple underscarf edge visible at the forehead, black flat shoes; deep-purple lanyard with a blank card; white tablet in a purple sleeve in her left arm, teal stylus in her right hand.
Four full-body views side by side at the same scale and height: front, three-quarter front, side profile, back; neutral standing pose, arms relaxed, neutral friendly expression; plus three head close-ups along the bottom: neutral, warm smile, thoughtful. Modest dress with long sleeves; nothing tight. Isolated on a perfectly flat, solid #F2EEFA light-lilac background with no gradient, no shadow on the background, no floor; even studio lighting matching the painted style; generous empty space between items.
AVOID: … (as above)
```

### 5.3 `T3-SARA-body` · 4:3 · 4K · seed 410304 · refs `characters/T3-SARA/turnaround.png`

```
STYLE: … (as above)
RIGGING PARTS SHEET for 2D cut-out animation of ONE person: [T3-SARA block]
Paint each body part SEPARATELY, front three-quarter view, all at the same scale, laid out in a tidy grid with clear gaps, nothing overlapping: head with neck stub and a neutral expression, torso with the garment down to the hem as one piece (abaya or kandura skirt), feet in two walking positions as separate pieces, left upper arm, left forearm, right upper arm, right forearm (sleeves included), and hands as separate pieces: right hand open palm, right hand pointing index finger, right hand raised (as when asking), left hand relaxed, left hand holding the signature item. Every part has an extra 15% of overlapping material at each joint with rounded joint ends so the pieces can rotate without gaps. Consistent lighting from the upper left on every part. Modest dress with long sleeves; nothing tight. Isolated on a perfectly flat, solid #00FF00 chroma-green background …
Match the reference turnaround exactly (face, garment, colours, proportions).
AVOID: … (as above)
```

### 5.4 `math-F07` · 3:4 · 2K · seed 440204 · refs `plates/math/P0-hero.jpg`, `characters/S-MAT-A/turnaround.png`, `characters/S-MAT-B/turnaround.png`

```
STYLE: … (as above)
ROOM: a Grade 7 girls' mathematics classroom … (match the reference plate exactly).
CAST (match each reference turnaround exactly, same faces and clothes):
[S-MAT-A] Alya, a 12-year-old Emirati schoolgirl in Grade 7; round face, medium-brown skin, expressive dark eyebrows, dark brown eyes, often holding a marker cap between her teeth; wearing a white shayla fully covering her hair, a white long-sleeved blouse under a long grey pinafore school dress, black school shoes; a small blank mini-whiteboard with an orange rim.
[S-MAT-B] Dana, a 12-year-old Emirati schoolgirl in Grade 7; oval face, light-olive skin, calm eyes, small silver stud earrings; …; a small blank mini-whiteboard with a blue rim.
SHOT: Storyboard frame 7, conflicting answers: two-shot of Alya and Dana side by side at their desks presenting different answers to the teacher, Alya eager, Dana hesitant, writing surfaces blank.
Single-gender girls' class: …
AVOID: … (as above)
```

The **Q-04 alternative** for Ms. Emma (headscarf variant) is pre-written in `descriptors.json` as `T2-EMMA-ALT (Q-04)`. It is not in the base run, and it costs 3 images (turnaround, body, face) plus re-running English frames that include her (F06, F08, F09, F11, F12, P4) if adopted: about 9 more images.

---

## 6. Budget

| | Images | Unit price (Google list price for `gemini-3-pro-image-preview`, Nov 2026: **verify before buying**) | Cost |
|---|---:|---|---:|
| 2K outputs (first pass 118 + about 27 retries) | 145 | ≈ US$0.134 | ≈ US$19.4 |
| 4K outputs (first pass 44 + about 8 retries) | 52 | ≈ US$0.24 | ≈ US$12.5 |
| Reference-image inputs (about 3 per job) | about 600 | ≈ US$0.001 | ≈ US$0.7 |
| **Total** | **≈ 197** | | **≈ US$33** |

- **Batch mode** (non-urgent, about 50% off) brings this to **about US$17**.
- A Gemini app plan works for exploration but is quota-limited per day and gives no seed control. Use the API for the production run.
- Human time is the real cost:
  - gates and selection: about 1 day per subject;
  - slicing, pivots and rig assembly: about 0.5 day per character with the slicer;
  - plate cleanup (hands, stray text): about 15 min per image.

---

## 7. QC checklist (per image, before it enters `public/quest/art`)

- [ ] **No text anywhere:** zoom on boards, books, badges, screens and posters. Paint out any glyph-like marks.
- [ ] **Likeness** matches the approved turnaround: face shape, glasses, beard, headwear wrap, garment trim.
- [ ] **Culture:**
  - hair covered for girls and female teachers;
  - long sleeves;
  - no soles shown;
  - teacher points with the right hand, at the board, not at a student;
  - class gender matches Q-01.
- [ ] **Hands:** five fingers, natural.
- [ ] **No real people,** no recognisable landmarks, no logos, no leader portraits.
- [ ] **UI space:** P0 top 18% calm and bottom 40% quiet. Rig spots empty and unobstructed.
- [ ] **Light:** window side consistent with K1 per room. Colour accents only in decor.
- [ ] **Export:**
  - plates and frames: JPEG 1080 px wide q≈78 (`*.jpg`) plus a 1620 px @1.5× for large phones;
  - parts: PNG-8 with alpha;
  - file names exactly as in `prompts.jsonl` (`out`).

---

## 8. Asset paths (app)

```
public/quest/art/
  style/K1-classroom.jpg, K2-courtyard.jpg
  campus/hub.jpg, hub-back.jpg, hub-front.png
  props/props-sheet.png            → sliced to props/<name>.png
  characters/<ID>/turnaround.png   (reference only, not shipped in the bundle)
  parts/<ID>/body.png | face.png | rig.png | bust.png  → sliced to parts/<ID>/<part>.png + map.json
  plates/<subject>/P0-hero.jpg … P6-groups.jpg
  frames/<subject>/F03e.jpg … F12.jpg
  LOG.csv
```

Turnarounds and raw sheets stay in the repo for re-generation, but are excluded from the app build (`vite` `publicDir` filter), so the Mini App ships only sliced parts, plates and frames: about 9 MB per subject at 1080 px, lazy-loaded per mission.
