/* Mr./Ms. class choice. Ms. = Ms. Sara's girls' class (the default data, untouched). Mr. = Mr. Saeed's boys' class:
   the same scenes on the boys' paintings (public/quest/art/v2/math-boys), the boys' names, our draft lines and UI copy
   rewritten with masculine students and masculine address to the player in Arabic.
   Alef's own strings stay verbatim except the teacher's name and title (and, in Arabic, the verb that agrees with the
   teacher) in the five Alef strings that name Ms. Sara. Every changed Arabic string is listed in
   docs/quest/drafts/boys-strings.md for native review.
   The choice is saved in localStorage and, inside Telegram, in CloudStorage. ?class=m / ?class=f override it for testing. */
(function () {
  var KEY = 'mv2_class';
  var d = function (en, ar) { return { en: en, ar: ar, draft: true, arReview: true }; };
  /* Alef strings: English verbatim except the name; Arabic is the team translation with the teacher's agreement changed */
  var a = function (en, ar) { return { en: en, ar: ar, needsNativeReview: true }; };

  /* paths: M = MISSION, ST = STAGING, UI = UI, T = Alef screen strings */
  var BOYS = {
    /* --- Alef strings that name the teacher (name and agreement only) --- */
    'M.teacher.name': a('Mr. Saeed', 'المعلم سعيد'),
    'M.challenges.0.prompt': a('How should Mr. Saeed begin?', 'كيف ينبغي للمعلم سعيد أن يبدأ الحصة؟'),
    'M.challenges.1.prompt': a("Mr. Saeed wants to check students' understanding of inverse operations before introducing the new concept. Arrange the following cards in the most appropriate sequence.", 'يريد المعلم سعيد التحقق من فهم الطلبة للعمليات العكسية قبل تقديم المفهوم الجديد. ترتيب البطاقات الآتية في التسلسل الأنسب.'),
    'M.challenges.2.template': a('Mr. Saeed should use {1} to encourage students to {2}.', 'ينبغي للمعلم سعيد استخدام {1} لتشجيع الطلبة على {2}.'),
    'M.challenges.3.prompt': a('Based on the classroom discussion, Mr. Saeed identifies three groups of students. Match each group with the most appropriate instructional response.', 'بناءً على النقاش الصفي، يحدّد المعلم سعيد ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة التعليمية الأنسب.'),

    /* --- team drafts in the mission (intro, recovery scenes and choices) --- */
    'M.intro.0': d("The bell rings. Mr. Saeed's Grade 7 students open their devices.", 'يُقرَع الجرس، ويفتح طلبة الصف السابع لدى المعلم سعيد أجهزتهم.'),
    'M.intro.2': d('He has ten minutes to prepare them for meaningful learning.', 'أمامه عشر دقائق لتهيئتهم لتعلّم ذي معنى.'),
    'M.challenges.0.recovery.scene.1': d('Mr. Saeed needs to refocus the class before Challenge 2.', 'يحتاج المعلم سعيد إلى إعادة تركيز الصف قبل التحدي الثاني.'),
    'M.challenges.0.recovery.choice.prompt': d('How does Mr. Saeed refocus the class?', 'كيف يعيد المعلم سعيد تركيز الصف؟'),
    'M.challenges.2.recovery.choice.prompt': d('What does Mr. Saeed ask?', 'ماذا يسأل المعلم سعيد؟'),
    'M.challenges.2.recovery.variants.0.choice.prompt': d('Use targeted questioning to uncover the misconception. What does Mr. Saeed ask?', 'استخدام الأسئلة الموجّهة لكشف المفهوم الخاطئ: ماذا يسأل المعلم سعيد؟'),
    'M.challenges.2.recovery.variants.1.choice.prompt': d('How does Mr. Saeed help the student justify the answer?', 'كيف يساعد المعلم سعيد الطالب على تبرير إجابته؟'),
    'M.challenges.3.recovery.scene.0': d('Mr. Saeed looks again at the whiteboard evidence.', 'يعود المعلم سعيد إلى الأدلة على السبورة.'),

    /* --- the cast in our staging --- */
    'ST.0.who': d('Rashid', 'راشد'),
    'ST.0.state': d('ready', 'مستعد'),
    'ST.1.state': d('remembers?', 'هل يتذكّر؟'),
    'ST.2.state': d('sure of 17', 'واثق من 17'),
    'ST.3.state': d('done early', 'أنهى مبكرًا'),
    'UI.doorTap': d('Tap the handle', 'المس المقبض'),
    'UI.doorOpen': d('Open the classroom door', 'افتح باب الصف'),
    'ST.0.nudge': d('Before anyone starts, what do the students need to know about today?', 'قبل أن يبدأ أحد: ماذا يحتاج الطلبة إلى معرفته عن حصة اليوم؟'),
    'ST.0.line': d('Rashid taps his pen. The board is still blank.', 'راشد ينقر بقلمه. السبورة ما زالت فارغة.'),
    'UI.c1Ask': d('“Easy topic today, Ustadh?”', '«درس سهل اليوم، أستاذ؟»'),
    'UI.c1BadA': d('“Ustadh, solve for what? You didn’t say why!”', '«أستاذ، نحل شو؟ ما عرفنا شو الهدف!»'),
    'UI.c1BadC': d('“Ustadh, I’m stuck on question one already!”', '«أستاذ، علّقت في أول سؤال، نسيت الطريقة!»'),
    'UI.c1Open1': d('“Morning, Ustadh! Laptops open, or wait?”', '«صباح الخير أستاذ! نفتح اللابتوب ولا نصبر؟»'),
    'UI.c1Win': d('“Okay, balancing equations. Got it, Ustadh. Let’s go.”', '«أوكي، موازنة المعادلات.. واضح أستاذ، يلا نبدأ.»'),
    'UI.silBub': d('“Ustadh! Me! I know it, easy!”', '«أستاذ! أنا! أعرف الجواب، وايد سهل!»'),
    'UI.silHand': d('Call on Rashid', 'سماع إجابة راشد'),
    'UI.c2Mis1': d('“Think about what, Ustadh? The board’s still blank.”', '«نفكر في شو أستاذ؟ اللوح بعده فاضي!»'),
    'UI.c2Mis2': d('“Wait, Ustadh! I barely read the numbers!”', '«لحظة أستاذ.. توني أقرأ الأرقام!»'),
    'UI.c3Tap': d('Tap Ali’s board.', 'لمس لوح علي.'),
    'UI.c3Blurt': d('“Twelve plus five is seventeen. Done, Ustadh!”', '«اثناعش زائد خمسة يساوي سبعتاعش.. خلصت أستاذ!»'),
    'UI.c3Cut': d('“No, Ali, it’s seven…”', '«لا علي، الجواب سبعة…»'),
    'UI.c3Probe': d('“Hold on, Rashid. Ali, test seventeen inside your equation.”', '«لحظة راشد. علي، جرّب تحط سبعتاعش في المعادلة.»'),
    'UI.silReady': d('“Okay, Ustadh… I think I’ve got it.”', '«خلاص أستاذ.. أظن عرفت الحل.»'),
    'UI.c4Ins1': d('“Ustadh, minus or divide next? I still mix them.”', '«أستاذ، أطرح ولا أقسم؟ بعدني ألخبط بينهم.»'),
    'UI.c4Ins2': d('“Got the warm-up, Ustadh. Ready for today’s lesson.”', '«فهمت المراجعة أستاذ، جاهز لدرس اليوم.»'),
    'UI.c4Ins3': d('“Finished, Ustadh! Rashid and I made a harder one.”', '«خلصنا أستاذ.. أنا وراشد كتبنا مسألة أصعب.»'),
    /* Carbon's «اصبر علي» kept: in Ali's own bubble it may read as his name; flagged for the native review */
    'UI.c4Hard': d('“Whoa, Ustadh! Hard ones already?! Wait for me!”', '«أوف أستاذ.. صعبة وايد! اصبر علي شوي!»'),
    'UI.c4Easy': d('“Ustadh, we solved these in two seconds.”', '«أستاذ، هذي حليناها في ثانيتين!»'),
    'ST.0.tomorrow': d('Before any task, show the learning intention and success criteria, and give the class a moment to read them.', 'قبل أي نشاط، اعرض هدف التعلّم ومعايير النجاح، وامنح الصف لحظة لقراءتها.'),
    'ST.1.who': d('Majid', 'ماجد'),
    'ST.1.nudge': d('Which step gives you evidence before you decide who needs what?', 'أي خطوة تمنحك دليلًا قبل أن تقرّر ما يحتاجه كل طالب؟'),
    'ST.1.line': d('Majid met inverse operations last term. Mr. Saeed is not sure they stayed.', 'تعلّم ماجد العمليات العكسية في الفصل الماضي، والمعلم سعيد ليس متأكدًا من أنه ما زال يتقنها.'),
    'ST.1.tomorrow': d('Show one prerequisite problem, give silent thinking time, then discuss before deciding who needs what.', 'اعرض مسألة واحدة من المتطلبات السابقة، ثم امنح وقتًا هادئًا للتفكير، ثم ناقش قبل أن تحدّد ما يحتاجه كل طالب.'),
    'ST.2.who': d('Ali', 'علي'),
    'ST.2.nudge': d('What would show you how Ali got 17?', 'ما الذي يكشف لك كيف توصّل علي إلى 17؟'),
    'ST.2.recEdit.A.scene.0': d('Ali’s board still says 17.', 'ما زالت لوحة علي تقول 17.'),
    'ST.2.recEdit.A.options.a1.text': d('“How did you get 17?”', '«كيف توصّلتَ إلى 17؟»'),
    'ST.2.recEdit.A.options.a1.feedback': d('An open question lets Ali show his own steps, so the misconception comes out in his words.', 'السؤال المفتوح يتيح لعليٍّ أن يعرض خطواته، فيظهر المفهوم الخاطئ بكلماته.'),
    'ST.2.recEdit.B.before.0': d('Mr. Saeed: “How did you get 7?”', 'المعلم سعيد: «كيف توصّلتَ إلى 7؟»'),
    /* «عليّ» ("I must") reads like the name Ali (علي) in his own bubble: reworded with «يجب» */
    'ST.2.good.0.line': d('“I added 5, but I should take 5 away from both sides so it stays balanced.”', '«أضفتُ ٥، لكن يجب أن أطرح ٥ من الطرفين ليبقى الميزان متوازنًا.»'),
    'ST.2.line': d('Ali wrote 17, and he is sure of it.', 'كتب علي 17، وهو واثق من إجابته.'),
    'ST.2.tomorrow': d('When an answer is wrong, or right with no reason, ask “How did you get that?” before you correct it.', 'عند إجابة خاطئة، أو صحيحة بلا تفسير، اسأل أولًا «كيف توصّلتَ إلى ذلك؟» قبل أن تصحّح.'),
    'ST.3.who': d('Saif', 'سيف'),
    'ST.3.nudge': d('Look again at what each group showed on their boards.', 'انظر مجددًا إلى ما أظهرته كل مجموعة على سبوراتها.'),
    'ST.3.line': d('Saif finished early. Two desks away, someone is still stuck on the first step.', 'أنهى سيف مبكرًا، وعلى بُعد مقعدين ما زال زميل له عالقًا في الخطوة الأولى.'),
    'ST.3.tomorrow': d('After the check, plan three next steps: support, core and stretch, matched to what students showed.', 'بعد التحقق، خطّط لثلاث خطوات تالية: دعم وتعلّم أساسي وإثراء، وفق ما أظهره الطلبة.'),

    /* --- UI copy: masculine address to the player in Arabic (English unchanged) --- */
    'UI.sara': d('Mr. Saeed', 'المعلم سعيد'),
    'UI.start': d('Enter the classroom', 'ادخل الصف'),
    'UI.tap': d('Tap to continue', 'المس للمتابعة'),
    'UI.c1Hint': d('Tap a card to read it. Drag it up into the room to play it.', 'المس البطاقة لقراءتها، ثم اسحبها إلى الصف لتنفيذها.'),
    'UI.play': d('Play this card', 'نفّذ هذه البطاقة'),
    'UI.dropHere': d('Drop here', 'أفلِتها هنا'),
    'UI.c2Hint': d('Drag the panels into order, then run the lesson.', 'اسحب اللوحات لترتيبها، ثم شغّل الحصة.'),
    'UI.run': d('Run it', 'شغّلها'),
    'UI.c3Hint': d('Drag a piece into each gap.', 'اسحب قطعة إلى كل فراغ.'),
    'UI.c4Hint': d('Hand each plan to the group it fits.', 'سلّم كل خطة إلى المجموعة المناسبة.'),
    'UI.handOut': d('Hand them out', 'سلّمها'),
    'UI.rewind': d('Rewind', 'أعد المحاولة'),
    'UI.rewindNote': d('See what else could happen.', 'شاهد ما قد يحدث بطريقة أخرى.'),
    'UI.hint': d('Think about it', 'تلميح'),
    'UI.tomorrow': d('Try this tomorrow', 'جرّب هذا غدًا'),
    'UI.youChose': d('You chose', 'اخترتَ'),
    'UI.c4Tray': d('Your plans · drag one to a table', 'خططك · اسحب خطة إلى طاولة'),
    'UI.c4Let': d('Let go to hand it over', 'أفلِت الخطة لتسلّمها'),
    'UI.againPlain': d('Play again', 'العب مجددًا'),
    'UI.preAsk': d('Think quietly for 30 seconds, then hold up your board.', 'فكّروا بصمت ٣٠ ثانية، ثم ارفعوا ألواحكم.'),
    'UI.pNote': d('Just between us. Practice only. Nothing about you is reported. Bring one story back at noon.', 'بيننا فقط. تدريب لا أكثر، ولا يُرفع أي تقرير عنك. احكِ لنا قصة واحدة عند الظهر.'),
    'UI.pBell': d('Sir, the bell rang!', 'أستاذ، رنّ الجرس!'),
    'UI.pDoor': d('Tap the Maths door', 'المس باب الرياضيات'),
    'UI.greet': d('Good morning, Mr. Saeed!', 'صباح الخير يا أستاذ!'),
    'UI.seenAll': d('Every path discovered', 'اكتشفتَ المسارات كلّها'),
    /* the unused branching events (M.branches): Mr. Saeed and masculine verbs, so they are safe if ever turned on */
    'M.branches.0.choice.prompt': d('How does Mr. Saeed respond?', 'كيف يستجيب المعلم سعيد؟'),
    'M.branches.0.choice.options.0.text': d('Ask the student to substitute 13 back into the equation and check.', 'يطلب من الطالب التعويض بالعدد 13 في المعادلة والتحقق.'),
    'M.branches.0.choice.options.1.text': d("Write the steps on the student's board.", 'يكتب الخطوات على سبورة الطالب.'),
    'M.branches.1.choice.prompt': d('What does Mr. Saeed do?', 'ماذا يفعل المعلم سعيد؟'),
    'M.branches.1.choice.options.0.text': d('Ask the student to explain the answer to a partner, step by step.', 'يطلب من الطالب شرح إجابته لزميله خطوة بخطوة.'),
    'M.branches.1.choice.options.1.text': d('Move on, since the answer is right.', 'ينتقل إلى ما بعده، فالإجابة صحيحة.'),
    'M.branches.2.choice.prompt': d('How does Mr. Saeed respond?', 'كيف يستجيب المعلم سعيد؟'),
    'M.branches.2.choice.options.0.text': d('Use a balance model: both sides must weigh the same.', 'يستخدم نموذج الميزان: يجب أن يتساوى الطرفان.'),
    'M.branches.2.choice.options.1.text': d('Tell students to always write x first.', 'يطلب من الطلبة كتابة س أولًا دائمًا.'),
    'M.branches.3.choice.prompt': d('What does Mr. Saeed plan for them?', 'ماذا يخطط لهم المعلم سعيد؟'),
    'UI.skip': d('Skip', 'تخطَّ'),
    'UI.fbH': d('Tell us how it went', 'أخبرنا كيف كانت التجربة'),
    'UI.fbQ2': d('Would you play the next class?', 'هل ستلعب الحصة التالية؟'),
    'UI.fbQ3': d('What would you change?', 'ما الذي تودّ تغييره؟'),
    'UI.fbFoot': d('No name, no score attached. Nothing about you is reported.', 'لا اسم ولا نتيجة مرفقة. لا يُرسل أي شيء عنك.'),

    /* --- the Alef screens (Pathways report names) --- */
    'T.alya': d('Ali', 'علي'),
    'T.shaikha': d('Saif', 'سيف')
  };

  /* the class choice screen (team copy, draft; Arabic for native review) */
  var CH = {
    kicker: d('Maths · Grade 7', 'الرياضيات · الصف السابع'),
    h: d('Welcome, teacher', 'أهلًا بك'),
    q: d('How should we address you?', 'كيف نخاطبكم؟'),
    msSub: d('You teach a girls’ class', 'أدرّس صفًّا للبنات'),
    mrSub: d('You teach a boys’ class', 'أدرّس صفًّا للبنين'),
    what: d('What changes', 'ما الذي يتغيّر'),
    ms: d('Ms. Sara’s class with Dana, Meera, Alya and Shaikha.', 'صف المعلمة سارة مع دانة وميرة وعلياء وشيخة.'),
    mr: d('Mr. Saeed’s class with four boys, same scenes.', 'صف المعلم سعيد مع أربعة طلاب، والمشاهد نفسها.'),
    same: d('The lesson, choices and Alef content stay exactly the same.', 'الدرس والخيارات ومحتوى ألف تبقى كما هي تمامًا.'),
    foot: d('You can change this any time. Nothing about you is reported.', 'يمكن تغيير هذا الاختيار في أي وقت. لا يُرفع أي تقرير عنكم.'),
    change: d('Change class', 'تغيير الصف')
  };

  /* where each boy's face is on the boys' w3 (slightly left of the girls'), for speech bubbles */
  var BOYS_FACES = { 'w3-boards': { meera: [160, 500, 72], alya: [454, 500, 78], dana: [740, 500, 72] } };
  /* the boys' paintings keep the girls' scene names, except two files */
  var ARTMAP = { 'w1-goal': 'w1-saeed', 'w4-explain': 'w4-crouch' };

  var roots = function () { return { M: window.MISSION, ST: window.STAGING, UI: window.UI, T: window.Alef && Alef.T }; };
  /* the boys' eyes for the code-drawn blinks (same fields as EYES in data.js): measured on the math-boys close-ups,
     skin sampled around each eye; Saif's lids sit inside his glasses */
  var BOYS_EYES = {
    'k1-before': [{ x: 51, y: 35, w: 9.54, h: 4.27, lc: 0.62, rc: 0.62, c: '#f2b98f', c2: '#bf8a72', al: 1 }, { x: 67.19, y: 35, w: 9.03, h: 4.07, lc: 0.62, rc: 0.62, c: '#f5c095', c2: '#b6806a', al: 1 }],
    'k1-after': [{ x: 50.67, y: 34.83, w: 10.43, h: 4.78, lc: 0.62, rc: 0.62, c: '#f0b38a', c2: '#b8846d', al: 1 }, { x: 66.41, y: 34.83, w: 8.91, h: 4.78, lc: 0.62, rc: 0.62, c: '#f4b383', c2: '#b57b65', al: 1 }],
    'k2-before': [{ x: 51.79, y: 35.75, w: 9.54, h: 3.86, lc: 0.62, rc: 0.62, c: '#a05740', c2: '#8c483f', al: 1 }, { x: 67.75, y: 35.67, w: 8.27, h: 3.76, lc: 0.62, rc: 0.62, c: '#9a4d3a', c2: '#7e3b37', al: 1 }],
    'k2-after': [{ x: 50.11, y: 35.42, w: 10.43, h: 4.47, lc: 0.62, rc: 0.62, c: '#9a4f42', c2: '#874642', al: 1 }, { x: 66.07, y: 35.25, w: 7.63, h: 4.56, lc: 0.62, rc: 0.62, c: '#853c33', c2: '#763536', al: 1 }],
    'k3-before': [{ x: 42.97, y: 39.83, w: 9.54, h: 5.59, lc: 0.62, rc: 0.62, c: '#b55b40', c2: '#9f5c47', al: 1 }, { x: 60.04, y: 40.08, w: 10.56, h: 5.9, lc: 0.62, rc: 0.62, c: '#b5593f', c2: '#a65f4a', al: 1 }],
    'k3-after': [{ x: 42.75, y: 40.17, w: 10.18, h: 5.08, lc: 0.62, rc: 0.62, c: '#b15a3f', c2: '#a35541', al: 1 }, { x: 60.38, y: 39.83, w: 11.07, h: 5.59, lc: 0.62, rc: 0.62, c: '#b0593d', c2: '#ad5d41', al: 1 }],
    'k4-before': [{ x: 46.3, y: 37.2, w: 7.0, h: 2.8, lc: 0.62, rc: 0.62, c: '#dd8c5c' }, { x: 60.6, y: 37.4, w: 9.4, h: 3.0, lc: 0.62, rc: 0.62, c: '#da8858' }],
    'k4-after': [{ x: 45.9, y: 37.8, w: 7.6, h: 3.0, lc: 0.62, rc: 0.62, c: '#d98f60' }, { x: 60.4, y: 37.65, w: 9.6, h: 2.8, lc: 0.62, rc: 0.62, c: '#da895d' }]
  };
  /* the boys' w3 painting has a different boy holding the 17 board, so on the Mr. path the "board still says 17" shots
     use w4, where Ali (boy-k3) holds his own board; the task shot pulls back so no single wrong face leads */
  var C = window.CAM;
  var STAGE_BOYS = {
    'ST.2.recover': { frame: 'w4-explain', cam: C.twoBoard, write: 'w4wrong', speaker: 'alya' },
    'ST.2.recoverBy.A': { frame: 'w4-explain', cam: C.twoBoard, write: 'w4wrong', speaker: 'alya' },
    'ST.2.taskCam': [448, 640, 1.1, 0.4]
  };
  var orig = null, cls = null, girlsArt = null, girlsEyes = null, girlsFaces = null;
  function walk(path) {
    var p = path.split('.'), o = roots()[p[0]];
    for (var i = 1; i < p.length - 1 && o; i++) o = o[p[i]];
    return { o: o, k: p[p.length - 1] };
  }
  /* m = boys, f = girls (the original data) */
  function apply(c) {
    c = c === 'm' ? 'm' : 'f';
    var ALL = Object.assign({}, BOYS, STAGE_BOYS);
    if (!orig) { orig = {}; Object.keys(ALL).forEach(function (k) { var w = walk(k); if (w.o) orig[k] = w.o[w.k]; }); girlsArt = PATHS.art; girlsEyes = window.EYES; girlsFaces = window.FACES['w3-boards']; }
    Object.keys(ALL).forEach(function (k) { var w = walk(k); if (w.o && k in orig) w.o[w.k] = c === 'm' ? ALL[k] : orig[k]; });
    PATHS.art = c === 'm' ? girlsArt.replace(/math\/$/, 'math-boys/') : girlsArt;
    window.ARTMAP = c === 'm' ? ARTMAP : null;
    /* blinks: each class has its own measured eyes and skin tones */
    window.EYES = c === 'm' ? BOYS_EYES : girlsEyes;
    window.FACES['w3-boards'] = c === 'm' ? BOYS_FACES['w3-boards'] : girlsFaces;
    cls = c; document.documentElement.dataset.cls = c;
  }

  /* ---- storage: localStorage, and Telegram CloudStorage when the page runs inside Telegram ---- */
  var waP = null;
  function webApp() {
    if (waP) return waP;
    waP = new Promise(function (ok) {
      if (window.Telegram && Telegram.WebApp && Telegram.WebApp.initData) return ok(Telegram.WebApp);
      if (!/tgWebAppData|tgWebAppVersion/.test(location.hash)) return ok(null);
      var s = document.createElement('script'); s.src = 'https://telegram.org/js/telegram-web-app.js';
      s.onload = function () { ok(window.Telegram && Telegram.WebApp || null); }; s.onerror = function () { ok(null); };
      document.head.appendChild(s); setTimeout(function () { ok(null); }, 2500);
    }).then(function (wa) { return wa && wa.CloudStorage && (!wa.isVersionAtLeast || wa.isVersionAtLeast('6.9')) ? wa : null; });
    return waP;
  }
  function local() { try { var v = localStorage.getItem(KEY); return v === 'm' || v === 'f' ? v : null; } catch (e) { return null; } }
  function save(c) {
    try { localStorage.setItem(KEY, c); } catch (e) { }
    webApp().then(function (wa) { if (wa) try { wa.CloudStorage.setItem(KEY, c, function () { }); } catch (e) { } });
  }
  /* the saved class: local first, then the cloud (a new device inside Telegram); null if never chosen */
  function load() {
    var v = local(); if (v) return Promise.resolve(v);
    return webApp().then(function (wa) {
      if (!wa) return null;
      return new Promise(function (ok) {
        var t = setTimeout(function () { ok(null); }, 2000);
        try { wa.CloudStorage.getItem(KEY, function (err, val) { clearTimeout(t); ok(!err && (val === 'm' || val === 'f') ? val : null); }); } catch (e) { clearTimeout(t); ok(null); }
      });
    }).then(function (c) { if (c) try { localStorage.setItem(KEY, c); } catch (e) { } return c; });
  }

  var q = new URLSearchParams(location.search).get('class');
  var forced = q === 'm' || q === 'f' ? q : null;
  /* apply what is known now, before anything is drawn; the game asks for the rest at boot */
  apply(forced || local() || 'f');

  window.Cls = {
    get: function () { return cls; },
    forced: forced,
    known: function () { return !!(forced || local()); },
    load: load,
    /* a choice made by hand always wins: it is saved, and a ?class= test override leaves the address, so a reload keeps it */
    set: function (c) {
      apply(c); save(c);
      if (forced) { forced = null; window.Cls.forced = null; try { var u = new URL(location.href); u.searchParams.delete('class'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) { } }
    },
    apply: apply,
    CH: CH,
    BOYS: BOYS
  };
})();
