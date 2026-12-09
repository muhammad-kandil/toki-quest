/* "Every Minute Matters": Grade 5 Maths, NCLE activity "Extending Place Value to Decimals", Phase 1 Launch.
   The owner's storyboard (docs/quest/source/decimals-launch.md) is kept word for word in English: those strings are
   made with S(). Arabic is the team's draft in simple Fusha with Western digits, always flagged for native review.
   Team-written lines (reactions, hints, notebook) are made with d() and flagged draft.
   The official storyboard (TG_Game_Storyboard_Trainer_Style) overrides the first one: C1 feedback, C3 options and key,
   the C4 purpose order and caption, the four stars at the end.
   Art coordinates are image px on the paintings in public/quest/art/v2/decimals/ (see SCENE below). */
(function () {
  var S = function (en, ar) { return { en: en, ar: ar, arDraft: true, needsNativeReview: true }; };
  var d = function (en, ar) { return { en: en, ar: ar, draft: true, arDraft: true, needsNativeReview: true }; };
  var w = function (f, m) { return { f: f, m: m }; }; /* by wing: Ms. (girls) / Mr. (boys) */
  var ART = '../../quest/art/';
  /* art: the opening's paintings are found from PATHS.art (the engine looks beside it for opening/) */
  window.PATHS = { art: ART + 'v2/math/', audio: '../../audio/', dec: ART + 'v2/decimals/', ph: ART + 'v2/' };
  /* Alef's NCLE "Market Day" opening video (the owner approved it in the repo; 38.5 s, 960x540, no audio track).
     It plays on the smart screen in challenge 1 from start (s): the screen recording's player bar shows until 2.8 s.
     The narrator voice-over: vo/<lang>-<n>.mp3, n = DEC.vo below (the captions match the audio word for word). */
  var MED = '../../quest/media/decimals/';
  window.MEDIA = { marketDayVideo: MED + 'market-day.mp4', start: 3.0, vo: MED + 'vo/' };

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
    /* narrator lines 1-5 (vo/README.md): one recording for both wings, so one caption */
    ready: S('Your Grade 5 class is ready. How will you make the first ten minutes count?', 'طلّابك في الصف الخامس جاهزون. كيف نجعل الدقائق العشر الأولى ذات قيمة؟'),
    activity: S('Extending Place Value to Decimals', 'توسيع القيمة المكانية إلى الأعداد العشرية'),
    market: d('Market Day', 'يوم السوق'),
    video: d('Opening video', 'الفيديو الافتتاحي'),
    skip: d('Tap to skip', 'المس للتخطي'),
    bottles: ['1.82', '1.28'], litre: S('Liters', 'لتر'),
    slots: [[0, 2], [2, 5], [5, 7], [7, 10]],
    chTitles: [S('Spark Student Thinking', 'إثارة تفكير الطلبة'), S('Read the Classroom', 'قراءة الصف'), S('Plan Your Next Move', 'التخطيط للخطوة التالية'), S('Give Learning a Direction', 'توجيه التعلّم')],
    c1: {
      prompt: S("The opening video has ended. What's your next move?", 'انتهى فيديو الافتتاح. ما خطوتك التالية؟'),
      options: [
        { id: 'a', text: S('Play the instructional video.', 'تشغيل الفيديو التعليمي.') },
        { id: 'b', text: S('Reveal the correct answer.', 'كشف الإجابة الصحيحة.') },
        { id: 'c', text: S('Ask students to predict and justify.', 'الطلب إلى الطلبة التنبؤ والتبرير.') },
        { id: 'd', text: S('Assign the entire activity.', 'إسناد النشاط كاملًا.') }
      ],
      correct: 'c',
      ok: S('Prior knowledge activated!', 'تمّ تفعيل المعرفة السابقة!'),
      no: S('Reveal student thinking first.', 'كشف تفكير الطلبة أولًا.'),
      /* who reacts to a move that skips their thinking, and what they say (wing: Miss / Ustadh) */
      react: {
        a: { who: 'eq', line: w(d('Another video, Miss?', 'فيديو آخر يا أستاذة؟'), d('Another video, Ustadh?', 'فيديو آخر يا أستاذ؟')), yawn: true },
        b: { who: 'ph', line: w(d('Oh. So it’s 1.82. Okay.', 'آه، إذن الجواب 1.82. حسنًا.'), d('Oh. So it’s 1.82. Okay.', 'آه، إذن الجواب 1.82. حسنًا.')) },
        d: { who: 'acc', line: w(d('All of it, Miss? Right now?', 'كلّه يا أستاذة؟ الآن؟'), d('All of it, Ustadh? Right now?', 'كلّه يا أستاذ؟ الآن؟')) }
      },
      think: ['1.82?', '1.28?'],
      spark: d('Wait… which jug has more?', 'لحظة… أيّ الإبريقين فيه أكثر؟'),
      board: '1.82 ? 1.28' /* the teacher writes the question on the wall board */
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
      say: S("You've identified the misconceptions. How will you respond?", 'حدّدنا المفاهيم الخاطئة. فكيف نستجيب؟'),
      prompt: S('Choose your instructional approach.', 'اختيار النهج التعليمي.'),
      header: d('Grade 5 · Extending Place Value to Decimals', 'الصف الخامس · توسيع القيمة المكانية إلى الأعداد العشرية'),
      resources: [S('Instructional video', 'فيديو تعليمي'), S('Interactive questions', 'أسئلة تفاعلية')],
      /* the NCLE resources by name, drawn in our own screen UI (the video is selected for Phase 2, not played) */
      video: S('Same Digit, Different Value', 'الرقم نفسه، قيمة مختلفة'),
      quiz: S("Decimal's Value", 'قيمة العدد العشري'),
      quizSub: d('Number-line questions', 'أسئلة على خط الأعداد'),
      /* rows, options and key: the official storyboard */
      rows: [
        { id: 'explore', t: S('Explore student reasoning', 'استكشاف تفكير الطلبة'), options: [
          { id: 'reveal', t: S('Reveal answers', 'كشف الإجابات') },
          { id: 'discuss', t: S('Discuss explanations', 'مناقشة التفسيرات') },
          { id: 'skip', t: S('Skip discussion', 'تخطّي النقاش') }] },
        { id: 'address', t: S('Address misconceptions', 'معالجة المفاهيم الخاطئة'), options: [
          { id: 'replay', t: S('Replay opening video', 'إعادة عرض الفيديو الافتتاحي'), card: 'v' },
          { id: 'facilitate', t: S('Facilitate instructional video', 'تيسير الفيديو التعليمي'), card: 'v' },
          { id: 'practice', t: S('Skip to practice', 'الانتقال مباشرة إلى التدريب') }] },
        { id: 'check', t: S('Check understanding', 'التحقق من الفهم'), options: [
          { id: 'participation', t: S('Check participation', 'التحقق من المشاركة') },
          { id: 'interactive', t: S('Use interactive questions', 'استخدام الأسئلة التفاعلية'), card: 'qz' },
          { id: 'count', t: S('Count completed videos', 'عدّ مقاطع الفيديو المكتملة') }] }
      ],
      select: S('Select action', 'اختيار إجراء'),
      key: { explore: 'discuss', address: 'facilitate', check: 'interactive' },
      ok: S('Instruction informed by evidence!', 'تعليم مبنيّ على الأدلة!'),
      no: S('Match the approach to the learning need.', 'مواءمة النهج مع احتياج التعلّم.'),
      plan: d('Plan', 'الخطة'),
      phase2: d('Phase 2', 'المرحلة 2')
    },
    c4: {
      prompt: d('Match each action to its purpose.', 'ربط كل إجراء بالغرض منه.'),
      cap: S('Give the learning a clear direction.', 'لنمنح التعلّم وجهة واضحة.'),
      actions: [
        { id: 'compare', t: S('Compare decimals', 'مقارنة الأعداد العشرية') },
        { id: 'justify', t: S('Justify answers', 'تبرير الإجابات') },
        { id: 'learn', t: S('What will we learn?', 'ماذا سنتعلّم؟') },
        { id: 'success', t: S('What does success look like?', 'كيف يبدو النجاح؟') }
      ],
      purposes: [ /* the official order */
        { id: 'sc', t: S('Success criteria', 'معايير النجاح') },
        { id: 'prior', t: S('Prior knowledge', 'المعرفة السابقة') },
        { id: 'li', t: S('Learning intention', 'هدف التعلّم') },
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
      stars: d('{n} of 4 stars', '{n} من 4 نجوم'),
      done: S('Mission completed', 'اكتملت المهمة'),
      checks: [S('Prior knowledge activated', 'تفعيل المعرفة السابقة'), S('Misconceptions identified', 'تحديد المفاهيم الخاطئة'), S('Instruction informed', 'تعليم مبنيّ على الأدلة'), S('Learning purpose established', 'تحديد الغرض من التعلّم')],
      next: S('Ready for Phase 2: Facilitate & Synthesize', 'الاستعداد للمرحلة 2: التيسير والتوليف'),
      closing: S('A purposeful Launch begins with student thinking and gives direction to the learning that follows.', 'تبدأ الانطلاقة الهادفة بتفكير الطلبة، وتمنح التعلّم الذي يليها وجهة واضحة.')
    }
  };

  /* the cast: same-gender classes. 'acc' = accurate, 'eq' = "same digits", 'ph' = "hundredths are greater".
     The same seats in both plates: front desk on the right = acc, middle desk = eq, back desk by the window = ph.
     face: the close-up (896 x 1200) in the wing's folder. The order is the order they speak in challenge 2. */
  window.CAST = {
    f: { teacher: d('Ms. Sara', 'المعلمة سارة'), cut: 'teacher-sara.png', kids: {
      eq: { name: d('Huda', 'هدى'), seat: 'mid', face: 'cu-huda', ph: 'math/k2-before.jpg' },
      ph: { name: d('Noor', 'نور'), seat: 'back', face: 'cu-noor', ph: 'math/k3-before.jpg' },
      acc: { name: d('Mariam', 'مريم'), seat: 'front', face: 'cu-mariam', ph: 'math/k4-before.jpg' } } },
    m: { teacher: d('Mr. Saeed', 'المعلم سعيد'), cut: 'teacher-saeed.png', kids: {
      eq: { name: d('Ahmed', 'أحمد'), seat: 'mid', face: 'cu-ahmed', ph: 'math-boys/k2-before.jpg' },
      ph: { name: d('Omar', 'عمر'), seat: 'back', face: 'cu-omar', ph: 'math-boys/k3-before.jpg' },
      acc: { name: d('Khalid', 'خالد'), seat: 'front', face: 'cu-khalid', ph: 'math-boys/k4-before.jpg' } } }
  };

  /* where things are in the paintings (image px). class-g5.jpg is 1200 x 896, the same room and camera in both wings. */
  window.SCENE = {
    size: [1200, 896],
    /* seats: face centre x, y and a head radius; skin: the raised hand's colour */
    seats: {
      f: { front: [1010, 495, 35], mid: [765, 437, 28], back: [605, 428, 20] },
      m: { front: [1015, 495, 35], mid: [762, 433, 28], back: [605, 428, 20] }
    },
    skin: { f: { front: '#cf9670', mid: '#e6b087', back: '#b87650' }, m: { front: '#ad6c48', mid: '#c8966f', back: '#e2b58c' } },
    tv: [[252, 256], [532, 262], [532, 423], [252, 428]],       /* the dark smart screen: TL TR BR BL */
    wb: [[44, 70], [177, 225], [177, 470], [44, 580]],          /* the blank whiteboard on the left wall */
    clock: [420, 185, 28],                                      /* our wall clock: centre and radius */
    laps: [[530, 482, 50], [664, 528, 70], [862, 612, 110]],    /* the laptop screens that glow */
    sun: [300, 580, 380, 200],                                  /* the sunlight patch on the floor */
    teacher: [330, 851, 0.6],                                   /* the teacher's feet x, y and height (fraction of the room) */
    /* close-ups (896 x 1200): face centre and radius f, mouth m */
    cu: {
      'cu-mariam': { f: [415, 440, 90], m: [420, 505] }, 'cu-huda': { f: [505, 470, 85], m: [500, 540] }, 'cu-noor': { f: [560, 440, 85], m: [575, 505] },
      'cu-khalid': { f: [430, 440, 100], m: [450, 525] }, 'cu-ahmed': { f: [405, 450, 95], m: [420, 545] }, 'cu-omar': { f: [420, 420, 90], m: [420, 505] }
    },
    face: [448, 430, 150], /* the placeholder close-ups' face */
    /* laptop.jpg (896 x 1200, both wings): the blank screen, the clipboard's paper (TL TR BR BL; it runs off the right
       edge of the painting) and the karak mug's steam */
    lapSize: [896, 1200],
    lapScr: [[262, 565], [636, 565], [636, 807], [262, 807]],
    lapClip: [[722, 832], [855, 805], [941, 921], [808, 948]],
    steam: [92, 560, 84, 220]
  };
})();
