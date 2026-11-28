/**
 * Facilitate & Synthesise scenarios F01–F06 (mid-lesson pool). Grade 7 ·
 * Science · dissolving and the particle model. F03 is a reconvergence node:
 * its class-view profiles stay coherent with earlier state (R02's ripple
 * forces the "shared mistake" view).
 */
import { T, card, clue, fx, uch, uout, scenario, uprofile, type UScenario } from './kit';

/* ================================================================ F01 */
export const F01: UScenario = scenario({
  code: 'F01', kind: 'scenario', phase: 'facilitate', cooldown: 3, requires: { notVisited: ['F01'] },
  title: T(['Make Thinking Visible', 'اجعلي التفكير مرئيًا']),
  takeaway: T(['Hear from everyone at once, not just the usual volunteers, and respond to the pattern.', 'اسمعي من الجميع في وقت واحد، لا من المتطوّعين المعتادين فقط، واستجيبي للنمط.']),
  discovers: ['present-mode'],
  events: [
    {
      id: 'live', kind: 'low-participation', on: 'board', interaction: 'pattern',
      line: T(['"200 g of water, 10 g of sugar. What will the scale show after it dissolves?"', '«٢٠٠ غ من الماء، و١٠ غ من السكر. ماذا سيُظهر الميزان بعد أن يذوب؟»']),
      ask: T(['Every response is on the board. Tap the patterns you see.', 'كل الإجابات على السبورة. اضغطي على الأنماط التي ترينها.']),
      task: {
        cards: [
          card('c1', ['14 students', '١٤ طالبًا'], ['"210 g: the sugar is still in there."', '«٢١٠ غ: السكر ما زال فيها.»']),
          card('c2', ['5 students', '٥ طلاب'], ['"200 g: the sugar disappears."', '«٢٠٠ غ: السكر يختفي.»']),
          card('c3', ['3 students', '٣ طلاب'], ['"Between 200 and 210: some of it melts away."', '«بين ٢٠٠ و٢١٠: جزء منه ينصهر ويذهب.»']),
          card('c4', ['2 students', 'طالبان'], ['No answer yet.', 'لا إجابة بعد.']),
        ],
        patterns: [
          { id: 'conserved', label: T(['Mass is conserved', 'الكتلة محفوظة']), cards: ['c1'] },
          { id: 'gone', label: T(['The sugar disappears', 'السكر يختفي']), cards: ['c2'] },
          { id: 'melts', label: T(['Melting, and mass decreases', 'ينصهر، وتنقص الكتلة']), cards: ['c3'] },
          { id: 'silent', label: T(['Not yet answered', 'لم يجيبوا بعد']), cards: ['c4'] },
        ],
        note: T(['Most predict 210 g; five think the sugar disappears; three think some melts away. The volunteers would only have shown you the fourteen.', 'معظمهم توقّعوا ٢١٠ غ، وخمسة يظنون أن السكر يختفي، وثلاثة يظنون أن جزءًا منه ينصهر ويذهب. المتطوّعون كانوا سيُظهرون لكِ الأربعة عشر فقط.']),
      },
      choices: [
        uch(['Ask the "disappears" group one question', 'اطرحي على مجموعة «يختفي» سؤالًا واحدًا'], ['Present Mode', 'وضع العرض'], 'f1Respond'),
        uch(['Take three volunteers instead', 'خذي ثلاثة متطوّعين بدلًا من ذلك'], ['Volunteers', 'المتطوّعون'], 'f1Volunteers', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('f1Respond', 'good', ['The thinking, visible', 'التفكير، مرئيًا'], ['"If the sugar is gone, why is the water sweet?" The "disappears" group goes quiet, then changes its answer. And one of the "no answer" boards turns out to be Omar\'s: a particle drawing, half-finished and right.', '«إذا اختفى السكر، فلماذا الماء حلو؟» تصمت مجموعة «يختفي»، ثم تغيّر إجابتها. ويتبيّن أن إحدى السبورات «دون إجابة» هي سبورة عمر: رسم للجسيمات لم يكتمل بعد، لكنه صحيح.'], [fx('sara', 1, 0), fx('omar', 0, 1)], { xp: 30, discover: 'present-mode', setFlag: 'u.evidence', closesNeeds: ['class-mis'], triggers: 'R05' }),
    uout('f1Volunteers', 'mixed', ['Three right answers', 'ثلاث إجابات صحيحة'], ['Three hands, three times "210 g". The eight who think the sugar vanishes or melts stay hidden.', 'ثلاث أيادٍ، وثلاث مرات «٢١٠ غ». ويبقى الثمانية الذين يظنون أن السكر يختفي أو ينصهر مخفيين.'], [], { xp: 30, opensNeeds: ['class-mis'] }),
  ],
});

/* ================================================================ F02 */
export const F02: UScenario = scenario({
  code: 'F02', kind: 'scenario', phase: 'facilitate', cooldown: 3, requires: { notVisited: ['F02'] },
  title: T(['Everyone Has a Voice', 'لكلّ صوت مكان']),
  takeaway: T(['Group for a purpose: give each student the role their evidence says they need.', 'كوّني المجموعات لغرض: أعطي كل طالب الدور الذي تقول أدلّته إنه يحتاجه.']),
  discovers: ['teams'],
  events: [
    {
      id: 'roles', kind: 'new-event', on: 'omar', interaction: 'match',
      line: T(['Time for the weighing test in groups.', 'حان وقت تجربة الوزن في مجموعات.']),
      ask: T(['Match what you have seen of each student to the role that will help them.', 'طابقي ما رأيتِه من كل طالب مع الدور الذي سيساعده.']),
      task: {
        cards: [
          card('ahmed', ['Ahmed', 'أحمد'], ['Answers fast, often explains to others.', 'يجيب بسرعة، وكثيرًا ما يشرح لغيره.']),
          card('sara', ['Sara', 'سارة'], ['Right when she checks each reading, slips when she rushes.', 'تصيب حين تتحقّق من كل قراءة، وتتعثّر حين تستعجل.']),
          card('omar', ['Omar', 'عمر'], ['Rarely volunteers; speaks after a partner first.', 'نادرًا ما يتطوّع؛ يتكلّم بعد أن يخبر زميلًا أولًا.']),
        ],
        targets: [
          card('questioner', ['Role', 'دور'], ['Questioner: asks, never tells', 'السائل: يسأل ولا يُخبر']),
          card('checker', ['Role', 'دور'], ['Checker: checks each scale reading', 'المدقّق: يتحقّق من كل قراءة للميزان']),
          card('reporter', ['Role', 'دور'], ['Reporter, after rehearsing with the group', 'المتحدّث باسم المجموعة، بعد التدرّب معها']),
        ],
        answer: { ahmed: 'questioner', sara: 'checker', omar: 'reporter' },
        note: T(['Each role uses a student\'s evidence: Ahmed\'s speed becomes questions, Sara\'s care becomes checking, Omar\'s rehearsal becomes his voice.', 'كل دور يستفيد من دليل الطالب: سرعة أحمد تصبح أسئلة، ودقّة سارة تصبح تدقيقًا، وتدرّب عمر يصبح صوته.']),
      },
      choices: [
        uch(['Teams with these roles', 'فرق بهذه الأدوار'], ['Teams', 'الفرق'], 'f2Roles'),
        uch(['Let them group with friends', 'دعيهم يختارون أصدقاءهم'], ['Friendship groups', 'مجموعات الأصدقاء'], 'f2Friends', { minutes: 0 }),
        uch(['Put the most confident student in charge of each group', 'اجعلي أكثر الطلاب ثقة قائدًا لكل مجموعة'], ['Group leaders', 'قادة المجموعات'], 'f2Leader', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('f2Roles', 'good', ['A role for every voice', 'دور لكل صوت'], ['Ahmed asks "what did the scale say before?", Sara checks both readings, and Omar reports "210 before, 210 after" after one rehearsal. The class hears him.', 'أحمد يسأل «كم كانت قراءة الميزان قبل؟»، وسارة تتحقّق من القراءتين، وعمر يعرض «٢١٠ قبل، و٢١٠ بعد» بعد أن تدرّب مرة واحدة. والصف يسمعه.'], [fx('omar', 1, 2), fx('sara', 1, 0)], { xp: 30, discover: 'teams', setFlag: 'u.peerVoice', closesNeeds: ['omar-voice'], studentDelta: [{ id: 'omar', key: 'participation', delta: 1 }] }),
    uout('f2Friends', 'mixed', ['Comfortable, and uneven', 'مريح، وغير متوازن'], ['Friends sit together. Ahmed\'s table finishes in minutes; Omar\'s table chats while the sugar dissolves.', 'يجلس الأصدقاء معًا. طاولة أحمد تنهي في دقائق، وطاولة عمر منشغلة بالأحاديث بينما يذوب السكر.'], [], { xp: 30, opensNeeds: ['omar-voice'] }),
    uout('f2Leader', 'mixed', ['One voice per group', 'صوت واحد في كل مجموعة'], ['Each leader runs the test and reports it. The groups look busy; four voices are heard.', 'كل قائد يُجري التجربة ويعرضها. المجموعات تبدو مشغولة، ولا تُسمع إلا أربعة أصوات.'], [fx('ahmed', 0, 1)], { xp: 30, opensNeeds: ['omar-voice'] }),
  ],
});

/* ================================================================ F03 (reconverge) */
export const F03: UScenario = scenario({
  code: 'F03', kind: 'scenario', phase: 'facilitate', reconverge: true, requires: { notVisited: ['F03'] },
  title: T(['The Mid-Lesson Pivot', 'التحوّل في منتصف الدرس']),
  takeaway: T(['Halfway through, read the class view and adjust: one shared mistake, two starting points, or move on.', 'في منتصف الدرس، اقرئي عرض الصف وعدّلي: خطأ مشترك واحد، أو نقطتا انطلاق، أو المتابعة.']),
  discovers: ['class-progress'],
  events: [
    {
      id: 'pivot', kind: 'new-event', on: 'laptop', interaction: 'pattern',
      line: T(['Halfway through the task', 'منتصف المهمة']),
      ask: T(['Look at the class view: who has finished, what is going wrong, and for whom?', 'انظري إلى عرض الصف: من أنهى، وأين يقع الخطأ، ولدى من؟']),
      investigate: {
        clues: [
          clue('done', ['Who has finished', 'من أنهى'], ['How far is the class?', 'إلى أين وصل الصف؟']),
          clue('missed', ['Most missed', 'الأكثر خطأً'], ['Which question goes wrong most?', 'أيّ سؤال يخطئ فيه أكثر الطلاب؟']),
          clue('who', ['For whom', 'لدى من'], ['The same students, or spread out?', 'الطلاب أنفسهم، أم موزّعون؟']),
        ],
        profiles: [
          uprofile('ripple', 1, 'u.f3:one', {
            done: ['Most are on question 3.', 'معظمهم عند السؤال الثالث.'],
            missed: ['Question 3, by eleven students: "the mass goes down when it dissolves". The idea you saw has spread.', 'السؤال الثالث، أخطأ فيه أحد عشر طالبًا: «الكتلة تنقص حين يذوب». الفكرة التي رأيتِها انتشرت.'],
            who: ['Spread across every table.', 'موزّعون على كل الطاولات.'],
          }, 'u.ripple'),
          uprofile('one', 40, 'u.f3:one', {
            done: ['Most are on question 3.', 'معظمهم عند السؤال الثالث.'],
            missed: ['Question 3, by eleven students: "the mass goes down when it dissolves".', 'السؤال الثالث، أخطأ فيه أحد عشر طالبًا: «الكتلة تنقص حين يذوب».'],
            who: ['Spread across every table.', 'موزّعون على كل الطاولات.'],
          }),
          uprofile('split', 35, 'u.f3:split', {
            done: ['Sixteen are ahead; eight are still on question 1.', 'ستة عشر طالبًا متقدّمون، وثمانية ما زالوا عند السؤال الأول.'],
            missed: ['Questions 1–2, the particle diagrams, all by the same eight.', 'السؤالان الأول والثاني، رسوم الجسيمات، أخطأ فيهما الثمانية أنفسهم.'],
            who: ['The same eight students.', 'الطلاب الثمانية أنفسهم.'],
          }),
          uprofile('secure', 25, 'u.f3:secure', {
            done: ['Nearly everyone is on the last question.', 'الجميع تقريبًا عند السؤال الأخير.'],
            missed: ['No question missed by more than three.', 'لا سؤال أخطأ فيه أكثر من ثلاثة.'],
            who: ['Three students, each with a different slip.', 'ثلاثة طلاب، ولكل منهم خطأ مختلف.'],
          }),
        ],
      },
      choices: [
        uch(['Pause: one weighing on the real scale, before and after', 'توقّفي: وزن واحد على الميزان الحقيقي، قبل وبعد'], ['Adjust from evidence', 'التعديل بالأدلة'], 'f3Pause', { ifFlag: 'u.f3:one' }),
        uch(['Carry on with the plan', 'تابعي الخطة'], ['Continue', 'متابعة'], 'f3Carry', { ifFlag: 'u.f3:one', minutes: 0 }),
        uch(['Two tracks: a side table for the eight, stretch for the rest', 'مساران: طاولة جانبية للثمانية، وإثراء للبقية'], ['Adjust from evidence', 'التعديل بالأدلة'], 'f3Tracks', { ifFlag: 'u.f3:split' }),
        uch(['Reteach everyone from the start', 'أعيدي الشرح للجميع من البداية'], ['Reteach all', 'إعادة الشرح للجميع'], 'f3All', { ifFlag: 'u.f3:split', minutes: 0 }),
        uch(['Move on; check in with the three', 'واصلي، مع متابعة الطلاب الثلاثة'], ['Adjust from evidence', 'التعديل بالأدلة'], 'f3Move', { ifFlag: 'u.f3:secure' }),
        uch(['Re-explain anyway, to be safe', 'أعيدي الشرح على أي حال، احتياطًا'], ['Reteach all', 'إعادة الشرح للجميع'], 'f3All', { ifFlag: 'u.f3:secure', minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('f3Pause', 'good', ['One weighing, eleven changed minds', 'وزن واحد، وأحد عشر رأيًا تغيّر'], ['210 g before. Stir. 210 g after. Two minutes at the front, and question 3 goes right across the room.', '٢١٠ غ قبل. تحريك. ٢١٠ غ بعد. دقيقتان في مقدّمة الصف، وتصحّ إجابات السؤال الثالث في الصف كله.'], [fx('sara', 1, 0), fx('omar', 1, 0)], { xp: 30, discover: 'class-progress', setFlag: 'u.usedEvidence', closesNeeds: ['class-mis'] }),
    uout('f3Carry', 'mixed', ['On plan, and eleven behind', 'وفق الخطة، وأحد عشر متأخرون'], ['The lesson stays on time. "The mass goes down" goes into question 4 with them.', 'يبقى الدرس في موعده، ويحمل الطلاب فكرة «الكتلة تنقص» معهم إلى السؤال الرابع.'], [], { xp: 30, discover: 'class-progress', opensNeeds: ['class-mis'] }),
    uout('f3Tracks', 'good', ['Two doors, one lesson', 'بابان، ودرس واحد'], ['Eight at your table drawing particles for five minutes; sixteen on the open test. Both groups move.', 'ثمانية على طاولتكِ يرسمون الجسيمات لخمس دقائق، وستة عشر على التجربة المفتوحة. والمجموعتان تتقدّمان.'], [fx('sara', 1, 1), fx('ahmed', 0, 1)], { xp: 30, discover: 'class-progress', setFlag: 'u.usedEvidence' }),
    uout('f3All', 'mixed', ['Everyone, again', 'الجميع، مرة أخرى'], ['The reteach is clear. The students who were ready spend ten minutes on what they know.', 'إعادة الشرح واضحة. والطلاب المستعدون يقضون عشر دقائق في ما يعرفونه.'], [fx('ahmed', 0, -1)], { xp: 30, discover: 'class-progress' }),
    uout('f3Move', 'good', ['Move on, with three in mind', 'المتابعة، والثلاثة في الذهن'], ['The class goes on; three students get a quick word each. Nobody waits.', 'يتابع الصف، ويحصل ثلاثة طلاب على كلمة سريعة لكل منهم. ولا أحد ينتظر.'], [fx('ahmed', 0, 1)], { xp: 30, discover: 'class-progress', setFlag: 'u.usedEvidence' }),
  ],
});

/* ================================================================ F04 */
export const F04: UScenario = scenario({
  code: 'F04', kind: 'scenario', phase: 'facilitate', cooldown: 3, requires: { unresolved: ['sara-gap'], notVisited: ['F04'] },
  title: T(['Help Without Giving It Away', 'ساعدي دون أن تعطي الحل']),
  takeaway: T(['Give the least help that keeps the thinking hers.', 'قدّمي أقلّ قدر من المساعدة يُبقي التفكير عندها.']),
  discovers: ['need-help', 'see-why', 'ai-helper'],
  events: [
    {
      id: 'hints', kind: 'needs-help', on: 'sara', interaction: 'hint',
      line: T(['"Miss, I\'m stuck on this one."', '«أستاذة، لم أعرف كيف أحلّ هذا السؤال.»']),
      ask: T(['Reveal the hints one at a time. Stop at the first one that gets her moving.', 'اكشفي التلميحات واحدًا تلو الآخر. وتوقّفي عند أول تلميح يحرّكها.']),
      task: {
        hints: [
          T(['"What can you still taste in the water?"', '«أيّ طعم ما زلتِ تشعرين به في الماء؟»']),
          T(['"So where could the sugar particles be?"', '«إذن أين يمكن أن تكون جسيمات السكر؟»']),
          T(['"Draw the water particles, then add the sugar particles to the picture."', '«ارسمي جسيمات الماء، ثم أضيفي جسيمات السكر إلى الرسم.»']),
          T(['"Here is the particle diagram, half done."', '«هذا رسم الجسيمات، وقد أنجزتُ نصفه.»']),
        ],
        note: T(['Each hint does a little more of the thinking for her. The earlier she gets moving, the more of the learning stays hers.', 'كل تلميح يقوم بجزء أكبر من التفكير عنها. وكلما تحرّكت مبكرًا، بقي جزء أكبر من التعلّم لها.']),
      },
      choices: [
        uch(['Stop at the first hint that works', 'توقّفي عند أول تلميح ينجح'], ['Need Help', 'أحتاج مساعدة'], 'f4Hint'),
        uch(['First, "Show me what you tried"', 'أولًا: «أريني ماذا جرّبتِ»'], ['See Why', 'اعرف السبب'], 'f4Why'),
        uch(['Let her ask for a hint, not the answer', 'دعيها تطلب تلميحًا، لا الإجابة'], ['AI Helper', 'المساعد الذكي'], 'f4Ai'),
        uch(['Show her the answer to save time', 'أريها الإجابة لتوفير الوقت'], ['Give the answer', 'إعطاء الإجابة'], 'f4Answer', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('f4Hint', 'good', ['The first hint was enough', 'التلميح الأول كان كافيًا'], ['"It\'s sweet… so it\'s still in there!" She draws the rest herself.', '«إنه حلو… إذن ما زال موجودًا!» وترسم البقية بنفسها.'], [fx('sara', 1, 1)], { xp: 30, discover: 'need-help', setFlag: 'u.saraSupported' }),
    uout('f4Why', 'insight', ['Her attempt explains itself', 'محاولتها تكشف السبب'], ['"I drew it gone." Looking at her own drawing, she asks: "But then why does the scale still say 210?" The question is hers.', '«رسمته وقد اختفى.» وحين تنظر إلى رسمها تسأل: «لكن لماذا ما زال الميزان يقول ٢١٠؟» السؤال سؤالها.'], [fx('sara', 1, 1)], { xp: 30, discover: 'see-why', setFlag: 'u.saraSupported' }),
    uout('f4Ai', 'good', ['A hint she asked for', 'تلميح طلبته بنفسها'], ['She asks for a hint and gets a question back: "What would the scale show if it was really gone?" She works it out.', 'تطلب تلميحًا فيعود إليها سؤال: «ماذا سيُظهر الميزان لو اختفى فعلًا؟» وتصل إلى الحل.'], [fx('sara', 1, 1)], { xp: 30, discover: 'ai-helper', setFlag: 'u.saraSupported' }),
    uout('f4Answer', 'mixed', ['Answer given, thinking skipped', 'أُعطيت الإجابة، وغاب التفكير'], ['She copies "210 g, the sugar is still there". On the next question she is stuck in the same place.', 'تنسخ «٢١٠ غ، السكر ما زال موجودًا». وفي السؤال التالي تتوقّف في المكان نفسه.'], [], { xp: 30 }),
  ],
});

/* ================================================================ F05 */
export const F05: UScenario = scenario({
  code: 'F05', kind: 'scenario', phase: 'facilitate', cooldown: 3,
  requires: { unresolved: ['sara-gap'], anyFlags: ['u.saraSupported', 'u.saraDiagnosed', 'u.saraBridged'], notVisited: ['F05'] },
  title: T(['Practice With Purpose', 'تدريب له هدف']),
  takeaway: T(['After support, give another meaningful attempt, stepping out from the example.', 'بعد الدعم، أتيحي محاولة أخرى ذات معنى، تبتعد عن المثال خطوة بعد خطوة.']),
  discovers: ['practice'],
  events: [
    {
      id: 'practice', kind: 'needs-help', on: 'sara', interaction: 'order',
      line: T(['Sara is ready to try again, on her own.', 'سارة مستعدة لتجرّب مرة أخرى، وحدها.']),
      ask: T(['Order her practice: from closest to the class demo to furthest from it.', 'رتّبي تدريبها: من الأقرب إلى العرض العملي إلى الأبعد عنه.']),
      task: {
        cards: [
          card('o1', ['Practice', 'تدريب'], ['Same as the demo: 200 g water + 10 g sugar', 'مثل العرض العملي: ٢٠٠ غ ماء + ١٠ غ سكر']),
          card('o2', ['Practice', 'تدريب'], ['New numbers and a new solute: 150 g water + 25 g salt', 'أعداد ومذاب جديدان: ١٥٠ غ ماء + ٢٥ غ ملح']),
          card('o3', ['Practice', 'تدريب'], ['An everyday version: three spoons of sugar in a cup of tea', 'مثال من الحياة اليومية: ثلاث ملاعق سكر في كوب شاي']),
          card('o4', ['Practice', 'تدريب'], ['Something new: a fizzy tablet in an open cup', 'شيء جديد: قرص فوّار في كوب مفتوح']),
        ],
        order: ['o1', 'o2', 'o3', 'o4'],
        note: T(['Each step keeps one thing familiar and changes one thing; the last one tests whether she knows when mass is NOT kept (the gas leaves).', 'كل خطوة تُبقي شيئًا مألوفًا وتغيّر شيئًا واحدًا، والأخيرة تختبر هل تعرف متى لا تُحفظ الكتلة (الغاز يخرج).']),
      },
      choices: [
        uch(['Practice in that order, on her own', 'التدريب بهذا الترتيب، وحدها'], ['Practice', 'التدريب'], 'f5Ordered'),
        uch(['Ten mixed questions', 'عشرة أسئلة متنوّعة'], ['Mixed set', 'مجموعة متنوّعة'], 'f5Mixed', { minutes: 0 }),
        uch(['Copy the class demo once more', 'نسخ العرض العملي مرة أخرى'], ['Copy', 'نسخ'], 'f5Copy', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('f5Ordered', 'good', ['Four steps, all hers', 'أربع خطوات، كلها لها'], ['She gets the first three alone, and on the fizzy tablet she says, "Lighter, because the gas gets out." The gap that started this morning is closed.', 'تحلّ الثلاث الأولى وحدها، وعند القرص الفوّار تقول: «أخفّ، لأن الغاز يخرج.» الفجوة التي بدأت هذا الصباح سُدّت.'], [fx('sara', 2, 1)], { xp: 30, discover: 'practice', closesNeeds: ['sara-gap'], setFlag: 'u.saraClosed', studentDelta: [{ id: 'sara', key: 'understanding', delta: 1 }, { id: 'sara', key: 'confidence', delta: 1 }] }),
    uout('f5Mixed', 'mixed', ['Too far, too soon', 'أبعد وأسرع مما ينبغي'], ['Question 3 is a type she hasn\'t met. She stops there, and doubts the first two.', 'السؤال الثالث من نوع لم تصادفه. تتوقّف عنده، وتشكّ في الأوّلين.'], [fx('sara', 0, -1)], { xp: 30 }),
    uout('f5Copy', 'mixed', ['Safe, not a new attempt', 'آمن، لكنه ليس محاولة جديدة'], ['She copies it perfectly. It isn\'t evidence of anything new.', 'تنسخه بإتقان. لكنه لا يدلّ على شيء جديد.'], [], { xp: 30 }),
  ],
});

/* ================================================================ F06 */
export const F06: UScenario = scenario({
  code: 'F06', kind: 'scenario', phase: 'facilitate', cooldown: 3, requires: { notVisited: ['F06'] },
  title: T(['The Energy Dip', 'تراجع الحيوية']),
  takeaway: T(['Use game mechanics when they serve the learning: everyone answers, reasons count.', 'استخدمي عناصر اللعب حين تخدم التعلّم: الجميع يجيب، والتعليل يُحتسب.']),
  discovers: ['gamification'],
  events: [
    {
      id: 'dip', kind: 'low-participation', on: 'omar', interaction: 'sort',
      line: T(['Twenty minutes in, heads are going down.', 'بعد عشرين دقيقة من الدرس، بدأت الرؤوس تنخفض.']),
      ask: T(['Sort these game ideas: which serve today\'s learning, and which only add energy?', 'صنّفي أفكار اللعب هذه: أيها يخدم تعلّم اليوم، وأيها يضيف حيوية فقط؟']),
      task: {
        cards: [
          card('g1', ['Idea', 'فكرة'], ['Every team answers; a point only counts with a particle reason', 'كل فريق يجيب، والنقطة لا تُحتسب إلا مع تعليل بالجسيمات']),
          card('g2', ['Idea', 'فكرة'], ['Speed buzzer: the first to answer wins', 'جرس السرعة: أول من يجيب يفوز']),
          card('g3', ['Idea', 'فكرة'], ['Points for the neatest notebook', 'نقاط لأرتب دفتر']),
          card('g4', ['Idea', 'فكرة'], ['Teams predict the next scale reading and justify it', 'تتوقّع الفرق قراءة الميزان التالية وتعلّلها']),
        ],
        targets: [
          card('learn', ['Purpose', 'الغرض'], ['Serves today\'s learning', 'يخدم تعلّم اليوم']),
          card('energy', ['Purpose', 'الغرض'], ['Energy only', 'حيوية فقط']),
        ],
        answer: { g1: 'learn', g2: 'energy', g3: 'energy', g4: 'learn' },
        note: T(['A game serves learning when every student has to think and explain, not when the same three race to press first.', 'اللعبة تخدم التعلّم حين يُضطر كل طالب إلى التفكير والتعليل، لا حين يتسابق الثلاثة أنفسهم إلى الضغط أولًا.']),
      },
      choices: [
        uch(['A team round where reasons score', 'جولة جماعية يُحتسب فيها التعليل'], ['Gamification', 'التلعيب'], 'f6Purpose'),
        uch(['A speed buzzer round', 'جولة جرس السرعة'], ['Gamification', 'التلعيب'], 'f6Speed', { minutes: 0 }),
        uch(['Push on without a game', 'تابعي دون لعبة'], ['Continue', 'متابعة'], 'f6Push', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('f6Purpose', 'good', ['Energy with a purpose', 'حيوية لها هدف'], ['Thirty seconds to think, every team predicts the scale, and a point only counts with a "because the particles…". Omar\'s team wins on reasons.', 'ثلاثون ثانية للتفكير، وكل فريق يتوقّع قراءة الميزان، والنقطة لا تُحتسب إلا مع «لأن الجسيمات…». وفريق عمر يفوز بقوة تعليله.'], [fx('omar', 1, 2), fx('sara', 0, 1)], { xp: 30, discover: 'gamification', setFlag: 'u.purposefulGame', closesNeeds: ['omar-voice'], studentDelta: [{ id: 'omar', key: 'participation', delta: 1 }] }),
    uout('f6Speed', 'mixed', ['The usual winners win', 'الفائزون المعتادون يفوزون'], ['The room wakes up. Ahmed presses first every time; most students never press at all.', 'يستيقظ الصف. أحمد يضغط أولًا في كل مرة، ومعظم الطلاب لا يضغطون أبدًا.'], [fx('ahmed', 0, 1)], { xp: 30, discover: 'gamification' }),
    uout('f6Push', 'mixed', ['On, slowly', 'المتابعة، ببطء'], ['The work continues. So does the dip.', 'يستمر العمل، ويستمر الفتور معه.'], [fx('omar', 0, -1)], { xp: 30 }),
  ],
});

export const FACILITATE = [F01, F02, F03, F04, F05, F06];
