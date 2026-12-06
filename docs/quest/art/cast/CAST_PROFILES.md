# Cast profiles and dialogue busts

Direction (Kandil, 2026-11-30): characters appear as **cropped painted busts** that
pop up, change expression and talk to each other, in the style of an animated
visual-novel story. Each character has a fixed **profile** so every generation
matches.

## Production method (free, Gemini app on Kandil's laptop)
1. **Style key first.** `public/quest/art/style/K1-classroom.jpg` (896×1200) sets
   the look: soft painted gouache, warm window light, lilac and sky-blue walls,
   no ink outlines.
2. **Generate everything in one Gemini chat** after the style key, so the style
   carries over. Use the **Everyday (Hydrogen)** model; Deeper analysis (Neon)
   stalls on image sheets.
3. **One expression sheet per character.** A single 16:9 image shows 6 busts in a
   3×2 grid on flat light grey, all the same size and angle. Producing every
   expression in one image keeps the face identical across them.
4. **Pull and cut.** Extract the image from the page with a canvas toDataURL,
   chunked at about 250 KB per call, and decode it with `tools/quest/grab-gemini.py`.
   Then run `tools/quest/cut-sheet.py <sheet> <prefix> 3 2 <names>`. That script
   uses rembg `isnet-general-use` to make transparent PNGs, trims each bust and
   writes it to `public/quest/art/cast/<ID>/<expression>.png`.
5. **Facing.** Teachers face slightly right (left side of the screen). Students
   face slightly left (right side).

Output is standard Nano Banana, 1376×768 per sheet, about 280×350 px per bust.
That is enough for a bust about 60% of the phone's width. Switch to Nano Banana Pro
(API, billing) later for 2K sheets.

## Dialogue presentation (prototype: `docs/quest/art/cast/demo/index.html`)
- The two speakers' busts slide up from the bottom: the teacher on the left,
  the student on the right.
- The speaker is at full colour, in front, with a gentle 2.6 s bob. The listener
  is dimmed (brightness .6, saturation .75, slight blur), pushed back and
  scaled to .94, and still changes expression to react.
- Expressions swap with an 180 ms cross-fade.
- The name pill sits on the speaker's side, in purple for the teacher and teal
  for students.
- Text types at about 35 characters per second; a tap completes the line, the
  next tap advances.
- Busts fade out at the bottom edge (mask 78%→99%).
- Reduced motion: no bob and no drift, and lines appear whole.

## Profiles

### T3-SARA · Ms. Sara (Maths, Grade 7) ✅ done
Prompt block:
> Ms. Sara, an Emirati maths teacher around 30: soft oval face, light-olive skin,
> dark brown almond eyes, small dimple on left cheek, black shayla with a thin
> deep-purple underscarf edge at the forehead, black abaya with deep-purple
> embroidery on the front, deep-purple lanyard.

Expressions: neutral · smile · talk · think (hand to chin) · concern · proud.
Sheet: `sheets/T3-SARA.png`.

### S-MAT-A · Alya (Maths student) ✅ done
Prompt block:
> Alya, a 12-year-old Emirati schoolgirl in Grade 7: round face, medium-brown
> skin, expressive dark eyebrows, dark brown eyes; white shayla fully covering
> her hair, white long-sleeved blouse under a grey pinafore school dress.

Expressions: neutral · smile · talk · confused (marker cap) · oops (hand to cheek) · proud.
Sheet: `sheets/S-MAT-A.png`.

### Next (same method)
- **Maths students:** S-MAT-B Dana, S-MAT-C Shaikha, S-MAT-D Meera.
- **Teachers:** T1 Mr. Omar, T2 Ms. Emma, T4 Ms. Mariam, T5 Mr. Khalid, T6 Mr. Ahmed.
- **Students:** all 4 per class.

Descriptor blocks are in CHARACTER_BIBLE.md §3. Use those exact blocks, and
pending Alef's answers apply Layla's cultural defaults.

## Animation frames, Maths (2026-12-06)
Painted on Gemini "Deeper analysis" (Neon), about 40 s each, no stall this time.
- **Attach the base again first.** A long chat drifts and "go back to the first image" drops characters
  (Dana vanished twice). Attach `s0-base` to the prompt, then chain "Edit this last image" from there.
- **Count the cast in the prompt:** "exactly six girls, all six stay where they are", named by seat.
- **Say the small whiteboard is clean white**, or it gains scribbles.
- **Match levels after painting.** Gemini darkens every output by about 6%, even from the base. Fit a
  per-channel gain and offset on the unchanged ceiling and floor strips so each frame matches `s0-base`.
- **State depth and size** ("same depth and size as in the attached image", "feet just below the board"),
  or Ms. Sara drifts toward the camera.
- Frames approved by the art director (third pass, 2026-12-06), play order s0 → s12 → s13 → s14 → s15 → s16 → s17:
  `s12-sara-walks` (turns and steps to the board), `s13-sara-writes-a` (at the board, marker on it),
  `s14-sara-writes-b` (looks back smiling, Alya writing), `s15-sara-comes-back` (facing us, walking to Alya,
  teal stylus), `s16-sara-kneels-alya` (crouches by Alya, points at her board), `s17-alya-gets-it`
  (Alya beams, Shaikha's hand up).
- Known gap: between s14 and s15 she travels from the wall to mid-room in one frame. Cover it with a camera
  move and a slower cross-fade, or paint one more halfway frame.

## v2 style: Venba-inspired bold graphic (2026-12-06)
Kandil chose this over five tested styles. Recipe that worked on Gemini:
- **Style block:** bold graphic illustration, confident flat shapes with no outlines, saturated warm palette (turmeric, coral, terracotta, deep teal, plum, lilac walls), simplified faces with big eyes and strong eyebrows, hard-edged window light, subtle grain.
- **New composition needs a new picture.** "Edit" keeps the old camera. Attach a style reference and say "create a completely NEW picture".
- **Hair:** say "a snug white under-cap covers the forehead down to just above the eyebrows; no hair visible; eyebrows stay visible". Without it a dark arc appears.
- **Never write "olive" for skin** (it paints green). Use "light warm beige-tan". Restate every girl's skin tone in every wide edit, or tones drift.
- **Say Ms. Sara's shayla is black** whenever the prompt mentions white shaylas, or hers turns white.
- **Uniform:** restate "dark grey pinafore over the white blouse" in close-up edits, or it vanishes.
- **Nothing at a child's mouth.** A marker near the lips reads as a cigarette at phone size.
- **Pairs:** paint "before", fix it, then make "after" by editing that exact image ("same head position and size, change only expression and hands").
- Every shot goes to the art director before it is pushed.
