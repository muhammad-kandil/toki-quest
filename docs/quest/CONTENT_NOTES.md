# Alef Classroom Quest: content notes (Mission 01, six subjects)

Owner: Hessa (content design, EN/AR). Status: **content complete. Alef review is still needed for every draft and translated string.**

Data: `src/quest/data/missions/{science,english,math,arabic,social,islamic}.ts` (+ `index.ts`).
Types: `src/quest/data/types.ts`. String helpers: `src/quest/data/l.ts`.
Validator: `npx tsx tools/quest/check-content.ts`. Add `--list` to print every draft and translation path.

## 1. Counts

| Mission | Strings (L) | Verbatim from docs | Draft (team) | needsNativeReview | Branches |
|---|---:|---:|---:|---:|---:|
| Science G8 (Mr. Omar) | 105 | 32 | 73 | 105 | 4 |
| English G7 (Ms. Emma) | 104 | 32 | 72 | 104 | 4 |
| Mathematics G7 (Ms. Sara) | 106 | 51 | 55 | 106 | 4 |
| Arabic G7 (Ms. Mariam) | 104 | 32 | 72 | 102 | 4 |
| Social Studies G7 (Mr. Khalid) | 103 | 31 | 72 | 103 | 4 |
| Islamic Education G7 (Mr. Ahmed) | 104 | 32 | 72 | 101 | 4 |
| **Total** | **626** | **210** | **416** | **621** | **24** |

Totals: 24 core challenges, 24 branch events (each playable, with 2–3 options), 24 recovery scenes, 12 C3 recovery variants (A/B for each subject) and 6 achievements.
Math has more verbatim strings because MISSION01_STORYBOARD supplies its titles, prompts, consequence lines, recovery hints and C3 evidence.
The five strings with no review flag have both languages written in the docs. They are: Arabic topic, Ms. Mariam, Islamic title, Islamic topic, and Mr. Ahmed.

## 2. How the flags work

- `tr(en, ar)`: the **authoring side** is verbatim from the docs. English is the authoring side for Science, English, Math and Social Studies; Arabic is the authoring side for Arabic and Islamic Education. The other language is my translation, flagged `needsNativeReview: true`.
- `draft(en, ar)`: team-written in both languages, flagged `draft: true` + `needsNativeReview: true`.
- `src(en, ar)`: both languages appear in the docs, so no flag.
- The validator enforces this. Every non-draft string's authoring side must occur verbatim in `SIX_SUBJECTS.md`, `MISSION01_STORYBOARD.md` or `DIRECTION.md`. It also compares the C1 options and answer key, C2 order, C3 options and keys, C4 pairs, branch lines, achievement, grade and topic structurally against `SIX_SUBJECTS.md`. I mutation-tested it: a changed answer, a changed option, an edited Arabic option, a wrong order, a wrong pair and "Pathways" in Social Studies were each caught.

## 3. Contract extensions (engine sign-off needed)

`types.ts` reproduces the DIRECTION contract unchanged. I added only **optional** fields, so any object without them still satisfies the original contract:

| Field | Why |
|---|---|
| `L.draft?: boolean` | DIRECTION asks that team text be flagged `draft: true`, but `L` had no field for it. |
| `Recovery.choice?: Choice` | `task: 'choose'` needs something to choose from. It uses the same shape as `BranchEvent.choice`. Used on C1 and C3 (storyboard: "short recovery decision", "use targeted questioning"). |
| `Recovery.variants?: RecoveryVariant[]` | Storyboard "Challenge 3 variant A/B". Each variant has `when` (designer-facing, not displayed), a `scene` and a `choice`. **Proposed engine rule:** play A when the C2/C3 evidence shows a content misconception, and B when the answer is correct but unjustified. If there is no signal, use the base recovery. |
| `Base.evidence?: L` | Math C3 whiteboard evidence (`x + 5 = 12`, students answer 17 and 7) from the storyboard, verbatim. It is shown before the prompt, which keeps the Six Subjects prompt as the primary text. |

Recovery pattern, the same for every subject:
- C1: `choose`. A student asks what they are learning, then a refocus decision.
- C2: `reattempt` with a hint. The evidence is shown as incomplete.
- C3: `choose` with variants A/B.
- C4: `reattempt` with a hint. Mismatched groups are highlighted.

Recovery never adds XP. That is engine behaviour, not data.

## 4. Source decisions I made

1. **Math:** Six Subjects is primary for C1 options, C2 cards, C3 prompt, drop-down rows and C4 rows.
   - From the storyboard: challenge titles, the C2 and C4 prompts, all effective and less-effective lines, all four recovery hints, the C3 evidence, and the variant-A student line “I added 5 instead of subtracting 5.”
   - Six Subjects marks no "(correct)" in the math drop-down table, so the key comes from the storyboard ("Targeted questioning → Explain their mathematical reasoning"). Both docs agree.
2. **Challenge titles** for the other five subjects reuse the storyboard's four titles ("The Bell Has Rung", etc.), marked draft.
3. **Prompts the doc doesn't give** were written by me, marked draft, and modelled on the math storyboard wording. These are the C2 prompts for English, Arabic, Social and Islamic, and the C4 prompt for every subject except math.
4. **Drop-down options:** "(correct)" markers and trailing periods are stripped, because the template supplies the period. Capitalisation is kept verbatim, so the English templates read e.g. "…use Targeted questioning to help students recognize that The object tends…". **The UI may want to lowercase the first letter inside the sentence.** The Arabic and Islamic English translations are already lowercase.
5. **Topics:**
   - English uses the section header "Making Inferences Using Textual Evidence" rather than the table's "Making Inferences".
   - Arabic and Islamic English topics use the doc table ("Main Idea and Supporting Details", "Honesty and Trustworthiness"). These are slightly narrower than the Arabic headers, which add "تحديد" and "وتطبيقهما في الحياة اليومية".
6. **Islamic title:** `src('Doing the Right Thing', 'الأمانة في المواقف اليومية')`, both from the doc heading.
7. **Arabic and Islamic C3 templates** say "the teacher" (المعلمة / المعلم), as the doc does, without a name.
8. **IDs:** MCQ options keep the doc letters a–d. Cards, slots, groups and responses use semantic slugs. Cards stay in the doc's shuffled order, and the validator rejects cards listed in their correct order. The UI shuffles everything anyway (DIRECTION §2).
9. **Answer keys:** no display string contains "(correct)", "(صحيح)", "Correct answer:" or "الترتيب الصحيح". The validator checks this.
   - **Open:** recovery hints describe the effective logic, e.g. math C2 "Present, think and respond, discuss, then identify gaps." This copies the storyboard and is shown only after the scored first submission, but it effectively reveals the order for the reattempt. Is that acceptable to Alef? (§6 Q9)
10. **Pathways:** only in Math, Science, English and Arabic (`pathways: true`).
    - Social Studies and Islamic Education contain no "Pathways" or "مسارات" in either language. I avoided the word "المسارات" (used for "branching paths" in the Arabic doc) in those two missions. The validator checks this.
    - Their C4 responses use NCLE / منصة ألف resources and teacher-led differentiation, as the docs say.
11. **Readiness, XP and results titles** are engine constants (DIRECTION), not mission data.

## 5. Terminology used in the translations

| English | Arabic | Note |
|---|---|---|
| Present Mode | وضع العرض | MoE/Alef term, as in the Arabic doc |
| learning intention | هدف التعلّم | as in the Arabic doc |
| success criteria | معايير النجاح | as in the Arabic doc |
| Alef Pathways / Pathways | مسارات ألف | "Pathways enrichment" → أنشطة إثرائية عبر مسارات ألف |
| Planned NCLE activity | النشاط المخطط له على منصة ألف | follows the Arabic doc's own C4 rendering; the acronym NCLE is not used in Arabic (Q4) |
| Alef Platform (EN of منصة ألف) | منصة ألف | |
| Exit Ticket | بطاقة الخروج | Q5 |
| prerequisite | المتطلبات السابقة | |
| enrichment | إثراء / أنشطة إثرائية | |
| misconception | المفهوم الخاطئ | |
| targeted questioning | الأسئلة الموجّهة | the Arabic doc uses the same phrase for "guided questions" |
| inertia | القصور الذاتي | |
| inverse operations | العمليات العكسية | |
| inference / clue / textual evidence | الاستنتاج / القرينة / الأدلة النصية | |
| population distribution / density | التوزيع السكاني / الكثافة السكانية | |
| settlement (city-planning branch) | تجمّع سكاني | deliberately **not** مستوطنة, which has a political connotation |
| الأمانة / الصدق | trustworthiness / honesty | follows the doc table "Honesty and Trustworthiness" |
| recovery challenge (science branch 4) | تحدٍّ علاجي | Q6 |
| Launch (model phase) | not translated: Arabic lines say "المراحل التالية من الحصة" | Q7 |

Style choices:
- English follows the docs' American spelling (memorize, behavior, practice).
- **Arabic addressing the player is gender-neutral** (team decision; male and female teachers both play). Instructions, prompts and hints use verbal nouns: «ترتيب البطاقات…», «مطابقة كل مجموعة…», «عرض النص، ثم تحديد القرائن…», «توضيح هدف التعلّم…».
  - There is no unvoweled "you" (لديك), because read-aloud would have to voice it as masculine or feminine. Math C2/C4 consequences use the passive: «جُمعت الآن أدلة…», «اكتملت الآن خطة…».
  - In-story dialogue inside «…» (a teacher speaking to a student) and narration about a named teacher are unchanged.
  - The validator rejects gendered imperatives and لديك/عليك outside «…».
  - UI strings follow the same rule. Tap-to-confirm toasts read «النقر مرة أخرى لـ…».
- Arabic uses "الطلبة" for students, as the docs do.
- Teacher names in Arabic: المعلم عمر، المعلمة إيما، المعلمة سارة، المعلم خالد. These follow the docs' "المعلمة مريم / المعلم أحمد".

## 6. Questions for Alef SMEs

**Curriculum and grade validity** (the doc itself says these "must be validated against current curriculum"):
1. Science is **Grade 8** and every other subject is **Grade 7**. Is that intended, and is Newton's First Law in the G8 UAE MoE science scope?
2. Are these the right Grade 7 units for each subject: one-step linear equations, making inferences, main idea and supporting details, population distribution, and الأمانة?

**Pathways availability**
3. Confirm that Alef Pathways currently has **Science**, **English Reading** and **Arabic Reading** strands at these grades. The docs name "Alef Pathways Science", "Alef Pathways English Reading" and "مسارات ألف للقراءة باللغة العربية". Should the in-game names match the product names exactly?

**Terminology**
4. NCLE in Arabic: is "النشاط المخطط له على منصة ألف" right for teachers? Or do UAE teachers know and use "NCLE" as is?
5. Is "Exit Ticket" called بطاقة الخروج on the Alef platform?
6. Science branch 4 is phrased as "a recovery challenge". We play it as a branch event. Is تحدٍّ علاجي acceptable, or does Alef prefer another term?
7. Is there an official Arabic name for the **Launch** phase of the Alef Instructional Model (e.g. التهيئة / الانطلاق)? The English consequence lines mention "the Launch".
8. Is "targeted questioning" = الأسئلة الموجّهة acceptable? The Arabic doc uses the same Arabic for "guided questions".

**Pedagogy and design**
9. Recovery hints (storyboard-sourced for math) reveal the effective sequence or match logic before the reattempt. Is that acceptable, given recovery earns no XP?
10. Which classroom evidence should trigger C3 recovery variant A vs B? The storyboard says the route is "determined by classroom evidence and earlier choices".
11. Social Studies teacher **Mr. Khalid** and the Islamic Education scenario's student **Khalid (خالد)** share a name. That is fine in-doc, but they appear on the same campus. Should one be renamed? I kept both verbatim.
12. The storyboard names the mission "The Purposeful Launch" and Six Subjects calls it "Mission 01 – The First 10 Minutes". Which should the hub show?
13. Branch events say "Advanced students **unlock**…". We treat these as planning decisions (what the teacher plans as enrichment), not extra student activity inside the ten minutes, in line with the Six Subjects implementation note. Please confirm.

**Native review**
14. All 621 flagged strings need review. The Arabic side of 418 strings (Science, English, Math, Social) needs a native MSA reviewer in the UAE MoE register. The English side of 203 strings (Arabic, Islamic Education) needs an English editor; 59 of those are translations of verbatim doc text. Appendix A lists every path.

## 7. Known limits of the validator

- The verbatim diff is substring-based on normalised text, with markdown, `(correct)` markers, backticks and whitespace stripped. It cannot judge translations.
- Length limits are checked for intro, scene and recovery lines (≤140) and for feedback (effective, less effective, hints and choice feedback, ≤180). Prompts, options and stimuli are verbatim and are not length-limited.

## Appendix A. Every draft and translated string

Paths are `mission.challengeOrBranch.field`. Regenerate with `npx tsx tools/quest/check-content.ts --list`.

### A1. Draft — team-written, `draft` + `needsNativeReview` (416 strings)

- **science** (73): `intro[0]`, `intro[1]`, `intro[2]`, `sci-c1.title`, `sci-c1.effective`, `sci-c1.lessEffective`, `sci-c1.recovery.scene[0]`, `sci-c1.recovery.scene[1]`, `sci-c1.recovery.choice.prompt`, `sci-c1.recovery.choice.r1.text`, `sci-c1.recovery.choice.r1.feedback`, `sci-c1.recovery.choice.r2.text`, `sci-c1.recovery.choice.r2.feedback`, `sci-c2.title`, `sci-c2.effective`, `sci-c2.lessEffective`, `sci-c2.recovery.scene[0]`, `sci-c2.recovery.scene[1]`, `sci-c2.recovery.hint`, `sci-c3.title`, `sci-c3.effective`, `sci-c3.lessEffective`, `sci-c3.recovery.scene[0]`, `sci-c3.recovery.choice.prompt`, `sci-c3.recovery.choice.q1.text`, `sci-c3.recovery.choice.q1.feedback`, `sci-c3.recovery.choice.q2.text`, `sci-c3.recovery.choice.q2.feedback`, `sci-c3.recovery.variantA.scene[0]`, `sci-c3.recovery.variantA.choice.prompt`, `sci-c3.recovery.variantA.choice.a1.text`, `sci-c3.recovery.variantA.choice.a1.feedback`, `sci-c3.recovery.variantA.choice.a2.text`, `sci-c3.recovery.variantA.choice.a2.feedback`, `sci-c3.recovery.variantB.scene[0]`, `sci-c3.recovery.variantB.choice.prompt`, `sci-c3.recovery.variantB.choice.b1.text`, `sci-c3.recovery.variantB.choice.b1.feedback`, `sci-c3.recovery.variantB.choice.b2.text`, `sci-c3.recovery.variantB.choice.b2.feedback`, `sci-c4.title`, `sci-c4.prompt`, `sci-c4.effective`, `sci-c4.lessEffective`, `sci-c4.recovery.scene[0]`, `sci-c4.recovery.scene[1]`, `sci-c4.recovery.hint`, `sci-b1.scene[0]`, `sci-b1.choice.prompt`, `sci-b1.choice.o1.text`, `sci-b1.choice.o1.feedback`, `sci-b1.choice.o2.text`, `sci-b1.choice.o2.feedback`, `sci-b2.scene[0]`, `sci-b2.choice.prompt`, `sci-b2.choice.o1.text`, `sci-b2.choice.o1.feedback`, `sci-b2.choice.o2.text`, `sci-b2.choice.o2.feedback`, `sci-b3.scene[0]`, `sci-b3.choice.prompt`, `sci-b3.choice.o1.text`, `sci-b3.choice.o1.feedback`, `sci-b3.choice.o2.text`, `sci-b3.choice.o2.feedback`, `sci-b4.scene[0]`, `sci-b4.choice.prompt`, `sci-b4.choice.o1.text`, `sci-b4.choice.o1.feedback`, `sci-b4.choice.o2.text`, `sci-b4.choice.o2.feedback`, `sci-b4.choice.o3.text`, `sci-b4.choice.o3.feedback`
- **english** (72): `intro[0]`, `intro[1]`, `intro[2]`, `eng-c1.title`, `eng-c1.effective`, `eng-c1.lessEffective`, `eng-c1.recovery.scene[0]`, `eng-c1.recovery.scene[1]`, `eng-c1.recovery.choice.prompt`, `eng-c1.recovery.choice.r1.text`, `eng-c1.recovery.choice.r1.feedback`, `eng-c1.recovery.choice.r2.text`, `eng-c1.recovery.choice.r2.feedback`, `eng-c2.title`, `eng-c2.prompt`, `eng-c2.effective`, `eng-c2.lessEffective`, `eng-c2.recovery.scene[0]`, `eng-c2.recovery.scene[1]`, `eng-c2.recovery.hint`, `eng-c3.title`, `eng-c3.effective`, `eng-c3.lessEffective`, `eng-c3.recovery.scene[0]`, `eng-c3.recovery.choice.prompt`, `eng-c3.recovery.choice.q1.text`, `eng-c3.recovery.choice.q1.feedback`, `eng-c3.recovery.choice.q2.text`, `eng-c3.recovery.choice.q2.feedback`, `eng-c3.recovery.variantA.scene[0]`, `eng-c3.recovery.variantA.choice.prompt`, `eng-c3.recovery.variantA.choice.a1.text`, `eng-c3.recovery.variantA.choice.a1.feedback`, `eng-c3.recovery.variantA.choice.a2.text`, `eng-c3.recovery.variantA.choice.a2.feedback`, `eng-c3.recovery.variantB.scene[0]`, `eng-c3.recovery.variantB.choice.prompt`, `eng-c3.recovery.variantB.choice.b1.text`, `eng-c3.recovery.variantB.choice.b1.feedback`, `eng-c3.recovery.variantB.choice.b2.text`, `eng-c3.recovery.variantB.choice.b2.feedback`, `eng-c4.title`, `eng-c4.prompt`, `eng-c4.effective`, `eng-c4.lessEffective`, `eng-c4.recovery.scene[0]`, `eng-c4.recovery.scene[1]`, `eng-c4.recovery.hint`, `eng-b1.scene[0]`, `eng-b1.choice.prompt`, `eng-b1.choice.o1.text`, `eng-b1.choice.o1.feedback`, `eng-b1.choice.o2.text`, `eng-b1.choice.o2.feedback`, `eng-b2.scene[0]`, `eng-b2.choice.prompt`, `eng-b2.choice.o1.text`, `eng-b2.choice.o1.feedback`, `eng-b2.choice.o2.text`, `eng-b2.choice.o2.feedback`, `eng-b3.scene[0]`, `eng-b3.choice.prompt`, `eng-b3.choice.o1.text`, `eng-b3.choice.o1.feedback`, `eng-b3.choice.o2.text`, `eng-b3.choice.o2.feedback`, `eng-b4.scene[0]`, `eng-b4.choice.prompt`, `eng-b4.choice.o1.text`, `eng-b4.choice.o1.feedback`, `eng-b4.choice.o2.text`, `eng-b4.choice.o2.feedback`
- **math** (55): `intro[0]`, `intro[1]`, `intro[2]`, `math-c1.recovery.scene[0]`, `math-c1.recovery.scene[1]`, `math-c1.recovery.choice.prompt`, `math-c1.recovery.choice.r1.text`, `math-c1.recovery.choice.r1.feedback`, `math-c1.recovery.choice.r2.text`, `math-c1.recovery.choice.r2.feedback`, `math-c2.recovery.scene[0]`, `math-c2.recovery.scene[1]`, `math-c3.recovery.scene[0]`, `math-c3.recovery.choice.prompt`, `math-c3.recovery.choice.q1.text`, `math-c3.recovery.choice.q1.feedback`, `math-c3.recovery.choice.q2.text`, `math-c3.recovery.choice.q2.feedback`, `math-c3.recovery.variantA.choice.prompt`, `math-c3.recovery.variantA.choice.a1.text`, `math-c3.recovery.variantA.choice.a1.feedback`, `math-c3.recovery.variantA.choice.a2.text`, `math-c3.recovery.variantA.choice.a2.feedback`, `math-c3.recovery.variantB.scene[0]`, `math-c3.recovery.variantB.choice.prompt`, `math-c3.recovery.variantB.choice.b1.text`, `math-c3.recovery.variantB.choice.b1.feedback`, `math-c3.recovery.variantB.choice.b2.text`, `math-c3.recovery.variantB.choice.b2.feedback`, `math-c4.recovery.scene[0]`, `math-c4.recovery.scene[1]`, `math-b1.scene[0]`, `math-b1.choice.prompt`, `math-b1.choice.o1.text`, `math-b1.choice.o1.feedback`, `math-b1.choice.o2.text`, `math-b1.choice.o2.feedback`, `math-b2.scene[0]`, `math-b2.choice.prompt`, `math-b2.choice.o1.text`, `math-b2.choice.o1.feedback`, `math-b2.choice.o2.text`, `math-b2.choice.o2.feedback`, `math-b3.scene[0]`, `math-b3.choice.prompt`, `math-b3.choice.o1.text`, `math-b3.choice.o1.feedback`, `math-b3.choice.o2.text`, `math-b3.choice.o2.feedback`, `math-b4.scene[0]`, `math-b4.choice.prompt`, `math-b4.choice.o1.text`, `math-b4.choice.o1.feedback`, `math-b4.choice.o2.text`, `math-b4.choice.o2.feedback`
- **arabic** (72): `intro[0]`, `intro[1]`, `intro[2]`, `ar-c1.title`, `ar-c1.effective`, `ar-c1.lessEffective`, `ar-c1.recovery.scene[0]`, `ar-c1.recovery.scene[1]`, `ar-c1.recovery.choice.prompt`, `ar-c1.recovery.choice.r1.text`, `ar-c1.recovery.choice.r1.feedback`, `ar-c1.recovery.choice.r2.text`, `ar-c1.recovery.choice.r2.feedback`, `ar-c2.title`, `ar-c2.prompt`, `ar-c2.effective`, `ar-c2.lessEffective`, `ar-c2.recovery.scene[0]`, `ar-c2.recovery.scene[1]`, `ar-c2.recovery.hint`, `ar-c3.title`, `ar-c3.effective`, `ar-c3.lessEffective`, `ar-c3.recovery.scene[0]`, `ar-c3.recovery.choice.prompt`, `ar-c3.recovery.choice.q1.text`, `ar-c3.recovery.choice.q1.feedback`, `ar-c3.recovery.choice.q2.text`, `ar-c3.recovery.choice.q2.feedback`, `ar-c3.recovery.variantA.scene[0]`, `ar-c3.recovery.variantA.choice.prompt`, `ar-c3.recovery.variantA.choice.a1.text`, `ar-c3.recovery.variantA.choice.a1.feedback`, `ar-c3.recovery.variantA.choice.a2.text`, `ar-c3.recovery.variantA.choice.a2.feedback`, `ar-c3.recovery.variantB.scene[0]`, `ar-c3.recovery.variantB.choice.prompt`, `ar-c3.recovery.variantB.choice.b1.text`, `ar-c3.recovery.variantB.choice.b1.feedback`, `ar-c3.recovery.variantB.choice.b2.text`, `ar-c3.recovery.variantB.choice.b2.feedback`, `ar-c4.title`, `ar-c4.prompt`, `ar-c4.effective`, `ar-c4.lessEffective`, `ar-c4.recovery.scene[0]`, `ar-c4.recovery.scene[1]`, `ar-c4.recovery.hint`, `ar-b1.scene[0]`, `ar-b1.choice.prompt`, `ar-b1.choice.o1.text`, `ar-b1.choice.o1.feedback`, `ar-b1.choice.o2.text`, `ar-b1.choice.o2.feedback`, `ar-b2.scene[0]`, `ar-b2.choice.prompt`, `ar-b2.choice.o1.text`, `ar-b2.choice.o1.feedback`, `ar-b2.choice.o2.text`, `ar-b2.choice.o2.feedback`, `ar-b3.scene[0]`, `ar-b3.choice.prompt`, `ar-b3.choice.o1.text`, `ar-b3.choice.o1.feedback`, `ar-b3.choice.o2.text`, `ar-b3.choice.o2.feedback`, `ar-b4.scene[0]`, `ar-b4.choice.prompt`, `ar-b4.choice.o1.text`, `ar-b4.choice.o1.feedback`, `ar-b4.choice.o2.text`, `ar-b4.choice.o2.feedback`
- **social** (72): `intro[0]`, `intro[1]`, `intro[2]`, `soc-c1.title`, `soc-c1.effective`, `soc-c1.lessEffective`, `soc-c1.recovery.scene[0]`, `soc-c1.recovery.scene[1]`, `soc-c1.recovery.choice.prompt`, `soc-c1.recovery.choice.r1.text`, `soc-c1.recovery.choice.r1.feedback`, `soc-c1.recovery.choice.r2.text`, `soc-c1.recovery.choice.r2.feedback`, `soc-c2.title`, `soc-c2.prompt`, `soc-c2.effective`, `soc-c2.lessEffective`, `soc-c2.recovery.scene[0]`, `soc-c2.recovery.scene[1]`, `soc-c2.recovery.hint`, `soc-c3.title`, `soc-c3.effective`, `soc-c3.lessEffective`, `soc-c3.recovery.scene[0]`, `soc-c3.recovery.choice.prompt`, `soc-c3.recovery.choice.q1.text`, `soc-c3.recovery.choice.q1.feedback`, `soc-c3.recovery.choice.q2.text`, `soc-c3.recovery.choice.q2.feedback`, `soc-c3.recovery.variantA.scene[0]`, `soc-c3.recovery.variantA.choice.prompt`, `soc-c3.recovery.variantA.choice.a1.text`, `soc-c3.recovery.variantA.choice.a1.feedback`, `soc-c3.recovery.variantA.choice.a2.text`, `soc-c3.recovery.variantA.choice.a2.feedback`, `soc-c3.recovery.variantB.scene[0]`, `soc-c3.recovery.variantB.choice.prompt`, `soc-c3.recovery.variantB.choice.b1.text`, `soc-c3.recovery.variantB.choice.b1.feedback`, `soc-c3.recovery.variantB.choice.b2.text`, `soc-c3.recovery.variantB.choice.b2.feedback`, `soc-c4.title`, `soc-c4.prompt`, `soc-c4.effective`, `soc-c4.lessEffective`, `soc-c4.recovery.scene[0]`, `soc-c4.recovery.scene[1]`, `soc-c4.recovery.hint`, `soc-b1.scene[0]`, `soc-b1.choice.prompt`, `soc-b1.choice.o1.text`, `soc-b1.choice.o1.feedback`, `soc-b1.choice.o2.text`, `soc-b1.choice.o2.feedback`, `soc-b2.scene[0]`, `soc-b2.choice.prompt`, `soc-b2.choice.o1.text`, `soc-b2.choice.o1.feedback`, `soc-b2.choice.o2.text`, `soc-b2.choice.o2.feedback`, `soc-b3.scene[0]`, `soc-b3.choice.prompt`, `soc-b3.choice.o1.text`, `soc-b3.choice.o1.feedback`, `soc-b3.choice.o2.text`, `soc-b3.choice.o2.feedback`, `soc-b4.scene[0]`, `soc-b4.choice.prompt`, `soc-b4.choice.o1.text`, `soc-b4.choice.o1.feedback`, `soc-b4.choice.o2.text`, `soc-b4.choice.o2.feedback`
- **islamic** (72): `intro[0]`, `intro[1]`, `intro[2]`, `isl-c1.title`, `isl-c1.effective`, `isl-c1.lessEffective`, `isl-c1.recovery.scene[0]`, `isl-c1.recovery.scene[1]`, `isl-c1.recovery.choice.prompt`, `isl-c1.recovery.choice.r1.text`, `isl-c1.recovery.choice.r1.feedback`, `isl-c1.recovery.choice.r2.text`, `isl-c1.recovery.choice.r2.feedback`, `isl-c2.title`, `isl-c2.prompt`, `isl-c2.effective`, `isl-c2.lessEffective`, `isl-c2.recovery.scene[0]`, `isl-c2.recovery.scene[1]`, `isl-c2.recovery.hint`, `isl-c3.title`, `isl-c3.effective`, `isl-c3.lessEffective`, `isl-c3.recovery.scene[0]`, `isl-c3.recovery.choice.prompt`, `isl-c3.recovery.choice.q1.text`, `isl-c3.recovery.choice.q1.feedback`, `isl-c3.recovery.choice.q2.text`, `isl-c3.recovery.choice.q2.feedback`, `isl-c3.recovery.variantA.scene[0]`, `isl-c3.recovery.variantA.choice.prompt`, `isl-c3.recovery.variantA.choice.a1.text`, `isl-c3.recovery.variantA.choice.a1.feedback`, `isl-c3.recovery.variantA.choice.a2.text`, `isl-c3.recovery.variantA.choice.a2.feedback`, `isl-c3.recovery.variantB.scene[0]`, `isl-c3.recovery.variantB.choice.prompt`, `isl-c3.recovery.variantB.choice.b1.text`, `isl-c3.recovery.variantB.choice.b1.feedback`, `isl-c3.recovery.variantB.choice.b2.text`, `isl-c3.recovery.variantB.choice.b2.feedback`, `isl-c4.title`, `isl-c4.prompt`, `isl-c4.effective`, `isl-c4.lessEffective`, `isl-c4.recovery.scene[0]`, `isl-c4.recovery.scene[1]`, `isl-c4.recovery.hint`, `isl-b1.scene[0]`, `isl-b1.choice.prompt`, `isl-b1.choice.o1.text`, `isl-b1.choice.o1.feedback`, `isl-b1.choice.o2.text`, `isl-b1.choice.o2.feedback`, `isl-b2.scene[0]`, `isl-b2.choice.prompt`, `isl-b2.choice.o1.text`, `isl-b2.choice.o1.feedback`, `isl-b2.choice.o2.text`, `isl-b2.choice.o2.feedback`, `isl-b3.scene[0]`, `isl-b3.choice.prompt`, `isl-b3.choice.o1.text`, `isl-b3.choice.o1.feedback`, `isl-b3.choice.o2.text`, `isl-b3.choice.o2.feedback`, `isl-b4.scene[0]`, `isl-b4.choice.prompt`, `isl-b4.choice.o1.text`, `isl-b4.choice.o1.feedback`, `isl-b4.choice.o2.text`, `isl-b4.choice.o2.feedback`

### A2. Translation only — authoring side is verbatim doc text; the other language needs native review (205 strings)

- **science** (32): `topic`, `title`, `teacher.name`, `achievement`, `sci-c1.prompt`, `sci-c1.option.a`, `sci-c1.option.b`, `sci-c1.option.c`, `sci-c1.option.d`, `sci-c2.prompt`, `sci-c2.card.explain`, `sci-c2.card.setup`, `sci-c2.card.demo`, `sci-c2.card.predict`, `sci-c3.prompt`, `sci-c3.template`, `sci-c3.slot1.tq`, `sci-c3.slot1.mem`, `sci-c3.slot1.dc`, `sci-c3.slot2.inertia`, `sci-c3.slot2.stopforce`, `sci-c3.slot2.accel`, `sci-c4.group.support`, `sci-c4.group.core`, `sci-c4.group.stretch`, `sci-c4.response.pw-prereq`, `sci-c4.response.ncle`, `sci-c4.response.pw-enrich`, `sci-b1.text`, `sci-b2.text`, `sci-b3.text`, `sci-b4.text`
- **english** (32): `topic`, `title`, `teacher.name`, `stimulus`, `achievement`, `eng-c1.prompt`, `eng-c1.option.a`, `eng-c1.option.b`, `eng-c1.option.c`, `eng-c1.option.d`, `eng-c2.card.justify`, `eng-c2.card.passage`, `eng-c2.card.infer`, `eng-c2.card.clues`, `eng-c3.prompt`, `eng-c3.template`, `eng-c3.slot1.direct`, `eng-c3.slot1.ebq`, `eng-c3.slot1.vocab`, `eng-c3.slot2.repeat`, `eng-c3.slot2.support`, `eng-c3.slot2.every`, `eng-c4.group.explicit`, `eng-c4.group.basic`, `eng-c4.group.strong`, `eng-c4.response.pw-prereq`, `eng-c4.response.ncle`, `eng-c4.response.pw-enrich`, `eng-b1.text`, `eng-b2.text`, `eng-b3.text`, `eng-b4.text`
- **math** (51): `topic`, `title`, `teacher.name`, `achievement`, `math-c1.title`, `math-c1.prompt`, `math-c1.effective`, `math-c1.lessEffective`, `math-c1.recovery.hint`, `math-c1.option.a`, `math-c1.option.b`, `math-c1.option.c`, `math-c1.option.d`, `math-c2.title`, `math-c2.prompt`, `math-c2.effective`, `math-c2.lessEffective`, `math-c2.recovery.hint`, `math-c2.card.discuss`, `math-c2.card.present`, `math-c2.card.gaps`, `math-c2.card.think`, `math-c3.title`, `math-c3.prompt`, `math-c3.evidence`, `math-c3.effective`, `math-c3.lessEffective`, `math-c3.recovery.hint`, `math-c3.recovery.variantA.scene[0]`, `math-c3.template`, `math-c3.slot1.tq`, `math-c3.slot1.ip`, `math-c3.slot1.dc`, `math-c3.slot2.mem`, `math-c3.slot2.explain`, `math-c3.slot2.more`, `math-c4.title`, `math-c4.prompt`, `math-c4.effective`, `math-c4.lessEffective`, `math-c4.recovery.hint`, `math-c4.group.inverse`, `math-c4.group.core`, `math-c4.group.stretch`, `math-c4.response.pw-prereq`, `math-c4.response.ncle`, `math-c4.response.pw-enrich`, `math-b1.text`, `math-b2.text`, `math-b3.text`, `math-b4.text`
- **arabic** (30): `title`, `stimulus`, `achievement`, `ar-c1.prompt`, `ar-c1.option.a`, `ar-c1.option.b`, `ar-c1.option.c`, `ar-c1.option.d`, `ar-c2.card.relation`, `ar-c2.card.present`, `ar-c2.card.formulate`, `ar-c2.card.read`, `ar-c3.prompt`, `ar-c3.template`, `ar-c3.slot1.gq`, `ar-c3.slot1.direct`, `ar-c3.slot1.reread`, `ar-c3.slot2.distinguish`, `ar-c3.slot2.first`, `ar-c3.slot2.longest`, `ar-c4.group.explicit`, `ar-c4.group.skills`, `ar-c4.group.mastery`, `ar-c4.response.pw-prereq`, `ar-c4.response.ncle`, `ar-c4.response.pw-enrich`, `ar-b1.text`, `ar-b2.text`, `ar-b3.text`, `ar-b4.text`
- **social** (31): `topic`, `title`, `teacher.name`, `achievement`, `soc-c1.prompt`, `soc-c1.option.a`, `soc-c1.option.b`, `soc-c1.option.c`, `soc-c1.option.d`, `soc-c2.card.discuss`, `soc-c2.card.display`, `soc-c2.card.compare`, `soc-c2.card.observe`, `soc-c3.prompt`, `soc-c3.template`, `soc-c3.slot1.mem`, `soc-c3.slot1.cq`, `soc-c3.slot1.dc`, `soc-c3.slot2.climate`, `soc-c3.slot2.combo`, `soc-c3.slot2.gov`, `soc-c4.group.maps`, `soc-c4.group.basic`, `soc-c4.group.advanced`, `soc-c4.response.guided`, `soc-c4.response.ncle`, `soc-c4.response.enrich`, `soc-b1.text`, `soc-b2.text`, `soc-b3.text`, `soc-b4.text`
- **islamic** (29): `stimulus`, `achievement`, `isl-c1.prompt`, `isl-c1.option.a`, `isl-c1.option.b`, `isl-c1.option.c`, `isl-c1.option.d`, `isl-c2.card.link`, `isl-c2.card.present`, `isl-c2.card.discuss`, `isl-c2.card.think`, `isl-c3.prompt`, `isl-c3.template`, `isl-c3.slot1.nodisc`, `isl-c3.slot1.dialogue`, `isl-c3.slot1.define`, `isl-c3.slot2.others`, `isl-c3.slot2.moral`, `isl-c3.slot2.property`, `isl-c4.group.concept`, `isl-c4.group.apply`, `isl-c4.group.analyze`, `isl-c4.response.simple`, `isl-c4.response.ncle`, `isl-c4.response.complex`, `isl-b1.text`, `isl-b2.text`, `isl-b3.text`, `isl-b4.text`
