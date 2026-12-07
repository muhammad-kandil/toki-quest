/* Staging for Maths v2. Alef's wording comes from content.js (window.MISSION); everything written here
   is team-written and flagged draft. Coordinates are image px on the 896x1200 paintings. */
(function () {
  var d = function (en, ar, review) { return review ? { en: en, ar: ar, draft: true, arReview: true } : { en: en, ar: ar, draft: true }; };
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
    boardsL: [200, 640, 1.25, 0.4], boardsR: [700, 640, 1.25, 0.4], danaTalk: [700, 560, 1.25, 0.4], alyaBoard: [448, 640, 1.4, 0.4],
    two: [480, 580, 1.05, 0.42], twoBoard: [575, 650, 1.45, 0.42], alyaWork: [560, 680, 1.7, 0.5], tablet: [405, 1062, 1.3, 0.62], desks: [448, 700, 1.12, 0.5]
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

  /* the micro-scene moments, art by name: placeholders from the approved set until their own paintings land
     (the class's folder, math/ or math-boys/, is chosen by the class; swap a name here, no code change) */
  window.MOMENTS = {
    react: { lines: { a: 'c1BadA', c: 'c1BadC', d: 'c1BadD' }, who: { a: 'alya', c: 'meera', d: 'shaikha' } }, /* C1 wrong card: who reacts, in the class painting */
    handUp: { frame: 'w2-lost', cam: [380, 400, 1.0, 0.4] },                        /* C2: the hand shoots up */
    payoff: { frame: 'w3-boards', cam: [448, 480, 0.7, 0.4] },                      /* C2: after the held silence, boards and hands up */
    oops: { art: 'k2-before' }                                                       /* C2: the hand was taken; the others stop */
  };
  window.STAGING = [
    { /* C1: Dana */
      who: d('Dana', 'دانة'), state: d('ready', 'مستعدة'), snap: d('7:32 · Bell has rung', '\u2066٧:٣٢\u2069 · قُرع الجرس', true), /* the C1 photo is the class, so it is captioned with the time */ nudge: d('Before anyone starts, what do the students need to know about today?', 'قبل أن تبدأ أي طالبة: ماذا تحتاج الطالبات إلى معرفته عن حصة اليوم؟'),
      before: face('k1-before'), after: face('k1-after'), badFace: face('k1-before'),
      line: d('Dana taps her pen. The board is still blank.', 'دانة تنقر بقلمها. السبورة ما زالت فارغة.', true),
      taskFrame: 'w1-goal', taskCam: [448, 480, 1.0, 0.3],
      tomorrow: d('Before any task, show the learning intention and success criteria, and give the class a moment to read them.', 'قبل أي نشاط: عرض هدف التعلّم ومعايير النجاح، وترك لحظة للصف لقراءتها.'),
      good: [
        { frame: 'w1-goal', cam: CAM.goalSara, dur: 1.3, sfx: 'hush' },
        { frame: 'w1-goal', cam: CAM.goalBoard, dur: 5.2, write: 'goal' }
      ],
      badBy: {
        /* A and C: Alya's tablet lights with the Alef screen the card sends her to, then the camera moves in on it */
        a: [{ frame: 'w2-lost', cam: CAM.lost, dur: 2.2, sfx: 'tap', drift: 14, screen: 'forYouBig' }, { frame: 'w2-lost', cam: CAM.tablet, dur: 2.4, sfx: 'whisper', screen: 'forYouBig' }],
        c: [{ frame: 'w2-lost', cam: CAM.lost, dur: 2.2, sfx: 'tap', drift: 14, screen: 'reportBig' }, { frame: 'w2-lost', cam: CAM.tablet, dur: 2.4, sfx: 'whisper', screen: 'reportBig' }],
        d: [{ frame: 'w1-goal', cam: CAM.goalBoard, dur: 3.4, write: 'steps' }, { frame: 'w2-lost', cam: CAM.lostR, dur: 2.4, sfx: 'whisper' }]
      },
      recover: { frame: 'w2-lost', cam: CAM.lost, speaker: 'alya' }
    },
    { /* C2: Meera */
      who: d('Meera', 'ميرة'), state: d('remembers?', 'هل تتذكّر؟'), nudge: d('Which step gives you evidence before you decide who needs what?', 'أي خطوة تمنح دليلًا قبل تقرير ما تحتاجه كل طالبة؟'),
      before: face('k2-before'), after: face('k2-after'), badFace: face('k2-before'), afterWrite: 'meera',
      line: d('Meera met inverse operations last term. Ms. Sara is not sure they stayed.', 'تعلّمت ميرة العمليات العكسية في الفصل الماضي، والمعلمة سارة ليست متأكدة من أنها ما زالت تتقنها.'),
      taskFrame: 'w1-goal', taskCam: CAM.goalBoard,
      tomorrow: d('Show one prerequisite problem, give silent thinking time, then discuss before deciding who needs what.', 'عرض مسألة واحدة من المتطلبات السابقة، ثم وقت هادئ للتفكير، ثم نقاش قبل تحديد ما يحتاجه كل طالب.'),
      panels: {
        present: { frame: 'w1-goal', crop: [420, 230, 460, 345], pm: true, beat: { frame: 'w1-goal', cam: CAM.goalBoard, dur: 2.8, write: 'pre' } },
        think: { frame: 'w3-boards', crop: [100, 400, 700, 525], beat: { frame: 'w3-boards', cam: CAM.boardsR, to: CAM.boardsL, dur: 3.2, sfx: 'pencil', act: 'silence' } },
        discuss: { frame: 'w4-explain', crop: [250, 380, 600, 450], beat: { frame: 'w4-explain', cam: CAM.two, dur: 2.6, sfx: 'answer', write: 'w4right', drift: -10 } },
        gaps: { frame: 'w4-explain', crop: [120, 250, 560, 430], gap: true, beat: { frame: 'w3-boards', cam: CAM.boardsL, to: CAM.boardsR, dur: 3.6, write: 'minisDone' } }
      },
      stumble: { frame: 'w2-lost', cam: CAM.lost, dur: 2.2, sfx: 'whisper' },
      recover: { frame: 'w3-boards', cam: CAM.boardsL, write: 'minis' }
    },
    { /* C3: Alya */
      who: d('Alya', 'علياء'), state: d('sure of 17', 'واثقة من 17'), nudge: d('What would show you how Alya got 17?', 'ما الذي يكشف لك كيف توصّلت علياء إلى 17؟'),
      /* recovery as staged: Ms. Sara asks first, then the student answers (team lines, draft) */
      recEdit: {
        A: { scene: [d('Alya’s board still says 17.', 'ما زالت لوحة علياء تقول 17.')],
             options: { a1: { text: d('“How did you get 17?”', '«كيف توصّلتِ إلى 17؟»'), feedback: d('An open question lets Alya show her own steps, so the misconception comes out in her words.', 'السؤال المفتوح يتيح لعلياء أن تعرض خطواتها، فيظهر المفهوم الخاطئ بكلماتها.') } },
             afterAlef: true, speaker: 'alya' },
        B: { before: [d('Ms. Sara: “How did you get 7?”', 'المعلمة سارة: «كيف توصّلتِ إلى 7؟»')] }
      },
      before: face('k3-before'), after: face('k3-after'), badFace: face('k3-before'),
      line: d('Alya wrote 17, and she is sure of it.', 'كتبت علياء 17، وهي واثقة من إجابتها.'),
      setup: { frame: 'w3-boards', cam: CAM.boardsL, to: CAM.boardsR, write: 'minis', text: 'evidence' }, tap17: true,
      taskFrame: 'w3-boards', taskCam: CAM.alyaBoard, taskWrite: 'minis',
      tomorrow: d('When an answer is wrong, or right with no reason, ask “How did you get that?” before you correct it.', 'عند إجابة خاطئة، أو صحيحة بلا تفسير: السؤال أولًا «كيف توصّلت إلى ذلك؟» قبل التصحيح.'),
      good: [
        /* the teacher probes, Alya tests 17 and stumbles; then the method comes from her, in Alef's words, and she works it on her board */
        { frame: 'w3-boards', cam: CAM.boardsL, dur: 0.8, write: 'minis', line: 'UI.c3Probe', speaker: 'sara' },
        { frame: 'w3-boards', cam: CAM.alyaBoard, dur: 1.0, sfx: 'whisper', write: 'minis', line: 'UI.c3Stumble', speaker: 'alya' },
        { frame: 'w4-explain', cam: CAM.two, dur: 2.2, sfx: 'hush', write: 'w4wrong', speaker: 'alya',
          line: d('“I added 5, but I should take 5 away from both sides so it stays balanced.”', '«أضفتُ ٥، لكن عليّ أن أطرح ٥ من الطرفين ليبقى الميزان متوازنًا.»') },
        { frame: 'w4-explain', cam: CAM.alyaWork, dur: 4.0, sfx: 'answer', write: 'w4fix', waitWrite: true }
      ],
      bad: [ /* the fizzle: what the chosen plan does to Alya (the line is picked by the chips) */
        { frame: 'w3-boards', cam: CAM.alyaBoard, dur: 2.0, sfx: 'whisper', write: 'minis', speaker: 'alya' }
      ],
      recover: { frame: 'w3-boards', cam: CAM.alyaBoard, write: 'minis' },
      recoverBy: { A: { frame: 'w3-boards', cam: CAM.alyaBoard, write: 'minis', speaker: 'alya' }, B: { frame: 'w3-boards', cam: CAM.danaTalk, write: 'minis', speaker: 'dana' } }
    },
    { /* C4: Shaikha */
      who: d('Shaikha', 'شيخة'), state: d('done early', 'أنهت مبكرًا'), nudge: d('Look again at what each group showed on their boards.', 'النظر مجددًا إلى ما أظهرته كل مجموعة على سبوراتها.'),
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
    'w4-explain': { alya: [51.8, 54.4, 20.2, 11.4, 0] },
    'k2-after': { meera: [45.5, 59.5, 36, 17, 0] }
  };
  var m = function (t) { return { t: t, math: true }; };
  /* what is written. Maths lines are the same in both languages; prose lines are team-written drafts. */
  window.WRITES = {
    goal: [{ board: 'big', ink: 'teal', lines: [
      { t: d('Today: solve one-step equations', 'اليوم: حلّ المعادلات ذات الخطوة الواحدة'), head: true },
      { t: d('1. I use the inverse operation', '١. أستخدم العملية العكسية') },
      { t: d('2. I keep both sides balanced', '٢. أحافظ على توازن الطرفين') },
      { t: d('3. I check my answer', '٣. أتحقق من إجابتي') }] }],
    /* C2 present step: a prerequisite problem (x + 5 = 12 is the new concept, not a prerequisite) */
    pre: [{ board: 'big', ink: 'teal', big: true, lines: [m('□ + 5 = 12')] }],
    steps: [{ board: 'big', ink: 'teal', big: true, lines: [m('x + 5 = 12'), m('x + 5 − 5 = 12 − 5')] }],
    x7: [{ board: 'big', ink: 'teal', big: true, lines: [m('x + 5 = 12'), m('x = 7')] }],
    /* Alef's evidence: one student says 17, another says 7 and cannot explain. Meera's board is a team draft. */
    minis: [{ board: 'meera', lines: [m('12 − 5 = 7')] }, { board: 'alya', lines: [m('17')] }, { board: 'dana', lines: [m('7')] }],
    /* the same boards, already written: identifying gaps reads what the girls wrote during think time */
    /* after held silence: the 17 becomes 7 */
    /* held silence: the boards fill one by one while the teacher waits (Meera 7, Dana 7, then Alya, sure of 17) */
    holdA: [{ board: 'meera', lines: [m('12 − 5 = 7')] }],
    holdB: [{ board: 'meera', lines: [m('12 − 5 = 7')], instant: true }, { board: 'dana', lines: [m('7')] }],
    holdC: [{ board: 'meera', lines: [m('12 − 5 = 7')], instant: true }, { board: 'dana', lines: [m('7')], instant: true }, { board: 'alya', lines: [m('17')] }],
    minisDone: [{ board: 'meera', lines: [m('12 − 5 = 7')], instant: true }, { board: 'alya', lines: [m('17')], instant: true }, { board: 'dana', lines: [m('7')], instant: true }],
    meera: [{ board: 'meera', lines: [m('12 − 5 = 7')] }],
    allright: [{ board: 'meera', lines: [m('x = 7')] }, { board: 'alya', lines: [m('12 − 5 = 7')] }, { board: 'dana', lines: [m('x = 7')] }],
    w4wrong: [{ board: 'alya', lines: [m('17')], instant: true }],
    /* both sides, as Alef's feedback asks (balance model); her 17 fades to grey first (no strike); the check line is dropped on short screens */
    w4fix: [{ board: 'alya', lines: [Object.assign(m('17'), { done: true, fade: true }), m('x + 5 = 12'), m('x + 5 − 5 = 12 − 5'), m('x = 7'), Object.assign(m('7 + 5 = 12 ✓'), { minVh: 700 })] }],
    w4right: [{ board: 'alya', lines: [m('12 − 5 = 7')], instant: true }]
  };

  /* Alef terms: a one-line note the first time each appears (team-written, draft; check with Alef) */
  window.TERMS = [
    { id: 'pm', match: ['Present Mode', 'وضع العرض'], note: d('Present Mode: Alef’s full-screen view for showing a lesson screen to the whole class.', 'وضع العرض: عرض شاشة الدرس على الصف كله بملء الشاشة في منصة ألف.') },
    { id: 'pw', match: ['Alef Pathways', 'Pathways', 'مسارات ألف'], note: d('Alef Pathways: adaptive practice, where each student gets questions matched to their level.', 'مسارات ألف: تدريب تكيّفي يحصل فيه كل طالب على أسئلة تناسب مستواه.') },
    { id: 'ncle', match: ['NCLE', 'منصة ألف'], note: d('NCLE: the lesson’s planned core activity on the Alef platform, done by the whole class.', 'النشاط المخطط له على منصة ألف: النشاط الأساسي للدرس الذي يعمل عليه الصف كله.') }
  ];

  /* UI strings: team-written */
  /* where each speaker's face is in a painting (image px: centre x, centre y, face radius), for speech bubbles */
  window.FACES = {
    'w2-lost': { alya: [450, 500, 150], hand: [250, 190, 120] },
    'w3-boards': { meera: [190, 540, 72], alya: [470, 500, 78], dana: [750, 510, 72] },
    'w1-goal': { sara: [290, 420, 75] },
    'w4-explain': { alya: [660, 470, 72] }
  };
  /* C4 tables: who sits at each one (round crops of the approved close-ups; an empty seat is a plain silhouette) */
  /* real faces only, never the same girl twice: Alya (17) alone, Meera (7, quiet) alone, Shaikha and Dana (done early) together */
  window.C4FACES = [['k3-after'], ['k2-after'], ['k4-after', 'k1-after']];
  /* what each group wrote on its board in C3 (Carbon): Alya's crossed-out 17, Meera's clean 7, Shaikha and Dana's own harder one */
  window.C4BOARDS = [['~17~ ?'], ['x = 7'], ['x = 7', '2x + 5 = 19']]; /* ~ ~ = crossed out */
  /* Phase 2: blinks drawn in code (no new art). Each close-up's two eyes, measured from the painting, in % of the image:
     x, y = centre of the eyelid box, w, h = its size (the eye plus a small margin), lc / rc = height of the inner and outer
     corners in the box (0 top, 1 bottom), c = that girl's skin colour sampled just above and below the eye.
     look = which way a glance turns the head (+1 right, towards the board and Ms. Sara in these shots). */
  window.EYES = {
    'k1-before': [{ x: 51.0, y: 35.0, w: 9.54, h: 4.27, lc: 0.62, rc: 0.62, c: '#f2c8a6', c2: '#bc8572', al: 1 }, { x: 67.19, y: 35.0, w: 9.03, h: 4.07, lc: 0.62, rc: 0.62, c: '#f2c8a6', c2: '#bc8572', al: 1 }],
    'k1-after': [{ x: 50.67, y: 34.83, w: 10.43, h: 4.78, lc: 0.62, rc: 0.62, c: '#f2c7a5', c2: '#b07e6d', al: 1 }, { x: 66.41, y: 34.83, w: 8.91, h: 4.78, lc: 0.62, rc: 0.62, c: '#f2c7a5', c2: '#b07e6d', al: 1 }],
    'k2-before': [{ x: 51.79, y: 35.75, w: 9.54, h: 3.86, lc: 0.62, rc: 0.62, c: '#a9593e', c2: '#8e4340', al: 1 }, { x: 67.75, y: 35.67, w: 8.27, h: 3.76, lc: 0.62, rc: 0.62, c: '#9d4b38', c2: '#743238', al: 1 }],
    'k2-after': [{ x: 50.11, y: 35.42, w: 10.43, h: 4.47, lc: 0.62, rc: 0.62, c: '#a2563f', c2: '#935044', al: 1 }, { x: 66.07, y: 35.25, w: 7.63, h: 4.56, lc: 0.62, rc: 0.62, c: '#984532', c2: '#6d3035', al: 1 }],
    'k3-before': [{ x: 42.97, y: 39.83, w: 9.54, h: 5.59, lc: 0.62, rc: 0.62, c: '#bd5e40' }, { x: 60.04, y: 40.08, w: 10.56, h: 5.9, lc: 0.62, rc: 0.62, c: '#be5e40' }],
    'k3-after': [{ x: 42.75, y: 40.17, w: 10.18, h: 5.08, lc: 0.62, rc: 0.62, c: '#b75d41' }, { x: 60.38, y: 39.83, w: 11.07, h: 5.59, lc: 0.62, rc: 0.62, c: '#b56144' }],
    'k4-before': [{ x: 45.87, y: 37.0, w: 6.92, h: 2.85, lc: 0.62, rc: 0.62, c: '#e18e5c' }, { x: 60.6, y: 37.25, w: 8.71, h: 2.95, lc: 0.62, rc: 0.62, c: '#e18e5b' }],
    'k4-after': [{ x: 45.65, y: 37.67, w: 6.92, h: 3.56, lc: 0.62, rc: 0.62, c: '#de8e5e' }, { x: 60.27, y: 38.0, w: 8.92, h: 3.25, lc: 0.62, rc: 0.62, c: '#df8d5e' }]
  };
  window.LOOK = { 'k1-before': 1, 'k1-after': 1, 'k2-before': 1, 'k2-after': 1, 'k3-before': 1, 'k3-after': 1, 'k4-before': 1, 'k4-after': 1 };
  window.EASEL = '<svg class="easel" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="12" height="8.5" rx="1.2"/><path d="M8 10.5v2.3M8 12.3l-3.6 2.7M8 12.3l3.6 2.7"/></svg>';
  window.FEEDBACK_ENDPOINT = '';
  /* Arabic maths, one rule everywhere (display only; Alef's source text is never changed):
     Eastern Arabic digits, س for the variable x. Equations then read right to left in an RTL run. */
  window.toArabicMaths = function (str) {
    return String(str).replace(/[0-9]/g, function (c) { return '٠١٢٣٤٥٦٧٨٩'[+c]; })
      .replace(/(^|[^A-Za-z])x(?![A-Za-z])/g, function (m, p) { return p + 'س'; }).replace(/\?/g, '؟');
  };
  window.isAr = function () { return document.documentElement.lang === 'ar'; };
  window.numL = function (n) { return isAr() ? toArabicMaths(n) : String(n); };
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
    sayIt: d('Say it', 'تابع'),
    c4Hint: d('Hand each plan to the group it fits.', 'تسليم كل خطة إلى المجموعة المناسبة.'),
    handOut: d('Hand them out', 'تسليمها'),
    rewind: d('Rewind', 'إعادة المحاولة'),
    rewindNote: d('See what else could happen.', 'لمشاهدة ما قد يحدث بطريقة أخرى.'),
    hint: d('Think about it', 'لحظة تفكير'),
    tomorrow: d('Try this tomorrow', 'للتجربة غدًا'),
    recovered: d('Back on track', 'عودة إلى المسار'),
    youChose: d('You chose', 'اختيارك'),
    slideKicker: d('Grade 7 · Maths', 'الصف السابع · الرياضيات'),
    presentMode: { en: 'Present Mode', ar: 'وضع العرض' },
    chOf: d('Challenge {i} of {n}', 'التحدي {i} من {n}'),
    /* entry door and chapter clock (Claude Design mocks, row 2) */
    doorPlate: d('Grade 7 · Maths', 'الصف السابع · رياضيات'),
    greet: d('Good morning, Ms. Sara!', 'صباح الخير يا أستاذة!'),
    doorLine: d('The bell is about to ring.', 'الجرس على وشك أن يُقرَع.'),
    doorTap: d('Tap the handle', 'لمس المقبض'),
    doorOpen: d('Open the classroom door', 'فتح باب الصف'),
    minutes: d('Minutes {a}–{b}', 'الدقائق {a}–{b}'),
    chSkip: d('tap to skip', 'اللمس للتخطي'),
    /* the opening, "The First-Ten Pact" (ours): Monday 7:15, a staffroom pact over karak, then the corridor */
    pTitle: d('The First Ten Minutes', 'الدقائق العشر الأولى'),
    pBrand: d('Alef Classroom Quest', 'مغامرة الصف من ألف'),
    pWho: d('The coordinator', 'زميل/ة'),
    pLine: d('Monday pact: six of us, six subjects. Everyone tries a fresh first ten minutes today. Doors closed, just between us.', 'اتفاق الاثنين: ستة منّا، وست مواد. يجرّب كلٌّ منّا اليوم بداية جديدة للدقائق العشر الأولى. الأبواب مغلقة، والأمر بيننا فقط.'),
    pWing: d('Which wing are you in today?', 'في أيّ قسم اليوم؟'),
    pNote: d('Just between us. Practice only. Nothing about you is reported. Bring one story back at noon.', 'بيننا فقط. تدريب لا أكثر، ولا يُرفع أي تقرير عنك. احكي لنا قصة واحدة عند الظهر.'),
    pSubjects: [d('7:30 · Maths', '٧:٣٠ · رياضيات'), d('Science', 'العلوم'), d('English', 'اللغة الإنجليزية'), d('Arabic', 'اللغة العربية'), d('Social Studies', 'الدراسات الاجتماعية'), d('Islamic Education', 'التربية الإسلامية')],
    pSoon: d('soon', 'قريبًا'),
    pBell: d('Miss, the bell rang!', 'أستاذة، رنّ الجرس!'),
    pDoor: d('Tap the Maths door', 'لمس باب الرياضيات'),
    pSkip: d('Skip', 'التخطي'),
    pChange: d('Change wing', 'تغيير القسم'),
    pReplay: d('Replay the opening', 'إعادة المشهد الافتتاحي'),
    pMathsDoor: d('Maths, Grade 7: open the door', 'الرياضيات، الصف السابع: فتح الباب'),
    pNoon: d('Noon. Karak’s poured. Your story: Maths, Grade 7.', 'الظهر. الكرك جاهز. قصتك: الرياضيات، الصف السابع.'),
    /* C2 Present Mode prerequisite slide (ours): a missing-addend warm-up that checks inverse operations */
    preTag: d('Warm-up · Inverse operations', 'تهيئة · العمليات العكسية'),
    preAsk: d('Think quietly for 30 seconds, then hold up your board.', 'فكّرن بصمت ٣٠ ثانية، ثم ارفعن ألواحكنّ.'),
    /* chapter card titles: Alef's English; the Arabic as neutral verbal nouns, so neither class is addressed by gender */
    chTitles: [d('The Bell Has Rung', 'قُرِع الجرس'), d('Build the Learning Sequence', 'بناء تسلسل التعلّم'), d('Uncover the Misconception', 'كشف المفهوم الخاطئ'), d('Every Student Matters', 'كل طالب مهم')],
    clockAria: d('Lesson clock: ten minutes in four parts, the hand moving from minute {a} to minute {b}', 'ساعة الحصة: عشر دقائق في أربعة أجزاء، والعقرب ينتقل من الدقيقة {a} إلى الدقيقة {b}'),
    c4Tray: d('Your plans · drag one to a table', 'خططك · سحب خطة إلى طاولة'),
    c4Drop: d('Drop a plan here', 'ضع خطة هنا'),
    c4Let: d('Let go to hand it over', 'إفلات الخطة لتسليمها'),
    sara: d('Ms. Sara', 'المعلمة سارة'),
    /* C4 recovery: the tables that got the wrong plan, by name ({a}, {b} = Alef's group names) */
    c4Again1: d('The ‘{a}’ table needs a different plan.', 'طاولة «{a}» تحتاج إلى خطة مختلفة.'),
    c4Again2: d('The ‘{a}’ and ‘{b}’ tables need a different plan.', 'طاولتا «{a}» و«{b}» تحتاجان إلى خطة مختلفة.'),
    c4AgainAll: d('All three tables need a different plan.', 'الطاولات الثلاث كلها تحتاج إلى خطة مختلفة.'),
    /* optional anonymous feedback at the end (AR: for native review) */
    fbH: d('Tell us how it went', 'رأيك في التجربة', 'review'),
    fbSub: d('Optional and anonymous. Three taps.', 'اختياري ومن دون اسم. ثلاث نقرات.', 'review'),
    fbQ1: d('How did it feel?', 'كيف كان شعورك؟', 'review'),
    fbQ1o: [d('Flat', 'عادية', 'review'), d('Fine', 'جيدة', 'review'), d('Loved it', 'أحببتها', 'review')],
    fbQ2: d('Would you play the next class?', 'هل من رغبة في لعب الحصة التالية؟', 'review'),
    fbQ2o: [d('Yes', 'نعم', 'review'), d('Maybe', 'ربما', 'review'), d('No', 'لا', 'review')],
    fbQ3: d('What would you change?', 'ما الذي يستحق التغيير؟', 'review'),
    fbPh: d('One short line (optional)', 'سطر قصير (اختياري)', 'review'),
    fbSend: d('Send', 'إرسال', 'review'),
    fbFoot: d('No name, no score attached. Nothing about you is reported.', 'لا اسم ولا نتيجة مرفقة. لا يُرسل أي شيء عنك.', 'review'),
    fbThanks: d('Thank you', 'شكرًا لك', 'review'),
    of: d('of', 'من'),
    purposeful: d('Purposeful Launch', 'انطلاقة هادفة'),
    developing: d('Developing Practice', 'ممارسة قيد التطوّر'),
    copy: d('Copy', 'نسخ'),
    copied: d('Copied', 'تم النسخ'),
    seen: d('Other paths to discover: {n}', 'مسارات أخرى تنتظر الاكتشاف: {n}'),
    seenAll: d('Every path discovered', 'تم اكتشاف كل المسارات'),
    xp: d('XP', 'نقطة'),
    soon: d('The next door opens soon', 'الباب التالي يُفتح قريبًا'),
    /* C1: the student's own question before the cards (no hint of the answer) */
    c1Ask: d('“Easy topic today, Miss?”', '«درس سهل اليوم، أستاذة؟»'),
    /* C1 micro-scenes (Gemini Carbon draft, 2026-12-07): student speech in light Emirati colloquial, for native review */
    c1Open1: d('“Morning, Miss! Laptops open, or wait?”', '«صباح الخير أستاذة! نفتح اللابتوب ولا نصبر؟»', true),
    c1Open2: d('“Wait… what are we even solving today?”', '«لحظة.. شو درسنا اليوم أصلاً؟»', true),
    c1Win: d('“Okay, balancing equations. Got it, Miss. Let’s go.”', '«أوكي، موازنة المعادلات.. واضح أستاذة، يلا نبدأ.»', true),
    /* C1 wrong cards: the class reacts first (team lines), then Alef's line */
    c1BadA: d('“Miss, solve for what? You didn’t say why!”', '«أستاذة، نحل شو؟ ما عرفنا شو الهدف!»', true),
    c1BadC: d('“Miss, I’m stuck on question one already!”', '«أستاذة، علّقت في أول سؤال، نسيت الطريقة!»', true),
    c1BadD: d('“Steps for what? Is this on the quiz?”', '«خطوات حق شو؟ هذا داش في الامتحان؟»', true),
    /* C2: hold the silence */
    /* C2 hold the silence (Gemini Carbon draft): student speech in light Emirati colloquial; the buttons and the note stay MSA and gender-neutral */
    silBub: d('“Miss! Me! I know it, easy!”', '«أستاذة! أنا! أعرف الجواب، وايد سهل!»', true),
    silHold: d('Hold silence (3s)', 'مهلة تفكير (٣ ثوانٍ)', true),
    silHand: d('Call on Dana', 'سماع إجابة دانة', true),
    silTook: d('Half the class stopped thinking. Hold for three seconds.', 'نصف الصف توقّف عن التفكير.. مهلة ثلاث ثوانٍ.', true),
    /* C2 misfires: the first broken link in a wrong order, said in the room (Gemini Carbon draft) */
    c2Mis1: d('“Think about what, Miss? The board’s still blank.”', '«نفكر في شو أستاذة؟ اللوح بعده فاضي!»', true),
    c2Mis2: d('“Wait, Miss! I barely read the numbers!”', '«لحظة أستاذة.. توني أقرأ الأرقام!»', true),
    c2Mis3: d('“Nobody has explained yet… I’m just guessing their gaps.”', '«محد شرح طريقته بعد.. ما أقدر أخمن ثغراتهم.»', true),
    /* C3 tap the 17 (Gemini Carbon draft): student and teacher speech in light Emirati colloquial; the hint stays MSA */
    c3Tap: d('Tap Alya’s board.', 'لمس لوح علياء.', true),
    c3Blurt: d('“Twelve plus five is seventeen. Done, Miss!”', '«اثناعش زائد خمسة يساوي سبعتاعش.. خلصت أستاذة!»', true),
    c3Cut: d('“No, Alya, it’s seven…”', '«لا علياء، الجواب سبعة…»', true),
    c3FizA: d('“Oh… seven? Okay, I’ll just write seven.”', '«آه.. سبعة؟ خلاص بمسح وبكتب سبعة.»', true),
    c3FizB: d('“More questions? So seventeen WAS right?”', '«أسئلة زيادة؟ يعني سبعتاعش كانت صح؟»', true),
    c3Probe: d('“Hold on, Dana. Alya, test seventeen inside your equation.”', '«لحظة دانة. علياء، جرّبي تحطين سبعتاعش في المعادلة.»', true),
    c3Stumble: d('“Wait… seventeen plus five makes twenty-two! Oops.”', '«لحظة.. سبعتاعش زائد خمسة يطلع اثنين وعشرين! أوه.»', true),
    silReady: d('“Okay, Miss… I think I’ve got it.”', '«خلاص أستاذة.. أظن عرفت الحل.»', true),
    /* C4 inspect the tables (Gemini Carbon draft): each group's board hides Alef's group label until tapped; speech in light Emirati colloquial, the hint MSA */
    c4Look: d('Tap each table to see its board.', 'لمس كل طاولة لرؤية لوحها.', true),
    c4Ins1: d('“Miss, minus or divide next? I still mix them.”', '«أستاذة، أطرح ولا أقسم؟ بعدني ألخبط بينهم.»', true),
    c4Ins2: d('“Got the warm-up, Miss. Ready for today’s lesson.”', '«فهمت المراجعة أستاذة، جاهزة لدرس اليوم.»', true),
    c4Ins3: d('“Finished, Miss! Dana and I made a harder one.”', '«خلصنا أستاذة.. أنا ودانة كتبنا مسألة أصعب.»', true),
    c4Hard: d('“Whoa, Miss! Hard ones already?! Wait for me!”', '«أوف أستاذة.. صعبة وايد! صبري علي شوي!»', true),
    c4Easy: d('“Miss, we solved these in two seconds.”', '«أستاذة، هذي حليناها في ثانيتين!»', true),
    c4Pay: d('“Ten minutes in, and every table knows its next move.”', '«عشر دقايق بس.. وكل مجموعة عارفة خطوتها الياية.»', true),
    pocketAria: d('Pocket notes: {n} of {t}', 'ملاحظات الجيب: {n} من {t}'),
    againPlain: d('Play again', 'اللعب مجددًا'),
    recoveredN: d('{n} of 4 moments recovered', 'لحظات استُعيدت: {n} من 4'),
    c3Who: d('Your plan', 'خطتك'),
    lang: d('العربية', 'English'),
    skip: d('Skip', 'تخطٍّ'),
    challenge: d('Challenge', 'التحدي')
  };
})();
