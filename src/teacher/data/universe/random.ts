/**
 * Random events R01–R06 (dissolving lesson). Drawn from the pools like
 * scenarios (R05 is not in a pool: F01's "thinking visible" outcome triggers
 * it when Omar is still a non-volunteer). Random events vary what happens;
 * outcomes still follow the teacher's choice. R04 changes the budget, never
 * which decisions are sound. R06 gives an unresolved need a second chance:
 * no state is unrecoverable.
 */
import { T, fx, uch, uout, scenario, NEEDS, type UScenario } from './kit';

export const R01: UScenario = scenario({
  code: 'R01', kind: 'random', phase: 'facilitate', cooldown: 4,
  requires: { anyFlags: ['u.ahmed:secure', 'u.stretch'], notVisited: ['R01'] },
  title: T(['The Unexpected Helper', 'المساعد غير المتوقّع']),
  takeaway: T(['A secure student can lift others, if the help keeps the thinking theirs.', 'الطالب المتمكّن يستطيع أن يرتقي بزملائه، إن بقي التفكير لهم.']),
  events: [
    {
      id: 'helper', kind: 'unexpected', on: 'ahmed',
      line: T(['Ahmed leans over to Sara: "Want me to show you where the sugar went?"', 'يميل أحمد نحو سارة: «هل أريكِ أين ذهب السكر؟»']),
      ask: T(['An unplanned peer explanation is starting at the beaker.', 'عند الكأس، يبدأ شرح بين زميلين لم يُخطَّط له.']),
      choices: [
        uch(['"Help her by asking, not telling"', '«ساعدها بالأسئلة، لا بإعطاء الجواب»'], ['Coach the helper', 'وجّهي المساعد'], 'r1Ask'),
        uch(['Let Ahmed show her', 'دعي أحمد يريها'], ['Peer help', 'مساعدة الزميل'], 'r1Tell', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('r1Ask', 'good', ['A helper who asks', 'مساعد يسأل'], ['Ahmed points at the beaker: "What did the scale say before? And now?" Sara follows, and works out for herself that the sugar never left. Ahmed looks prouder than if he had said it.', 'يشير أحمد إلى الكأس: «كم كانت قراءة الميزان قبل؟ وكم الآن؟» وتتابعه سارة، وتستنتج بنفسها أن السكر لم يخرج أبدًا. ويبدو أحمد أكثر فخرًا مما لو قالها بنفسه.'], [fx('sara', 1, 1), fx('ahmed', 0, 1)], { setFlag: 'u.peerVoice', studentDelta: [{ id: 'ahmed', key: 'confidence', delta: 1 }, { id: 'sara', key: 'confidence', delta: 1 }] }),
    uout('r1Tell', 'mixed', ['Shown the answer', 'رأت الإجابة جاهزة'], ['Sara copies Ahmed\'s particle drawing neatly. Ask her why the mass stays the same, and she looks at Ahmed.', 'تنسخ سارة رسم أحمد للجسيمات بترتيب. وإن سألتِها لماذا تبقى الكتلة ثابتة، نظرت إلى أحمد.'], []),
  ],
});

export const R02: UScenario = scenario({
  code: 'R02', kind: 'random', phase: 'facilitate', cooldown: 4,
  requires: { anyFlags: ['u.sara:misconception', 'u.omarGuess', 'u.l4:misconception'], notVisited: ['R02'] },
  opensNeeds: ['class-mis'],
  title: T(['The Misconception Ripple', 'انتشار الفهم الخاطئ']),
  takeaway: T(['When one student\'s misconception appears, check whether it is shared before you fix it for one.', 'حين يظهر فهم خاطئ لدى طالب، تحقّقي إن كان مشتركًا قبل أن تصحّحيه لطالب واحد.']),
  events: [
    {
      id: 'ripple', kind: 'unexpected', on: 'board',
      line: T(['At the next table: "the sugar is gone". And at the one after: "it gets lighter".', 'على الطاولة المجاورة: «السكر اختفى». وعلى التي بعدها: «يصبح أخفّ».']),
      ask: T(['The idea isn\'t only one student\'s.', 'الفكرة ليست لدى طالب واحد فقط.']),
      choices: [
        uch(['Boards up: how many share it?', 'ارفعوا السبورات: كم منكم يفكّر هكذا؟'], ['Check the class', 'التحقّق من الصف'], 'r2Check'),
        uch(['Fix it for the student in front of you', 'صحّحيه للطالب الذي أمامكِ'], ['One at a time', 'واحدًا واحدًا'], 'r2One', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('r2Check', 'insight', ['Eleven boards', 'إحدى عشرة سبورة'], ['Eleven boards say "gone" or "lighter". It is a class need now, and you know its size.', 'إحدى عشرة سبورة تقول «اختفى» أو «أخفّ». صارت حاجة لدى الصف، وأنتِ تعرفين حجمها.'], [], { setFlag: 'u.ripple' }),
    uout('r2One', 'mixed', ['One fixed, ten still unsure', 'طالب صُحّح فهمه، وعشرة ما زالوا غير متأكدين'], ['The student in front of you gets it. The ripple keeps going behind you.', 'يفهم الطالب الذي أمامكِ، وتستمر الفكرة في الانتشار خلفكِ.'], [], { setFlag: 'u.ripple' }),
  ],
});

export const R03: UScenario = scenario({
  code: 'R03', kind: 'random', phase: 'extend', cooldown: 4, requires: { notVisited: ['R03'] },
  title: T(['One More Question', 'سؤال واحد آخر']),
  takeaway: T(['More evidence is worth it only when it would change what you do next.', 'لا يستحق جمع المزيد من الأدلة إلا حين يغيّر ما ستفعلينه بعد ذلك.']),
  events: [
    {
      id: 'more', kind: 'unexpected', on: 'board',
      line: T(['Two minutes left. One more question?', 'بقيت دقيقتان. سؤال واحد آخر؟']),
      ask: T(['Would another answer change tomorrow\'s plan?', 'هل ستغيّر إجابة أخرى خطة الغد؟']),
      choices: [
        uch(['One targeted question for the students you\'re unsure about', 'سؤال موجّه للطلاب الذين لستِ متأكدة منهم'], ['Targeted check', 'تحقّق موجّه'], 'r3Target'),
        uch(['Enough evidence: close calmly', 'الأدلة كافية: اختمي بهدوء'], ['Close', 'الختام'], 'r3Close', { minutes: 0 }),
        uch(['A quick quiz for everyone', 'اختبار سريع للجميع'], ['Quiz all', 'اختبار للجميع'], 'r3Quiz', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('r3Target', 'good', ['The answer that changes the plan', 'الإجابة التي تغيّر الخطة'], ['Three students, one question: "Where is the sugar now?" Two of them draw it in the gaps; tomorrow\'s small group shrinks to one.', 'ثلاثة طلاب، وسؤال واحد: «أين السكر الآن؟» اثنان منهم يرسمانه في الفراغات، فتتقلّص مجموعة الغد الصغيرة إلى واحد.'], [], { setFlag: 'u.evidence' }),
    uout('r3Close', 'good', ['A calm ending', 'ختام هادئ'], ['You had what you needed. The class leaves on a summary, not a scramble.', 'كان لديكِ ما تحتاجينه. ويغادر الصف على خلاصة، لا على عجلة.'], []),
    uout('r3Quiz', 'mixed', ['Evidence nobody will use', 'أدلّة لن يستخدمها أحد'], ['Twenty-four answers to a question you already knew the answer to.', 'أربع وعشرون إجابة عن سؤال كنتِ تعرفين جوابه.'], []),
  ],
});

export const R04: UScenario = scenario({
  code: 'R04', kind: 'random', phase: 'facilitate', cooldown: 5, budgetDelta: -1, requires: { notVisited: ['R04'] },
  title: T(['Time Squeeze', 'ضيق الوقت']),
  takeaway: T(['Less time changes how much you do, not what a sound decision is.', 'قلّة الوقت تغيّر مقدار ما تفعلينه، لا ما هو القرار السليم.']),
  events: [
    {
      id: 'squeeze', kind: 'unexpected', on: 'laptop',
      line: T(['Assembly ran over. Ten minutes are gone.', 'طال الطابور الصباحي. ضاعت عشر دقائق.']),
      ask: T(['There is less lesson left than you planned. What do you keep?', 'بقي من الدرس أقل مما خطّطتِ. ماذا تُبقين؟']),
      choices: [
        uch(['Keep the weighing test and the check; drop the extra task', 'أبقي تجربة الوزن والتحقّق، واحذفي المهمة الإضافية'], ['Prioritise', 'ترتيب الأولويات'], 'r4Keep'),
        uch(['Rush everything as planned', 'أنجزي كل شيء على عجل كما خُطّط'], ['Rush', 'الاستعجال'], 'r4Rush', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('r4Keep', 'good', ['Less, but the right less', 'أقل، لكن الأهم بقي'], ['The extra task goes to tomorrow. The weighing test and the check that tells you who learned stay.', 'تنتقل المهمة الإضافية إلى الغد. وتبقى تجربة الوزن والتحقّق الذي يخبركِ من تعلّم.'], []),
    uout('r4Rush', 'mixed', ['Everything, half done', 'كل شيء، بنصف إنجاز'], ['Every part of the plan happens, and none of it properly. The sugar is still dissolving when the bell goes.', 'تُنفَّذ أجزاء الخطة كلها، ولا يكتمل منها شيء كما ينبغي. والسكر ما زال يذوب حين يرنّ الجرس.'], [fx('sara', 0, -1)]),
  ],
});

export const R05: UScenario = scenario({
  code: 'R05', kind: 'random', phase: 'facilitate', cooldown: 4,
  requires: { student: [{ id: 'omar', key: 'participation', max: 1 }], notVisited: ['R05'] },
  title: T(['Quiet Confidence', 'ثقة هادئة']),
  takeaway: T(['A non-volunteer may understand more than you expect: make room for it to be seen.', 'من لا يتطوّع قد يفهم أكثر مما تتوقّعين: أفسحي المجال ليظهر ذلك.']),
  events: [
    {
      id: 'quiet', kind: 'unexpected', on: 'omar',
      line: T(['Omar\'s board has the clearest particle drawing in the room.', 'على سبورة عمر أوضح رسم للجسيمات في الصف.']),
      ask: T(['He hasn\'t put his hand up once this week.', 'لم يرفع يده مرة واحدة هذا الأسبوع.']),
      choices: [
        uch(['"Can I share your drawing, with your name?"', '«هل أعرض رسمك على الصف، باسمك؟»'], ['Make it visible', 'إظهاره'], 'r5Share'),
        uch(['Call on him to explain it now', 'اطلبي منه أن يشرحه الآن'], ['Call on him', 'النداء بالاسم'], 'r5Call', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('r5Share', 'good', ['His drawing, his name', 'رسمه، باسمه'], ['"Omar drew the sugar particles in the gaps between the water particles, like this." He looks down, and he\'s smiling. Two students copy his drawing.', '«عمر رسم جسيمات السكر في الفراغات بين جسيمات الماء، هكذا.» ينظر إلى الأسفل، وهو يبتسم. وينسخ طالبان رسمه.'], [fx('omar', 1, 2)], { setFlag: 'u.quietConfidence', closesNeeds: ['omar-voice'], studentDelta: [{ id: 'omar', key: 'confidence', delta: 1 }, { id: 'omar', key: 'participation', delta: 1 }] }),
    uout('r5Call', 'mixed', ['Too far, too fast', 'أبعد وأسرع مما ينبغي'], ['He goes red and says "I don\'t know". The board says he does.', 'يحمرّ وجهه ويقول «لا أعرف». والسبورة تقول إنه يعرف.'], [fx('omar', 0, -1)]),
  ],
});

export const R06: UScenario = scenario({
  code: 'R06', kind: 'random', phase: 'extend', cooldown: 4,
  requires: { anyUnresolved: [...NEEDS], notVisited: ['R06'] },
  title: T(['Second Chance', 'فرصة ثانية']),
  takeaway: T(['An unresolved need is not a failure: it is the next thing to come back to.', 'الحاجة التي لم تُلبَّ بعد ليست فشلًا: إنها الشيء التالي الذي نعود إليه.']),
  events: [
    {
      id: 'again', kind: 'unexpected', on: 'board',
      line: T(['A few minutes open up before the bell.', 'تتاح بضع دقائق قبل الجرس.']),
      ask: T(['Something from earlier is still unresolved. Come back to it?', 'ما زال أمر من وقت سابق في الدرس دون حل. هل تعودين إليه؟']),
      choices: [
        uch(['Sara gets one more attempt, with her particle drawing beside her', 'محاولة أخرى لسارة، ورسمها للجسيمات بجانبها'], ['Second chance', 'فرصة ثانية'], 'r6Sara', { ifUnresolved: 'sara-gap' }),
        uch(['Omar rehearses with a partner, then answers', 'يتدرّب عمر مع زميل، ثم يجيب'], ['Second chance', 'فرصة ثانية'], 'r6Omar', { ifUnresolved: 'omar-voice' }),
        uch(['Ask Ahmed to explain the open-beaker question', 'اطلبي من أحمد أن يشرح سؤال الكأس المفتوحة'], ['Second chance', 'فرصة ثانية'], 'r6Ahmed', { ifUnresolved: 'ahmed-evidence' }),
        uch(['Two-minute class check on "the sugar disappears"', 'تحقّق صفّي في دقيقتين من «السكر يختفي»'], ['Second chance', 'فرصة ثانية'], 'r6Class', { ifUnresolved: 'class-mis' }),
        uch(['Note it for tomorrow', 'دوّنيها للغد'], ['Tomorrow', 'الغد'], 'r6Later', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('r6Sara', 'good', ['She gets there', 'تصل'], ['With her own drawing beside her, she predicts the salt test alone: "175 g. The salt is still in there." "I did it without you!"', 'ورسمها بجانبها، تتوقّع نتيجة تجربة الملح وحدها: «١٧٥ غ. الملح ما زال فيها.» «حللتها من دونكِ!»'], [fx('sara', 1, 2)], { closesNeeds: ['sara-gap'], studentDelta: [{ id: 'sara', key: 'understanding', delta: 1 }, { id: 'sara', key: 'confidence', delta: 1 }] }),
    uout('r6Omar', 'good', ['His voice, rehearsed', 'صوته، بعد التدرّب'], ['One rehearsal with a partner, then one sentence to the class: "210 grams, because nothing left the beaker." Right, and heard.', 'تدريب واحد مع زميل، ثم جملة واحدة للصف: «٢١٠ غرامات، لأنه لم يخرج شيء من الكأس.» صحيحة، ومسموعة.'], [fx('omar', 0, 2)], { closesNeeds: ['omar-voice'], studentDelta: [{ id: 'omar', key: 'participation', delta: 1 }] }),
    uout('r6Ahmed', 'good', ['The reasoning, checked', 'التعليل، بعد التحقّق'], ['"Mass stays the same only if nothing can leave." His rule has its limit now, and you have evidence of it.', '«الكتلة تبقى ثابتة فقط إذا لم يخرج شيء.» صار لقاعدته حدّ، وصار لديكِ دليل على ذلك.'], [fx('ahmed', 1, 0)], { closesNeeds: ['ahmed-evidence'], setFlag: 'u.evidence' }),
    uout('r6Class', 'good', ['Boards up, again', 'السبورات مرفوعة، مرة أخرى'], ['Two boards still say "gone", down from eleven.', 'سبورتان فقط ما زالتا تقولان «اختفى»، بعد أن كانت إحدى عشرة.'], [], { closesNeeds: ['class-mis'], setFlag: 'u.evidence' }),
    uout('r6Later', 'mixed', ['Tomorrow, then', 'غدًا، إذن'], ['It goes on tomorrow\'s plan. It will still be there.', 'تُضاف إلى خطة الغد. وستبقى هناك.'], []),
  ],
});

export const RANDOM = [R01, R02, R03, R04, R05, R06];
