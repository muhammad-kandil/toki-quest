/* "Every Minute Matters": Grade 5 Maths, NCLE activity "Extending Place Value to Decimals", Phase 1 Launch.
   The owner's storyboard (docs/quest/source/decimals-launch.md) is kept word for word in English: those strings are
   made with S(). Arabic is the team's draft in simple Fusha with Western digits, always flagged for native review.
   Team-written lines (reactions, hints, notebook) are made with d() and flagged draft.
   Art coordinates are image px on the paintings; the placeholders are the Maths paintings until the decimals set
   lands in public/quest/art/v2/decimals/{girls,boys}/ (see SCENE below: recalibrate there, no code change). */
(function () {
  var S = function (en, ar) { return { en: en, ar: ar, arDraft: true, needsNativeReview: true }; };
  var d = function (en, ar) { return { en: en, ar: ar, draft: true, arDraft: true, needsNativeReview: true }; };
  var w = function (f, m) { return { f: f, m: m }; }; /* by wing: Ms. (girls) / Mr. (boys) */
  var ART = '../../quest/art/';
  /* art: the opening's paintings are found from PATHS.art (the engine looks beside it for opening/) */
  window.PATHS = { art: ART + 'v2/math/', audio: '../../audio/', dec: ART + 'v2/decimals/', ph: ART + 'v2/' };

  window.isAr = function () { return document.documentElement.lang === 'ar'; };
  window.toArabicMaths = function (s) { return String(s); }; /* Western digits throughout */
  window.numL = function (n) { return String(n); };

  window.UI = {
    lang: { en: 'العربية', ar: 'English' },
    tap: d('Tap to continue', 'المس للمتابعة'),
    chOf: d('Challenge {i} of {n}', 'التحدي {i} من {n}'),
    minutes: d('Minutes {a}–{b}', 'الدقائق {a}–{b}'),
    tomorrow: d('Checkpoint', 'نقطة إنجاز'),
    pocketAria: d('{n} of {t} checkpoints', '{n} من {t} نقاط إنجاز'),
    check: d('Check', 'تحقّق'),
    tryIt: d('Try it', 'تنفيذ'),
    again: d('Play again', 'اللعب مجددًا'),
    chooseOne: d('Choose one move.', 'اختيار خطوة واحدة.'),
    /* the opening (the shared engine's strings; Grade 5 here) */
    pTitle: S('Every Minute Matters', 'كل دقيقة مهمّة'),
    pBrand: S('Four decisions. One purposeful Launch.', 'أربعة قرارات. انطلاقة هادفة واحدة.'),
    pLine: d('Monday pact: six of us, six subjects. Everyone tries a fresh first ten minutes today. Doors closed, just between us.', 'اتفاق الاثنين: ستة منّا، وست مواد. يجرّب كلٌّ منّا اليوم بداية جديدة للدقائق العشر الأولى. الأبواب مغلقة، والأمر بيننا فقط.'),
    pWing: d('Which wing are you in today?', 'في أيّ قسم اليوم؟'),
    pNote: d('Just between us. Practice only. Nothing about you is reported. Bring one story back at noon.', 'بيننا فقط. تدريب لا أكثر، ولا يُرفع أي تقرير عنك. وعند الظهر، ننتظر منك قصة واحدة.'),
    pSubjects: [d('7:30 · Maths', '7:30 · رياضيات'), d('Science', 'العلوم'), d('English', 'اللغة الإنجليزية'), d('Arabic', 'اللغة العربية'), d('Social Studies', 'الدراسات الاجتماعية'), d('Islamic Education', 'التربية الإسلامية')],
    pSoon: d('soon', 'قريبًا'),
    pBell: w(d('Miss, the bell rang!', 'أستاذة، رنّ الجرس!'), d('Sir, the bell rang!', 'أستاذ، رنّ الجرس!')),
    pDoor: S('Enter the Classroom', 'دخول الصف'),
    pSkip: d('Skip', 'التخطي'),
    pChange: d('Change wing', 'تغيير القسم'),
    pReplay: d('Replay the opening', 'إعادة المشهد الافتتاحي'),
    pMathsDoor: d('Maths, Grade 5: enter the classroom', 'الرياضيات، الصف الخامس: دخول الصف'),
    boardTitle: S('Extending Place Value to Decimals', 'توسيع القيمة المكانية إلى الأعداد العشرية')
  };

  window.DEC = {
    title: S('Every Minute Matters', 'كل دقيقة مهمّة'),
    grade: d('Grade 5 · Maths', 'الصف الخامس · الرياضيات'),
    ready: w(S('Your Grade 5 class is ready. How will you make the first 10 minutes count?', 'طالبات الصف الخامس جاهزات. كيف تُستثمر الدقائق العشر الأولى؟'),
      S('Your Grade 5 class is ready. How will you make the first 10 minutes count?', 'طلبة الصف الخامس جاهزون. كيف تُستثمر الدقائق العشر الأولى؟')),
    activity: S('Extending Place Value to Decimals', 'توسيع القيمة المكانية إلى الأعداد العشرية'),
    market: d('Market Day', 'يوم السوق'),
    bottles: ['1.82', '1.28'], litre: d('L', 'لتر'),
    slots: [[0, 2], [2, 5], [5, 7], [7, 10]],
    chTitles: [S('Spark Student Thinking', 'إثارة تفكير الطلبة'), S('Read the Classroom', 'قراءة الصف'), S('Plan Your Next Move', 'التخطيط للخطوة التالية'), S('Give Learning a Direction', 'توجيه التعلّم')],
    c1: {
      prompt: S("The opening video has ended. What's your next move?", 'انتهى الفيديو الافتتاحي. ما خطوتك التالية؟'),
      options: [
        { id: 'a', text: S('Play the instructional video.', 'تشغيل الفيديو التعليمي.') },
        { id: 'b', text: S('Reveal the correct answer.', 'كشف الإجابة الصحيحة.') },
        { id: 'c', text: S('Ask students to predict and justify.', 'الطلب إلى الطلبة التنبؤ والتبرير.') },
        { id: 'd', text: S('Assign the entire activity.', 'إسناد النشاط كاملًا.') }
      ],
      correct: 'c',
      ok: d('Student thinking sparked!', 'انطلق تفكير الطلبة!'),
      no: d('The class has gone quiet. Try another move.', 'هدأ الصف تمامًا. جرّب خطوة أخرى.'),
      /* who reacts to a move that skips their thinking, and what they say (wing: Miss / Ustadh) */
      react: {
        a: { who: 'eq', line: w(d('Another video, Miss?', 'فيديو آخر يا أستاذة؟'), d('Another video, Ustadh?', 'فيديو آخر يا أستاذ؟')), yawn: true },
        b: { who: 'ph', line: w(d('Oh. So it’s 1.82. Okay.', 'آه، إذن الجواب 1.82. حسنًا.'), d('Oh. So it’s 1.82. Okay.', 'آه، إذن الجواب 1.82. حسنًا.')) },
        d: { who: 'acc', line: w(d('All of it, Miss? Right now?', 'كلّه يا أستاذة؟ الآن؟'), d('All of it, Ustadh? Right now?', 'كلّه يا أستاذ؟ الآن؟')) }
      },
      think: ['1.82?', '1.28?'],
      spark: w(d('Wait… which bottle has more?', 'لحظة… أيّ القارورتين فيها أكثر؟'), d('Wait… which bottle has more?', 'لحظة… أيّ القارورتين فيها أكثر؟'))
    },
    /* the three answers (the owner's words; the same in both classes, said by the student of that kind) */
    lines: {
      eq: S("They're equal. Same digits!", 'إنهما متساويان. الأرقام نفسها!'),
      ph: S('1.28 is greater. Hundredths are greater than tenths.', '1.28 أكبر. أجزاء المئة أكبر من الأعشار.'),
      acc: S('1.82 is greater. 8 tenths is more than 2 tenths.', '1.82 أكبر. 8 أعشار أكثر من 2 أعشار.')
    },
    c2: {
      prompt: w(d("Sort each student's reasoning.", 'تصنيف طريقة تفكير كل طالبة.'), d("Sort each student's reasoning.", 'تصنيف طريقة تفكير كل طالب.')),
      cats: [
        { id: 'acc', t: S('Accurate understanding', 'فهم صحيح') },
        { id: 'digit', t: S('Digit position misconception', 'مفهوم خاطئ عن موقع الرقم') },
        { id: 'pv', t: S('Place value misconception', 'مفهوم خاطئ عن القيمة المكانية') }
      ],
      key: { acc: 'acc', eq: 'digit', ph: 'pv' },
      ok: S('Learning needs identified!', 'تمّ تحديد احتياجات التعلّم!'),
      no: w(S("Focus on the student's reasoning.", 'التركيز على طريقة تفكير الطالبة.'), S("Focus on the student's reasoning.", 'التركيز على طريقة تفكير الطالب.')),
      notebook: d('Class notebook', 'دفتر الصف'),
      dragHint: d('Drag each answer to a box.', 'سحب كل إجابة إلى خانتها.')
    },
    c3: {
      prompt: S('Choose your instructional approach.', 'اختيار النهج التعليمي.'),
      header: d('Grade 5 · Extending Place Value to Decimals', 'الصف الخامس · توسيع القيمة المكانية إلى الأعداد العشرية'),
      resources: [S('Instructional video', 'فيديو تعليمي'), S('Interactive questions', 'أسئلة تفاعلية')],
      rows: [
        { id: 'explore', t: S('Explore student reasoning', 'استكشاف تفكير الطلبة') },
        { id: 'address', t: S('Address misconceptions', 'معالجة المفاهيم الخاطئة') },
        { id: 'check', t: S('Check understanding', 'التحقق من الفهم') }
      ],
      select: S('Select action', 'اختيار إجراء'),
      /* options and key: the owner's direction, DRAFT for the pedagogy team (the storyboard gives none) */
      options: [
        { id: 'explain', t: d('Ask students to explain their comparison', 'الطلب إلى الطلبة شرح مقارنتهم'), pedagogyDraft: true },
        { id: 'video', t: d('Assign the instructional video (Phase 2)', 'إسناد الفيديو التعليمي (المرحلة 2)'), pedagogyDraft: true },
        { id: 'quiz', t: d('Assign the interactive questions', 'إسناد الأسئلة التفاعلية'), pedagogyDraft: true }
      ],
      key: { explore: 'explain', address: 'video', check: 'quiz' }, keyDraft: 'pedagogy team',
      ok: S('Instruction informed by evidence!', 'تعليم مبنيّ على الأدلة!'),
      no: S('Match the approach to the learning need.', 'مواءمة النهج مع احتياج التعلّم.'),
      plan: d('Plan', 'الخطة'),
      phase2: d('Phase 2', 'المرحلة 2')
    },
    c4: {
      prompt: d('Match each action to its purpose.', 'ربط كل إجراء بالغرض منه.'),
      actions: [
        { id: 'compare', t: S('Compare decimals', 'مقارنة الأعداد العشرية') },
        { id: 'justify', t: S('Justify answers', 'تبرير الإجابات') },
        { id: 'learn', t: S('What will we learn?', 'ماذا سنتعلّم؟') },
        { id: 'success', t: S('What does success look like?', 'كيف يبدو النجاح؟') }
      ],
      purposes: [
        { id: 'li', t: S('Learning intention', 'هدف التعلّم') },
        { id: 'prior', t: S('Prior knowledge', 'المعرفة السابقة') },
        { id: 'sc', t: S('Success criteria', 'معايير النجاح') },
        { id: 'thinking', t: S('Student thinking', 'تفكير الطلبة') }
      ],
      key: { compare: 'prior', justify: 'thinking', learn: 'li', success: 'sc' },
      ok: S('Learning purpose established!', 'تمّ تحديد الغرض من التعلّم!'),
      no: S('Think about the purpose behind each action.', 'التفكير في الغرض من كل إجراء.'),
      liH: S('Learning Intention:', 'هدف التعلّم:'),
      li: S('Explain the relationships among place values in decimal numbers.', 'شرح العلاقات بين القيم المكانية في الأعداد العشرية.'),
      scH: S('Success Criteria:', 'معايير النجاح:'),
      sc: [S("Identify a digit's place and value.", 'تحديد منزلة الرقم وقيمته.'), S('Explain how position affects value.', 'شرح كيف يؤثر الموقع في القيمة.'), S('Explain relationships between adjacent place values.', 'شرح العلاقات بين المنازل المتجاورة.')]
    },
    end: {
      title: S('Purposeful Launch', 'انطلاقة هادفة'),
      done: S('Mission completed', 'اكتملت المهمة'),
      checks: [S('Prior knowledge activated', 'تفعيل المعرفة السابقة'), S('Misconceptions identified', 'تحديد المفاهيم الخاطئة'), S('Instruction informed', 'تعليم مبنيّ على الأدلة'), S('Learning purpose established', 'تحديد الغرض من التعلّم')],
      next: S('Ready for Phase 2: Facilitate & Synthesize', 'الاستعداد للمرحلة 2: التيسير والتوليف'),
      closing: S('A purposeful Launch begins with student thinking and gives direction to the learning that follows.', 'تبدأ الانطلاقة الهادفة من تفكير الطلبة، وتمنح التعلّم الذي يليها اتجاهًا واضحًا.')
    }
  };

  /* the cast: same-gender classes. 'acc' = accurate, 'eq' = "same digits", 'ph' = "hundredths are greater".
     seat: where the student sits in the class painting; face: the close-up (until the decimals close-ups land, a
     Maths close-up stands in). */
  window.CAST = {
    f: { teacher: d('Ms. Sara', 'المعلمة سارة'), cut: 'teacher-sara.png', kids: {
      acc: { name: d('Mariam', 'مريم'), seat: 'a', face: 'mariam', ph: 'math/k4-before.jpg' },
      eq: { name: d('Huda', 'هدى'), seat: 'b', face: 'huda', ph: 'math/k2-before.jpg' },
      ph: { name: d('Noor', 'نور'), seat: 'c', face: 'noor', ph: 'math/k3-before.jpg' } } },
    m: { teacher: d('Mr. Saeed', 'المعلم سعيد'), cut: 'teacher-saeed.png', kids: {
      eq: { name: d('Ahmed', 'أحمد'), seat: 'a', face: 'ahmed', ph: 'math-boys/k2-before.jpg' },
      ph: { name: d('Omar', 'عمر'), seat: 'b', face: 'omar', ph: 'math-boys/k3-before.jpg' },
      acc: { name: d('Khalid', 'خالد'), seat: 'c', face: 'khalid', ph: 'math-boys/k4-before.jpg' } } }
  };

  /* where things are in the class painting (image px, 1200 x 896). The placeholder is the Maths class painting;
     recalibrate these when class-g5.jpg lands. Seats: face centre x, y and a head radius. */
  window.SCENE = {
    size: [1200, 896],
    seats: {
      f: { a: [1065, 495, 30], b: [967, 480, 28], c: [852, 452, 20] },
      m: { a: [1065, 497, 30], b: [967, 475, 28], c: [855, 447, 19] }
    },
    tv: [[307, 300], [468, 316], [468, 435], [307, 449]],      /* the interactive screen: TL TR BR BL */
    wb: [[50, 154], [277, 270], [277, 490], [50, 552]],        /* the whiteboard */
    clock: [390, 238, 27],                                      /* the wall clock: centre and radius */
    laps: [[785, 515, 62], [862, 560, 80], [965, 600, 124]],    /* laptop screens that glow */
    sun: [120, 640, 440, 250],                                  /* the sunlight patch on the floor */
    teacher: 0.47,                                              /* the teacher's x (fraction of the width), beside the screen */
    /* close-ups: the face centre and radius in a 896 x 1200 close-up (for the avatar chips) */
    face: [448, 430, 150],
    /* laptop.jpg: its size and the blank screen's corners (TL TR BR BL); fill in when the painting lands */
    lapSize: [1200, 896], lapScr: null
  };
})();
