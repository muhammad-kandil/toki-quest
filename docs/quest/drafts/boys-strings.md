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
| `ST.0.state` | مستعدة | مستعد | (same) |
| `ST.1.state` | هل تتذكّر؟ | هل يتذكّر؟ | (same) |
| `ST.2.state` | واثقة من 17 | واثق من 17 | (same) |
| `ST.3.state` | أنهت مبكرًا | أنهى مبكرًا | (same) |
| `UI.doorTap` | لمس المقبض | المس المقبض | (same) |
| `UI.doorOpen` | فتح باب الصف | افتح باب الصف | (same) |
| `ST.0.nudge` | قبل أن تبدأ أي طالبة: ماذا تحتاج الطالبات إلى معرفته عن حصة اليوم؟ | قبل أن يبدأ أحد: ماذا يحتاج الطلبة إلى معرفته عن حصة اليوم؟ | (same) |
| `ST.0.line` | دانة تنقر بقلمها. السبورة ما زالت فارغة. | راشد ينقر بقلمه. السبورة ما زالت فارغة. | Rashid taps his pen. The board is still blank. |
| `UI.c1Ask` | «درس سهل اليوم، أستاذة؟» | «درس سهل اليوم، أستاذ؟» | “Easy topic today, Ustadh?” |
| `UI.c1BadA` | «أستاذة، نحل شو؟ ما عرفنا شو الهدف!» | «أستاذ، نحل شو؟ ما عرفنا شو الهدف!» | “Ustadh, solve for what? You didn’t say why!” |
| `UI.c1BadC` | «أستاذة، علّقت في أول سؤال، نسيت الطريقة!» | «أستاذ، علّقت في أول سؤال، نسيت الطريقة!» | “Ustadh, I’m stuck on question one already!” |
| `UI.c1Open1` | «صباح الخير أستاذة! نفتح اللابتوب ولا نصبر؟» | «صباح الخير أستاذ! نفتح اللابتوب ولا نصبر؟» | “Morning, Ustadh! Laptops open, or wait?” |
| `UI.c1Win` | «أوكي، موازنة المعادلات.. واضح أستاذة، يلا نبدأ.» | «أوكي، موازنة المعادلات.. واضح أستاذ، يلا نبدأ.» | “Okay, balancing equations. Got it, Ustadh. Let’s go.” |
| `UI.silBub` | «أستاذة! أنا! أعرف الجواب، وايد سهل!» | «أستاذ! أنا! أعرف الجواب، وايد سهل!» | “Ustadh! Me! I know it, easy!” |
| `UI.silHand` | سماع إجابة دانة | سماع إجابة راشد | Call on Rashid |
| `UI.c2Mis1` | «نفكر في شو أستاذة؟ اللوح بعده فاضي!» | «نفكر في شو أستاذ؟ اللوح بعده فاضي!» | “Think about what, Ustadh? The board’s still blank.” |
| `UI.c2Mis2` | «لحظة أستاذة.. توني أقرأ الأرقام!» | «لحظة أستاذ.. توني أقرأ الأرقام!» | “Wait, Ustadh! I barely read the numbers!” |
| `UI.c3Tap` | لمس لوح علياء. | لمس لوح علي. | Tap Ali’s board. |
| `UI.c3Blurt` | «اثناعش زائد خمسة يساوي سبعتاعش.. خلصت أستاذة!» | «اثناعش زائد خمسة يساوي سبعتاعش.. خلصت أستاذ!» | “Twelve plus five is seventeen. Done, Ustadh!” |
| `UI.c3Cut` | «لا علياء، الجواب سبعة…» | «لا علي، الجواب سبعة…» | “No, Ali, it’s seven…” |
| `UI.c3Probe` | «لحظة دانة. علياء، جرّبي تحطين سبعتاعش في المعادلة.» | «لحظة راشد. علي، جرّب تحط سبعتاعش في المعادلة.» | “Hold on, Rashid. Ali, test seventeen inside your equation.” |
| `UI.silReady` | «خلاص أستاذة.. أظن عرفت الحل.» | «خلاص أستاذ.. أظن عرفت الحل.» | “Okay, Ustadh… I think I’ve got it.” |
| `UI.c4Ins1` | «أستاذة، أطرح ولا أقسم؟ بعدني ألخبط بينهم.» | «أستاذ، أطرح ولا أقسم؟ بعدني ألخبط بينهم.» | “Ustadh, minus or divide next? I still mix them.” |
| `UI.c4Ins2` | «فهمت المراجعة أستاذة، جاهزة لدرس اليوم.» | «فهمت المراجعة أستاذ، جاهز لدرس اليوم.» | “Got the warm-up, Ustadh. Ready for today’s lesson.” |
| `UI.c4Ins3` | «خلصنا أستاذة.. أنا ودانة كتبنا مسألة أصعب.» | «خلصنا أستاذ.. أنا وراشد كتبنا مسألة أصعب.» | “Finished, Ustadh! Rashid and I made a harder one.” |
| `UI.c4Hard` | «أوف أستاذة.. صعبة وايد! صبري علي شوي!» | «أوف أستاذ.. صعبة وايد! اصبر علي شوي!» | “Whoa, Ustadh! Hard ones already?! Wait for me!” |
| `UI.c4Easy` | «أستاذة، هذي حليناها في ثانيتين!» | «أستاذ، هذي حليناها في ثانيتين!» | “Ustadh, we solved these in two seconds.” |
| `ST.0.tomorrow` | قبل أي نشاط: عرض هدف التعلّم ومعايير النجاح، وترك لحظة للصف لقراءتها. | قبل أي نشاط، اعرض هدف التعلّم ومعايير النجاح، وامنح الصف لحظة لقراءتها. | (same) |
| `ST.1.who` | ميرة | ماجد | Majid |
| `ST.1.nudge` | أي خطوة تمنح دليلًا قبل تقرير ما تحتاجه كل طالبة؟ | أي خطوة تمنحك دليلًا قبل أن تقرّر ما يحتاجه كل طالب؟ | (same) |
| `ST.1.line` | تعلّمت ميرة العمليات العكسية في الفصل الماضي، والمعلمة سارة ليست متأكدة من أنها ما زالت تتقنها. | تعلّم ماجد العمليات العكسية في الفصل الماضي، والمعلم سعيد ليس متأكدًا من أنه ما زال يتقنها. | Majid met inverse operations last term. Mr. Saeed is not sure they stayed. |
| `ST.1.tomorrow` | عرض مسألة واحدة من المتطلبات السابقة، ثم وقت هادئ للتفكير، ثم نقاش قبل تحديد ما يحتاجه كل طالب. | اعرض مسألة واحدة من المتطلبات السابقة، ثم امنح وقتًا هادئًا للتفكير، ثم ناقش قبل أن تحدّد ما يحتاجه كل طالب. | (same) |
| `ST.2.who` | علياء | علي | Ali |
| `ST.2.nudge` | ما الذي يكشف لك كيف توصّلت علياء إلى 17؟ | ما الذي يكشف لك كيف توصّل علي إلى 17؟ | What would show you how Ali got 17? |
| `ST.2.recEdit.A.scene.0` | ما زالت لوحة علياء تقول 17. | ما زالت لوحة علي تقول 17. | Ali’s board still says 17. |
| `ST.2.recEdit.A.options.a1.text` | «كيف توصّلتِ إلى 17؟» | «كيف توصّلتَ إلى 17؟» | (same) |
| `ST.2.recEdit.A.options.a1.feedback` | السؤال المفتوح يتيح لعلياء أن تعرض خطواتها، فيظهر المفهوم الخاطئ بكلماتها. | السؤال المفتوح يتيح لعليٍّ أن يعرض خطواته، فيظهر المفهوم الخاطئ بكلماته. | An open question lets Ali show his own steps, so the misconception comes out in his words. |
| `ST.2.recEdit.B.before.0` | المعلمة سارة: «كيف توصّلتِ إلى 7؟» | المعلم سعيد: «كيف توصّلتَ إلى 7؟» | Mr. Saeed: “How did you get 7?” |
| `ST.2.good.0.line` |  | «أضفتُ ٥، لكن يجب أن أطرح ٥ من الطرفين ليبقى الميزان متوازنًا.» | “I added 5, but I should take 5 away from both sides so it stays balanced.” |
| `ST.2.line` | كتبت علياء 17، وهي واثقة من إجابتها. | كتب علي 17، وهو واثق من إجابته. | Ali wrote 17, and he is sure of it. |
| `ST.2.tomorrow` | عند إجابة خاطئة، أو صحيحة بلا تفسير: السؤال أولًا «كيف توصّلت إلى ذلك؟» قبل التصحيح. | عند إجابة خاطئة، أو صحيحة بلا تفسير، اسأل أولًا «كيف توصّلتَ إلى ذلك؟» قبل أن تصحّح. | (same) |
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
| `UI.hint` | لحظة تفكير | تلميح | (same) |
| `UI.tomorrow` | للتجربة غدًا | جرّب هذا غدًا | (same) |
| `UI.youChose` | اختيارك | اخترتَ | (same) |
| `UI.c4Tray` | خططك · سحب خطة إلى طاولة | خططك · اسحب خطة إلى طاولة | (same) |
| `UI.c4Let` | إفلات الخطة لتسليمها | أفلِت الخطة لتسلّمها | (same) |
| `UI.againPlain` | اللعب مجددًا | العب مجددًا | (same) |
| `UI.preAsk` | فكّرن بصمت ٣٠ ثانية، ثم ارفعن ألواحكنّ. | فكّروا بصمت ٣٠ ثانية، ثم ارفعوا ألواحكم. | (same) |
| `UI.pNote` | بيننا فقط. تدريب لا أكثر، ولا يُرفع أي تقرير عنك. احكي لنا قصة واحدة عند الظهر. | بيننا فقط. تدريب لا أكثر، ولا يُرفع أي تقرير عنك. احكِ لنا قصة واحدة عند الظهر. | (same) |
| `UI.pBell` | أستاذة، رنّ الجرس! | أستاذ، رنّ الجرس! | Sir, the bell rang! |
| `UI.pDoor` | لمس باب الرياضيات | المس باب الرياضيات | (same) |
| `UI.greet` | صباح الخير يا أستاذة! | صباح الخير يا أستاذ! | Good morning, Mr. Saeed! |
| `UI.seenAll` | تم اكتشاف كل المسارات | اكتشفتَ المسارات كلّها | (same) |
| `M.branches.0.choice.prompt` | كيف تستجيب المعلمة سارة؟ | كيف يستجيب المعلم سعيد؟ | How does Mr. Saeed respond? |
| `M.branches.0.choice.options.0.text` | تطلب من الطالب التعويض بالعدد 13 في المعادلة والتحقق. | يطلب من الطالب التعويض بالعدد 13 في المعادلة والتحقق. | (same) |
| `M.branches.0.choice.options.1.text` | تكتب الخطوات على سبورة الطالب. | يكتب الخطوات على سبورة الطالب. | (same) |
| `M.branches.1.choice.prompt` | ماذا تفعل المعلمة سارة؟ | ماذا يفعل المعلم سعيد؟ | What does Mr. Saeed do? |
| `M.branches.1.choice.options.0.text` | تطلب من الطالب شرح إجابته لزميله خطوة بخطوة. | يطلب من الطالب شرح إجابته لزميله خطوة بخطوة. | (same) |
| `M.branches.1.choice.options.1.text` | تنتقل إلى ما بعده، فالإجابة صحيحة. | ينتقل إلى ما بعده، فالإجابة صحيحة. | (same) |
| `M.branches.2.choice.prompt` | كيف تستجيب المعلمة سارة؟ | كيف يستجيب المعلم سعيد؟ | How does Mr. Saeed respond? |
| `M.branches.2.choice.options.0.text` | تستخدم نموذج الميزان: يجب أن يتساوى الطرفان. | يستخدم نموذج الميزان: يجب أن يتساوى الطرفان. | (same) |
| `M.branches.2.choice.options.1.text` | تطلب من الطلبة كتابة س أولًا دائمًا. | يطلب من الطلبة كتابة س أولًا دائمًا. | (same) |
| `M.branches.3.choice.prompt` | ماذا تخطط لهم المعلمة سارة؟ | ماذا يخطط لهم المعلم سعيد؟ | What does Mr. Saeed plan for them? |
| `UI.skip` | تخطٍّ | تخطَّ | (same) |
| `UI.fbH` | رأيك في التجربة | أخبرنا كيف كانت التجربة | (same) |
| `UI.fbQ2` | هل من رغبة في لعب الحصة التالية؟ | هل ستلعب الحصة التالية؟ | (same) |
| `UI.fbQ3` | ما الذي يستحق التغيير؟ | ما الذي تودّ تغييره؟ | (same) |
| `T.alya` | علياء | علي | Ali |
| `T.shaikha` | شيخة | سيف | Saif |

## 3. Choose screen (new)

| Key | Arabic | English |
|---|---|---|
| `CH.kicker` | الرياضيات · الصف السابع | Maths · Grade 7 |
| `CH.h` | أهلًا بك | Welcome, teacher |
| `CH.q` | كيف نخاطبكم؟ | How should we address you? |
| `CH.msSub` | أدرّس صفًّا للبنات | You teach a girls’ class |
| `CH.mrSub` | أدرّس صفًّا للبنين | You teach a boys’ class |
| `CH.what` | ما الذي يتغيّر | What changes |
| `CH.ms` | صف المعلمة سارة مع دانة وميرة وعلياء وشيخة. | Ms. Sara’s class with Dana, Meera, Alya and Shaikha. |
| `CH.mr` | صف المعلم سعيد مع أربعة طلاب، والمشاهد نفسها. | Mr. Saeed’s class with four boys, same scenes. |
| `CH.same` | الدرس والخيارات ومحتوى ألف تبقى كما هي تمامًا. | The lesson, choices and Alef content stay exactly the same. |
| `CH.foot` | يمكن تغيير هذا الاختيار في أي وقت. لا يُرفع أي تقرير عنكم. | You can change this any time. Nothing about you is reported. |
| `CH.change` | تغيير الصف | Change class |

## 4. Alef wording: suggestions for sign-off (not changed in the game)

These are Alef's own Arabic strings, kept word for word on both paths. A playtester flagged them; we suggest the changes below and wait for Alef before touching them.

| Key | Today (Alef) | Suggested | Why |
|---|---|---|---|
| `M.challenges.1.prompt` | ترتيب البطاقات الآتية في التسلسل الأنسب. | رتّب البطاقات الآتية في التسلسل الأنسب. | An instruction to the player reads better as an imperative than a verbal noun. |
| `M.challenges.3.prompt` | مطابقة كل مجموعة مع الاستجابة التعليمية الأنسب. | طابِق كل مجموعة مع الاستجابة التعليمية الأنسب. | Same: imperative for the instruction. |
| `M.challenges.2.recovery.variants.0.choice.prompt` | استخدام الأسئلة الموجّهة لكشف المفهوم الخاطئ: … | استخدم الأسئلة الموجّهة لكشف المفهوم الخاطئ: … | Same: imperative for the instruction. |

On the Mr. path the imperatives would be masculine (رتّب، طابِق، استخدم are the same written form); on the Ms. path the girls' class keeps the neutral wording until Alef decides.

### Missing shadda in Alef strings (listed, not changed)

| Key | Today (Alef) | With shadda |
|---|---|---|
| `M.topic` | حل المعادلات الخطية ذات الخطوة الواحدة | حلّ المعادلات الخطية ذات الخطوة الواحدة |
| `M.challenges.0.options.3` | البدء بشرح خطوات حل المعادلات | البدء بشرح خطوات حلّ المعادلات |
| `M.challenges.2.slots.1.options.2` | حل مزيد من الأسئلة | حلّ مزيد من الأسئلة |
| `M.challenges.3.lessEffective` | قد لا تلبي … | قد لا تلبّي … |

The team's own copies of these words now carry the shadda: the board goal (اليوم: حلّ المعادلات …) and the device screens' lesson and topic titles (حلّ المعادلات).

Note: Arabic unchanged (English only differs): `UI.fbFoot`

Notes:
- `ST.2.good.0.line` uses «يجب» because «عليّ» ("I must") reads like the name Ali (علي) in his own bubble. It was missing from the earlier list.
- `M.branches.*` (the four branching events) are not switched on in the game. Their Arabic drafts now write س instead of x on both paths, and the Mr. path carries Mr. Saeed and masculine verbs, so they are ready if Alef turns them on. Their `text` lines are Alef's and are unchanged.
- C2 Present Mode slide (ours, both paths): `UI.preTag` «تهيئة · العمليات العكسية» / "Warm-up · Inverse operations", the problem «□ + ٥ = ١٢» / "□ + 5 = 12" (missing addend, so it checks inverse operations), and `UI.preAsk` (feminine plural on the Ms. path, masculine plural on the Mr. path, above). Alef's card line "Present a prerequisite problem using Present Mode." is unchanged.
- `CH.h` is neutral («أهلًا بك») because the player has not chosen yet on that screen.
