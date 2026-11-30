#!/usr/bin/env node
/**
 * Alef Classroom Quest: Nano Banana Pro prompt builder.
 * Writes, next to this script's parent folder:
 *   prompts/descriptors.json : the fixed descriptor block per character (CHARACTER_BIBLE)
 *   prompts/prompts.jsonl    : one job per line: { id, out, aspect, size, seed, refs[], prompt }
 *   prompts/SUMMARY.md       : counts per category
 * Prompts are assembled from fixed blocks only, so they never drift. Run:
 *   node docs/quest/art/tools/build-prompts.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'prompts');
mkdirSync(OUT, { recursive: true });

// ---------------------------------------------------------------- fixed blocks
const STYLE = 'STYLE: premium painted storybook illustration for a mobile game; soft gouache-and-digital painting with visible but fine brush texture; warm natural morning light from tall windows, gentle rim light, soft ambient occlusion; clean readable shapes, slightly stylised proportions, expressive but not cartoonish faces; calm palette of warm whites, soft lilac (#f2eefa) and pale sky blue (#e9f1fc) walls and shadows, with small accents of deep purple (#4b2e83) and teal (#008c8a) in decor only; modern UAE government school, Abu Dhabi, contemporary furniture, interactive board, tablets.';
const NO = 'AVOID: any text, letters, numbers, words, logos, signage, watermarks, captions or UI anywhere in the image (boards, books, screens, badges and posters are blank or show simple shapes only); no real people, no portraits of leaders, no religious calligraphy; no anime eyes, no 3D render look, no photorealism; no extra fingers, no distorted hands; no mascots or cartoon creatures.';
const MODEST = 'Modest dress with long sleeves; nothing tight.';
const CLASS_RULE = (boys) => boys
  ? 'Single-gender boys\' class: every student is a boy in a plain white long-sleeved kandura; no girls in the room.'
  : 'Single-gender girls\' class: every student is a girl wearing a white shayla fully covering the hair, a white long-sleeved blouse and a long grey pinafore school dress; no boys in the room.';
const CHROMA = (c) => `Isolated on a perfectly flat, solid ${c} background with no gradient, no shadow on the background, no floor; even studio lighting matching the painted style; generous empty space between items.`;
const GREEN = '#00FF00 chroma-green', MAGENTA = '#FF00FF chroma-magenta';

// ---------------------------------------------------------------- characters (CHARACTER_BIBLE §2–3)
const T = {
  omar: { id: 'T1-OMAR', seed: 410101, chroma: GREEN, block: "Mr. Omar, an Emirati male science teacher in his early 30s, tall and slim-athletic with upright eager posture; oval face, short neat black beard and moustache, warm brown eyes, thick straight black eyebrows, friendly open smile; wearing a crisp white long-sleeved kandura with a short collar tassel, a white ghutra folded back loosely over both shoulders with a black agal, brown leather sandals; teal lanyard with a blank white ID card; slim dark-grey tablet in a teal sleeve." },
  emma: { id: 'T2-EMMA', seed: 410202, chroma: GREEN, block: "Ms. Emma, a British expatriate female English teacher in her late 20s, medium height and slender with relaxed posture; heart-shaped face, light skin with light freckles across the nose, green-grey eyes, soft arched eyebrows, round tortoiseshell glasses, gentle closed-mouth smile; auburn hair in a low neat bun; wearing a modest dusty-blue long-sleeved ankle-length dress and a long open charcoal cardigan, flat navy shoes; teal lanyard with a blank card; holding a paperback with a plain cream cover against her chest." },
  sara: { id: 'T3-SARA', seed: 410303, chroma: GREEN, block: "Ms. Sara, an Emirati female mathematics teacher around 30, medium height and average build with poised posture; soft oval face, light-olive skin, dark brown almond-shaped eyes, defined eyebrows, warm confident smile with a small dimple on the left cheek; wearing a flowing black abaya with subtle deep-purple embroidery on the cuffs and front placket, a black shayla wrapped neatly with a thin deep-purple underscarf edge visible at the forehead, black flat shoes; deep-purple lanyard with a blank card; white tablet in a purple sleeve in her left arm, teal stylus in her right hand." },
  mariam: { id: 'T4-MARIAM', seed: 410404, chroma: GREEN, block: "Ms. Mariam, an Emirati female Arabic-language teacher in her early 40s, medium-short height with a fuller build and steady composed posture; round face, medium-brown skin, kind dark eyes with smile lines, gently arched eyebrows, thin gold-rimmed rectangular glasses; wearing a black abaya with a fine plum piped edge, a black shayla with a plum underscarf edge at the forehead, black low heels; plum lanyard with a blank card; a plain plum reading folder in her left hand and a small olive-wood pointer in her right." },
  khalid: { id: 'T5-KHALID', seed: 410505, chroma: GREEN, block: "Mr. Khalid, an Emirati male social-studies teacher in his mid 40s, broad-shouldered, medium height, grounded stance; square face, medium-brown sun-warmed skin, full neatly trimmed black beard with a little grey at the chin, deep-set brown eyes with laugh lines; wearing a white long-sleeved kandura and a white ghutra wrapped around the head in a neat hamdania style without an agal, brown leather sandals; desert-gold lanyard with a blank card; a rolled plain paper map under his left arm." },
  ahmed: { id: 'T6-AHMED', seed: 410606, chroma: MAGENTA, block: "Mr. Ahmed, an Emirati male Islamic-education teacher in his late 30s, medium height and lean with calm attentive posture; long oval face, light-brown skin, neat short black beard, soft brown eyes, calm warm expression; wearing a white long-sleeved kandura, a white ghutra worn straight with a black agal, black sandals; deep-green lanyard with a blank card; a plain green-covered notebook in his left hand." },
};
const BOY = (name, age, g, face, extra, pc) => `${name}, a ${age}-year-old Emirati schoolboy in Grade ${g}; ${face}; wearing a plain white long-sleeved kandura${extra}; a ${pc} pencil case.`;
const GIRL = (name, face, extra, pc) => `${name}, a 12-year-old Emirati schoolgirl in Grade 7; ${face}; wearing a white shayla fully covering her hair, a white long-sleeved blouse under a long grey pinafore school dress, black school shoes${extra}; a ${pc}.`;
const S = {
  science: { teacher: 'omar', boys: true, students: [
    ['S-SCI-A', 'Saeed', 420111, BOY('Saeed', 13, 8, 'round face, light-olive skin, short curly black hair, big expressive eyebrows, slightly chubby, gap-toothed grin', ', no headwear', 'orange')],
    ['S-SCI-B', 'Rashid', 420112, BOY('Rashid', 13, 8, 'narrow face, medium-brown skin, straight black hair with a side part, thin rectangular black glasses, slim build', ', no headwear', 'blue')],
    ['S-SCI-C', 'Hamdan', 420113, BOY('Hamdan', 14, 8, 'long face, light-brown skin, alert dark eyes, the tallest of his friends', ' and a white ghutra tucked in a neat school style without an agal', 'green')],
    ['S-SCI-D', 'Yousef', 420114, BOY('Yousef', 13, 8, 'small build, round cheeks, warm brown skin, buzz-cut black hair', ', no headwear', 'grey')] ] },
  english: { teacher: 'emma', students: [
    ['S-ENG-A', 'Latifa', 420211, GIRL('Latifa', 'oval face, light-olive skin, wide dark eager eyes', '', 'pink pencil case')],
    ['S-ENG-B', 'Reem', 420212, GIRL('Reem', 'heart-shaped face, medium-brown skin, small round gold-rimmed glasses, shy half-smile', '', 'yellow pencil case')],
    ['S-ENG-C', 'Maitha', 420213, GIRL('Maitha', 'long face, light skin, confident eyebrows, sits very upright', '', 'green pencil case and an open book with blank pages')],
    ['S-ENG-D', 'Shamma', 420214, GIRL('Shamma', 'round face, warm brown skin, dimples', '', 'grey pencil case')] ] },
  math: { teacher: 'sara', students: [
    ['S-MAT-A', 'Alya', 420311, GIRL('Alya', 'round face, medium-brown skin, expressive dark eyebrows, dark brown eyes, often holding a marker cap between her teeth', '', 'small blank mini-whiteboard with an orange rim')],
    ['S-MAT-B', 'Dana', 420312, GIRL('Dana', 'oval face, light-olive skin, calm eyes, small silver stud earrings', '', 'small blank mini-whiteboard with a blue rim')],
    ['S-MAT-C', 'Shaikha', 420313, GIRL('Shaikha', 'narrow face, light-brown skin, thin black glasses, quick smile', '', 'small blank mini-whiteboard with a green rim')],
    ['S-MAT-D', 'Meera', 420314, GIRL('Meera', 'round face, warm brown skin, sleepy-calm eyes', '', 'small blank mini-whiteboard with a grey rim')] ] },
  arabic: { teacher: 'mariam', students: [
    ['S-ARA-A', 'Moza', 420411, GIRL('Moza', 'oval face, medium-brown skin, bright eyes, animated hands', '', 'red pencil case')],
    ['S-ARA-B', 'Amna', 420412, GIRL('Amna', 'heart-shaped face, light-olive skin, thoughtful look, pencil touching her lips', '', 'blue pencil case')],
    ['S-ARA-C', 'Hind', 420413, GIRL('Hind', 'long face, light skin, round tortoiseshell glasses', '', 'green pencil case')],
    ['S-ARA-D', 'Salama', 420414, GIRL('Salama', 'round face, warm brown skin, light freckles', '', 'grey pencil case')] ] },
  social: { teacher: 'khalid', boys: true, students: [
    ['S-SOC-A', 'Sultan', 420511, BOY('Sultan', 12, 7, 'square face, medium-brown skin, short wavy black hair, confident grin', ', no headwear', 'orange')],
    ['S-SOC-B', 'Obaid', 420512, BOY('Obaid', 12, 7, 'oval face, light-brown skin, small and careful, neat side-parted hair', ', no headwear', 'blue')],
    ['S-SOC-C', 'Faisal', 420513, BOY('Faisal', 13, 7, 'long face, light-olive skin, keen eyes', ' and a white ghutra tucked in a neat school style without an agal', 'green')],
    ['S-SOC-D', 'Humaid', 420514, BOY('Humaid', 12, 7, 'round face, warm brown skin, buzz-cut black hair, big smile', ', no headwear', 'grey')] ] },
  islamic: { teacher: 'ahmed', boys: true, students: [
    ['S-ISL-A', 'Majid', 420611, BOY('Majid', 12, 7, 'oval face, light-olive skin, curly black hair, restless energy', ', no headwear', 'red')],
    ['S-ISL-B', 'Ali', 420612, BOY('Ali', 12, 7, 'round face, medium-brown skin, gentle eyes, tidy short hair', ', no headwear', 'blue')],
    ['S-ISL-C', 'Hamad', 420613, BOY('Hamad', 13, 7, 'long face, light-brown skin, thoughtful expression', ' and a white ghutra tucked in a neat school style without an agal', 'green')],
    ['S-ISL-D', 'Abdulla', 420614, BOY('Abdulla', 12, 7, 'small build, round face, warm brown skin, buzz-cut black hair', ', no headwear', 'grey')] ] },
};

// ---------------------------------------------------------------- per-subject set dressing (no text anywhere)
const ROOM = {
  science: 'a Grade 8 boys\' science classroom with a demonstration bench at the front, a short wooden ramp and a small red toy car with a pale wooden cube on its roof on the bench, a blank interactive board, wall posters with simple motion-arrow diagrams and no text, a few potted plants by the windows',
  english: 'a Grade 7 girls\' English classroom with a cosy reading corner, low bookshelves of books with plain coloured spines, a blank interactive board, soft sky-blue accent wall, wall posters of simple open-book and speech-mark shapes with no text',
  math: 'a Grade 7 girls\' mathematics classroom with small mini-whiteboards with coloured rims on the desks, a blank interactive board, a wall poster of a simple balance scale shape with no text, geometric shape mobiles hanging near the windows',
  arabic: 'a Grade 7 girls\' Arabic-language classroom with a reading corner and floor cushions, low bookshelves of books with plain plum and cream spines, a blank interactive board, a painted wall mural of a stylised green tree with no text, a reed-pen motif in the decor',
  social: 'a Grade 7 boys\' social-studies classroom with a large painted wall map of coastlines and dunes with no labels or text, a globe on the teacher\'s desk, a blank interactive board, framed landscape paintings of a coastal city and a desert with no text',
  islamic: 'a Grade 7 boys\' Islamic-education classroom with soft geometric eight-point-star pattern panels on one wall (pattern only, no calligraphy, no text), low bookshelves of books with plain green and cream spines, a blank interactive board, a calm uncluttered layout',
};
const UI_SPACE = 'Composition for a 9:16-style phone game screen: keep the top 18% calm (ceiling and upper wall, no faces) for a translucent HUD, and keep the bottom 40% visually quiet (floor, desk tops, soft focus) because a UI sheet will cover it; the subject of interest sits between 20% and 58% of the image height.';
const STAGE_NOTE = 'the three front-row hero desks (left, centre, right of the middle ground) have tablets on them but the chairs are EMPTY, because animated characters will be composited there; only quiet background students sit further back, softly out of focus';

const PLATES = [
  ['P0-hero', '4K', 'Hero plate. Eye-level view from the back third of the room looking towards the blank interactive board, the teacher\'s spot beside the board left EMPTY (the teacher is animated and composited), ' + STAGE_NOTE],
  ['P1-wide', '2K', 'Wide establishing shot from just inside the classroom door, the door half-open on the near side, a clear walking path from the door to the board (the teacher walks in here, composited), ' + STAGE_NOTE],
  ['P2-board', '2K', 'Medium shot of the front of the room: the blank interactive board fills the upper-centre, an empty standing space on the right of the board for the teacher (composited), the edge of the teacher\'s desk in the foreground'],
  ['P3-desks', '2K', 'Medium shot of the three front-row hero desks from the teacher\'s side, tablets and pencil cases on the desks, chairs EMPTY for composited students, soft background of the rest of the class'],
  ['P4-ots', '2K', 'Over-the-shoulder view from behind the teacher\'s right shoulder looking at the class (the teacher\'s shoulder and the side of the head are large, soft and out of focus in the left foreground; use the teacher descriptor for that shoulder), the class in the middle ground with the three hero chairs EMPTY'],
  ['P5-evidence', '2K', 'Close, slightly top-down view of a student desk surface with the subject\'s evidence props, all writing surfaces BLANK so text can be overlaid later, shallow depth of field'],
  ['P6-groups', '2K', 'Elevated three-quarter view of the room rearranged into three separate table groups (left, centre, right) with clear space between them, chairs EMPTY at each group, tablets on the tables'],
];
const EVIDENCE = {
  science: 'the red toy car with the pale wooden cube on its roof, the cube slid forward off the roof after a sudden stop, a short wooden ramp, a stopwatch',
  english: 'two tablets showing a blank page layout, a printed passage sheet with only grey lines instead of words, a pencil and a highlighter',
  math: 'four mini-whiteboards with orange, blue, green and grey rims, all blank, dry-erase markers with caps',
  arabic: 'a tablet showing a blank page layout, a printed sheet with only grey lines instead of words, a plum folder and a pencil',
  social: 'a tablet showing two blank picture frames, a small globe, a rolled plain map tied with string',
  islamic: 'a plain green notebook open to blank lined pages, a tablet with a blank screen, a pencil',
};
// cinematic key frames (storyboard frames 3, 5, 6, 7, 8, 9, 11, 12), characters painted in
const FRAMES = [
  ['F03e', 'Storyboard frame 3, effective consequence: close shot of {A}, {B} and {C} at their desks looking up at the board, attentive and engaged, small smiles, {B} nodding, warm brighter light washing over them', ['A', 'B', 'C']],
  ['F03l', 'Storyboard frame 3, less-effective consequence: close shot of {A} raising a hand with a puzzled expression, brows knitted, head tilted, {B} glancing over unsure, slightly cooler and dimmer light (still bright and friendly, never dark)', ['A', 'B']],
  ['F05', 'Storyboard frame 5, evidence emerges: close-up of {A} and {B} showing their work ({EVID}); expressions differ, {A} confident, {B} thoughtful; all writing surfaces blank for overlay', ['A', 'B']],
  ['F06', 'Storyboard frame 6, the teacher considers the evidence: close portrait of {T} with a hand to the chin, thoughtful, eyes slightly up and to the side, the blank board softly out of focus behind', ['T']],
  ['F07', 'Storyboard frame 7, conflicting answers: two-shot of {A} and {B} side by side at their desks presenting different answers to the teacher, {A} eager, {B} hesitant, writing surfaces blank', ['A', 'B']],
  ['F08', 'Storyboard frame 8, reveal the thinking: over the teacher\'s shoulder (soft, foreground left) {A} explains with an open hand gesture, mid-sentence, an "aha" dawning on the face, {C} listening behind', ['A', 'C', 'T']],
  ['F09', 'Storyboard frame 9, instructional move: medium-close shot of {T} at the blank interactive board, pointing at the board with the right hand, explaining warmly; the board surface is blank for overlay', ['T']],
  ['F11', 'Storyboard frame 11, different paths: a vertical triptych in ONE image, three tall panels separated by thin white gutters: left panel {A} with a small support group working on a tablet with the teacher crouched beside them; centre panel {B} with classmates on a whole-class activity; right panel {C} with a partner on a more challenging tablet task; same classroom and light in all three', ['A', 'B', 'C', 'T']],
  ['F12', 'Storyboard frame 12, mission complete: heroic slightly low-angle portrait of {T} standing at the front of the class, proud warm smile, holding their signature item, the class softly behind; keep the top 30% calm wall for a title and the bottom 45% soft because a results card overlaps it', ['T']],
];

// ---------------------------------------------------------------- assemble
const jobs = [];
const job = (o) => jobs.push(o);
const tRef = (t) => `public/quest/art/characters/${T[t].id}/turnaround.png`;
const sRef = (id) => `public/quest/art/characters/${id}/turnaround.png`;
const STYLE_REF = ['public/quest/art/style/K1-classroom.jpg'];

// K: style keys
job({ id: 'K1-classroom', cat: 'style', out: 'public/quest/art/style/K1-classroom.jpg', aspect: '3:4', size: '2K', seed: 400001, refs: [],
  prompt: `${STYLE}\nSCENE: a bright empty modern UAE government-school classroom in the morning, rows of light-wood desks with tablets, a large blank interactive board, tall windows with palms and a pale sky outside, lilac and sky-blue walls with small purple and teal accents. No people. This image is the style key for the whole game.\n${UI_SPACE}\n${NO}` });
job({ id: 'K2-courtyard', cat: 'style', out: 'public/quest/art/style/K2-courtyard.jpg', aspect: '3:4', size: '2K', seed: 400002, refs: ['public/quest/art/style/K1-classroom.jpg'],
  prompt: `${STYLE}\nSCENE: a shaded courtyard of a modern Abu Dhabi school in the morning: low cream buildings with arcades, shade sails, date palms, a few students far away walking to class. Match the painting style and light of the reference image exactly.\n${NO}` });

// campus
job({ id: 'C0-hub', cat: 'campus', out: 'public/quest/art/campus/hub.jpg', aspect: '3:4', size: '4K', seed: 400010, refs: ['public/quest/art/style/K2-courtyard.jpg'],
  prompt: `${STYLE}\nSCENE: an elevated three-quarter bird's-eye view of a modern UAE school courtyard at morning, a central shaded garden with date palms and a small fountain, and SIX classroom doors arranged around it so each is clearly visible and separated: each door has a coloured awning or frame in one accent: teal, sky blue, deep purple, plum, desert gold and deep green (no text, no signs). Paths lead from the bottom centre to every door. Keep the top 15% open sky and the bottom 25% calm paving for UI.\n${NO}` });
job({ id: 'C1-hub-back', cat: 'campus', out: 'public/quest/art/campus/hub-back.jpg', aspect: '3:4', size: '2K', seed: 400011, refs: ['public/quest/art/campus/hub.jpg'],
  prompt: `${STYLE}\nSCENE: parallax BACK layer for the courtyard: soft morning sky with light haze and a distant generic modern city skyline silhouette (no recognisable landmarks), painted to sit behind the reference image. No foreground objects.\n${NO}` });
job({ id: 'C2-hub-front', cat: 'campus', out: 'public/quest/art/campus/hub-front.png', aspect: '3:4', size: '2K', seed: 400012, refs: ['public/quest/art/campus/hub.jpg'],
  prompt: `${STYLE}\nSCENE: parallax FRONT layer only: overhanging date-palm fronds entering from the top-left and top-right corners and the edge of a shade sail across the top, nothing else. ${CHROMA(GREEN)}\n${NO}` });

// props
job({ id: 'X1-props', cat: 'props', out: 'public/quest/art/props/props-sheet.png', aspect: '4:3', size: '4K', seed: 400020, refs: STYLE_REF,
  prompt: `${STYLE}\nSHEET of separate props, evenly spaced in a grid, each fully visible: a small red toy car with a pale wooden cube on its roof; four mini-whiteboards with orange, blue, green and grey rims (blank); a rolled plain paper map tied with string; a paperback with a plain cream cover; a plain plum reading folder; a plain green notebook; a white tablet in a purple sleeve; a dark-grey tablet in a teal sleeve; a small olive-wood pointer; a teal stylus; a small globe. ${CHROMA(MAGENTA)}\n${NO}` });

// characters
const SHEET_TURN = (block) => `CHARACTER TURNAROUND SHEET of ONE person: ${block}\nFour full-body views side by side at the same scale and height: front, three-quarter front, side profile, back; neutral standing pose, arms relaxed, neutral friendly expression; plus three head close-ups along the bottom: neutral, warm smile, thoughtful. ${MODEST} ${CHROMA('#F2EEFA light-lilac')}`;
const SHEET_BODY = (block, chroma, seated) => `RIGGING PARTS SHEET for 2D cut-out animation of ONE person: ${block}\nPaint each body part SEPARATELY, front three-quarter view, all at the same scale, laid out in a tidy grid with clear gaps, nothing overlapping: head with neck stub and a neutral expression, ${seated ? 'torso seated at a desk height (cut at the waist, desk not included)' : 'torso with the garment down to the hem as one piece (abaya or kandura skirt), feet in two walking positions as separate pieces'}, left upper arm, left forearm, right upper arm, right forearm (sleeves included), and hands as separate pieces: right hand open palm, right hand pointing index finger, right hand raised (as when asking), left hand relaxed, left hand holding the signature item. Every part has an extra 15% of overlapping material at each joint with rounded joint ends so the pieces can rotate without gaps. Consistent lighting from the upper left on every part. ${MODEST} ${CHROMA(chroma)}`;
const SHEET_FACE = (block, chroma) => `FACIAL RIG SHEET for 2D animation of ONE person: ${block}\nPaint separately, at the same scale, in a tidy grid with gaps: the face base with NO eyes, NO eyebrows and NO mouth (skin, nose, cheeks, glasses if any, headwear); pairs of eyes as single pieces: open, half-closed, closed, looking left, looking right, looking up; eyebrow pairs: neutral, raised, knitted (confused); mouths: rest, open A/E, round O, closed M/B/P, F/V, warm smile, small "hmm". ${CHROMA(chroma)}`;
for (const [k, t] of Object.entries(T)) {
  job({ id: `${t.id}-turn`, cat: 'turnaround', out: `public/quest/art/characters/${t.id}/turnaround.png`, aspect: '16:9', size: '4K', seed: t.seed, refs: STYLE_REF, prompt: `${STYLE}\n${SHEET_TURN(t.block)}\n${NO}` });
  job({ id: `${t.id}-body`, cat: 'rig', out: `public/quest/art/parts/${t.id}/body.png`, aspect: '4:3', size: '4K', seed: t.seed + 1, refs: [tRef(k)], prompt: `${STYLE}\n${SHEET_BODY(t.block, t.chroma, false)}\nMatch the reference turnaround exactly (face, garment, colours, proportions).\n${NO}` });
  job({ id: `${t.id}-face`, cat: 'rig', out: `public/quest/art/parts/${t.id}/face.png`, aspect: '4:3', size: '4K', seed: t.seed + 2, refs: [tRef(k)], prompt: `${STYLE}\n${SHEET_FACE(t.block, t.chroma)}\nMatch the reference turnaround exactly.\n${NO}` });
}
const descriptors = Object.fromEntries(Object.values(T).map((t) => [t.id, t.block]));
for (const [subj, s] of Object.entries(S)) {
  for (const [id, name, seed, block] of s.students) {
    descriptors[id] = block;
    const chroma = /green/.test(block) ? MAGENTA : GREEN;
    if (id.endsWith('-D')) {
      job({ id: `${id}-bust`, cat: 'rig', out: `public/quest/art/parts/${id}/bust.png`, aspect: '4:3', size: '2K', seed, refs: STYLE_REF,
        prompt: `${STYLE}\nBUST RIG SHEET for a background character: ${block}\nSeparately, same scale, tidy grid: head and shoulders seated (front three-quarter), eyes open as one piece, eyes closed as one piece, mouth rest, mouth smile, eyebrows neutral, eyebrows knitted. ${MODEST} ${CHROMA(chroma)}\n${NO}` });
      continue;
    }
    job({ id: `${id}-turn`, cat: 'turnaround', out: `public/quest/art/characters/${id}/turnaround.png`, aspect: '16:9', size: '2K', seed, refs: STYLE_REF, prompt: `${STYLE}\n${SHEET_TURN(block)}\n${NO}` });
    job({ id: `${id}-rig`, cat: 'rig', out: `public/quest/art/parts/${id}/rig.png`, aspect: '4:3', size: '4K', seed: seed + 1, refs: [sRef(id)],
      prompt: `${STYLE}\n${SHEET_BODY(block, chroma, true)}\nALSO on the same sheet, separately: eyes open, eyes half, eyes closed, eyes looking up (each pair as one piece), eyebrows neutral, raised, knitted, mouths rest, open, O, smile, "hmm".\nMatch the reference turnaround exactly.\n${NO}` });
  }
  // plates
  const tb = T[s.teacher];
  for (const [pid, size, shot] of PLATES) {
    const shotTxt = shot.replace('use the teacher descriptor for that shoulder', `the shoulder belongs to: ${tb.block}`) + (pid === 'P5-evidence' ? `: ${EVIDENCE[subj]}` : '');
    job({ id: `${subj}-${pid}`, cat: 'plate', out: `public/quest/art/plates/${subj}/${pid}.jpg`, aspect: '3:4', size, seed: 430000 + PLATES.findIndex((p) => p[0] === pid) + 100 * Object.keys(S).indexOf(subj),
      refs: ['public/quest/art/style/K1-classroom.jpg', ...(pid === 'P0-hero' ? [] : [`public/quest/art/plates/${subj}/P0-hero.jpg`]), ...(pid === 'P4-ots' ? [tRef(s.teacher)] : [])],
      prompt: `${STYLE}\nROOM: ${ROOM[subj]}.\nSHOT: ${shotTxt}.\n${pid === 'P0-hero' ? UI_SPACE : 'Same room, same light and same decor as the reference hero plate.'}\n${CLASS_RULE(!!s.boys)}\n${NO}` });
  }
  // cinematic frames
  const st = Object.fromEntries(s.students.map(([id, name, seed, block]) => [id.slice(-1), { id, name, block }]));
  for (const [fid, shot, cast] of FRAMES) {
    const who = { T: tb.block.split(',')[0], A: st.A.name, B: st.B.name, C: st.C.name };
    const text = shot.replace(/\{([TABC])\}/g, (_, k) => who[k]).replace('{EVID}', EVIDENCE[subj]);
    const castBlocks = cast.map((k) => (k === 'T' ? `[${tb.id}] ${tb.block}` : `[${st[k].id}] ${st[k].block}`)).join('\n');
    job({ id: `${subj}-${fid}`, cat: 'frame', out: `public/quest/art/frames/${subj}/${fid}.jpg`, aspect: '3:4', size: '2K', seed: 440000 + 100 * Object.keys(S).indexOf(subj) + FRAMES.findIndex((f) => f[0] === fid),
      refs: [`public/quest/art/plates/${subj}/P0-hero.jpg`, ...cast.map((k) => (k === 'T' ? tRef(s.teacher) : sRef(st[k].id)))],
      prompt: `${STYLE}\nROOM: ${ROOM[subj]} (match the reference plate exactly).\nCAST (match each reference turnaround exactly, same faces and clothes):\n${castBlocks}\nSHOT: ${text}.\n${CLASS_RULE(!!s.boys)}\n${NO}` });
  }
}

// alt variant pre-written for Q-04 (not counted in the base run)
const EMMA_ALT = T.emma.block.replace('auburn hair in a low neat bun; ', '').replace('wearing a modest', 'wearing a soft grey hijab fully covering her hair and a modest');

writeFileSync(join(OUT, 'descriptors.json'), JSON.stringify({ ...descriptors, 'T2-EMMA-ALT (Q-04)': EMMA_ALT, STYLE, NO, MODEST, CLASS_RULE_BOYS: CLASS_RULE(true), CLASS_RULE_GIRLS: CLASS_RULE(false) }, null, 2) + '\n');
writeFileSync(join(OUT, 'prompts.jsonl'), jobs.map((j) => JSON.stringify(j)).join('\n') + '\n');
const by = {};
for (const j of jobs) by[j.cat] = (by[j.cat] || 0) + 1;
const sizes = {};
for (const j of jobs) sizes[j.size] = (sizes[j.size] || 0) + 1;
const RETRY = { style: 0.5, campus: 0.34, props: 1, turnaround: 0.3, rig: 0.3, plate: 0.15, frame: 0.15 };
const retries = Object.fromEntries(Object.entries(by).map(([k, n]) => [k, Math.round(n * (RETRY[k] ?? 0.2))]));
const total = jobs.length, totalRetries = Object.values(retries).reduce((a, b) => a + b, 0);
const md = ['# Prompt run summary (generated)', '', `Generated by \`tools/build-prompts.mjs\`. ${total} first-pass jobs, ${totalRetries} planned retries, **${total + totalRetries} images** in total.`, '',
  '| Category | First pass | Planned retries |', '|---|---:|---:|', ...Object.keys(by).map((k) => `| ${k} | ${by[k]} | ${retries[k]} |`), `| **Total** | **${total}** | **${totalRetries}** |`, '',
  '| Output size | Jobs |', '|---|---:|', ...Object.keys(sizes).map((k) => `| ${k} | ${sizes[k]} |`), ''].join('\n');
writeFileSync(join(OUT, 'SUMMARY.md'), md);
console.log(md);
