/* Staging for Maths v2. Alef's wording comes from content.js (window.MISSION); everything written here
   is team-written and flagged draft. Coordinates are image px on the 896x1200 paintings. */
(function () {
  var d = function (en, ar) { return { en: en, ar: ar, draft: true }; };
  var ART = '../../quest/art/';
  window.PATHS = { art: ART + 'v2/math/', audio: '../../audio/' };

  /* The v2 paintings (public/quest/art/v2/math, see its README). The game opens on w1-goal; the story plays on
     medium shots that are cut to. There is no wide room painting and no painted tables (C4 draws its own).
     Cameras are [x, y, zoom, anchorY] in image px. */
  var CAM = {
    wide: [448, 600, 1.02, 0.5],
    goal: [448, 480, 1.0, 0.4], goalBoard: [650, 430, 1.12, 0.36], goalSara: [270, 440, 1.4, 0.36],
    lost: [448, 480, 1.0, 0.4], lostL: [430, 380, 1.15, 0.36], lostR: [470, 500, 1.3, 0.42],
    /* w3-boards: only the top of the picture is used; faces and boards sit above the captions */
    boardsL: [200, 640, 1.25, 0.4], boardsR: [700, 640, 1.25, 0.4], alyaBoard: [448, 640, 1.4, 0.4],
    two: [480, 580, 1.05, 0.42], twoBoard: [575, 650, 1.45, 0.42], desks: [448, 700, 1.12, 0.5]
  };
  /* C4 group tables: flat shapes in the palette, drawn here (no painting). Each group: a row of faces above,
     then a table made of two desks with a tablet each. TB = the table surface [x, y, w, h]. */
  var TB = [[138, 178, 620, 244], [138, 518, 620, 244], [138, 858, 620, 244]];
  var desk = function (x, y, w, h) {
    return '<rect x="' + (x + 8) + '" y="' + (y + 12) + '" width="' + w + '" height="' + h + '" rx="10" fill="#173b3a"/>' +
      '<rect x="' + (x + 14) + '" y="' + (y + h) + '" width="14" height="26" fill="#7d3a28"/><rect x="' + (x + w - 28) + '" y="' + (y + h) + '" width="14" height="26" fill="#7d3a28"/>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="10" fill="#B8553A"/><rect x="' + x + '" y="' + y + '" width="' + w + '" height="18" rx="9" fill="#c9684a"/>' +
      '<rect x="' + (x + w - 92) + '" y="' + (y + h - 52) + '" width="70" height="40" rx="6" fill="#2a1630"/><rect x="' + (x + w - 86) + '" y="' + (y + h - 46) + '" width="58" height="28" rx="3" fill="#3c5f72"/>';
  };
  var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="896" height="1200" viewBox="0 0 896 1200"><rect width="896" height="1200" fill="#1F4F4D"/><path d="M-80 0h330l-260 1200h-330z" fill="#27605d"/><path d="M420 0h150l-260 1200h-150z" fill="#245957"/>' +
    TB.map(function (t) { var w = t[2] / 2 - 6; return desk(t[0], t[1], w, t[3]) + desk(t[0] + w + 12, t[1], w, t[3]); }).join('') + '</svg>';
  var TABLES = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  window.CAM = CAM;

  /* close-ups: the painting's name, with a labelled fallback crop if a file is ever missing */
  var face = function (art) { return { art: art, ph: { frame: 'w2-lost', cam: CAM.lost } }; };

  window.STAGING = [
    { /* C1: Dana */
      who: d('Dana', 'دانة'), nudge: d('Before anyone starts, what do the students need to know about today?', 'قبل أن يبدأ أحد: ماذا يحتاج الطلبة أن يعرفوا عن حصة اليوم؟'),
      before: face('k1-before'), after: face('k1-after'), badFace: face('k1-before'),
      line: d('Dana’s device is open. She is waiting to find out what today is for.', 'جهاز دانة مفتوح، وهي تنتظر أن تعرف غاية حصة اليوم.'),
      taskFrame: 'w1-goal', taskCam: [448, 480, 1.0, 0.3],
      tomorrow: d('Before any task, show the learning intention and success criteria, and give the class a moment to read them.', 'قبل أي نشاط: عرض هدف التعلّم ومعايير النجاح، وترك لحظة للصف لقراءتها.'),
      good: [
        { frame: 'w1-goal', cam: CAM.goalSara, dur: 1.3, sfx: 'hush' },
        { frame: 'w1-goal', cam: CAM.goalBoard, dur: 5.2, write: 'goal' }
      ],
      badBy: {
        a: [{ frame: 'w2-lost', cam: CAM.lost, dur: 2.2, sfx: 'tap', drift: 14 }, { frame: 'w2-lost', cam: CAM.lostL, dur: 2.4, sfx: 'whisper' }],
        c: [{ frame: 'w2-lost', cam: CAM.lost, dur: 2.2, sfx: 'tap', drift: 14 }, { frame: 'w2-lost', cam: CAM.lostL, dur: 2.4, sfx: 'whisper' }],
        d: [{ frame: 'w1-goal', cam: CAM.goalBoard, dur: 3.4, write: 'steps' }, { frame: 'w2-lost', cam: CAM.lostR, dur: 2.4, sfx: 'whisper' }]
      },
      recover: { frame: 'w2-lost', cam: CAM.lost }
    },
    { /* C2: Meera */
      who: d('Meera', 'ميرة'), nudge: d('Which step gives you evidence before you decide who needs what?', 'أي خطوة تمنحك دليلًا قبل أن تقرّر ما يحتاجه كل طالب؟'),
      before: face('k2-before'), after: face('k2-after'), badFace: face('k2-before'), afterWrite: 'meera',
      line: d('Meera met inverse operations last term. Ms. Sara is not sure they stayed.', 'تعلّمت ميرة العمليات العكسية في الفصل الماضي، والمعلمة سارة ليست متأكدة من أنها ما زالت تتقنها.'),
      taskFrame: 'w1-goal', taskCam: CAM.goalSara,
      tomorrow: d('Show one prerequisite problem, give silent thinking time, then discuss before deciding who needs what.', 'عرض مسألة واحدة من المتطلبات السابقة، ثم وقت هادئ للتفكير، ثم نقاش قبل تحديد ما يحتاجه كل طالب.'),
      panels: {
        present: { frame: 'w1-goal', crop: [420, 230, 460, 345], beat: { frame: 'w1-goal', cam: CAM.goalBoard, dur: 2.8, write: 'eq' } },
        think: { frame: 'w3-boards', crop: [100, 400, 700, 525], beat: { frame: 'w3-boards', cam: CAM.boardsR, to: CAM.boardsL, dur: 2.6, sfx: 'pencil' } },
        discuss: { frame: 'w4-explain', crop: [250, 380, 600, 450], beat: { frame: 'w4-explain', cam: CAM.two, dur: 2.6, sfx: 'answer', write: 'w4right', drift: -10 } },
        gaps: { frame: 'w3-boards', crop: [100, 400, 700, 525], beat: { frame: 'w3-boards', cam: CAM.boardsL, to: CAM.boardsR, dur: 3.6, write: 'minis' } }
      },
      stumble: { frame: 'w2-lost', cam: CAM.lost, dur: 2.2, sfx: 'whisper' },
      recover: { frame: 'w3-boards', cam: CAM.boardsL, write: 'minis' }
    },
    { /* C3: Alya */
      who: d('Alya', 'علياء'), nudge: d('What would show you how Alya got 17?', 'ما الذي يكشف لك كيف توصّلت علياء إلى 17؟'),
      /* recovery as staged: Ms. Sara asks first, then the student answers (team lines, draft) */
      recEdit: {
        A: { scene: [d('Alya’s board still says 17.', 'ما زالت لوحة علياء تقول 17.')],
             options: { a1: { text: d('“How did you get 17?”', '«كيف توصّلتِ إلى 17؟»'), feedback: d('An open question lets Alya show her own steps, so the misconception comes out in her words.', 'السؤال المفتوح يتيح لعلياء أن تعرض خطواتها، فيظهر المفهوم الخاطئ بكلماتها.') } },
             afterAlef: true, who: d('Alya', 'علياء') },
        B: { before: [d('Ms. Sara: “How did you get 7?”', 'المعلمة سارة: «كيف توصّلتِ إلى 7؟»')] }
      },
      before: face('k3-before'), after: face('k3-after'), badFace: face('k3-before'),
      line: d('Alya wrote 17, and she is sure of it.', 'كتبت علياء 17، وهي واثقة من إجابتها.'),
      setup: { frame: 'w3-boards', cam: CAM.boardsL, to: CAM.boardsR, write: 'minis', text: 'evidence' },
      taskFrame: 'w3-boards', taskCam: CAM.alyaBoard, taskWrite: 'minis',
      tomorrow: d('When an answer is wrong, or right with no reason, ask “How did you get that?” before you correct it.', 'عند إجابة خاطئة، أو صحيحة بلا تفسير: السؤال أولًا «كيف توصّلت إلى ذلك؟» قبل التصحيح.'),
      good: [
        { frame: 'w4-explain', cam: CAM.two, dur: 2.2, sfx: 'hush', write: 'w4wrong' },
        { frame: 'w4-explain', cam: CAM.twoBoard, dur: 4.0, sfx: 'answer', write: 'w4fix' }
      ],
      bad: [
        { frame: 'w1-goal', cam: CAM.goalBoard, dur: 3.0, write: 'x7' },
        { frame: 'w2-lost', cam: CAM.lostR, dur: 2.4, sfx: 'whisper' }
      ],
      recover: { frame: 'w3-boards', cam: CAM.alyaBoard, write: 'minis' },
      recoverBy: { A: { frame: 'w3-boards', cam: CAM.alyaBoard, write: 'minis' }, B: { frame: 'w3-boards', cam: CAM.boardsR, write: 'minis' } }
    },
    { /* C4: Shaikha */
      who: d('Shaikha', 'شيخة'), nudge: d('Which group needs the gap closed first, and which is ready to go further?', 'أي مجموعة تحتاج إلى سدّ الفجوة أولًا، وأيها مستعدة للتقدّم أكثر؟'),
      before: face('k4-before'), after: face('k4-after'), badFace: face('k4-before'),
      line: d('Shaikha finished early. Two desks away, someone is still stuck on the first step.', 'أنهت شيخة مبكرًا، وعلى بُعد مقعدين ما زالت زميلة لها عالقة في الخطوة الأولى.'),
      taskFrame: TABLES, tables: TB,
      /* her class at the tables: circle crops of the approved close-ups; the two back-row girls stay faceless */
      seats: [
        { x: 400, y: TB[0][1] - 62, art: 'k3-after', c: [470, 470, 440] },
        { x: 496, y: TB[0][1] - 62, art: 'k2-after', c: [480, 440, 420] },
        { x: 400, y: TB[1][1] - 62, art: 'k1-after', c: [505, 450, 420] },
        { x: 496, y: TB[1][1] - 62 },
        { x: 400, y: TB[2][1] - 62, art: 'k4-after', c: [480, 440, 420] },
        { x: 496, y: TB[2][1] - 62 }
      ],
      tomorrow: d('After the check, plan three next steps: support, core and stretch, matched to what students showed.', 'بعد التحقق: التخطيط لثلاث خطوات تالية، دعم وتعلّم أساسي وإثراء، وفق ما أظهره الطلبة.'),
      good: [
        { frame: 'w4-explain', cam: CAM.two, dur: 2.2, sfx: 'paper', write: 'w4right', drift: 12 },
        { frame: 'w3-boards', cam: CAM.boardsL, to: CAM.boardsR, dur: 3.2, sfx: 'answer', write: 'allright' }
      ],
      bad: [
        { frame: 'w3-boards', cam: CAM.boardsL, dur: 2.0, sfx: 'pencil', write: 'minis', drift: 14 },
        { frame: 'w2-lost', cam: CAM.lostL, dur: 2.4, sfx: 'whisper' }
      ],
      recover: { tables: true }
    }
  ];

  /* REAL WRITING. Every board in the paintings is empty; the game writes on it in a handwriting font,
     stroke by stroke. Board rectangles are measured from each painting, in PERCENT of the image
     [left, top, width, height], with the tilt of the board in degrees. */
  window.BOARD_RECTS = {
    'w1-goal': { big: [48.5, 20.5, 49, 34, 0] },
    'w3-boards': { meera: [8.5, 59, 20.5, 10.5, 0], alya: [39.5, 59, 22, 10.5, 0], dana: [72, 59, 22, 10.5, 0] },
    'w4-explain': { alya: [53.5, 55.5, 19, 9.5, 0] },
    'k2-after': { meera: [45.5, 59.5, 36, 17, 0] }
  };
  var m = function (t) { return { t: t, math: true }; };
  /* what is written. Maths lines are the same in both languages; prose lines are team-written drafts. */
  window.WRITES = {
    goal: [{ board: 'big', ink: 'teal', lines: [
      { t: d('Today: solve one-step equations', 'اليوم: حل المعادلات ذات الخطوة الواحدة'), head: true },
      { t: d('1. I use the inverse operation', '1. أستخدم العملية العكسية') },
      { t: d('2. I keep both sides balanced', '2. أحافظ على توازن الطرفين') },
      { t: d('3. I check my answer', '3. أتحقق من إجابتي') }] }],
    eq: [{ board: 'big', ink: 'teal', big: true, lines: [m('x + 5 = 12')] }],
    steps: [{ board: 'big', ink: 'teal', big: true, lines: [m('x + 5 = 12'), m('x + 5 − 5 = 12 − 5')] }],
    x7: [{ board: 'big', ink: 'teal', big: true, lines: [m('x + 5 = 12'), m('x = 7')] }],
    /* Alef's evidence: one student says 17, another says 7 and cannot explain. Meera's board is a team draft. */
    minis: [{ board: 'meera', lines: [m('12 − 5 = 7')] }, { board: 'alya', lines: [m('17')] }, { board: 'dana', lines: [m('7')] }],
    meera: [{ board: 'meera', lines: [m('12 − 5 = 7')] }],
    allright: [{ board: 'meera', lines: [m('x = 7')] }, { board: 'alya', lines: [m('12 − 5 = 7')] }, { board: 'dana', lines: [m('x = 7')] }],
    w4wrong: [{ board: 'alya', lines: [m('17')], instant: true }],
    w4fix: [{ board: 'alya', lines: [Object.assign(m('17'), { done: true, strike: true }), m('12 − 5 = 7')] }],
    w4right: [{ board: 'alya', lines: [m('12 − 5 = 7')], instant: true }]
  };

  /* Alef terms: a one-line note the first time each appears (team-written, draft; check with Alef) */
  window.TERMS = [
    { id: 'pm', match: ['Present Mode', 'وضع العرض'], note: d('Present Mode: Alef’s full-screen view for showing a lesson screen to the whole class.', 'وضع العرض: عرض شاشة الدرس على الصف كله بملء الشاشة في منصة ألف.') },
    { id: 'pw', match: ['Alef Pathways', 'Pathways', 'مسارات ألف'], note: d('Alef Pathways: adaptive practice, where each student gets questions matched to their level.', 'مسارات ألف: تدريب تكيّفي يحصل فيه كل طالب على أسئلة تناسب مستواه.') },
    { id: 'ncle', match: ['NCLE', 'منصة ألف'], note: d('NCLE: the lesson’s planned core activity on the Alef platform, done by the whole class.', 'النشاط المخطط له على منصة ألف: النشاط الأساسي للدرس الذي يعمل عليه الصف كله.') }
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
    hint: d('Think about it', 'فكّر في ذلك'),
    tomorrow: d('Try this tomorrow', 'للتجربة غدًا'),
    recovered: d('Back on track', 'عودة إلى المسار'),
    youChose: d('You chose', 'اختيارك'),
    slideKicker: d('Grade 7 Maths', 'رياضيات الصف السابع'),
    of: d('of', 'من'),
    purposeful: d('Purposeful Launch', 'انطلاقة هادفة'),
    developing: d('Developing Practice', 'ممارسة قيد التطوّر'),
    copy: d('Copy', 'نسخ'),
    copied: d('Copied', 'تم النسخ'),
    again: d('Play again to see the other paths', 'اللعب مجددًا لمشاهدة المسارات الأخرى'),
    seen: d('Other paths to discover: {n}', 'مسارات أخرى تنتظر الاكتشاف: {n}'),
    seenAll: d('Every path discovered', 'تم اكتشاف كل المسارات'),
    xp: d('XP', 'نقطة'),
    soon: d('The next door opens soon', 'الباب التالي يُفتح قريبًا'),
    lang: d('العربية', 'English'),
    skip: d('Skip', 'تخطٍّ'),
    challenge: d('Challenge', 'التحدي')
  };
})();
