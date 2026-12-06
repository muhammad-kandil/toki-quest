/* Staging for Maths v2. Alef's wording comes from content.js (window.MISSION); everything written here
   is team-written and flagged draft. Coordinates are image px on the 896x1200 paintings. */
(function () {
  var d = function (en, ar) { return { en: en, ar: ar, draft: true }; };
  var ART = '../../quest/art/';
  window.PATHS = { art: ART + 'v2/math/', audio: '../../audio/' };

  /* The v2 paintings (public/quest/art/v2/math, see its README). room.jpg is a 1 to 2 second establishing
     shot; the story plays on the medium shots, which are cut to (never swapped in place with the room).
     Cameras are [x, y, zoom, anchorY] in image px. */
  var CAM = {
    wide: [448, 600, 1.02, 0.5],
    goal: [448, 480, 1.0, 0.4], goalBoard: [650, 430, 1.12, 0.36], goalSara: [250, 430, 1.4, 0.36],
    lost: [448, 500, 1.0, 0.4], lostL: [270, 470, 1.4, 0.4], lostR: [640, 480, 1.4, 0.4],
    boardsL: [200, 640, 1.25, 0.5], boardsR: [700, 640, 1.25, 0.5], alyaBoard: [470, 610, 1.45, 0.42],
    two: [470, 560, 1.05, 0.42], twoBoard: [565, 650, 1.5, 0.46], desks: [448, 700, 1.12, 0.5]
  };
  window.CAM = CAM;

  /* close-ups: the painting's name, with a labelled fallback crop if a file is ever missing */
  var face = function (art) { return { art: art, ph: { frame: 'w2-lost', cam: CAM.lost } }; };

  window.STAGING = [
    { /* C1: Dana */
      who: d('Dana', 'دانة'),
      before: face('k1-before'), after: face('k1-after'), badFace: face('k1-before'),
      line: d('Dana’s device is open. She is waiting to find out what today is for.', 'جهاز دانة مفتوح، وهي تنتظر أن تعرف غاية حصة اليوم.'),
      taskFrame: 'w1-goal', taskCam: [448, 480, 1.0, 0.3],
      tomorrow: d('Before any task, show the learning intention and success criteria, and give the class a moment to read them.', 'قبل أي نشاط: عرض هدف التعلّم ومعايير النجاح، وترك لحظة للصف لقراءتها.'),
      good: [
        { frame: 'w1-goal', cam: CAM.goalSara, dur: 1.3, sfx: 'hush' },
        { frame: 'w1-goal', cam: CAM.goalBoard, dur: 5.2, write: 'goal' }
      ],
      badBy: {
        a: [{ frame: 'w2-lost', cam: CAM.lostL, dur: 2.2, sfx: 'tap', drift: 14 }, { frame: 'w2-lost', cam: CAM.lostR, dur: 2.4, sfx: 'whisper' }],
        c: [{ frame: 'w2-lost', cam: CAM.lostL, dur: 2.2, sfx: 'tap', drift: 14 }, { frame: 'w2-lost', cam: CAM.lostR, dur: 2.4, sfx: 'whisper' }],
        d: [{ frame: 'w1-goal', cam: CAM.goalBoard, dur: 3.4, write: 'steps' }, { frame: 'w2-lost', cam: CAM.lostR, dur: 2.4, sfx: 'whisper' }]
      },
      recover: { frame: 'w2-lost', cam: CAM.lost }
    },
    { /* C2: Meera */
      who: d('Meera', 'ميرة'),
      before: face('k2-before'), after: face('k2-after'), badFace: face('k2-before'), afterWrite: 'meera',
      line: d('Meera met inverse operations last term. Ms. Sara is not sure they stayed.', 'تعلّمت ميرة العمليات العكسية في الفصل الماضي، والمعلمة سارة ليست متأكدة من أنها ما زالت تتقنها.'),
      taskFrame: 'w1-goal', taskCam: CAM.goalSara,
      tomorrow: d('Show one prerequisite problem, give silent thinking time, then discuss before deciding who needs what.', 'عرض مسألة واحدة من المتطلبات السابقة، ثم وقت هادئ للتفكير، ثم نقاش قبل تحديد ما يحتاجه كل طالب.'),
      panels: {
        present: { frame: 'w1-goal', crop: [420, 230, 460, 345], beat: { frame: 'w1-goal', cam: CAM.goalBoard, dur: 2.8, write: 'eq' } },
        think: { frame: 'w6-end', crop: [150, 500, 640, 480], beat: { frame: 'w6-end', cam: CAM.desks, dur: 2.6, sfx: 'pencil', drift: 16 } },
        discuss: { frame: 'w4-explain', crop: [200, 330, 640, 480], beat: { frame: 'w4-explain', cam: CAM.two, dur: 2.6, sfx: 'answer', write: 'w4right', drift: -10 } },
        gaps: { frame: 'w3-boards', crop: [150, 470, 600, 450], beat: { frame: 'w3-boards', cam: CAM.boardsL, to: CAM.boardsR, dur: 3.6, write: 'minis' } }
      },
      stumble: { frame: 'w2-lost', cam: CAM.lost, dur: 2.2, sfx: 'whisper' },
      recover: { frame: 'w2-lost', cam: CAM.lostR }
    },
    { /* C3: Alya */
      who: d('Alya', 'علياء'),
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
      recover: { frame: 'w3-boards', cam: CAM.alyaBoard, write: 'minis' }
    },
    { /* C4: Shaikha */
      who: d('Shaikha', 'شيخة'),
      before: face('k4-before'), after: face('k4-after'), badFace: face('k4-before'),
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
        { frame: 'w2-lost', cam: CAM.lost, dur: 2.4, sfx: 'whisper' }
      ],
      recover: { frame: 'w3-boards', cam: CAM.boardsL, write: 'minis' }
    }
  ];

  /* REAL WRITING. Every board in the paintings is empty; the game writes on it in a handwriting font,
     stroke by stroke. Board rectangles are measured from each painting, in PERCENT of the image
     [left, top, width, height], with the tilt of the board in degrees. */
  window.BOARD_RECTS = {
    'w1-goal': { big: [48.5, 20.5, 49, 36, 0] },
    'w3-boards': { meera: [11.2, 55.6, 20, 10, -1], alya: [42, 55.6, 20.4, 10, 0], dana: [72.6, 55.6, 20.4, 10, 1] },
    'w4-explain': { alya: [52.8, 55.6, 20.6, 10, 0] },
    'k2-after': { meera: [35.5, 66.5, 45, 22, 0] }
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
    w4wrong: [{ board: 'alya', lines: [m('17')], instant: true }],
    w4fix: [{ board: 'alya', lines: [Object.assign(m('17'), { done: true, strike: true }), m('12 − 5 = 7')] }],
    w4right: [{ board: 'alya', lines: [m('12 − 5 = 7')], instant: true }]
  };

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
