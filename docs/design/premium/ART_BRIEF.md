# Art brief: Gemini (Nano Banana) painted scenes

*Layla, art director · 29 Nov 2026 · for the studio director, who produces the images in the Gemini app*

This brief turns the "Painted Storybook" direction into images. It fixes the cast, the room, the light and the exact prompts, and it says how we record where everything is in each image so the game can point at it. The UI around these paintings is in [STYLE_GUIDE.md](STYLE_GUIDE.md).

## 1. How to work in Gemini

1. **Faces first.** Generate the four portrait sheets (`CH-M`, `CH-A`, `CH-S`, `CH-O`) and the line-up (`CH-T`). Nothing else starts until those faces are approved.
2. **One thread per character** for the portraits. Regenerate within the thread until the face is right. Then save the winner as the identity reference.
3. **The room is locked once.** `CLS-00` is the layout lock. Every other classroom plate is an **edit** of an approved plate ("Keep the room, camera and every character identical; change only …"). Don't make it a fresh generation.
4. **Always attach references.** Attach the images listed under "Attach as reference" for each shot: the cast sheets, the line-up and the parent plate. Nano Banana holds identity far better from images than from words.
5. **Use edit-in-place for moods and small changes.** For a pose or expression change, upload the approved plate and ask for that change only. Re-rolling the whole scene breaks continuity.
6. **Keep a reject log.** Record the ID, the attempt number and the reason (for example "Sara's hijab changed colour" or "text on board"), in `docs/design/premium/art-log.md`. Three rejects on the same issue means we rewrite the prompt.
7. **Consistency gate.** `CLS-01`, `OPEN-03`, `END-C` and the cropped portraits of the same student must pass side by side, to the point where a teacher would say "that's the same child". There is no flat fallback, so if this fails we tighten the references and prompts until it passes.
8. **Approve at phone size.** Look at each image at 390 px wide on a phone. If you can't read a student's mood at that size, reject it.

## 2. Character bible

Faces must read emotion at **48 px** (the cue-row portrait) and at **thumbnail** size in a wide plate. Each of the three students has a **distinct silhouette**, so the player can tell them apart from shape alone.

| | **Ms. Mariam** | **Ahmed** | **Sara** | **Omar** |
|---|---|---|---|---|
| Who | The player's teacher: Emirati, early 30s, six weeks with this class. Competent, warm, unhurried. | The early finisher. Quick, confident, sometimes confident in a rule he doesn't understand. | The quiet strugglers' champion. Careful, anxious, works hard; a gap from yesterday. | The silent one. Present but not in: distracted, unsure, or blocked. Big laugh when he's in. |
| Silhouette | Tall vertical black column, shayla framing a calm face. | **Tall and upright**, white kandura, leaning forward. | **Smallest**, white hijab, rounded shoulders over the page. | **Broad and slouched**, pale-blue polo, turned sideways in his chair. |
| Costume | Plain black abaya with wide sleeves, black shayla wrapped neatly with no hair visible, teal lanyard with a blank white ID, silver watch. No brand colour on the abaya. | Plain white kandura, no headdress. Blue spiral notebook. | White school hijab, navy long pinafore over a white long-sleeved blouse. Yellow pencil. | Pale-blue short-sleeved polo, navy trousers, sleeves pushed up. Orange football pencil case. |
| Face lock | Warm light-brown skin, dark almond eyes, defined brows, soft smile lines. | Side-parted short black hair, thick lively brows, quick grin. | Round face, large dark eyes, light-brown skin. | Tight dark curls, olive skin, heavy-lidded eyes, small scar through the left brow. |
| Expression 1 | Warm welcome (avatar, start) | Eager, hand half up (OPEN-03, L03) | Anxious, biting her lip (OPEN-03, L01 needs-help) | Distracted, looking back (OPEN-02, L01) |
| Expression 2 | Thinking, finger at chin (OPEN-04, every thought line) | Certain, small smirk (fragile-rule profile) | Concentrating on the page (independent profile) | Withdrawn, arms folded (confidence profile) |
| Expression 3 | Concerned, listening (needs-care outcomes) | Stuck and puzzled (transfer profile) | "Aha": eyes wide, small smile (good outcomes, END-C) | Curious, leaning in (good outcomes) |
| Expression 4 | Quiet pride (endings, certificate) | Lit-up, explaining (END-C, peer helper) | Quietly proud (E02, end card) | Laughing with a partner (F06 good, END-A) |
| Cue the art must show | Where she stands; what she's looking at | Notebook **already open** before the lesson | **Rereading yesterday's worksheet** | **Looking back toward the corridor** |

**Rules for the whole cast.**
- Modest dress everywhere.
- No brand colours as costume. Teal and orange appear only on small objects: the lanyard, the pencil case, the laptop lid dot.
- Other classmates are softer and less detailed, so the three leads pop.
- Hands stay in natural poses, and hands holding objects should be partly hidden, because AI hands are a known tell.

**Verify with Alef before final.**
- **Uniforms:** a white kandura for Emirati boys, a polo and trousers for non-Emirati boys, and a pinafore with hijab for girls, matching current Emirates Schools Establishment Cycle 2 uniforms.
- **Mixed-gender class:** Cycle 2 public-school classes are often single-gender. The storyboards show a mixed class, so we keep it as written, but Alef should confirm.
- **Ms. Mariam's** abaya and shayla styling.

## 3. The classroom master

```
           back wall
  ┌───────────────────────────────────┐
  │  [ interactive board ] [bookshelf]│
  │                                   │
W │   desks · desks · desks · desks   │  door ▸ corridor
I │                                   │  (Omar looks here)
N │   AHMED     SARA      OMAR        │
D │  (left)   (middle)   (right)      │
O │          [lab bench: beaker       │
W │           on scale, sugar]        │
S │                       [MARIAM]    │
  │                    [teacher desk: │
  │                     Alef laptop]  │
  └───────────────────────────────────┘
        camera ▲ (front-right corner, 3/4 view)
```

**Objects that must persist in every classroom plate**, because they are hotspots or story devices:
- the **interactive board**: blank glow, with content drawn as an SVG overlay
- the **beaker of water on a digital scale** with a **sugar bowl and spoon**: the lesson's central demo (200 g + 10 g → 210 g)
- the **bookshelf**
- the **teacher desk with the slim silver laptop**: a plain teal dot on the lid, never an Alef logo in the art
- the **windows**: the light source and the window hotspot
- the **door to the corridor**: Omar's distraction

**Rules for the room.**
- No words on posters, books or screens.
- Students sit **angled toward the board, three-quarter to camera**, never with their backs to the board and never facing the camera head-on.
- No grey "ghost" rows.

## 4. Light by phase

Light carries time. A player should feel the lesson move from 07:40 to 08:30 without a clock.

| Phase | Time | Light | Mood | Plates |
|---|---|---|---|---|
| Before the bell | 07:40 | Cool blue-grey ambient, one low gold shaft, the board's glow | Expectant | CLS-00, OPEN-01, HDR-GATE |
| Launch | 07:45 | Low golden sun from camera-left, long shafts, dust motes, indigo shadows | Warm, hopeful | CLS-01, OPEN-02–05, details |
| Facilitate | 08:05 | Higher, brighter, shorter shadows | Busy, awake | CLS-02, CLS-03, END-C |
| Extend | 08:30 | Sun toward the back, warm haze, rim light | Calm, settled | CLS-04, END-A |
| Next morning | 07:50 (day 2) | Crisp, clear, brighter than day 1 | Optimistic | END-D |
| After school | 14:30 | Long amber-rose light, lamp on, empty room | Reflective | END-B |

The light passes (`LGT-*`) match these, for the parallax layer.

## Scenario → plate map

Investigations reuse the phase plate with a camera **push-in** on the student's focus box, plus that student's expression portrait. They need no extra plates.

| Scenario | Plate | Camera |
|---|---|---|
| L01 The First Five Minutes | CLS-01 | hub; push-ins on ahmed / sara / omar; detail inserts DET-OMAR, DET-SARA |
| L02 What Do We Know? | CLS-01 | board focus |
| L03 Ready for More | CLS-01 | ahmed focus |
| L04 Find the Missing Piece | CLS-01 + DET-SARA | sara focus |
| L05 Choose the Right Start | CLS-01 + DET-LAPTOP | laptop focus (task height) |
| F01 Make Thinking Visible | CLS-02 | board focus |
| F02 Everyone Has a Voice | CLS-02 | omar focus |
| F03 The Mid-Lesson Pivot | CLS-02 + DET-LAPTOP | laptop focus |
| F04 Help Without Giving It Away | CLS-02 + DET-SARA | sara focus |
| F05 Practice With Purpose | CLS-02 | sara focus |
| F06 The Energy Dip | CLS-03 | omar focus |
| E01 Exit With Evidence | CLS-04 | board focus |
| E02 Show What You Learned | CLS-04 | sara focus |
| E03 Ready for the Exam · E04 The Next Best Step · E05 Tomorrow's Plan | CLS-04 + DET-LAPTOP | laptop focus |
| R01 The Unexpected Helper | CLS-02 | ahmed focus |
| R02 The Misconception Ripple | CLS-02 | board focus |
| R03 One More Question · R06 Second Chance | CLS-04 | board focus |
| R04 Time Squeeze | CLS-03 | laptop focus |
| R05 Quiet Confidence | CLS-02 + DET-OMAR | omar focus |

## 5. Shot list and exact prompts

Every prompt below is complete. Copy it whole into the Gemini app, attach the reference images listed, and set the aspect ratio. The preamble and the character and room locks repeat word for word in every prompt. That repetition is how the cast stays consistent, so don't trim it.

| # | ID | Image | Ratio | Used for |
|---|---|---|---|---|
| 1 | `CH-M` | Ms. Mariam: portrait sheet (4 expressions) | 1:1 | Avatar, thought portrait, reference for film close-ups |
| 2 | `CH-A` | Ahmed: portrait sheet (4 expressions) | 1:1 | Cue-row portrait, investigation, moods |
| 3 | `CH-S` | Sara: portrait sheet (4 expressions) | 1:1 | Cue-row portrait, investigation, moods |
| 4 | `CH-O` | Omar: portrait sheet (4 expressions) | 1:1 | Cue-row portrait, investigation, moods |
| 5 | `CH-T` | Cast line-up: full-body turnaround | 16:9 | Locks scale and silhouette for every scene |
| 6 | `CLS-00` | Classroom master: empty, before the bell | 3:4 | OPEN-01 base; layout lock for every plate |
| 7 | `CLS-01` | Classroom: Launch hub (L01) | 3:4 | L01, L02, L05, R04; investigation push-ins; OPEN-05 |
| 8 | `CLS-02` | Classroom: Facilitate (working) | 3:4 | F01-F05, R01, R02, R05 |
| 9 | `CLS-03` | Classroom: the energy dip (F06) | 3:4 | F06 The Energy Dip; R04 Time Squeeze |
| 10 | `CLS-04` | Classroom: Extend (late lesson) | 3:4 | E01-E05, R03, R06 |
| 11 | `DET-BEAKER` | Detail: beaker on the scale | 1:1 | Board and beaker close-up; compare and pattern tasks |
| 12 | `DET-LAPTOP` | Detail: Alef laptop on the teacher desk | 1:1 | Laptop hotspot; L05, F03, E03-E05, R04 |
| 13 | `DET-SHELF` | Detail: bookshelf | 1:1 | Bookshelf hotspot |
| 14 | `DET-SARA` | Detail: Sara's notebook | 1:1 | Evidence in L04, F04 and F05 |
| 15 | `DET-OMAR` | Detail: Omar's desk | 1:1 | Evidence for Omar in L01; F02, R05 |
| 16 | `OPEN-01` | Opening 1: the quiet room | 9:16 | OPEN-01 (8 s, slow 5% push-in) |
| 17 | `OPEN-02` | Opening 2: they arrive | 9:16 | OPEN-02 (9 s, three 3-second highlights) |
| 18 | `OPEN-03` | Opening 3: three voices | 9:16 | OPEN-03 (10 s, speaking rings) |
| 19 | `OPEN-04` | Opening 4: Ms. Mariam thinks | 9:16 | OPEN-04 (8 s, push-in to 135%) |
| 20 | `OPEN-05` | Opening 5: the room settles | 9:16 | OPEN-05 (5 s); cross-fades into CLS-01 |
| 21 | `END-A` | Ending A: Purposeful Launch | 9:16 | END-A (6 s, slow pull-back) |
| 22 | `END-B` | Ending B: The Unfinished Puzzle | 9:16 | END-B (7 s, still) |
| 23 | `END-C` | Ending C: An Unexpected Opportunity | 9:16 | END-C (7 s, slow drift) |
| 24 | `END-D` | Ending D: Evidence to Action | 9:16 | END-D (8 s); end-card header |
| 25 | `CAMPUS` | Campus map | 9:16 | Campus screen (full bleed) |
| 26 | `HDR-STAFF` | Header: staff room (Toolkit) | 3:4 | Toolkit header band |
| 27 | `HDR-GATE` | Header: school gate (Start, Term Pass) | 3:4 | Start screen; Term Pass header |
| 28 | `HDR-STORE` | Header: school store | 3:4 | Store header band |
| 29 | `HDR-BOARD` | Header: community board (empty state) | 3:4 | Community header and empty state |
| 30 | `ITM-PLANT` | Store item: Window plant | 1:1 | Store tile; Term Pass reward thumbnail |
| 31 | `ITM-LAMP` | Store item: Reading lamp | 1:1 | Store tile; Term Pass reward thumbnail |
| 32 | `ITM-SHELF` | Store item: Class library shelf | 1:1 | Store tile; Term Pass reward thumbnail |
| 33 | `ITM-SCIENCE` | Store item: Science corner | 1:1 | Store tile; Term Pass reward thumbnail |
| 34 | `ITM-POSTER` | Store item: Fraction wall poster | 1:1 | Store tile; Term Pass reward thumbnail |
| 35 | `ITM-ABAYA` | Store item: Abaya with teal trim | 1:1 | Store tile; Term Pass reward thumbnail |
| 36 | `ITM-SHAYLA` | Store item: National Day shayla | 1:1 | Store tile; Term Pass reward thumbnail |
| 37 | `ITM-LABCOAT` | Store item: Science lab coat | 1:1 | Store tile; Term Pass reward thumbnail |
| 38 | `ITM-TRACK` | Store item: Sports day tracksuit | 1:1 | Store tile; Term Pass reward thumbnail |
| 39 | `LGT-MORNING` | Light pass: launch | 3:4 | Parallax overlay (screen blend) for launch plates |
| 40 | `LGT-MIDDAY` | Light pass: facilitate | 3:4 | Parallax overlay (screen blend) for facilitate plates |
| 41 | `LGT-LATE` | Light pass: extend | 3:4 | Parallax overlay (screen blend) for extend plates |

**41 images in total.** Export sizes:

- 3:4 plates: **960×1280**
- 9:16 films: **864×1536**
- 1:1 portrait sheets and details: **768×768**. Crop each portrait cell to 512×512.
- Item still-lifes: **512×512**
- 16:9 line-up: 1600×900. Reference only, never shipped.

All exports are progressive JPEG at q≈76, sRGB, with EXIF stripped. Name each file `<ID>.jpg` (for example `CLS-01.jpg`) in `public/art/teacher/`.

### 1. `CH-M`: Ms. Mariam: portrait sheet (4 expressions)

- **Aspect ratio:** 1:1
- **Used for:** Avatar, thought portrait, reference for film close-ups
- **Note:** Generate this first and approve the face before anything else. Every later prompt attaches the approved image as the identity reference.

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. SHOT: a character expression sheet, 2 by 2 grid of head-and-shoulders portraits of the same woman on a plain warm cream background, identical costume and lighting in every cell, soft key light from the left. Top-left: warm welcoming smile. Top-right: thinking, eyes to the side, one finger resting at her chin. Bottom-left: concerned, listening closely, head tilted, brows slightly drawn together. Bottom-right: quiet pride, soft closed-mouth smile, eyes warm. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 2. `CH-A`: Ahmed: portrait sheet (4 expressions)

- **Aspect ratio:** 1:1
- **Used for:** Cue-row portrait, investigation, moods

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SHOT: a character expression sheet, 2 by 2 grid of head-and-shoulders portraits of the same boy on a plain warm cream background, identical clothing and lighting in every cell. Top-left: eager, big grin, one hand half raised. Top-right: certain and a little smug, small confident smirk. Bottom-left: stuck and puzzled, frowning at something below frame, pencil against his lip. Bottom-right: lit-up, explaining, pointing to the side with an open hand. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 3. `CH-S`: Sara: portrait sheet (4 expressions)

- **Aspect ratio:** 1:1
- **Used for:** Cue-row portrait, investigation, moods

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. SHOT: a character expression sheet, 2 by 2 grid of head-and-shoulders portraits of the same girl on a plain warm cream background, identical clothing and lighting in every cell. Top-left: anxious and unsure, biting her lower lip, eyes up at the teacher. Top-right: concentrating, eyes down at a page, pencil touching her cheek. Bottom-left: sudden understanding, eyes wide, small surprised smile. Bottom-right: quietly proud, shy smile, chin slightly lowered. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 4. `CH-O`: Omar: portrait sheet (4 expressions)

- **Aspect ratio:** 1:1
- **Used for:** Cue-row portrait, investigation, moods

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SHOT: a character expression sheet, 2 by 2 grid of head-and-shoulders portraits of the same boy on a plain warm cream background, identical clothing and lighting in every cell. Top-left: distracted, looking back over his shoulder. Top-right: withdrawn, eyes down, arms folded, mouth flat. Bottom-left: curious, leaning in, eyebrows raised. Bottom-right: laughing, fully engaged, turned toward a partner. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 5. `CH-T`: Cast line-up: full-body turnaround

- **Aspect ratio:** 16:9
- **Used for:** Locks scale and silhouette for every scene
- **Attach as reference:** CH-M, CH-A, CH-S, CH-O

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SHOT: a character line-up on a plain cream background, full body, standing side by side at true relative height: Ms. Mariam, then Ahmed, Sara and Omar. Each shown once in front three-quarter view. Neutral relaxed poses that show each silhouette clearly: Ahmed tall and upright, Sara small with rounded shoulders, Omar wide and slouched. Even studio light. COMPOSITION: wide 16:9, all four fully in frame with space around them.
```

### 6. `CLS-00`: Classroom master: empty, before the bell

- **Aspect ratio:** 3:4
- **Used for:** OPEN-01 base; layout lock for every plate
- **Attach as reference:** CH-M
- **Note:** This is the layout lock. Every classroom plate after it is an edit of this image ("keep the room identical").

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. SHOT: wide establishing view of the empty classroom, no students yet. Ms. Mariam stands small at the board on the far side, her back three-quarter to us, reaching to switch the board on. LIGHT: 07:40, just after sunrise. Cool blue-grey ambient room light, one long low shaft of gold sun through the left blinds across the floor, the board's soft glow. Quiet and expectant. COMPOSITION: portrait 3:4. Keep the top 12% calm (ceiling and upper wall) for interface text. Keep every character's head and hands inside the central safe area (6-94% across, 14-86% down). Leave the bottom 15% as floor and desk fronts that can fade out. Do not crop any of the three main students.
```

### 7. `CLS-01`: Classroom: Launch hub (L01)

- **Aspect ratio:** 3:4
- **Used for:** L01, L02, L05, R04; investigation push-ins; OPEN-05
- **Attach as reference:** CLS-00, CH-T, CH-M, CH-A, CH-S, CH-O
- **Note:** An edit of CLS-00. The L01 hotspots come from this plate.

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SEATING (keep identical): front row facing the board at a slight angle so all three faces are visible in three-quarter view: Ahmed at the left desk, Sara at the middle desk, Omar at the right desk nearest the door. About eight other classmates further back, softer and less detailed, in the same uniforms. SHOT: the same wide view as the empty room, now with the class seated. Ms. Mariam stands at the right near her desk, three-quarter view, looking across the room. Ahmed has his notebook already open and pen ready, sitting up straight. Sara rereads yesterday's worksheet, pencil at her lip, shoulders rounded. Omar is turned in his chair, looking back toward the open classroom door and the corridor. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: portrait 3:4. Keep the top 12% calm (ceiling and upper wall) for interface text. Keep every character's head and hands inside the central safe area (6-94% across, 14-86% down). Leave the bottom 15% as floor and desk fronts that can fade out. Do not crop any of the three main students.
```

### 8. `CLS-02`: Classroom: Facilitate (working)

- **Aspect ratio:** 3:4
- **Used for:** F01-F05, R01, R02, R05
- **Attach as reference:** CLS-01, CH-T

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SEATING (keep identical): front row facing the board at a slight angle so all three faces are visible in three-quarter view: Ahmed at the left desk, Sara at the middle desk, Omar at the right desk nearest the door. About eight other classmates further back, softer and less detailed, in the same uniforms. SHOT: the same wide view mid-lesson. Students work in pairs with tablets and worksheets. Ms. Mariam crouches beside Sara's desk, listening. Ahmed leans over to look at Sara's page. Omar holds his tablet and looks at it with mild interest. The beaker on the scale now has the sugar dissolved in it. LIGHT: 08:05. Higher, brighter daylight through the blinds, softer shorter shadows, neutral-warm and lively; the room feels busy and awake. COMPOSITION: portrait 3:4. Keep the top 12% calm (ceiling and upper wall) for interface text. Keep every character's head and hands inside the central safe area (6-94% across, 14-86% down). Leave the bottom 15% as floor and desk fronts that can fade out. Do not crop any of the three main students.
```

### 9. `CLS-03`: Classroom: the energy dip (F06)

- **Aspect ratio:** 3:4
- **Used for:** F06 The Energy Dip; R04 Time Squeeze
- **Attach as reference:** CLS-02, CH-T

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SEATING (keep identical): front row facing the board at a slight angle so all three faces are visible in three-quarter view: Ahmed at the left desk, Sara at the middle desk, Omar at the right desk nearest the door. About eight other classmates further back, softer and less detailed, in the same uniforms. SHOT: the same wide view twenty minutes in. Energy has dropped: several students rest their heads on their hands, one yawns. Omar's head is down on his folded arms. Sara is still writing slowly. Ahmed taps his pen, bored. Ms. Mariam stands at the board, watching the room, thinking. LIGHT: 08:05. Higher, brighter daylight through the blinds, softer shorter shadows, neutral-warm and lively; the room feels busy and awake. COMPOSITION: portrait 3:4. Keep the top 12% calm (ceiling and upper wall) for interface text. Keep every character's head and hands inside the central safe area (6-94% across, 14-86% down). Leave the bottom 15% as floor and desk fronts that can fade out. Do not crop any of the three main students.
```

### 10. `CLS-04`: Classroom: Extend (late lesson)

- **Aspect ratio:** 3:4
- **Used for:** E01-E05, R03, R06
- **Attach as reference:** CLS-02, CH-T

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SEATING (keep identical): front row facing the board at a slight angle so all three faces are visible in three-quarter view: Ahmed at the left desk, Sara at the middle desk, Omar at the right desk nearest the door. About eight other classmates further back, softer and less detailed, in the same uniforms. SHOT: the same wide view near the end of the lesson. Students write on small cards (exit tickets), some hold them up. Ahmed is on the laptop at the side bench. Sara writes on her own, confident. Omar talks with a partner, gesturing at the beaker. Ms. Mariam walks between the desks holding a small stack of cards. LIGHT: 08:30. Sun has moved toward the back of the room; warm, slightly hazy glow, calm and settled, gentle rim light on heads. COMPOSITION: portrait 3:4. Keep the top 12% calm (ceiling and upper wall) for interface text. Keep every character's head and hands inside the central safe area (6-94% across, 14-86% down). Leave the bottom 15% as floor and desk fronts that can fade out. Do not crop any of the three main students.
```

### 11. `DET-BEAKER`: Detail: beaker on the scale

- **Aspect ratio:** 1:1
- **Used for:** Board and beaker close-up; compare and pattern tasks
- **Attach as reference:** CLS-00

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. SHOT: close-up on the lab bench: a glass beaker of clear water on a small digital kitchen scale (blank display), a white sugar bowl and a teaspoon with a few sugar grains. Shallow depth of field, the classroom softly blurred behind. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 12. `DET-LAPTOP`: Detail: Alef laptop on the teacher desk

- **Aspect ratio:** 1:1
- **Used for:** Laptop hotspot; L05, F03, E03-E05, R04
- **Attach as reference:** CLS-00, CH-M
- **Note:** The screen must be blank. The UI draws the Alef screens on top.

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. SHOT: over-the-shoulder close-up of Ms. Mariam's hands at the slim silver laptop on her desk, the screen a soft blank glow facing us at an angle, a planner and mug beside it. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 13. `DET-SHELF`: Detail: bookshelf

- **Aspect ratio:** 1:1
- **Used for:** Bookshelf hotspot
- **Attach as reference:** CLS-00

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. SHOT: close-up of the wooden bookshelf by the board: rows of coloured book spines with no titles, a small plant, a box of magnifying glasses, a jar of sand. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 14. `DET-SARA`: Detail: Sara's notebook

- **Aspect ratio:** 1:1
- **Used for:** Evidence in L04, F04 and F05
- **Attach as reference:** CH-S

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. SHOT: top-down close-up of Sara's open notebook on her desk, her small hand with the yellow pencil. One page shows a drawn beaker and loose circles for particles, with eraser smudges; no writing, no numbers. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 15. `DET-OMAR`: Detail: Omar's desk

- **Aspect ratio:** 1:1
- **Used for:** Evidence for Omar in L01; F02, R05
- **Attach as reference:** CH-O

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SHOT: close-up of Omar's desk: his book open, a football pitch doodled in the margin (lines only, no words), the orange pencil case, a tablet with a plain blank sign-in glow. His forearm rests on the desk. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: square 1:1, subject centred, plain softly lit background, generous margin.
```

### 16. `OPEN-01`: Opening 1: the quiet room

- **Aspect ratio:** 9:16
- **Used for:** OPEN-01 (8 s, slow 5% push-in)
- **Attach as reference:** CLS-00, CH-M

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. SHOT: wide, establishing, tall frame. Empty desks in morning light. Ms. Mariam at the far board switches it on; its glow lifts the room. LIGHT: 07:40, just after sunrise. Cool blue-grey ambient room light, one long low shaft of gold sun through the left blinds across the floor, the board's soft glow. Quiet and expectant. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 17. `OPEN-02`: Opening 2: they arrive

- **Aspect ratio:** 9:16
- **Used for:** OPEN-02 (9 s, three 3-second highlights)
- **Attach as reference:** CLS-00, CH-T

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SHOT: wide view from inside the room toward the open door, tall frame. Students arrive. Ahmed walks in first, already pulling out his blue notebook. Sara has stopped just inside the door, rereading a worksheet. Omar comes in last, still looking back over his shoulder into the corridor. The three are spaced apart top-to-bottom in the frame so each can be highlighted alone. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 18. `OPEN-03`: Opening 3: three voices

- **Aspect ratio:** 9:16
- **Used for:** OPEN-03 (10 s, speaking rings)
- **Attach as reference:** CLS-01, CH-A, CH-S, CH-O

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SEATING (keep identical): front row facing the board at a slight angle so all three faces are visible in three-quarter view: Ahmed at the left desk, Sara at the middle desk, Omar at the right desk nearest the door. About eight other classmates further back, softer and less detailed, in the same uniforms. SHOT: medium, tall frame, from the teacher's position. All three seated, each mid-sentence and turned toward camera: Ahmed confident with a hand up, Sara hesitant with the worksheet held up, Omar half-turned, shrugging. Faces large enough to read. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 19. `OPEN-04`: Opening 4: Ms. Mariam thinks

- **Aspect ratio:** 9:16
- **Used for:** OPEN-04 (8 s, push-in to 135%)
- **Attach as reference:** CH-M (top-right expression), CLS-01

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. SHOT: close-up, tall frame, Ms. Mariam from the chest up beside the window, the classroom softly blurred behind her. She looks across the room, thoughtful and calm, a hint of a smile. Warm light on one side of her face. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 20. `OPEN-05`: Opening 5: the room settles

- **Aspect ratio:** 9:16
- **Used for:** OPEN-05 (5 s); cross-fades into CLS-01
- **Attach as reference:** CLS-01
- **Note:** Make this by outpainting CLS-01 to 9:16, so the cross-fade into the hub has no jump.

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SEATING (keep identical): front row facing the board at a slight angle so all three faces are visible in three-quarter view: Ahmed at the left desk, Sara at the middle desk, Omar at the right desk nearest the door. About eight other classmates further back, softer and less detailed, in the same uniforms. SHOT: the same composition as the Launch hub plate, extended to a tall frame: more ceiling and floor, nothing else changed. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 21. `END-A`: Ending A: Purposeful Launch

- **Aspect ratio:** 9:16
- **Used for:** END-A (6 s, slow pull-back)
- **Attach as reference:** CLS-04, CH-T

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SEATING (keep identical): front row facing the board at a slight angle so all three faces are visible in three-quarter view: Ahmed at the left desk, Sara at the middle desk, Omar at the right desk nearest the door. About eight other classmates further back, softer and less detailed, in the same uniforms. SHOT: wide, slightly high, tall frame. The class settled and working, heads down in focus. Ms. Mariam walks between the desks, a hand resting lightly on the back of Omar's chair. Calm, purposeful. LIGHT: 08:30. Sun has moved toward the back of the room; warm, slightly hazy glow, calm and settled, gentle rim light on heads. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 22. `END-B`: Ending B: The Unfinished Puzzle

- **Aspect ratio:** 9:16
- **Used for:** END-B (7 s, still)
- **Attach as reference:** DET-LAPTOP, CH-M

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. SHOT: close-up, tall frame, on the teacher's desk after school: an open paper planner, Ms. Mariam's hand pinning one card with a red edge onto the page (no writing visible), the desk lamp on, the empty room blurred behind. LIGHT: 14:30, school day over. Long amber-rose afternoon light across an empty room, the desk lamp on, quiet and reflective. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 23. `END-C`: Ending C: An Unexpected Opportunity

- **Aspect ratio:** 9:16
- **Used for:** END-C (7 s, slow drift)
- **Attach as reference:** DET-BEAKER, CH-A, CH-S

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. SHOT: medium two-shot, tall frame, at the lab bench. Ahmed points at the beaker on the scale, explaining. Sara leans in, following, her face opening into understanding. Ms. Mariam is a soft shape in the background, watching, not intervening. LIGHT: 08:05. Higher, brighter daylight through the blinds, softer shorter shadows, neutral-warm and lively; the room feels busy and awake. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 24. `END-D`: Ending D: Evidence to Action

- **Aspect ratio:** 9:16
- **Used for:** END-D (8 s); end-card header
- **Attach as reference:** CLS-01, CH-T
- **Note:** The board stays blank. The before/after weighing test is drawn on top as an SVG overlay.

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. THE ROOM (keep identical): a Grade 7 science classroom seen from the teacher's desk at the front-right corner, three-quarter view toward the back-left. Camera-left wall: two tall aluminium windows with half-raised cream roller blinds, palms and a low sand-coloured school building outside. Back wall: a large interactive board on a grey stand, switched on, showing a soft pale-blue glow with blank abstract shapes only; beside it a wooden bookshelf with coloured spines (no titles). Front centre: a lab bench where a glass beaker of water stands on a small digital kitchen scale with a blank display, a white sugar bowl and a teaspoon beside it. Front-right: the teacher's wooden desk with a slim silver laptop (lid shows a small plain teal circle, no logo), a planner and a mug. Pale grey terrazzo floor, cream walls, two rows of light-wood student desks with blue chairs, a few backpacks. Clean, well-kept, modern UAE public school. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. AHMED (keep identical): Emirati boy, 12, tall and slim for his age, short neat black hair with a side part, lively thick eyebrows, quick grin. Wears a plain white kandura (school dress for Emirati boys) with no headdress. Always has a blue spiral notebook. Silhouette: tall, upright, leaning forward. SARA (keep identical): Emirati girl, 12, the smallest of the three, round face, large dark eyes, light-brown skin. White school hijab pinned neatly, navy-blue long school pinafore over a white long-sleeved blouse. Holds a yellow pencil. Silhouette: small, shoulders slightly rounded over her paper. OMAR (keep identical): Arab boy, 12, broad and sturdy, short tight curly dark hair, darker olive skin, heavy-lidded eyes, a small scar through his left eyebrow. Pale-blue short-sleeved school polo and navy trousers, sleeves pushed up, an orange pencil case with a football on it. Silhouette: wide, slouched, often turned sideways in his chair. SHOT: wide, tall frame, the next morning. The class is split into different activities: Ahmed alone at the laptop on a harder task, Sara working on her own with confidence, a small group of three at the front bench with Ms. Mariam and the beaker on the scale. The board glows blank (content is added later). LIGHT: the next morning, 07:50. Fresh, crisp, clear daylight with a cleaner, brighter feel than the first day; warm but optimistic. COMPOSITION: tall 9:16 phone frame, full bleed. Keep the top 15% calm for controls and the bottom 35% darker and simpler (floor, desk fronts, shadow) because subtitles sit there. The subject's face sits between 25% and 55% down.
```

### 25. `CAMPUS`: Campus map

- **Aspect ratio:** 9:16
- **Used for:** Campus screen (full bleed)
- **Note:** Record the pins the same way as hotspots (section 6), one per building.

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a painted bird's-eye view, from about 60 degrees above, of a modern UAE public school campus at morning: sand-coloured two-storey buildings with flat roofs and shaded walkways, a central courtyard with a shade sail, palms, a small sports pitch, a canteen with an awning, a library wing, a staff building, the main gate with a few arriving families. Warm long shadows. Clear separate buildings with open space between them for map pins. No text, no signs. COMPOSITION: tall 9:16. Keep the top 12% and bottom 25% simpler (sky haze, open sand) for the header and the bottom sheet. The Grade 7 classroom block sits near the centre.
```

### 26. `HDR-STAFF`: Header: staff room (Toolkit)

- **Aspect ratio:** 3:4
- **Used for:** Toolkit header band
- **Attach as reference:** CH-M

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. SHOT: a warm staff room in the morning: a long table with mugs and a teapot, a corkboard with blank cards, shelves with binders, a window with palms. Ms. Mariam pours tea at the side, small in frame. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: portrait 3:4; the top 40% carries the interest, the lower half is a calm tabletop that can fade to paper.
```

### 27. `HDR-GATE`: Header: school gate (Start, Term Pass)

- **Aspect ratio:** 3:4
- **Used for:** Start screen; Term Pass header
- **Attach as reference:** CH-M

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. MS. MARIAM (keep identical): Emirati woman, early 30s, warm light-brown skin, dark brown almond eyes, defined dark brows, a calm competent face with soft smile lines. Plain black abaya with wide sleeves and a black shayla wrapped neatly, framing the face, no hair showing. A slim teal lanyard with a blank white ID card, a thin silver watch on her left wrist. Upright, unhurried posture. SHOT: the school gate at sunrise, seen from inside the courtyard: palms, shade sails, families and students arriving in uniform, Ms. Mariam walking in with a tote bag, small, mid-frame. LIGHT: 07:40, just after sunrise. Cool blue-grey ambient room light, one long low shaft of gold sun through the left blinds across the floor, the board's soft glow. Quiet and expectant. COMPOSITION: portrait 3:4; interest in the upper 55%, the lower part is open paving in shadow that can fade to dark.
```

### 28. `HDR-STORE`: Header: school store

- **Aspect ratio:** 3:4
- **Used for:** Store header band

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a small school store counter with a shade awning: neat shelves of notebooks, plants, a lamp, stationery jars, a fold-out science kit. No price tags, no text. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: portrait 3:4; interest in the upper half, calm counter below.
```

### 29. `HDR-BOARD`: Header: community board (empty state)

- **Aspect ratio:** 3:4
- **Used for:** Community header and empty state

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a corridor noticeboard of cork under a skylight, with a few blank pinned cards, coloured pins and string; a bench below; morning light. LIGHT: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. COMPOSITION: portrait 3:4; noticeboard in the upper half.
```

### 30. `ITM-PLANT`: Store item: Window plant

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a small leafy pothos in a terracotta pot on a classroom windowsill, sunlight through the leaves. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 31. `ITM-LAMP`: Store item: Reading lamp

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a warm brass reading lamp lit over a small reading nook cushion and a stack of picture books. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 32. `ITM-SHELF`: Store item: Class library shelf

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a low wooden shelf of children's books, spines in many colours with no titles, a reading cushion. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 33. `ITM-SCIENCE`: Store item: Science corner

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a tidy science corner: magnifying glasses, glass beakers, a jar of red dune sand, a small microscope. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 34. `ITM-POSTER`: Store item: Fraction wall poster

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a wall poster of coloured paper strips cut into halves, quarters and eighths, no numbers or words. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 35. `ITM-ABAYA`: Store item: Abaya with teal trim

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a black abaya with a fine teal trim at the cuffs, hanging on a wooden hanger against a cream wall. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 36. `ITM-SHAYLA`: Store item: National Day shayla

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a black shayla with a sash in the colours of the UAE flag, folded on a chair. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 37. `ITM-LABCOAT`: Store item: Science lab coat

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a white lab coat on a hook beside safety goggles. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 38. `ITM-TRACK`: Store item: Sports day tracksuit

- **Aspect ratio:** 1:1
- **Used for:** Store tile; Term Pass reward thumbnail

```text
Painted storybook illustration for an adult narrative game: hand-painted gouache and digital oil, soft visible brushwork, picture-book warmth with cinematic lighting and gentle depth of field. Semi-realistic proportions and anatomy (not chibi, not anime, not a 3D render, not a photo). Faces are expressive and readable even at thumbnail size. Palette: warm sand, stone and cream, deep indigo shadows, small accents of teal and warm orange on objects only, never on clothing. Setting: a government school in the United Arab Emirates, culturally accurate, modest and respectful. Absolutely no text, letters, numbers, logos, signage, watermark or signature anywhere in the image; any screens, boards, books and papers show only soft abstract shapes. No mascots or cartoon characters. SHOT: a single still-life object: a modest navy and teal tracksuit folded with trainers beside it. Soft warm light from the left, plain softly blurred cream background. COMPOSITION: square 1:1, object centred in the middle 70%, nothing else in frame.
```

### 39. `LGT-MORNING`: Light pass: launch

- **Aspect ratio:** 3:4
- **Used for:** Parallax overlay (screen blend) for launch plates
- **Note:** Not a painting, so there is no preamble. Used with mix-blend-mode: screen above the plate.

```text
Only light on pure black, nothing else: soft volumetric sunbeams falling diagonally from the top-left as through window blinds, with floating dust motes, matching this light: 07:45 morning. Low golden sun from camera-left windows, long warm shafts and floating dust motes across the desks, deep soft indigo shadows on the right. Warm, hopeful. No objects, no people, no room, no text. Pure black background so it can be screen-blended.
```

### 40. `LGT-MIDDAY`: Light pass: facilitate

- **Aspect ratio:** 3:4
- **Used for:** Parallax overlay (screen blend) for facilitate plates
- **Note:** Not a painting, so there is no preamble. Used with mix-blend-mode: screen above the plate.

```text
Only light on pure black, nothing else: soft volumetric sunbeams falling diagonally from the top-left as through window blinds, with floating dust motes, matching this light: 08:05. Higher, brighter daylight through the blinds, softer shorter shadows, neutral-warm and lively; the room feels busy and awake. No objects, no people, no room, no text. Pure black background so it can be screen-blended.
```

### 41. `LGT-LATE`: Light pass: extend

- **Aspect ratio:** 3:4
- **Used for:** Parallax overlay (screen blend) for extend plates
- **Note:** Not a painting, so there is no preamble. Used with mix-blend-mode: screen above the plate.

```text
Only light on pure black, nothing else: soft volumetric sunbeams falling diagonally from the top-left as through window blinds, with floating dust motes, matching this light: 08:30. Sun has moved toward the back of the room; warm, slightly hazy glow, calm and settled, gentle rim light on heads. No objects, no people, no room, no text. Pure black background so it can be screen-blended.
```

## 6. Recording hotspot coordinates

Every accepted plate gets an entry in **`src/teacher/data/plates.json`**. The developer adds that file; the shape is below. All values are **percent of the source image** to 1 decimal, so they survive any export size.

```json
{
  "CLS-01": {
    "file": "art/teacher/CLS-01.jpg",
    "w": 960, "h": 1280,
    "focal": { "x": 50.0, "y": 52.0 },
    "spots": {
      "ahmed": { "kind": "student", "head": { "x": 22.4, "y": 47.1 }, "figure": { "x": 23.0, "y": 58.0 },
                 "focus": { "x": 8.0, "y": 36.0, "w": 32.0, "h": 34.0 } },
      "sara":  { "kind": "student", "head": { "x": 47.9, "y": 52.6 }, "figure": { "x": 48.3, "y": 62.0 },
                 "focus": { "x": 33.0, "y": 41.0, "w": 30.0, "h": 32.0 } },
      "omar":  { "kind": "student", "head": { "x": 74.0, "y": 46.0 }, "figure": { "x": 75.5, "y": 57.0 },
                 "focus": { "x": 60.0, "y": 34.0, "w": 33.0, "h": 34.0 } },
      "board":     { "kind": "object", "at": { "x": 46.0, "y": 22.0 }, "rect": { "x": 30.0, "y": 14.0, "w": 34.0, "h": 17.0 } },
      "laptop":    { "kind": "object", "at": { "x": 84.0, "y": 71.0 } },
      "bookshelf": { "kind": "object", "at": { "x": 78.0, "y": 24.0 } },
      "beaker":    { "kind": "object", "at": { "x": 58.0, "y": 70.0 } }
    }
  }
}
```

*(The numbers above are examples. Measure the real ones on the accepted image.)*

| Field | Meaning | Used for |
|---|---|---|
| `focal` | The point the `cover` crop keeps centred | Scene crop at every phone size |
| `head` | Top of the head, centre | The tag sits just above it; the stem points to it |
| `figure` | The centre of the body (torso) | Tag x-alignment, breath light pool, e2e check (±10 px) |
| `focus` | The box the camera pushes in to | Investigation push-in; micro-lens breath mask |
| `at` | The object centre | Object ring position |
| `rect` | The board's screen area | Where the SVG board content is drawn, in perspective |

**How to measure.**
1. Open `docs/design/premium/tools/hotspot-picker.html` in a browser and load the accepted JPEG. The dashed box shows the action-safe area (6–94% / 14–86%). Everything must sit inside it.
2. Pick the point type, type the id (`ahmed`, `board` …) and click. For `focus`, click two opposite corners. Click `focal` once.
3. Copy the JSON block from the text area into `plates.json`.
4. Repeat for every plate that has hotspots: CLS-01–04, DET-* (`at` only) and CAMPUS (one `at` per building: `grade7`, `staffroom`, `library`, `store`, `community`, `yard`, `canteen`, `office`).
5. When a plate is edited and re-exported, re-measure it. Never reuse coordinates from a different image.

**Runtime mapping** (for the developer). Given a scene box of width `Bw`, height `Bh` and an image of `w×h`:

```
s  = max(Bw / w, Bh / h)                 // cover scale
ox = clamp(Bw/2 - focal.x/100 * w * s, Bw - w*s, 0)
oy = clamp(Bh/2 - focal.y/100 * h * s, Bh - h*s, 0)
px = ox + x/100 * w * s ;  py = oy + y/100 * h * s
```

These replace the hand-tuned `SCENE_SPOTS` constants in `ClassScene.tsx`.

## 7. Acceptance checklist (per image)

- [ ] **No text anywhere:** no letters, numbers, logos or watermark. Zoom in on boards, books, screens and the scale display.
- [ ] Cast matches the sheets: face, skin tone, costume, and Sara's hijab colour. Ahmed is in a kandura, Omar in the blue polo, Mariam in black.
- [ ] Each student's **cue** is visible and readable at 390 px wide.
- [ ] Students face the board in three-quarter view. No backs to the board, no head-on poses.
- [ ] Persistent objects are present and in the same places as CLS-00.
- [ ] Light matches the phase table.
- [ ] Top 12% calm, heads inside the safe area, bottom 15% (plates) or 35% (films) quiet.
- [ ] Hands natural (or hidden), no extra fingers, no melted objects.
- [ ] No mascot or cartoon character.
- [ ] Export at the right size, sRGB, q≈76, named `<ID>.jpg`. Logged in `art-log.md`.
