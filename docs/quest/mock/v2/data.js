/* Staging for Maths v2. Alef's wording comes from content.js (window.MISSION); everything written here
   is team-written and flagged draft. Coordinates are image px on the 896x1200 paintings. */
(function () {
  var d = function (en, ar) { return { en: en, ar: ar, draft: true }; };
  var ART = '../../quest/art/';
  window.PATHS = { scenes: ART + 'scenes/math/', places: ART + 'places/', closeups: ART + 'closeups/math/', audio: '../../audio/' };

  /* wide cameras [x, y, zoom, anchorY] */
  var CAM = {
    wide: [445, 660, 1.18, 0.4], task: [430, 640, 1.22, 0.26], board: [470, 590, 1.5, 0.36],
    sara: [330, 590, 1.6, 0.36], alya: [470, 690, 1.7, 0.4], saraAlya: [410, 650, 1.55, 0.38],
    shaikha: [640, 700, 1.7, 0.4], meera: [150, 690, 1.6, 0.4], left: [230, 680, 1.5, 0.4], right: [640, 680, 1.45, 0.4]
  };
  window.CAM = CAM;

  /* close-ups: the painting name in closeups/math, and a labelled placeholder crop until it lands */
  var face = function (art, frame, cam) { return { art: art, ph: { frame: frame, cam: cam } }; };

  window.STAGING = [
    { /* C1 */
      who: d('Shaikha', 'شيخة'),
      before: face('c1-before', 's6-bell-chatter', [668, 712, 2.5, 0.42]),
      after: face('c1-after', 's5-board', [668, 712, 2.5, 0.42]),
      badFace: face('c1-before', 's7-class-lost', [660, 712, 2.5, 0.42]),
      line: d('Shaikha’s device is open. She is waiting to find out what today is for.', 'جهاز شيخة مفتوح، وهي تنتظر أن تعرف غاية حصة اليوم.'),
      taskFrame: 's6-bell-chatter', taskCam: CAM.task,
      tomorrow: d('Before any task, show the learning intention and success criteria, and give the class a moment to read them.', 'قبل أي نشاط: عرض هدف التعلّم ومعايير النجاح، وترك لحظة للصف لقراءتها.'),
      good: [
        { frame: 's2-sara-asks', cam: CAM.saraAlya, dur: 1.5, sfx: 'hush' },
        { frame: 's5-board', cam: CAM.board, dur: 3.2, board: 'goal', sfx: 'chime', drift: -14 },
        { frame: 's1-alya-hand', cam: CAM.wide, dur: 2.2, sfx: 'answer', drift: 18 }
      ],
      badBy: {
        a: [{ frame: 's8-think-time', cam: CAM.wide, dur: 2.0, sfx: 'tap', drift: 16 }, { frame: 's7-class-lost', cam: CAM.right, dur: 2.4, sfx: 'whisper' }],
        c: [{ frame: 's8-think-time', cam: CAM.left, dur: 2.0, sfx: 'tap', drift: 16 }, { frame: 's7-class-lost', cam: CAM.right, dur: 2.4, sfx: 'whisper' }],
        d: [{ frame: 's13-sara-writes-a', cam: CAM.board, dur: 2.0, sfx: 'marker', drift: -12 }, { frame: 's7-class-lost', cam: CAM.right, dur: 2.4, sfx: 'whisper' }]
      },
      recover: { frame: 's7-class-lost', cam: CAM.alya }
    },
    { /* C2 */
      who: d('Meera', 'ميرة'),
      before: face('c2-before', 's0-base', [92, 700, 2.4, 0.42]),
      after: face('c2-after', 's9-boards-up', [96, 690, 2.2, 0.46]),
      badFace: face('c2-before', 's7-class-lost', [86, 700, 2.4, 0.42]),
      line: d('Meera met inverse operations last term. Ms. Sara is not sure they stayed.', 'تعلّمت ميرة العمليات العكسية في الفصل الماضي، والمعلمة سارة ليست متأكدة من أنها ما زالت تتقنها.'),
      taskFrame: 's0-base', taskCam: CAM.task,
      tomorrow: d('Show one prerequisite problem, give silent thinking time, then discuss before deciding who needs what.', 'عرض مسألة واحدة من المتطلبات السابقة، ثم وقت هادئ للتفكير، ثم نقاش قبل تحديد ما يحتاجه كل طالب.'),
      panels: {
        present: { frame: 's5-board', crop: [250, 450, 400, 300], beat: { frame: 's5-board', cam: CAM.board, dur: 2.4, board: 'eq', sfx: 'chime', drift: -12 } },
        think: { frame: 's8-think-time', crop: [330, 560, 400, 300], beat: { frame: 's8-think-time', cam: CAM.wide, dur: 2.6, sfx: 'pencil', drift: 16 } },
        discuss: { frame: 's10-pair-talk', crop: [330, 500, 400, 300], beat: { frame: 's10-pair-talk', cam: CAM.saraAlya, dur: 2.4, sfx: 'answer', drift: 10 } },
        gaps: { frame: 's9-boards-up', crop: [30, 500, 520, 390], beat: { frame: 's9-boards-up', cam: [300, 640, 1.4, 0.36], dur: 2.8, minis: true, sfx: 'paper', drift: 20 } }
      },
      stumble: { frame: 's7-class-lost', cam: CAM.wide, dur: 2.2, sfx: 'whisper' },
      recover: { frame: 's7-class-lost', cam: CAM.right }
    },
    { /* C3 */
      who: d('Alya', 'علياء'),
      before: { art: 'c3-before', ph: { frame: 's9-boards-up', cam: [490, 640, 2.3, 0.44], minis: true } },
      after: face('c3-after', 's17-alya-gets-it', [470, 690, 2.2, 0.42]),
      badFace: face('c3-before', 's3-alya-unsure', [488, 690, 2.5, 0.42]),
      line: d('Alya wrote 17, and she is sure of it.', 'كتبت علياء 17، وهي واثقة من إجابتها.'),
      setup: { frame: 's9-boards-up', cam: [330, 640, 1.42, 0.4], minis: true, text: 'evidence', drift: 30 },
      taskFrame: 's3-alya-unsure', taskCam: [400, 640, 1.5, 0.24],
      tomorrow: d('When an answer is wrong, or right with no reason, ask “How did you get that?” before you correct it.', 'عند إجابة خاطئة، أو صحيحة بلا تفسير: السؤال أولًا «كيف توصّلت إلى ذلك؟» قبل التصحيح.'),
      good: [
        { frame: 's2-sara-asks', cam: CAM.saraAlya, dur: 2.0, sfx: 'hush' },
        { frame: 's16-sara-kneels-alya', cam: CAM.saraAlya, dur: 2.6, sfx: 'steps', drift: 10 },
        { frame: 's17-alya-gets-it', cam: CAM.alya, dur: 2.4, sfx: 'answer' }
      ],
      bad: [
        { frame: 's14-sara-writes-b', cam: CAM.board, dur: 2.0, sfx: 'marker', board: 'x7' },
        { frame: 's4-alya-oops', cam: CAM.alya, dur: 2.4, sfx: 'whisper' }
      ],
      recover: { frame: 's4-alya-oops', cam: CAM.saraAlya }
    },
    { /* C4 */
      who: d('Dana', 'دانة'),
      before: face('c4-before', 's8-think-time', [228, 730, 2.4, 0.42]),
      after: face('c4-after', 's10-pair-talk', [225, 735, 2.4, 0.42]),
      badFace: face('c4-before', 's7-class-lost', [222, 730, 2.4, 0.42]),
      line: d('Dana finished early. Two desks away, someone is still stuck on the first step.', 'أنهت دانة مبكرًا، وعلى بُعد مقعدين ما زالت زميلة لها عالقة في الخطوة الأولى.'),
      taskFrame: 's0-base', taskCam: CAM.task,
      tomorrow: d('After the check, plan three next steps: support, core and stretch, matched to what students showed.', 'بعد التحقق: التخطيط لثلاث خطوات تالية، دعم وتعلّم أساسي وإثراء، وفق ما أظهره الطلبة.'),
      good: [
        { frame: 's11-sara-helps-meera', cam: CAM.left, dur: 2.4, sfx: 'steps', drift: 12 },
        { frame: 's10-pair-talk', cam: CAM.saraAlya, dur: 2.2, sfx: 'answer' },
        { frame: 's17-alya-gets-it', cam: CAM.wide, dur: 2.4, sfx: 'cheer', drift: -16 }
      ],
      bad: [
        { frame: 's8-think-time', cam: CAM.wide, dur: 2.0, sfx: 'pencil', drift: 14 },
        { frame: 's7-class-lost', cam: CAM.right, dur: 2.4, sfx: 'whisper' }
      ],
      recover: { frame: 's9-boards-up', cam: [300, 640, 1.4, 0.36], minis: true }
    }
  ];

  /* text the game writes on the board (never painted) */
  window.BOARDS = {
    goal: { rect: [428, 522, 186, 92], lit: true, lines: function (M, L) { return [L(M.topic), '✓  ✓  ✓']; } },
    eq: { rect: [428, 522, 186, 92], lit: true, lines: function () { return ['x + 5 = 12']; } },
    x7: { rect: [470, 548, 140, 60], lit: false, lines: function () { return ['x = 7']; } }
  };
  window.MINIS = [
    { rect: [447, 557, 78, 57], text: '17' }, { rect: [66, 582, 62, 54], text: '7' },
    { rect: [585, 609, 60, 40], text: 'x = 7' }, { rect: [767, 610, 52, 36], text: '7' }
  ];

  /* UI strings: team-written */
  window.UI = {
    subject: d('Mathematics · Grade 7', 'الرياضيات · الصف السابع'),
    privacy: d('Nothing about you is reported. This is practice.', 'لا يُرفع أي تقرير عنك. هذا تدريب فقط.'),
    start: d('Enter the classroom', 'دخول الصف'),
    loading: d('Opening the school…', 'جارٍ فتح المدرسة…'),
    readiness: d('Readiness', 'الاستعداد'),
    tap: d('Tap to continue', 'اللمس للمتابعة'),
    c1Hint: d('Tap a card to read it. Drag it up into the room to play it.', 'لمس البطاقة لقراءتها، ثم سحبها إلى الصف لتنفيذها.'),
    play: d('Play this card', 'تنفيذ هذه البطاقة'),
    dropHere: d('Drop here', 'الإفلات هنا'),
    c2Hint: d('Drag the panels into order, then run the lesson.', 'سحب اللوحات لترتيبها، ثم تشغيل الحصة.'),
    run: d('Run it', 'تشغيل'),
    c3Hint: d('Drag a piece into each gap.', 'سحب قطعة إلى كل فراغ.'),
    sayIt: d('Say it', 'قولها'),
    c4Hint: d('Hand each plan to the group it fits.', 'تسليم كل خطة إلى المجموعة المناسبة.'),
    handOut: d('Hand them out', 'تسليمها'),
    rewind: d('Rewind', 'إعادة المحاولة'),
    rewindNote: d('See what else could happen.', 'لمشاهدة ما قد يحدث بطريقة أخرى.'),
    hint: d('Hint', 'تلميح'),
    tomorrow: d('Try this tomorrow', 'للتجربة غدًا'),
    recovered: d('Recovered', 'تم الاستدراك'),
    of: d('of', 'من'),
    purposeful: d('Purposeful Launch', 'انطلاقة هادفة'),
    developing: d('Developing Practice', 'ممارسة قيد التطوّر'),
    copy: d('Copy', 'نسخ'),
    copied: d('Copied', 'تم النسخ'),
    again: d('Play again to see the other paths', 'اللعب مجددًا لمشاهدة المسارات الأخرى'),
    seen: d('Other paths seen: {n} of 4', 'المسارات الأخرى التي شوهدت: {n} من 4'),
    soon: d('The next door opens soon', 'الباب التالي يُفتح قريبًا'),
    placeholder: d('placeholder art', 'رسم مؤقت'),
    lang: d('العربية', 'English'),
    skip: d('Skip', 'تخطٍّ'),
    challenge: d('Challenge', 'التحدي')
  };
})();
