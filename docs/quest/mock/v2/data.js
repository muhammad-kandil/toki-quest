/* Staging for Maths v2. Alef's wording comes from content.js (window.MISSION); everything written here
   is team-written and flagged draft. Coordinates are image px on the 896x1200 paintings. */
(function () {
  var d = function (en, ar) { return { en: en, ar: ar, draft: true }; };
  var ART = '../../quest/art/';
  window.PATHS = { art: ART + 'v2/math/', audio: '../../audio/' };

  /* The v2 paintings (public/quest/art/v2/math, see its README). All wides share one camera.
     Cameras are [x, y, zoom, anchorY] in image px. */
  var CAM = {
    wide: [448, 600, 1.02, 0.5], task: [500, 430, 1.18, 0.24], board: [500, 330, 1.7, 0.32],
    sara: [570, 340, 1.75, 0.34], alya: [535, 570, 1.9, 0.42], cls: [440, 640, 1.3, 0.46],
    left: [240, 600, 1.5, 0.42], right: [640, 610, 1.5, 0.42], boards: [420, 640, 1.3, 0.46]
  };
  window.CAM = CAM;

  /* close-ups: the painting's name, and a labelled placeholder crop of a wide until it is painted */
  var face = function (art, frame, cam, minis) { return { art: art, ph: { frame: frame, cam: cam, minis: minis } }; };

  window.STAGING = [
    { /* C1 */
      who: d('Dana', 'دانة'),
      before: face('k1-before', 'room', [318, 540, 2.3, 0.42]),
      after: face('k1-after', 'w1-goal', [318, 540, 2.3, 0.42]),
      badFace: face('k1-before', 'w2-lost', [318, 540, 2.3, 0.42]),
      line: d('Dana’s device is open. She is waiting to find out what today is for.', 'جهاز دانة مفتوح، وهي تنتظر أن تعرف غاية حصة اليوم.'),
      taskFrame: 'room', taskCam: CAM.task,
      tomorrow: d('Before any task, show the learning intention and success criteria, and give the class a moment to read them.', 'قبل أي نشاط: عرض هدف التعلّم ومعايير النجاح، وترك لحظة للصف لقراءتها.'),
      good: [
        { frame: 'room', cam: CAM.sara, dur: 1.4, sfx: 'hush' },
        { frame: 'w1-goal', cam: CAM.board, dur: 3.0, sfx: 'chime', drift: 14 },
        { frame: 'w1-goal', cam: CAM.cls, dur: 2.2, sfx: 'answer', drift: -18 }
      ],
      badBy: {
        a: [{ frame: 'room', cam: CAM.cls, dur: 2.0, sfx: 'tap', drift: 16 }, { frame: 'w2-lost', cam: CAM.right, dur: 2.4, sfx: 'whisper' }],
        c: [{ frame: 'room', cam: CAM.left, dur: 2.0, sfx: 'tap', drift: 16 }, { frame: 'w2-lost', cam: CAM.right, dur: 2.4, sfx: 'whisper' }],
        d: [{ frame: 'room', cam: CAM.board, dur: 2.0, sfx: 'marker', board: 'steps', drift: -12 }, { frame: 'w2-lost', cam: CAM.right, dur: 2.4, sfx: 'whisper' }]
      },
      recover: { frame: 'w2-lost', cam: CAM.alya }
    },
    { /* C2 */
      who: d('Meera', 'ميرة'),
      before: face('k2-before', 'room', [140, 600, 2.2, 0.42]),
      after: face('k2-after', 'w3-boards', [150, 620, 2.1, 0.42]),
      badFace: face('k2-before', 'w2-lost', [140, 600, 2.2, 0.42]),
      line: d('Meera met inverse operations last term. Ms. Sara is not sure they stayed.', 'تعلّمت ميرة العمليات العكسية في الفصل الماضي، والمعلمة سارة ليست متأكدة من أنها ما زالت تتقنها.'),
      taskFrame: 'room', taskCam: CAM.task,
      tomorrow: d('Show one prerequisite problem, give silent thinking time, then discuss before deciding who needs what.', 'عرض مسألة واحدة من المتطلبات السابقة، ثم وقت هادئ للتفكير، ثم نقاش قبل تحديد ما يحتاجه كل طالب.'),
      panels: {
        present: { frame: 'w3-boards', crop: [330, 180, 400, 300], beat: { frame: 'room', cam: CAM.board, dur: 2.4, board: 'eq', sfx: 'chime', drift: 12 } },
        think: { frame: 'room', crop: [60, 440, 480, 360], beat: { frame: 'room', cam: CAM.cls, dur: 2.6, sfx: 'pencil', drift: 16 } },
        discuss: { frame: 'w1-goal', crop: [400, 440, 480, 360], beat: { frame: 'w1-goal', cam: [640, 700, 1.7, 0.44], dur: 2.4, sfx: 'answer', drift: -10 } },
        gaps: { frame: 'w3-boards', crop: [150, 500, 600, 450], beat: { frame: 'w3-boards', cam: CAM.boards, dur: 2.8, minis: true, sfx: 'paper', drift: 20 } }
      },
      stumble: { frame: 'w2-lost', cam: CAM.wide, dur: 2.2, sfx: 'whisper' },
      recover: { frame: 'w2-lost', cam: CAM.right }
    },
    { /* C3: k3-before / k3-after and w4-explain are still being repainted; placeholders are crops of the wides */
      who: d('Alya', 'علياء'),
      before: face('k3-before', 'w3-boards', [535, 590, 2.2, 0.42], true),
      after: face('k3-after', 'w6-end', [520, 560, 2.2, 0.42]),
      badFace: face('k3-before', 'w2-lost', [530, 560, 2.2, 0.42]),
      line: d('Alya wrote 17, and she is sure of it.', 'كتبت علياء 17، وهي واثقة من إجابتها.'),
      setup: { frame: 'w3-boards', cam: CAM.boards, minis: true, text: 'evidence', drift: 24 },
      taskFrame: 'room', taskCam: [540, 400, 1.35, 0.22],
      tomorrow: d('When an answer is wrong, or right with no reason, ask “How did you get that?” before you correct it.', 'عند إجابة خاطئة، أو صحيحة بلا تفسير: السؤال أولًا «كيف توصّلت إلى ذلك؟» قبل التصحيح.'),
      good: [
        { frame: 'room', cam: CAM.sara, dur: 2.0, sfx: 'hush' },
        { frame: 'w4-explain', alt: 'w1-goal', cam: CAM.alya, dur: 2.6, sfx: 'answer', drift: 10 }
      ],
      bad: [
        { frame: 'room', cam: CAM.board, dur: 2.0, sfx: 'marker', board: 'x7' },
        { frame: 'w2-lost', cam: CAM.alya, dur: 2.4, sfx: 'whisper' }
      ],
      recover: { frame: 'w2-lost', cam: [430, 580, 1.5, 0.42] }
    },
    { /* C4 */
      who: d('Shaikha', 'شيخة'),
      before: face('k4-before', 'room', [760, 620, 2.2, 0.42]),
      after: face('k4-after', 'w6-end', [760, 640, 2.2, 0.42]),
      badFace: face('k4-before', 'w2-lost', [760, 620, 2.2, 0.42]),
      line: d('Shaikha finished early. Two desks away, someone is still stuck on the first step.', 'أنهت شيخة مبكرًا، وعلى بُعد مقعدين ما زالت زميلة لها عالقة في الخطوة الأولى.'),
      taskFrame: 'k4-tables', tables: [[268, 215, 360, 153], [272, 474, 356, 240], [270, 820, 358, 234]],
      tomorrow: d('After the check, plan three next steps: support, core and stretch, matched to what students showed.', 'بعد التحقق: التخطيط لثلاث خطوات تالية، دعم وتعلّم أساسي وإثراء، وفق ما أظهره الطلبة.'),
      good: [
        { frame: 'k4-tables', cam: [448, 250, 1.5, 0.4], dur: 1.8, sfx: 'paper' },
        { frame: 'k4-tables', cam: [448, 590, 1.5, 0.45], dur: 1.8, sfx: 'tap' },
        { frame: 'k4-tables', cam: [448, 930, 1.5, 0.5], dur: 2.0, sfx: 'answer' }
      ],
      bad: [
        { frame: 'k4-tables', cam: [448, 590, 1.3, 0.45], dur: 2.0, sfx: 'pencil', drift: 14 },
        { frame: 'w2-lost', cam: CAM.wide, dur: 2.4, sfx: 'whisper' }
      ],
      recover: { frame: 'w3-boards', cam: CAM.boards, minis: true }
    }
  ];

  /* text the game writes on the board (never painted): the blank board in room.jpg, left of Ms. Sara */
  window.BOARDS = {
    eq: { rect: [350, 250, 190, 110], lines: function () { return ['x + 5 = 12']; } },
    x7: { rect: [350, 250, 190, 110], lines: function () { return ['x = 7']; } },
    steps: { rect: [350, 250, 190, 110], lines: function () { return ['x + 5 = 12', '− 5      − 5']; } }
  };
  /* the mini-whiteboards in w3-boards (blank in the painting): [x, y, w, h, text, tilt] */
  window.MINIS = [
    { rect: [468, 625, 125, 80], text: '17' }, { rect: [305, 602, 100, 78], text: '7' },
    { rect: [205, 700, 92, 80], text: 'x = 7', rot: -9 }, { rect: [590, 700, 88, 90], text: '7', rot: 7 }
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
