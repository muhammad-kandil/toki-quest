# Boys' class (Mr. Saeed): every changed string

Branch `claude/mr-ms-class`. Source of truth: `docs/quest/mock/v2/class.js` (`BOYS` and `CH`). This file is generated from it; regenerate it when that map changes.

When the player picks **Mr. · أستاذ**, these strings replace the girls' class strings. The girls' path (Ms. Sara) is unchanged.

- **Alef strings** (first table): Alef's English is kept word for word except the teacher's name. The Arabic is the team's translation; only the teacher's name and the verb that agrees with the teacher change. Needs Alef sign-off.
- **Team drafts and UI copy** (second table): ours. Arabic uses masculine students and masculine address to the player (imperatives).
- **Choose screen** (third table): new copy, shown to everyone before the title.

All Arabic here needs a native review before release.

## 1. Alef strings (teacher's name and agreement only)

| Key | Girls' Arabic (today) | Boys' Arabic | Boys' English |
|---|---|---|---|
| `M.teacher.name` | المعلمة سارة | المعلم سعيد | Mr. Saeed |
| `M.challenges.0.prompt` | كيف ينبغي للمعلمة سارة أن تبدأ الحصة؟ | كيف ينبغي للمعلم سعيد أن يبدأ الحصة؟ | How should Mr. Saeed begin? |
| `M.challenges.1.prompt` | تريد المعلمة سارة التحقق من فهم الطلبة للعمليات العكسية قبل تقديم المفهوم الجديد. ترتيب البطاقات الآتية في التسلسل الأنسب. | يريد المعلم سعيد التحقق من فهم الطلبة للعمليات العكسية قبل تقديم المفهوم الجديد. ترتيب البطاقات الآتية في التسلسل الأنسب. | Mr. Saeed wants to check students' understanding of inverse operations before introducing the new concept. Arrange the following cards in the most appropriate sequence. |
| `M.challenges.2.template` | ينبغي للمعلمة سارة استخدام {1} لتشجيع الطلبة على {2}. | ينبغي للمعلم سعيد استخدام {1} لتشجيع الطلبة على {2}. | Mr. Saeed should use {1} to encourage students to {2}. |
| `M.challenges.3.prompt` | بناءً على النقاش الصفي، تحدّد المعلمة سارة ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة التعليمية الأنسب. | بناءً على النقاش الصفي، يحدّد المعلم سعيد ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة التعليمية الأنسب. | Based on the classroom discussion, Mr. Saeed identifies three groups of students. Match each group with the most appropriate instructional response. |

## 2. Team drafts and UI copy

| Key | Girls' Arabic (today) | Boys' Arabic | Boys' English |
|---|---|---|---|
| `M.intro.0` | يُقرَع الجرس، ويفتح طلبة الصف السابع لدى المعلمة سارة أجهزتهم. | يُقرَع الجرس، ويفتح طلبة الصف السابع لدى المعلم سعيد أجهزتهم. | The bell rings. Mr. Saeed's Grade 7 students open their devices. |
| `M.intro.2` | أمامها عشر دقائق لتهيئتهم لتعلّم ذي معنى. | أمامه عشر دقائق لتهيئتهم لتعلّم ذي معنى. | He has ten minutes to prepare them for meaningful learning. |
| `M.challenges.0.recovery.scene.1` | تحتاج المعلمة سارة إلى إعادة تركيز الصف قبل التحدي الثاني. | يحتاج المعلم سعيد إلى إعادة تركيز الصف قبل التحدي الثاني. | Mr. Saeed needs to refocus the class before Challenge 2. |
| `M.challenges.0.recovery.choice.prompt` | كيف تعيد المعلمة سارة تركيز الصف؟ | كيف يعيد المعلم سعيد تركيز الصف؟ | How does Mr. Saeed refocus the class? |
| `M.challenges.2.recovery.choice.prompt` | ماذا تسأل المعلمة سارة؟ | ماذا يسأل المعلم سعيد؟ | What does Mr. Saeed ask? |
| `M.challenges.2.recovery.variants.0.choice.prompt` | استخدام الأسئلة الموجّهة لكشف المفهوم الخاطئ: ماذا تسأل المعلمة سارة؟ | استخدام الأسئلة الموجّهة لكشف المفهوم الخاطئ: ماذا يسأل المعلم سعيد؟ | Use targeted questioning to uncover the misconception. What does Mr. Saeed ask? |
| `M.challenges.2.recovery.variants.1.choice.prompt` | كيف تساعد المعلمة سارة الطالب على تبرير إجابته؟ | كيف يساعد المعلم سعيد الطالب على تبرير إجابته؟ | How does Mr. Saeed help the student justify the answer? |
| `M.challenges.3.recovery.scene.0` | تعود المعلمة سارة إلى الأدلة على السبورة. | يعود المعلم سعيد إلى الأدلة على السبورة. | Mr. Saeed looks again at the whiteboard evidence. |
| `ST.0.who` | دانة | راشد | Rashid |
| `ST.0.nudge` | قبل أن تبدأ أي طالبة: ماذا تحتاج الطالبات إلى معرفته عن حصة اليوم؟ | قبل أن يبدأ أحد: ماذا يحتاج الطلبة إلى معرفته عن حصة اليوم؟ | (same) |
| `ST.0.line` | دانة مستعدة، وهي تنتظر أن تعرف غاية حصة اليوم. | راشد مستعد، وهو ينتظر أن يعرف غاية حصة اليوم. | Rashid is ready. He is waiting to find out what today is for. |
| `ST.0.tomorrow` | قبل أي نشاط: عرض هدف التعلّم ومعايير النجاح، وترك لحظة للصف لقراءتها. | قبل أي نشاط، اعرض هدف التعلّم ومعايير النجاح، وامنح الصف لحظة لقراءتها. | (same) |
| `ST.1.who` | ميرة | ماجد | Majid |
| `ST.1.nudge` | أي خطوة تمنح دليلًا قبل تقرير ما تحتاجه كل طالبة؟ | أي خطوة تمنحك دليلًا قبل أن تقرّر ما يحتاجه كل طالب؟ | (same) |
| `ST.1.line` | تعلّمت ميرة العمليات العكسية في الفصل الماضي، والمعلمة سارة ليست متأكدة من أنها ما زالت تتقنها. | تعلّم ماجد العمليات العكسية في الفصل الماضي، والمعلم سعيد ليس متأكدًا من أنه ما زال يتقنها. | Majid met inverse operations last term. Mr. Saeed is not sure they stayed. |
| `ST.1.tomorrow` | عرض مسألة واحدة من المتطلبات السابقة، ثم وقت هادئ للتفكير، ثم نقاش قبل تحديد ما يحتاجه كل طالب. | اعرض مسألة واحدة من المتطلبات السابقة، ثم امنح وقتًا هادئًا للتفكير، ثم ناقش قبل أن تحدّد ما يحتاجه كل طالب. | (same) |
| `ST.2.who` | علياء | علي | Ali |
| `ST.2.nudge` | ما الذي يكشف لك كيف توصّلت علياء إلى 17؟ | ما الذي يكشف لك كيف توصّل علي إلى 17؟ | What would show you how Ali got 17? |
| `ST.2.recEdit.A.scene.0` | ما زالت لوحة علياء تقول 17. | ما زالت لوحة علي تقول 17. | Ali’s board still says 17. |
| `ST.2.recEdit.A.options.a1.text` | «كيف توصّلتِ إلى 17؟» | «كيف توصّلتَ إلى 17؟» | (same) |
| `ST.2.recEdit.A.options.a1.feedback` | السؤال المفتوح يتيح لعلياء أن تعرض خطواتها، فيظهر المفهوم الخاطئ بكلماتها. | السؤال المفتوح يتيح لعلي أن يعرض خطواته، فيظهر المفهوم الخاطئ بكلماته. | An open question lets Ali show his own steps, so the misconception comes out in his words. |
| `ST.2.recEdit.B.before.0` | المعلمة سارة: «كيف توصّلتِ إلى 7؟» | المعلم سعيد: «كيف توصّلتَ إلى 7؟» | Mr. Saeed: “How did you get 7?” |
| `ST.2.good.0.line` | «أضفتُ ٥، لكن عليّ أن أطرح ٥ من الطرفين ليبقى الميزان متوازنًا.» | «أضفتُ ٥، لكن يجب أن أطرح ٥ من الطرفين ليبقى الميزان متوازنًا.» | (same) |
| `ST.2.line` | كتبت علياء 17، وهي واثقة من إجابتها. | كتب علي 17، وهو واثق من إجابته. | Ali wrote 17, and he is sure of it. |
| `ST.2.tomorrow` | عند إجابة خاطئة، أو صحيحة بلا تفسير: السؤال أولًا «كيف توصّلت إلى ذلك؟» قبل التصحيح. | عند إجابة خاطئة، أو صحيحة بلا تفسير، اسأل أولًا «كيف توصّلت إلى ذلك؟» قبل أن تصحّح. | (same) |
| `ST.3.who` | شيخة | سيف | Saif |
| `ST.3.nudge` | النظر مجددًا إلى ما أظهرته كل مجموعة على سبوراتها. | انظر مجددًا إلى ما أظهرته كل مجموعة على سبوراتها. | (same) |
| `ST.3.line` | أنهت شيخة مبكرًا، وعلى بُعد مقعدين ما زالت زميلة لها عالقة في الخطوة الأولى. | أنهى سيف مبكرًا، وعلى بُعد مقعدين ما زال زميل له عالقًا في الخطوة الأولى. | Saif finished early. Two desks away, someone is still stuck on the first step. |
| `ST.3.tomorrow` | بعد التحقق: التخطيط لثلاث خطوات تالية، دعم وتعلّم أساسي وإثراء، وفق ما أظهره الطلبة. | بعد التحقق، خطّط لثلاث خطوات تالية: دعم وتعلّم أساسي وإثراء، وفق ما أظهره الطلبة. | (same) |
| `UI.sara` | المعلمة سارة | المعلم سعيد | Mr. Saeed |
| `UI.start` | دخول الصف | ادخل الصف | (same) |
| `UI.tap` | اللمس للمتابعة | المس للمتابعة | (same) |
| `UI.c1Hint` | لمس البطاقة لقراءتها، ثم سحبها إلى الصف لتنفيذها. | المس البطاقة لقراءتها، ثم اسحبها إلى الصف لتنفيذها. | (same) |
| `UI.play` | تنفيذ هذه البطاقة | نفّذ هذه البطاقة | (same) |
| `UI.dropHere` | الإفلات هنا | أفلِتها هنا | (same) |
| `UI.c2Hint` | سحب اللوحات لترتيبها، ثم تشغيل الحصة. | اسحب اللوحات لترتيبها، ثم شغّل الحصة. | (same) |
| `UI.run` | تشغيل | شغّلها | (same) |
| `UI.c3Hint` | سحب قطعة إلى كل فراغ. | اسحب قطعة إلى كل فراغ. | (same) |
| `UI.c4Hint` | تسليم كل خطة إلى المجموعة المناسبة. | سلّم كل خطة إلى المجموعة المناسبة. | (same) |
| `UI.handOut` | تسليمها | سلّمها | (same) |
| `UI.rewind` | إعادة المحاولة | أعد المحاولة | (same) |
| `UI.rewindNote` | لمشاهدة ما قد يحدث بطريقة أخرى. | شاهد ما قد يحدث بطريقة أخرى. | (same) |
| `UI.hint` | لحظة تفكير | فكّر في ذلك | (same) |
| `UI.tomorrow` | للتجربة غدًا | جرّب هذا غدًا | (same) |
| `UI.youChose` | اختيارك | اخترتَ | (same) |
| `UI.c4Tray` | خططك · سحب خطة إلى طاولة | خططك · اسحب خطة إلى طاولة | (same) |
| `UI.c4Let` | إفلات الخطة لتسليمها | اترك الخطة لتسليمها | (same) |
| `UI.again` | اللعب مجددًا لمشاهدة المسارات الأخرى | العب مجددًا لتشاهد المسارات الأخرى | (same) |
| `UI.skip` | تخطٍّ | تخطَّ | (same) |
| `UI.fbH` | رأيك في التجربة | أخبرنا كيف كانت التجربة | (same) |
| `UI.fbQ2` | هل من رغبة في لعب الحصة التالية؟ | هل ستلعب الحصة التالية؟ | (same) |
| `UI.fbQ3` | ما الذي يستحق التغيير؟ | ما الذي تودّ تغييره؟ | (same) |
| `UI.fbFoot` | لا اسم ولا نتيجة مرفقة. لا يُرسل أي شيء عنك. | لا اسم ولا نتيجة مرفقة. لا يُرسل أي شيء عنك. | (same) |
| `T.alya` | علياء | علي | Ali |
| `T.shaikha` | شيخة | سيف | Saif |
| `ST.0.state` | مستعدة | مستعد | (same) |
| `ST.1.state` | هل تتذكّر؟ | هل يتذكّر؟ | (same) |
| `ST.2.state` | واثقة من 17 | واثق من 17 | (same) |
| `ST.3.state` | أنهت مبكرًا | أنهى مبكرًا | (same) |
| `UI.doorTap` | لمس المقبض | المس المقبض | (same) |
| `UI.doorOpen` | فتح باب الصف | افتح باب الصف | (same) |
| `UI.chSkip` | اللمس للتخطي | المس للتخطي | (same) |

## 3. Choose screen (new)

| Key | Arabic | English |
|---|---|---|
| `CH.kicker` | الرياضيات · الصف السابع | Maths · Grade 7 |
| `CH.h` | أهلًا وسهلًا | Welcome, teacher |
| `CH.q` | كيف نخاطبكم؟ | How should we address you? |
| `CH.msSub` | أدرّس صفًّا للبنات | You teach a girls’ class |
| `CH.mrSub` | أدرّس صفًّا للبنين | You teach a boys’ class |
| `CH.what` | ما الذي يتغيّر | What changes |
| `CH.ms` | صف المعلمة سارة مع دانة وميرة وعلياء وشيخة. | Ms. Sara’s class with Dana, Meera, Alya and Shaikha. |
| `CH.mr` | صف المعلم سعيد مع أربعة طلاب، والمشاهد نفسها. | Mr. Saeed’s class with four boys, same scenes. |
| `CH.same` | الدرس والخيارات ومحتوى ألف تبقى كما هي تمامًا. | The lesson, choices and Alef content stay exactly the same. |
| `CH.foot` | يمكن تغيير هذا الاختيار في أي وقت. لا يُرفع أي تقرير عنكم. | You can change this any time. Nothing about you is reported. |
| `CH.change` | تغيير الصف | Change class |

Note: Arabic unchanged (English only differs): `UI.fbFoot`

Note: `ST.2.good.0.line` uses «يجب» because «عليّ» ("I must") reads like the name Ali (علي) in his own bubble.
