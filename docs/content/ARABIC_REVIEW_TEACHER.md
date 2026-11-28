# Arabic content review: teacher game

**Game:** Every Classroom Has a Story | لكل صفّ حكاية (Grade 7 science: dissolving and the particle model)
**Reviewer role:** Arabic language lead. Native, Emirati-educated Arabic speaker and former Arabic/science teacher in UAE public schools.
**Scope:** the Arabic side of every bilingual string in `src/teacher/data/universe.ts`, `src/teacher/data/universe/*.ts` (OPEN-01…05, L01–L05, F01–F06, E01–E05, R01–R06, END-A…D), `resources.ts`, `shop.ts`, `termPass.ts`, `campus.ts`, `src/teacher/strings.ts` (all UI chrome for screens and components), and the one inline UI string in `src/teacher/content.ts`.
**Out of scope:** `data/adventures/*` (legacy and sample missions, not shown to players) and `dev/*` fixtures.
**Authoritative and unchanged:** the storyboard Arabic in `docs/design/storyboards/opening.txt` and `endings.txt`, which covers OPEN-01…05, the student lines in OPEN-03, and the END-A…D narration.

## Counts

| | |
|---|---|
| Unique bilingual strings reviewed (en + ar pairs) | **1,210** |
| Arabic strings changed | **270** (≈ 225 targeted edits + one global term change, الجزيئات → الجسيمات) |
| English strings, ids or structure changed | **0**, checked by re-extracting every pair and comparing the English side |
| Checks | `npx tsc --noEmit -p .` passes · `npx vite-node tools/teacher/check-content.ts` → *Content OK* |

## 1. Glossary (now applied consistently)

| Concept (EN) | Arabic term | Notes |
|---|---|---|
| particle / particle model | **الجسيمات / نموذج الجسيمات** | Was **جزيئات** (*molecules*) in 60+ strings. The UAE science curriculum uses الجسيمات for the particle model. Using جزيئات is a science error, and the start screen already said نموذج الجسيمات. |
| dissolve / dissolving | **يذوب / الذوبان** | Used only for a solute in a solvent. |
| melt / melting | **ينصهر / الانصهار** | Ice is now described as dripping (يقطر ماءً), never as يذوب, because the game teaches that melting and dissolving are different. |
| mass | **الكتلة** | Students may say وزن in their own speech, as the English does ("weight"). |
| conservation of mass | **حفظ الكتلة** · "the mass is conserved" = الكتلة محفوظة | |
| solute | **المذاب** | |
| beaker | **الكأس (الزجاجية)** | Feminine noun: الكأس المفتوحة. |
| marbles / jar | **الكرات الزجاجية / الوعاء** | Was برطمان, which is a dialect word. |
| demo (teacher demonstration) | **العرض العملي** | Keeps it apart from **وضع العرض** (Present Mode) and **عرض الصف** (class view). |
| learning intention | **هدف التعلّم** | |
| misconception | **الفهم الخاطئ** | |
| prerequisite | **المتطلّب السابق** | |
| evidence | **الدليل / الأدلة** | |
| reason / reasoning | **التعليل** | Was الأسباب in F06 ("reasons count" → التعليل يُحتسب). |
| need (open / unresolved) | **حاجة لم تُلبَّ بعد** | Replaces the calques الحاجة المفتوحة and الحاجة غير المحلولة. |
| Launch · Facilitate & Synthesise · Extend & Assess | **الافتتاح · التيسير والتركيب · التوسّع والتقييم** | Three spellings were in use (التوليف / التركيب, الإثراء / التوسّع). The UI already used التيسير والتركيب and التوسّع, so the scenario meta lines and the journey/badge text now match. Pending SME confirmation (Q1). |
| extension / stretch / enrichment | **الإثراء** | An activity or Pathways level, as opposed to the lesson stage (التوسّع). |
| reinforcement · readiness | **التعزيز · الاستعداد** | |
| exit ticket | **بطاقة الخروج** | Already consistent, and matches the coach game. تذكرة الخروج was not used (Q3). |
| assign (tool) | **التكليف** | |
| practice | **التدريب** | |
| class view | **عرض الصف** | |
| practice assessment | **الاختبار التجريبي** | Was تقييم التدريب. |
| engagement (UI note) | **التفاعل** | Was الانخراط. Now matches the coach game glossary. |
| participation | **المشاركة** | |
| classroom energy | **الحيوية** | Was طاقة, which a science teacher reads as physical energy. The teacher's own HUD "Energy" stays الطاقة. |
| sports day | **اليوم الرياضي** | The UAE school usage. Was يوم الرياضة. |
| teaching assistant | **المعلّمة المساعدة** | Was مساعدة التدريس. |
| tap | **اضغطي** | Matches the storyboard (اضغطي على كل طالب). UI had 12 × انقري. |
| Alef (platform) | **«ألف»** in guillemets | The company name stays **ألف للتعليم** without them. |
| XP | **نقاط الخبرة**, with a count: **نقطة خبرة** | All XP values are 30 / 50 / 100, which take the singular. |

**Conventions:**
- The player is always addressed in the feminine (أنتِ / ـكِ / ـي), as the storyboard and the `strings.ts` header state. Student speech to the teacher uses أستاذة.
- Takeaways and "Try it Monday" lines now follow the same rule. They were masculine (اختم، اطلب، جرّبه…) while the label beside them said جرّبيه.
- Arabic-Indic digits in authored text.
- Arabic punctuation (، ؛ ؟) and « » for quotes. Where a quote sits inside a quote, the inner one uses "…".

## 2. The 20 most important changes

| # | Where | Before | After | Why |
|---|---|---|---|---|
| 1 | All scenarios (60+ strings) | جزيئات السكر / نموذج الجزيئات | جسيمات السكر / نموذج الجسيمات | Science accuracy: *molecules* is not *particles*. The curriculum term is الجسيمات. |
| 2 | L01 omarGuess clue | مكعب ثلج **يذوب** | مكعب ثلج **يقطر ماءً** | In the one scene built on the melting/dissolving confusion, the Arabic itself said ice "dissolves". |
| 3 | 22 takeaways (L01–R06) | اكتشف… تختار / اسمع… استجب / اختم / وجّه… | اكتشفي… تختاري / اسمعي… استجيبي / اختمي / وجّهي… | Every other string in each scenario addresses Ms. Mariam in the feminine. The takeaway switched to masculine. |
| 4 | resources.ts (13 Monday lines) | جرّبه يوم الاثنين: اعرض… اطلب… | جرّبيه يوم الاثنين: اعرضي… اطلبي… | The label above the line says جرّبيه. Teams and Pathways (plural) now take جرّبيها. |
| 5 | END-B end card (universe.ts + strings.ts) | تبدأ الجلسة القادمة بالحاجة المفتوحة. ويبقى كل التقدّم ونقاط الخبرة محفوظًا | تبدأ الجلسة القادمة من الحاجة التي لم تُلبَّ بعد. ويبقى تقدّمكِ كله ونقاط الخبرة محفوظة | "Open need" was a calque, and محفوظًا did not agree with its two subjects. The two copies of the line also differed. |
| 6 | END-A end card | تنتقل حالات الطلاب… بتنويع جديد | ينتقل وضع كل طالب كما هو… بموقف جديد واحد | حالات reads as *cases*, and تنويع as a musical variation. The two copies differed. |
| 7 | END-C end card | الطالب المساعد | الطالب الذي ساعد زميله | الطالب المساعد reads as a job title ("student assistant"). |
| 8 | Stage names (kit.ts META, strings.ts, L01) | التيسير والتوليف / الإثراء والتقييم; افتتاح، ثم تيسير، ثم إثراء | التيسير والتركيب / التوسّع والتقييم; …ثم توسّع | Three names for the same two stages across screens. |
| 9 | F01 card | ٢ طالبان | طالبان | Arabic does not put a numeral before a dual. |
| 10 | strings.ts counters (10) | {n} بطاقات · {a} من {b} مراحل · التقيتِ {a} من {b} طلاب · بقيت {n} دقيقة | البطاقات: {n} · المراحل: {a} من {b} · الطلاب الذين التقيتِهم: {a} من {b} · الدقائق المتبقية: {n} | A noun after a variable number is wrong for 1, 2 and 11+. The "label: number" pattern is correct for any n. |
| 11 | L01 bubble (Sara) | «… «الجسيمات تنتشر» لم يكن منطقيًا بالنسبة إليّ.» | «استمعتُ، لكنني لم أفهم معنى "الجسيمات تنتشر".» | A calque of "didn't make sense to me", plus nested guillemets. A 12-year-old would not say it. |
| 12 | L01 / L04 marbles | الكرات… برطمان | الكرات الزجاجية… وعاء | برطمان is dialect and الكرات alone means balls. |
| 13 | F04 hint 1 | «ماذا ما زال طعمه في الماء؟» | «أيّ طعم ما زلتِ تشعرين به في الماء؟» | The original was ungrammatical as a question. |
| 14 | L01 / L02 / F05 | صار ماء · يصبح ماء | صار ماءً · يصير كله ماءً | The predicate of صار/أصبح takes the accusative. |
| 15 | L01 saraSeeWhy | الآن تعرفان كلتاكما | الآن تعرفين أنتِ وسارة | A second-person dual while addressing one person is confusing. |
| 16 | Demo vs Present Mode (L02, L05, F05) | العرض المخطّط / عرض محيّر / عرض الصف (for *class demo*) | العرض العملي المخطّط / عرض عملي محيّر / العرض العملي | The same word was used for *demo*, *Present Mode* and *class view*. |
| 17 | F06 + L05 | هبوط الطاقة / طاقة فقط / الأسباب تُحتسب | تراجع الحيوية / حيوية فقط / التعليل يُحتسب | In a science game, طاقة is a physics term, and "reasons" here means reasoning. |
| 18 | "Build" titles (L01 puzzle, laptop, L02 choice, L02 takeaway, E05 takeaway) | ابني رحلة التعلّم / ابني على… / ابنِ الغد | صمّمي رحلة التعلّم / انطلقي من… / شكّلي خطة الغد | Unvocalised ابني reads first as "my son". |
| 19 | L01 Omar choice | أخبر زميلك أولًا | دعيه يخبر زميله أولًا | A masculine imperative among feminine choices. The instruction is to Omar. |
| 20 | R02 / L01 / L03 calques | تموّج الفهم الخاطئ · القاعدة ستنكسر · إثراء فوق شقّ · خطوة جسر | انتشار الفهم الخاطئ · القاعدة ستخذله · إثراء على أساس متصدّع · خطوة تمهيدية | Literal English metaphors that do not exist in Arabic. |

**Also changed:**
- اليوم الرياضي throughout, including the shop items.
- «ألف» guillemets in the UI (13 strings).
- اضغطي replaces انقري (12 strings).
- Student speech made shorter and more natural: «ممكن آخذ السؤال الصعب؟», «ما دمنا لا نراه، فهو غير موجود.», «كم كانت قراءة الميزان قبل؟».
- Shop: القبعة المربّعات (ungrammatical) → القبعة ذات المربّعات.
- Campus: فصل الصف الرابع (redundant) → غرفة الصف الرابع.
- Captions: ترجمة (*translation*) → النص فوق الصور.

## 3. Open questions for an Alef SME

1. **NCLE lesson-stage names in Arabic.** Does Alef have official Arabic names for Launch / Facilitate & Synthesise / Extend & Assess? This review applied الافتتاح / التيسير والتركيب / التوسّع والتقييم.
2. **NCLE tool names** as they appear in Alef's Arabic UI. They are currently placeholders and need confirmation:
   - وضع العرض (Present Mode)
   - التلعيب (Gamification)
   - أحتاج مساعدة (Need Help)
   - اعرف السبب (See Why). This is a masculine imperative and sits oddly next to feminine address.
   - المساعد الذكي (AI Helper)
   - التدريب (Practice)
   - الفرق (Teams)
   - التكليف (Assign)
   - تقدّم الصف (Class Progress)
   - أظهر تعلّمي (Show My Learning)
   - تقييم الاستعداد للاختبار (Exam Prep Assessment)
   - المسارات (Alef Pathways). Does Alef keep "Pathways" in Latin script in Arabic?
3. **Exit ticket:** بطاقة الخروج (used here and in the coach game) or تذكرة الخروج?
4. **"Pedagogy Hub"** on the certificate is rendered مركز التربية. Is there an official Arabic name?
5. **Term Pass = مسار الفصل** clashes with المسارات (Pathways) and مسارك (your path). Suggest بطاقة الفصل or رحلة الفصل. This is a game decision, so it was not changed.
6. **Male players.** UAE Cycle 2 boys' schools have male teachers. Should the Arabic stay feminine (role-play as Ms. Mariam), or does Alef want a masculine or neutral variant of the second-person UI?
7. **Digits in interpolated values.** `fmt()` inserts Western digits (3، 30) while authored text uses Arabic-Indic (٢١٠ غ), so a single screen can mix them. This needs a code change (localise digits when `lang === 'ar'`). It was not changed here.
8. **English-side issues** (not editable in this pass, so the Arabic follows the English):
   - `S.gradeSeven` says "Grade 7 · Math" for a science lesson.
   - Shop "The class waters it on Sundays": Sunday is a weekend day in the UAE.
   - The Fraction wall poster is a maths item in a science game.
9. **Student register.** Student lines are light MSA with ممكن and يا أستاذة. Should Alef want more Emirati colour (e.g. «أبلة» instead of «أستاذة»), the lines would need a decision on dialect. The storyboard uses أستاذة, so that was kept.
