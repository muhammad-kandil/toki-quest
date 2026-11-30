# Alef Classroom Quest: character bible

*Layla, art director, Toki Studio · 30 Nov 2026 · branch `quest-art`*

There are six teachers and six classes, with four recurring students per class. Each character has a **fixed descriptor block** that is pasted verbatim into every Nano Banana Pro prompt that includes them (see [ART_BRIEF.md](ART_BRIEF.md) §2), along with their turnaround as a reference image and their seed. Nothing in a block is paraphrased between prompts.

The setting is a modern UAE government school in Abu Dhabi, *Cycle 2* (Grades 5–8), on a weekday morning. The classrooms are bright and contemporary: an interactive board, students' tablets, white walls with soft purple and teal accents, tall windows and palms outside. They are not a copy of any real school, and they show no real people, no logos, and no portraits of leaders (Q-08).

> **Default casting decision (pending Alef, Q-01):** Grade 7–8 classes in UAE public schools are normally single-gender. I cast each class to match its teacher's gender:
> - **Girls' classes:** Ms. Emma, Ms. Sara, Ms. Mariam.
> - **Boys' classes:** Mr. Omar, Mr. Khalid, Mr. Ahmed.
>
> The storyboard shows a mixed class. If Alef prefers that, only the student casts change. The teachers and plates stay.

---

## 1. Global rules (every character)

- **Style.** The same painted storybook as the plates: soft gouache-and-digital painting, warm window light, gentle rim light, clean readable shapes, slightly stylised proportions (head ≈ 1/6.5 of height for adults, 1/6 for students). Faces are expressive but not cartoonish. There are no anime eyes and no 3D render look.
- **Modesty.** Long sleeves for everyone. Ankle-length clothes for female teachers and girls. Hair fully covered under the shayla for girls and under the shayla/hijab for female teachers. No tight clothing.
- **Hands.** Natural and five-fingered. Teachers point and hand over items with the **right hand** (motion rule, see MOTION_SPEC §6).
- **Colour discipline.** Students never wear brand purple or teal on clothing. Brand colour on people is limited to teachers' lanyards, tablet sleeves and one small accessory. This keeps UI colour meaningful (STYLE_GUIDE rule 4).
- **No text** on clothes, lanyards, badges, books or boards. Badges are blank cards. Text is UI.
- **Skin tones** are a warm Gulf range, from light olive to medium brown, varied across each class. Eyes are dark brown or hazel.
- **Age read.**
  - Grade 7 students read as 12–13: rounder faces, some still small, not teenagers in adult proportions.
  - Grade 8 (Science) reads as 13–14.

---

## 2. Teachers

Each teacher gets a full turnaround (front, ¾, side, back), a layered rig sheet, and an expression sheet (neutral, warm smile, thinking/hand-to-chin, pointing, concerned-kind, proud). Height references are relative to the board top (the board is 120 cm wide).

### T1 · Mr. Omar · Science, Grade 8 · seed `410101`

| | |
|---|---|
| Role | Energetic demonstrator. Enters carrying a **toy car with a small wooden block on top** (doc). |
| Age / build | Early 30s, tall, slim-athletic, upright and eager posture |
| Face | Oval face, short neat black beard and moustache, warm brown eyes, thick straight brows, friendly open smile |
| Dress | White kandura (long-sleeved, collar with a short tarboosh tassel), white ghutra worn loosely folded back over the shoulders, black agal. Brown leather sandals (*na'al*). |
| Accessories | Teal lanyard with a blank white ID card, slim dark-grey tablet in a teal sleeve. In mission: the toy car (red body, black wheels) with a pale wooden cube on its roof. |
| Silhouette cue | Ghutra tails thrown back, toy car held forward in the right hand |
| Palette | Kandura #F7F7F4, shadows #D8D6E3, ghutra #FFFFFF, agal #1B1B1F, lanyard #008C8A |

```
[T1-OMAR] Mr. Omar, an Emirati male science teacher in his early 30s, tall and slim-athletic with upright eager posture; oval face, short neat black beard and moustache, warm brown eyes, thick straight black eyebrows, friendly open smile; wearing a crisp white long-sleeved kandura with a short collar tassel, a white ghutra folded back loosely over both shoulders with a black agal, brown leather sandals; teal lanyard with a blank white ID card; slim dark-grey tablet in a teal sleeve.
```

### T2 · Ms. Emma · English, Grade 7 · seed `410202`

| | |
|---|---|
| Role | Calm, curious reader. Holds a printed passage, and leans in to listen. |
| Age / build | Late 20s, medium height, slender, relaxed posture |
| Face | Heart-shaped face, light skin with freckles across the nose, green-grey eyes, soft arched brows, round tortoiseshell glasses, gentle closed-mouth smile |
| Dress | **Expatriate teacher (Q-04):** a dusty-blue long-sleeved ankle-length dress with a long open charcoal cardigan, and flat navy shoes. Hair: auburn, in a low neat bun (uncovered, pending Q-04). |
| Accessories | Teal lanyard with a blank card, a paperback with a plain cream cover held against her chest, a slim watch |
| Silhouette cue | Long cardigan, book at the chest, glasses |
| Palette | Dress #8FA6C6, cardigan #3C3F4A, hair #8A4B2A |

```
[T2-EMMA] Ms. Emma, a British expatriate female English teacher in her late 20s, medium height and slender with relaxed posture; heart-shaped face, light skin with light freckles across the nose, green-grey eyes, soft arched eyebrows, round tortoiseshell glasses, gentle closed-mouth smile; auburn hair in a low neat bun; wearing a modest dusty-blue long-sleeved ankle-length dress and a long open charcoal cardigan, flat navy shoes; teal lanyard with a blank card; holding a paperback with a plain cream cover against her chest.
```

### T3 · Ms. Sara · Mathematics, Grade 7 · seed `410303`

| | |
|---|---|
| Role | The storyboard's lead. A warm, precise questioner who models at the board. |
| Age / build | Around 30, medium height, average build, poised |
| Face | Soft oval face, light-olive skin, dark brown almond eyes, defined brows, warm confident smile, small dimple on the left cheek |
| Dress | Black abaya with **subtle deep-purple embroidered cuffs and placket** (the brand hint, Q-03), black shayla wrapped neatly with a purple underscarf edge visible at the forehead. Black flats. |
| Accessories | Purple lanyard with a blank card, a white tablet in a purple sleeve, a teal stylus |
| Silhouette cue | Tablet held in the left arm, stylus pointing with the right |
| Palette | Abaya #17141C, cuff embroidery #4B2E83, underscarf #6A4BA8 |

```
[T3-SARA] Ms. Sara, an Emirati female mathematics teacher around 30, medium height and average build with poised posture; soft oval face, light-olive skin, dark brown almond-shaped eyes, defined eyebrows, warm confident smile with a small dimple on the left cheek; wearing a flowing black abaya with subtle deep-purple embroidery on the cuffs and front placket, a black shayla wrapped neatly with a thin deep-purple underscarf edge visible at the forehead, black flat shoes; deep-purple lanyard with a blank card; white tablet in a purple sleeve in her left arm, teal stylus in her right hand.
```

### T4 · Ms. Mariam · Arabic, Grade 7 · seed `410404`

*She replaces the retired game's Ms. Mariam completely. This is a new person with a new look.*

| | |
|---|---|
| Role | A warm storyteller of language who reads aloud and asks guiding questions. |
| Age / build | Early 40s, medium-short height, fuller build, steady and composed |
| Face | Round face, medium-brown skin, kind dark eyes with smile lines, gently arched brows, thin gold-rimmed rectangular glasses |
| Dress | Black abaya with a fine **plum** (#7A3E8E) piped edge, black shayla, a plum underscarf. Black low heels. |
| Accessories | Plum lanyard, a small olive-wood pointer, a reading folder (plain plum cover) |
| Silhouette cue | Folder open in the left hand, pointer in the right, glasses |
| Palette | Abaya #18141A, piping #7A3E8E |

```
[T4-MARIAM] Ms. Mariam, an Emirati female Arabic-language teacher in her early 40s, medium-short height with a fuller build and steady composed posture; round face, medium-brown skin, kind dark eyes with smile lines, gently arched eyebrows, thin gold-rimmed rectangular glasses; wearing a black abaya with a fine plum piped edge, a black shayla with a plum underscarf edge at the forehead, black low heels; plum lanyard with a blank card; a plain plum reading folder in her left hand and a small olive-wood pointer in her right.
```

### T5 · Mr. Khalid · Social Studies, Grade 7 · seed `410505`

| | |
|---|---|
| Role | An explorer-geographer who uses maps, comparisons and "why there?" questions. |
| Age / build | Mid 40s, broad-shouldered, medium height, grounded stance |
| Face | Square face, medium-brown sun-warmed skin, full trimmed beard with a little grey at the chin, deep-set brown eyes, laugh lines |
| Dress | White kandura, white ghutra in the *hamdania*-style wrap on the head, no agal (Q-05). Brown sandals. |
| Accessories | Desert-gold lanyard, a rolled paper map under his left arm (plain, no legible text), a tablet |
| Silhouette cue | Map tube under the arm, head-wrapped ghutra |
| Palette | Kandura #F5F4EE, lanyard #B5832C |

```
[T5-KHALID] Mr. Khalid, an Emirati male social-studies teacher in his mid 40s, broad-shouldered, medium height, grounded stance; square face, medium-brown sun-warmed skin, full neatly trimmed black beard with a little grey at the chin, deep-set brown eyes with laugh lines; wearing a white long-sleeved kandura and a white ghutra wrapped around the head in a neat hamdania style without an agal, brown leather sandals; desert-gold lanyard with a blank card; a rolled plain paper map under his left arm.
```

### T6 · Mr. Ahmed · Islamic Education, Grade 7 · seed `410606`

| | |
|---|---|
| Role | A gentle mentor who leads discussion through dialogue and guiding questions (doc C3). |
| Age / build | Late 30s, medium height, lean, calm and attentive posture |
| Face | Long oval face, light-brown skin, neat short black beard, soft brown eyes, calm warm expression |
| Dress | White kandura, white ghutra worn straight with a black agal, and black sandals. Everyday dress only: no bisht or other "religious teacher" marker (Q-06). |
| Accessories | Deep-green lanyard, a plain green-covered notebook, tablet |
| Silhouette cue | Hands loosely clasped in front when listening, ghutra straight |
| Palette | Kandura #F6F6F2, lanyard #2E7D5B |

```
[T6-AHMED] Mr. Ahmed, an Emirati male Islamic-education teacher in his late 30s, medium height and lean with calm attentive posture; long oval face, light-brown skin, neat short black beard, soft brown eyes, calm warm expression; wearing a white long-sleeved kandura, a white ghutra worn straight with a black agal, black sandals; deep-green lanyard with a blank card; a plain green-covered notebook in his left hand.
```

---

## 3. Students (four per class)

Every class has the same **four story roles**, so the doc's groups and lines always have a face:

| Role | Story job | Doc tie-in |
|---|---|---|
| **A · the voice** | Says the C3 misconception line aloud. Asks "what are we learning?" in the C1 recovery. | Group 1 (struggling) |
| **B · the quiet right** | Has the right answer but can't explain it (C3 variant B). Nods when things click. | Group 2 (expected) |
| **C · the reacher** | Asks the advanced branch question. Is visibly ready for more. | Group 3 (ready for challenge) |
| **D · the listener** | A recurring background face who reacts with the room (heads up, confused looks). Not rigged in full: head and torso only. | Mixed |

The match-line group tiles show **A + one background face** for Group 1, **B + D** for Group 2 and **C + one background face** for Group 3.

**Uniform (pending Q-02):**
- **Boys:** white kandura. Ghutra is worn by some Grade 7–8 boys and not others. Our cast: C wears one, the others are bareheaded with short neat hair.
- **Girls:** a long grey pinafore-style school dress over a white long-sleeved blouse, a **white shayla** (the MOE-typical look; the storyboard uses black, Q-02), and black school shoes.
- **Tablets:** dark-grey cases. Pencil cases are the colour accent per student.

### Science G8 · Mr. Omar · boys' class

| ID | Name | Role | Fixed look | Seed |
|---|---|---|---|---|
| S-SCI-A | **Saeed** | voice: "The object moved forward because the stopping car pushed it forward." | Round face, light-olive skin, short curly black hair, big expressive brows, a little chubby, gap-toothed grin. Kandura, no ghutra. Orange pencil case. | 420111 |
| S-SCI-B | **Rashid** | quiet right | Narrow face, medium-brown skin, straight black hair side-parted, thin rectangular black glasses, slim. Kandura. Blue pencil case. | 420112 |
| S-SCI-C | **Hamdan** | reacher: "How does inertia relate to seat belts?" | Long face, light-brown skin, white ghutra with no agal (tucked school style), alert eyes, tallest of the four. Kandura. Green pencil case. | 420113 |
| S-SCI-D | **Yousef** | listener | Small, round cheeks, warm brown skin, buzz-cut hair. Kandura. Grey pencil case. | 420114 |

### English G7 · Ms. Emma · girls' class

| ID | Name | Role | Fixed look | Seed |
|---|---|---|---|---|
| S-ENG-A | **Latifa** | voice: "I just think he is." | Oval face, light-olive skin, wide dark eyes, eager. White shayla. Pink pencil case. | 420211 |
| S-ENG-B | **Reem** | quiet right | Heart face, medium-brown skin, small round gold glasses, shy half-smile, white shayla. Yellow pencil case. | 420212 |
| S-ENG-C | **Maitha** | reacher (the ambiguous-text branch) | Long face, light skin, confident brows, sits upright, white shayla, a book always open. Green pencil case. | 420213 |
| S-ENG-D | **Shamma** | listener | Round face, warm brown skin, dimples, white shayla. Grey pencil case. | 420214 |

### Mathematics G7 · Ms. Sara · girls' class

| ID | Name | Role | Fixed look | Seed |
|---|---|---|---|---|
| S-MAT-A | **Alya** | voice: writes **17** on her mini-whiteboard ("I added 5 instead of subtracting 5") | Round face, medium-brown skin, expressive brows, often biting the marker cap, white shayla. Orange mini-whiteboard rim. | 420311 |
| S-MAT-B | **Dana** | quiet right: writes **7** but can't explain | Oval face, light-olive skin, calm eyes, small silver stud earrings, white shayla. Blue rim. | 420312 |
| S-MAT-C | **Shaikha** | reacher (more complex equations) | Narrow face, light-brown skin, thin black glasses, quick smile, white shayla. Green rim. | 420313 |
| S-MAT-D | **Meera** | listener | Round face, warm brown skin, sleepy-calm eyes, white shayla. Grey rim. | 420314 |

### Arabic G7 · Ms. Mariam · girls' class

| ID | Name | Role | Fixed look | Seed |
|---|---|---|---|---|
| S-ARA-A | **Moza** (موزة) | voice: «الأشجار تنقّي الهواء» as the main idea | Oval face, medium-brown skin, bright eyes, animated hands, white shayla. Red pencil case. | 420411 |
| S-ARA-B | **Amna** (آمنة) | quiet right | Heart face, light-olive skin, thoughtful, pencil to lips, white shayla. Blue pencil case. | 420412 |
| S-ARA-C | **Hind** (هند) | reacher (comparing two texts) | Long face, light skin, round tortoiseshell glasses, white shayla. Green pencil case. | 420413 |
| S-ARA-D | **Salama** (سلامة) | listener | Round face, warm brown skin, freckles, white shayla. Grey pencil case. | 420414 |

### Social Studies G7 · Mr. Khalid · boys' class

| ID | Name | Role | Fixed look | Seed |
|---|---|---|---|---|
| S-SOC-A | **Sultan** | voice: "People only live in places where the weather is good." | Square face, medium-brown skin, short wavy hair, confident grin. Kandura. Orange pencil case. | 420511 |
| S-SOC-B | **Obaid** | quiet right | Oval face, light-brown skin, small, careful, neat side part. Kandura. Blue pencil case. | 420512 |
| S-SOC-C | **Faisal** | reacher: "Why do cities thrive in desert environments?" | Long face, light-olive skin, white ghutra (school style), points at maps. Kandura. Green pencil case. | 420513 |
| S-SOC-D | **Humaid** | listener | Round face, warm brown skin, buzz cut, big smile. Kandura. Grey pencil case. | 420514 |

### Islamic Education G7 · Mr. Ahmed · boys' class

| ID | Name | Role | Fixed look | Seed |
|---|---|---|---|---|
| S-ISL-A | **Majid** (ماجد) | voice: «لا مشكلة في الاحتفاظ بالمال ما دام أحد لم يرَ خالدًا» | Oval face, light-olive skin, curly hair, restless. Kandura. Red pencil case. | 420611 |
| S-ISL-B | **Ali** (علي) | quiet right | Round face, medium-brown skin, gentle eyes, tidy hair. Kandura. Blue pencil case. | 420612 |
| S-ISL-C | **Hamad** (حمد) | reacher (peer-pressure branch) | Long face, light-brown skin, white ghutra (school style), thoughtful. Kandura. Green pencil case. | 420613 |
| S-ISL-D | **Abdulla** (عبدالله) | listener | Small, round face, warm brown skin, buzz cut. Kandura. Grey pencil case. | 420614 |

Story characters who appear only in the doc text (Adam in the English passage, Khalid in the Islamic scenario) are **not drawn**. They live in the text, which avoids a second "Khalid" on screen.

### Student descriptor template

Fill this per student. It is pasted verbatim like the teacher blocks:

```
[S-MAT-A ALYA] Alya, a 12-year-old Emirati schoolgirl in Grade 7; round face, medium-brown skin, expressive dark eyebrows, dark brown eyes, often holding a marker cap between her teeth; wearing a white shayla fully covering her hair, a white long-sleeved blouse under a long grey pinafore school dress, black school shoes; holding a small mini-whiteboard with an orange rim.
```

```
[S-SCI-A SAEED] Saeed, a 13-year-old Emirati schoolboy in Grade 8; round face, light-olive skin, short curly black hair, big expressive eyebrows, slightly chubby, gap-toothed grin; wearing a plain white long-sleeved kandura, no headwear; an orange pencil case on his desk.
```

All 24 student blocks follow this template exactly. They are generated into [`prompts/descriptors.json`](prompts/descriptors.json) (one key per ID) by [`tools/build-prompts.mjs`](tools/build-prompts.mjs), so prompts are assembled by script and never hand-edited (ART_BRIEF §2).

---

## 4. Expression and pose set (rig targets)

| Set | Teachers | Students A–C | Student D |
|---|---|---|---|
| Expressions | neutral, warm smile, thinking (hand to chin), pointing-explain, concerned-kind, proud | neutral, curious, confused (brows knit, head tilt), "aha" (eyes wide, small smile), raising hand, nodding | neutral, attentive, confused |
| Mouths (visemes) | rest, A/E open, O, M/B/P closed, F/V, smile | rest, open, O, smile, "hmm" | rest, smile |
| Eyes | open, half, closed, look-left, look-right | open, half, closed, look-up, look-side | open, closed |

---

## 5. Open cultural questions for Alef

| # | Question | Our default until answered |
|---|---|---|
| **Q-01** | Single-gender or mixed Grade 7–8 classes? (UAE public Cycle 2 is normally single-gender, but the storyboard shows mixed.) | Single-gender, matched to teacher gender (3 girls' and 3 boys' classes). |
| **Q-02** | Girls' uniform: shayla colour (white is MOE-typical; the storyboard shows black) and dress colour. Should it vary by school/emirate? | White shayla, grey pinafore dress, white blouse. |
| **Q-03** | Female teachers' abaya: black, as in real practice, or the storyboard's brand-purple abaya? | Black abaya with **subtle** brand-colour embroidery and underscarf. A full purple abaya reads as a costume. |
| **Q-04** | Ms. Emma: is she an expatriate teacher (as her name suggests)? If so, is uncovered hair with modest dress appropriate for Alef's audience, or should she wear a headscarf / abaya? | Expatriate, modest ankle-length dress and cardigan, hair in a bun, **uncovered**. The decision is flagged and the alternative headscarf variant is pre-written in ART_BRIEF (T2-alt). |
| **Q-05** | Male teachers' headwear: ghutra with agal, without agal, or *hamdania* wrap? Is variety desirable to tell teachers apart? | Varied: Omar (agal, ghutra back), Khalid (hamdania, no agal), Ahmed (agal, straight). |
| **Q-06** | Should Mr. Ahmed (Islamic Education) have any visual marker, e.g. a bisht? | No. Everyday dress, the same as colleagues, which avoids stereotyping. |
| **Q-07** | Boys' headwear in Grade 7–8 classes: ghutra or none? | Mixed: one per class wears a school-style ghutra. |
| **Q-08** | Classroom decor: may the UAE flag appear? Portraits of leaders are common in real classrooms. We will **not** generate portraits of real people. Is a flag alone acceptable? | No flag is generated in v1 (one can be composited later as a separate layer once confirmed). No portraits. No logos. |
| **Q-09** | Islamic Education plates: no AI-generated Qur'anic text or calligraphy (risk of errors). Are geometric patterns and a plain bookshelf acceptable decor? | Geometric star patterns and plain-spined books only. No legible religious text anywhere in art. |
| **Q-10** | Student names: are the 24 names suitable, and should some students be non-Emirati Arab residents (common in public schools)? | All names Gulf-common. Faces vary across a range. No surnames. |
| **Q-11** | Teacher names: "Ms. Mariam" was used in the retired game. Is reuse fine? | A new design, so the name is reused per the doc. |
| **Q-12** | Hand-raising and gestures: any gestures to avoid (pointing at people, left-hand use, soles of feet visible when seated)? | Teachers point at the board, not at students. Right hand for handing items. No crossed legs showing soles in any pose. |
| **Q-13** | Arabic in art: AI-generated Arabic is unreliable. Is it acceptable that **all** Arabic text is UI-overlaid and boards and books in art stay blank? | Yes: no text in any generated image (EN or AR). |
| **Q-14** | The Arabic-authored missions use masculine generic forms («أحد الطلبة»، «الطالب»). In a girls' class (Arabic, Ms. Mariam) the on-screen student is a girl. May we use feminine forms («إحدى الطالبات»، «الطالبة») in her lines, or must the doc wording stay verbatim? | Keep the doc text verbatim in prompts and options. Only the speech bubble *attribution* uses the girl's name. Flagged `needsNativeReview`. |
| **Q-15** | Player address in Arabic UI: the player may be male or female. Is gender-neutral verbal-noun UI (بدء المهمّة، تأكيد الاختيار) acceptable instead of imperatives? | Yes, verbal nouns everywhere in the AR UI (as in the mocks). |
