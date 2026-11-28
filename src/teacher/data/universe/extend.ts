/**
 * Extend & Assess scenarios E01–E05 (late-lesson pool). Grade 7 · Science ·
 * dissolving and the particle model. E01 and E05 are reconvergence nodes;
 * E05 Tomorrow's Plan is always the session's last scenario (arc `final`),
 * and its plan sets the flags the endings check:
 *   u.planFromEvidence — tomorrow's plan used today's evidence  (END-D)
 *   u.planLeftOut      — the plan leaves the individual follow-up out (END-B if a need is open)
 */
import { T, card, fx, uch, uout, scenario, type UScenario } from './kit';

/* ================================================================ E01 (reconverge) */
export const E01: UScenario = scenario({
  code: 'E01', kind: 'scenario', phase: 'extend', reconverge: true, requires: { notVisited: ['E01'] },
  title: T(['Exit With Evidence', 'الخروج بالأدلة']),
  takeaway: T(['End with a short check aligned to today\'s intention, answered alone.', 'اختمي بتحقّق قصير يطابق هدف اليوم، يجيب عنه كل طالب بمفرده.']),
  discovers: ['exit-ticket'],
  events: [
    {
      id: 'ticket', kind: 'new-event', on: 'board', interaction: 'match',
      line: T(['Five minutes before the bell.', 'خمس دقائق قبل الجرس.']),
      ask: T(['Match each possible question to what it would actually check.', 'طابقي كل سؤال محتمل مع ما سيتحقّق منه فعلًا.']),
      task: {
        cards: [
          card('q1', ['Question', 'سؤال'], ['"200 g water, 10 g sugar: what does the scale show after it dissolves? Explain with particles."', '«٢٠٠ غ ماء، و١٠ غ سكر: ماذا يُظهر الميزان بعد أن يذوب؟ فسّر باستخدام الجسيمات.»']),
          card('q2', ['Question', 'سؤال'], ['"Name the three states of matter."', '«سمِّ حالات المادة الثلاث.»']),
          card('q3', ['Question', 'سؤال'], ['"Draw the particles in a liquid."', '«ارسم الجسيمات في سائل.»']),
          card('q4', ['Question', 'سؤال'], ['"How well do you understand? 1 to 5."', '«ما مدى فهمك؟ من ١ إلى ٥.»']),
        ],
        targets: [
          card('today', ['Checks', 'يتحقّق من'], ['Today\'s learning intention', 'هدف التعلّم اليوم']),
          card('recall', ['Checks', 'يتحقّق من'], ['A recall fact only', 'استرجاع معلومة فقط']),
          card('prior', ['Checks', 'يتحقّق من'], ['Yesterday\'s prerequisite', 'المتطلّب السابق من درس الأمس']),
          card('feeling', ['Checks', 'يتحقّق من'], ['Confidence, not learning', 'الثقة، لا التعلّم']),
        ],
        answer: { q1: 'today', q2: 'recall', q3: 'prior', q4: 'feeling' },
        note: T(['Only the first question checks today\'s intention. The others are useful, but they answer different questions.', 'السؤال الأول وحده يتحقّق من هدف اليوم. والأسئلة الأخرى مفيدة، لكنها تجيب عن أسئلة مختلفة.']),
      },
      choices: [
        uch(['Two aligned questions, answered alone', 'سؤالان مطابقان للهدف، يُجاب عنهما فرديًا'], ['Exit Ticket', 'بطاقة الخروج'], 'e1Aligned'),
        uch(['"Any questions?"', '«هل من أسئلة؟»'], ['Ask the class', 'سؤال للصف'], 'e1Questions', { minutes: 0 }),
        uch(['A long quiz on the whole unit', 'اختبار طويل عن الوحدة كلها'], ['Big quiz', 'اختبار شامل'], 'e1Quiz', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('e1Aligned', 'good', ['Twenty-four pieces of evidence', 'أربعة وعشرون دليلًا'], ['In three minutes you know who can explain why the mass stays the same, who still thinks the sugar disappears, and who thinks it melts.', 'في ثلاث دقائق تعرفين من يستطيع أن يفسّر لماذا تبقى الكتلة ثابتة، ومن ما زال يظن أن السكر يختفي، ومن يظن أنه ينصهر.'], [], { xp: 30, discover: 'exit-ticket', setFlag: 'u.evidence' }),
    uout('e1Questions', 'mixed', ['Silence', 'صمت'], ['Nobody asks. It doesn\'t mean nobody has a question.', 'لا أحد يسأل. وهذا لا يعني أنه لا توجد أسئلة.'], [], { xp: 30 }),
    uout('e1Quiz', 'mixed', ['Lots of answers, little focus', 'إجابات كثيرة، وتركيز قليل'], ['Twelve questions. Half the class runs out of time before the one that matters.', 'اثنا عشر سؤالًا. ونصف الصف ينفد وقته قبل السؤال المهم.'], [], { xp: 30 }),
  ],
});

/* ================================================================ E02 */
export const E02: UScenario = scenario({
  code: 'E02', kind: 'scenario', phase: 'extend', cooldown: 3, requires: { notVisited: ['E02'] },
  title: T(['Show What You Learned', 'أظهر ما تعلّمته']),
  takeaway: T(['Completion is not demonstration: ask students to show what they can now do.', 'الإنجاز ليس إظهارًا للتعلّم: اطلبي من الطلاب أن يُظهروا ما يستطيعونه الآن.']),
  discovers: ['show-my-learning'],
  events: [
    {
      id: 'show', kind: 'new-event', on: 'sara', interaction: 'compare',
      line: T(['Two pages handed in.', 'سُلِّمت صفحتان.']),
      ask: T(['Reveal both and compare: which shows more learning?', 'اكشفي الصفحتين وقارني: أيهما تُظهر تعلّمًا أكثر؟']),
      task: {
        cards: [
          card('pageA', ['Page A', 'الصفحة أ'], ['All ten questions done. Three repeat the board\'s sentence word for word.', 'الأسئلة العشرة كلها محلولة. وثلاثة منها تكرّر جملة السبورة حرفيًا.']),
          card('pageB', ['Page B', 'الصفحة ب'], ['Four answers, each with a particle drawing and a "because".', 'أربع إجابات، ولكل منها رسم للجسيمات و«لأن».']),
        ],
        note: T(['Page A shows completion; Page B shows reasoning you can build on. Neither is a grade.', 'الصفحة أ تُظهر الإنجاز، والصفحة ب تُظهر تفكيرًا يمكن البناء عليه. وليست أيٌّ منهما درجةً تُرصَد.']),
      },
      choices: [
        uch(['"Show me one thing you can explain now that you couldn\'t this morning"', '«أرني شيئًا واحدًا تستطيع أن تفسّره الآن ولم تكن تستطيعه هذا الصباح»'], ['Show My Learning', 'أظهر تعلّمي'], 'e2Show'),
        uch(['Count completed questions', 'عُدّي الأسئلة المحلولة'], ['Completion', 'الإنجاز'], 'e2Count', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('e2Show', 'good', ['Learning, shown', 'تعلّم ظاهر'], ['Omar draws sugar particles between water particles and writes "210 g, because nothing left". Sara writes "the sugar is hiding, not gone" and points to the scale.', 'يرسم عمر جسيمات السكر بين جسيمات الماء ويكتب «٢١٠ غ، لأنه لم يخرج شيء». وتكتب سارة «السكر مختبئ، لا مختفٍ» وتشير إلى الميزان.'], [fx('omar', 0, 1), fx('sara', 0, 1)], { xp: 30, discover: 'show-my-learning', setFlag: 'u.evidence', studentDelta: [{ id: 'omar', key: 'confidence', delta: 1 }] }),
    uout('e2Count', 'mixed', ['Ten out of ten, on paper', 'عشرة من عشرة، على الورق'], ['Page A wins. Three of its answers were copied from the board.', 'الصفحة أ تفوز. وثلاث من إجاباتها منسوخة من السبورة.'], [], { xp: 30 }),
  ],
});

/* ================================================================ E03 */
export const E03: UScenario = scenario({
  code: 'E03', kind: 'scenario', phase: 'extend', cooldown: 3, requires: { notVisited: ['E03'] },
  title: T(['Ready for the Exam', 'مستعدون للاختبار']),
  takeaway: T(['Read assessment evidence by topic before you plan revision.', 'اقرئي أدلّة التقييم حسب الموضوع قبل أن تخطّطي للمراجعة.']),
  discovers: ['exam-prep'],
  events: [
    {
      id: 'exam', kind: 'new-event', on: 'laptop', interaction: 'pattern',
      line: T(['The unit test on matter is next week.', 'اختبار وحدة المادة الأسبوع القادم.']),
      ask: T(['Tap the patterns in the practice assessment before you plan revision.', 'اضغطي على الأنماط في الاختبار التجريبي قبل أن تخطّطي للمراجعة.']),
      task: {
        cards: [
          card('t1', ['Particle model', 'نموذج الجسيمات'], ['Strong across the class.', 'قوي لدى الصف كله.']),
          card('t2', ['Dissolving', 'الذوبان'], ['Mostly strong; three students still say the sugar "melts".', 'جيد لدى معظم الطلاب؛ ثلاثة طلاب ما زالوا يقولون إن السكر «ينصهر».']),
          card('t3', ['Conservation of mass', 'حفظ الكتلة'], ['Weak for most of the class.', 'ضعيف لدى معظم الصف.']),
          card('t4', ['Explaining with diagrams', 'التفسير بالرسوم'], ['Slower, but right when finished.', 'أبطأ، لكنه صحيح حين يُنجز.']),
        ],
        patterns: [
          { id: 'strong', label: T(['Secure', 'متمكّن']), cards: ['t1', 't4'] },
          { id: 'few', label: T(['A few students', 'عدد قليل من الطلاب']), cards: ['t2'] },
          { id: 'class', label: T(['Whole-class gap', 'فجوة لدى الصف كله']), cards: ['t3'] },
        ],
        note: T(['One whole-class gap (conservation of mass), one small-group gap (melting vs dissolving), the rest secure.', 'فجوة واحدة لدى الصف كله (حفظ الكتلة)، وفجوة لدى مجموعة صغيرة (التمييز بين الانصهار والذوبان)، والباقي متمكّن.']),
      },
      choices: [
        uch(['Revise conservation of mass with everyone, melting vs dissolving with the three', 'راجعي حفظ الكتلة مع الجميع، والتمييز بين الانصهار والذوبان مع الثلاثة'], ['Exam Prep Assessment', 'تقييم الاستعداد للاختبار'], 'e3Target'),
        uch(['Revise the whole unit evenly', 'راجعي الوحدة كلها بالتساوي'], ['Revise all', 'مراجعة شاملة'], 'e3All', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('e3Target', 'good', ['Revision where the evidence points', 'المراجعة حيث تشير الأدلة'], ['The week goes on conservation of mass, with a weighing test every day; three students get a melting-vs-dissolving catch-up.', 'يُخصَّص الأسبوع لحفظ الكتلة، مع تجربة وزن كل يوم، ويحصل ثلاثة طلاب على دعم تعويضي في التمييز بين الانصهار والذوبان.'], [], { xp: 30, discover: 'exam-prep', setFlag: 'u.usedEvidence' }),
    uout('e3All', 'mixed', ['Everything, a little', 'قليل من كل شيء'], ['Each topic gets a day. Conservation of mass gets the same day as the particle model.', 'لكل موضوع يوم. وحفظ الكتلة يأخذ اليوم نفسه الذي يأخذه نموذج الجسيمات.'], [], { xp: 30, discover: 'exam-prep' }),
  ],
});

/* ================================================================ E04 */
export const E04: UScenario = scenario({
  code: 'E04', kind: 'scenario', phase: 'extend', cooldown: 3, requires: { notVisited: ['E04'] },
  title: T(['The Next Best Step', 'الخطوة التالية الأنسب']),
  takeaway: T(['Route each learner to readiness, reinforcement or enrichment from what they showed today.', 'وجّهي كل متعلّم إلى الاستعداد أو التعزيز أو الإثراء بناءً على ما أظهره اليوم.']),
  discovers: ['pathways'],
  events: [
    {
      id: 'routes', kind: 'new-event', on: 'laptop', interaction: 'match',
      line: T(['What should each student do next?', 'ماذا يفعل كل طالب بعد ذلك؟']),
      ask: T(['Match each piece of evidence to the next step it calls for.', 'طابقي كل دليل مع الخطوة التالية التي يستدعيها.']),
      task: {
        cards: [
          card('ev1', ['Evidence', 'دليل'], ['Explained conservation with particles and applied it to a new case', 'فسّر حفظ الكتلة بالجسيمات وطبّقه على حالة جديدة']),
          card('ev2', ['Evidence', 'دليل'], ['Right with support, not yet on their own', 'يصيب مع الدعم، ولم يصل إلى الحل وحده بعد']),
          card('ev3', ['Evidence', 'دليل'], ['Can\'t draw particles in a liquid yet', 'لا يستطيع بعد أن يرسم الجسيمات في سائل']),
        ],
        targets: [
          card('enrich', ['Next step', 'الخطوة التالية'], ['Enrichment', 'الإثراء']),
          card('reinforce', ['Next step', 'الخطوة التالية'], ['Reinforcement', 'التعزيز']),
          card('ready', ['Next step', 'الخطوة التالية'], ['Readiness: the missing step first', 'الاستعداد: الخطوة الناقصة أولًا']),
        ],
        answer: { ev1: 'enrich', ev2: 'reinforce', ev3: 'ready' },
        note: T(['The route comes from what the student showed, not from who they usually are.', 'المسار يأتي مما أظهره الطالب اليوم، لا من الصورة المعتادة عنه.']),
      },
      choices: [
        uch(['Route each student from today\'s evidence', 'وجّهي كل طالب بناءً على أدلّة اليوم'], ['Pathways', 'المسارات'], 'e4Route'),
        uch(['The same homework for everyone', 'الواجب نفسه للجميع'], ['Same for all', 'الشيء نفسه للجميع'], 'e4Same', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('e4Route', 'good', ['A next step for each', 'خطوة تالية لكل واحد'], ['Ahmed gets a Pathways extension (design a test where mass is not kept), Sara reinforcement, and the students who can\'t yet draw particles start there.', 'يحصل أحمد على إثراء عبر المسارات (صمّم تجربة لا تُحفظ فيها الكتلة)، وسارة على التعزيز، ويبدأ الطلاب الذين لا يستطيعون بعد رسم الجسيمات من هناك.'], [fx('ahmed', 0, 1), fx('sara', 0, 1)], { xp: 30, discover: 'pathways', setFlag: 'u.usedEvidence', closesNeeds: ['ahmed-evidence'], studentDelta: [{ id: 'ahmed', key: 'readiness', delta: 1 }] }),
    uout('e4Same', 'mixed', ['One step for all', 'خطوة واحدة للجميع'], ['Fair and simple. For a third of the class it repeats today; for another third it skips a step.', 'عادل وبسيط. لكنه يكرّر درس اليوم لثلث الصف، ويتخطّى خطوة لازمة لثلث آخر.'], [], { xp: 30 }),
  ],
});

/* ================================================================ E05 (reconverge, always last) */
export const E05: UScenario = scenario({
  code: 'E05', kind: 'scenario', phase: 'extend', reconverge: true, requires: { notVisited: ['E05'] },
  title: T(['Tomorrow\'s Plan', 'خطة الغد']),
  takeaway: T(['Assemble tomorrow from today\'s evidence: the shared misconception, the small group, the stretch.', 'شكّلي خطة الغد من أدلّة اليوم: الفهم الخاطئ المشترك، والمجموعة الصغيرة، والإثراء.']),
  discovers: ['class-progress', 'assign'],
  events: [
    {
      id: 'plan', kind: 'new-event', on: 'laptop', interaction: 'plan',
      line: T(['The lesson is over. Tomorrow starts now.', 'انتهى الدرس. والغد يبدأ الآن.']),
      ask: T(['Place each evidence card in the part of tomorrow\'s plan it belongs to, then decide what the plan covers.', 'ضعي كل بطاقة دليل في الجزء المناسب من خطة الغد، ثم قرّري ما الذي تشمله الخطة.']),
      task: {
        cards: [
          card('c1', ['Evidence', 'دليل'], ['Eleven students think the mass goes down when sugar dissolves', 'أحد عشر طالبًا يظنون أن الكتلة تنقص حين يذوب السكر']),
          card('c2', ['Evidence', 'دليل'], ['Sara: right with support, not yet alone', 'سارة: تصيب مع الدعم، ولم تصل وحدها بعد']),
          card('c3', ['Evidence', 'دليل'], ['Ahmed designed his own weighing test and explained it', 'أحمد صمّم تجربة الوزن الخاصة به وشرحها']),
          card('c4', ['Evidence', 'دليل'], ['The room was noisy during group work', 'كان الصف صاخبًا أثناء العمل الجماعي']),
        ],
        targets: [
          card('opening', ['Plan', 'الخطة'], ['Tomorrow\'s opening', 'افتتاح الغد']),
          card('group', ['Plan', 'الخطة'], ['A small group with you', 'مجموعة صغيرة معكِ']),
          card('stretch', ['Plan', 'الخطة'], ['Extension', 'الإثراء']),
        ],
        answer: { opening: 'c1', group: 'c2', stretch: 'c3' },
        note: T(['Three cards are learning evidence and each has a place. The noise is worth noting, but it doesn\'t decide tomorrow\'s science.', 'ثلاث بطاقات أدلّة تعلّم، ولكل منها مكان. أما الضجيج فيستحق التدوين، لكنه لا يحدّد محتوى درس العلوم غدًا.']),
      },
      choices: [
        uch(['Plan tomorrow from these cards, every one in its place', 'خطّطي للغد من هذه البطاقات، كل واحدة في مكانها'], ['Class Progress', 'تقدّم الصف'], [{ ifFlag: 'u.evidence', outcome: 'e5Plan' }, { outcome: 'e5PlanThin' }]),
        uch(['Assign tomorrow\'s first task to each group from the evidence', 'كلّفي كل مجموعة بمهمة الغد الأولى بناءً على الأدلة'], ['Assign', 'التكليف'], [{ ifFlag: 'u.evidence', outcome: 'e5Assign' }, { outcome: 'e5PlanThin' }]),
        uch(['Plan the whole-class lesson; the individual follow-up can wait', 'خطّطي لدرس الصف كله، والمتابعة الفردية يمكن أن تنتظر'], ['Whole class', 'الصف كله'], 'e5Class', { minutes: 0 }),
        uch(['Follow the scheme of work', 'اتبعي الخطة الدراسية'], ['Scheme of work', 'الخطة الدراسية'], 'e5Scheme', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('e5Plan', 'good', ['Tomorrow, from today', 'الغد، من اليوم'], ['Opening: the weighing test again, before and after, same mass. Small group: Sara and two others. Extension: Ahmed\'s own test, through Pathways. Written in five minutes, from evidence.', 'الافتتاح: تجربة الوزن مرة أخرى، قبل وبعد، والكتلة نفسها. المجموعة الصغيرة: سارة واثنان آخران. الإثراء: تجربة أحمد الخاصة، عبر المسارات. كُتبت في خمس دقائق، من الأدلة.'], [], { xp: 30, discover: 'class-progress', setFlag: 'u.planFromEvidence' }),
    uout('e5Assign', 'good', ['Ready before they arrive', 'جاهزة قبل وصولهم'], ['Each group\'s first task is waiting for them tomorrow, chosen from today\'s evidence, and Sara\'s small group is on the list.', 'المهمة الأولى لكل مجموعة تنتظرها غدًا، مختارة من أدلّة اليوم، ومجموعة سارة الصغيرة في القائمة.'], [], { xp: 30, discover: 'assign', setFlag: 'u.planFromEvidence' }),
    uout('e5PlanThin', 'mixed', ['A plan with little to go on', 'خطة بلا أدلّة كافية'], ['You place the cards, but today gathered little evidence of your own. The plan is a best guess, and the individual follow-up is the part you can\'t fill in.', 'تضعين البطاقات، لكنكِ لم تجمعي اليوم ما يكفي من الأدلة بنفسكِ. الخطة أفضل تخمين ممكن، والمتابعة الفردية هي الجزء الذي لا تستطيعين ملأه.'], [], { xp: 30, setFlag: 'u.planLeftOut' }),
    uout('e5Class', 'mixed', ['The class, not yet the one', 'الصف، لا الطالب بعد'], ['Tomorrow opens well for the whole class. The student who still needs something isn\'t in it yet.', 'يبدأ الغد جيدًا للصف كله. لكن الطالب الذي ما زال يحتاج شيئًا ليس فيه بعد.'], [], { xp: 30, setFlag: 'u.planLeftOut' }),
    uout('e5Scheme', 'mixed', ['The next page', 'الصفحة التالية'], ['Tomorrow is the next lesson in the unit, whatever today showed.', 'الغد هو الدرس التالي في الوحدة، مهما أظهر اليوم.'], [], { xp: 30, setFlag: 'u.planLeftOut' }),
  ],
});

export const EXTEND = [E01, E02, E03, E04, E05];
