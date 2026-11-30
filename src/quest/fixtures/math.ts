/**
 * DEV FIXTURE: Mathematics, copied from docs/quest/source (SIX_SUBJECTS.md §3 and
 * MISSION01_STORYBOARD.md) so the engine and UI can be built before Hessa's
 * mission files land (branch quest-content). Arabic here is a placeholder
 * translation (needsNativeReview); recovery scenes and branch choices are
 * team drafts. The real content replaces this file's use automatically.
 */
import type { L, Mission } from '../data/types';

const l = (en: string, ar: string, review = true): L => ({ en, ar, ...(review ? { needsNativeReview: true } : {}) });

export const MATH_FIXTURE: Mission = {
  id: 'math',
  grade: 7,
  topic: l('Solving One-Step Linear Equations', 'حلّ المعادلات الخطية بخطوة واحدة'),
  title: l('The Equation Challenge', 'تحدّي المعادلات'),
  teacher: { id: 'sara', name: l('Ms. Sara', 'المعلمة سارة'), gender: 'f' },
  intro: [
    l('Ms. Sara knows some students struggle with inverse operations, others demonstrate expected prerequisite understanding, and others are ready for greater challenge.',
      'تعرف المعلمة سارة أن بعض الطلبة يواجهون صعوبة في العمليات العكسية، وأن آخرين يُظهرون الفهم المتوقّع للمتطلبات السابقة، وأن غيرهم مستعدون لتحدٍّ أكبر.'),
    l('She has ten minutes to prepare them for meaningful learning.', 'أمامها عشر دقائق لتهيئتهم لتعلّم ذي معنى.'),
  ],
  pathways: true,
  challenges: [
    {
      kind: 'mcq', id: 'c1', slot: '0-2',
      title: l('The Bell Has Rung', 'رنّ الجرس'),
      prompt: l('How should Ms. Sara begin?', 'كيف ينبغي للمعلمة سارة أن تبدأ؟'),
      options: [
        { id: 'a', text: l('Ask students to log in and complete the assigned activity.', 'مطالبة الطلبة بتسجيل الدخول وإكمال النشاط المكلَّفين به.') },
        { id: 'b', text: l('Communicate the learning intention and success criteria using Present Mode.', 'توضيح هدف التعلّم ومعايير النجاح باستخدام وضع العرض.') },
        { id: 'c', text: l('Ask students to open Pathways and practice independently.', 'مطالبة الطلبة بفتح المسارات والتدرّب بصورة مستقلة.') },
        { id: 'd', text: l('Begin explaining the steps for solving equations.', 'البدء بشرح خطوات حلّ المعادلات.') },
      ],
      correct: 'b',
      effective: l('Students understand the learning purpose and success criteria.', 'يفهم الطلبة هدف التعلّم ومعايير النجاح.'),
      lessEffective: l('Some students may start working without understanding the learning purpose.', 'قد يبدأ بعض الطلبة العمل دون فهم هدف التعلّم.'),
      recovery: {
        scene: [
          l('A student looks up: "Miss, what are we supposed to learn today?"', 'يرفع أحد الطلبة رأسه: «يا أستاذة، ماذا يُفترض أن نتعلّم اليوم؟»'),
          l('Ms. Sara pauses to refocus the class.', 'تتوقّف المعلمة سارة لتعيد تركيز الصف.'),
        ],
        task: 'choose',
        hint: l('Clarify the learning intention before continuing.', 'وضّحي هدف التعلّم قبل المتابعة.'),
      },
    },
    {
      kind: 'order', id: 'c2', slot: '2-5',
      title: l('Build the Learning Sequence', 'ابني تسلسل التعلّم'),
      prompt: l("Ms. Sara wants to check students' understanding of inverse operations before introducing the new concept. Arrange the following cards in the most appropriate sequence.",
        'تريد المعلمة سارة التحقّق من فهم الطلبة للعمليات العكسية قبل تقديم المفهوم الجديد. رتّبي البطاقات الآتية في التسلسل الأنسب.'),
      cards: [
        { id: 'discuss', text: l("Discuss students' reasoning and responses.", 'مناقشة استدلال الطلبة وإجاباتهم.') },
        { id: 'present', text: l('Present a prerequisite problem using Present Mode.', 'عرض مسألة من المتطلبات السابقة باستخدام وضع العرض.') },
        { id: 'gaps', text: l('Identify gaps in prerequisite knowledge.', 'تحديد الفجوات في المعرفة السابقة.') },
        { id: 'think', text: l('Give students time to think and respond.', 'منح الطلبة وقتًا للتفكير والإجابة.') },
      ],
      correctOrder: ['present', 'think', 'discuss', 'gaps'],
      effective: l('You have collected useful evidence of prerequisite understanding.', 'جمعتِ أدلة مفيدة على فهم المتطلبات السابقة.'),
      lessEffective: l("The sequence may make it harder to interpret students' understanding.", 'قد يصعّب هذا التسلسل تفسير فهم الطلبة.'),
      recovery: {
        scene: [
          l('The evidence on the board is incomplete: some answers, no reasoning.', 'الأدلة على السبورة ناقصة: بعض الإجابات بلا استدلال.'),
        ],
        task: 'reattempt',
        hint: l('Present, think and respond, discuss, then identify gaps.', 'اعرضي، ثم فكّروا وأجيبوا، ثم ناقشوا، ثم حدّدي الفجوات.'),
      },
    },
    {
      kind: 'dropdown', id: 'c3', slot: '5-7',
      title: l('Uncover the Misconception', 'اكشفي التصوّر الخاطئ'),
      prompt: l('Several students provide incorrect answers; others answer correctly but cannot explain their reasoning.',
        'يقدّم عدد من الطلبة إجابات غير صحيحة، ويجيب آخرون إجابة صحيحة لكنهم لا يستطيعون شرح استدلالهم.'),
      template: l('Ms. Sara should use {1} to encourage students to {2}.', 'ينبغي للمعلمة سارة استخدام {1} لتشجيع الطلبة على {2}.'),
      slots: [
        { options: [
          { id: 'tq', text: l('Targeted questioning', 'الأسئلة الموجّهة') },
          { id: 'ip', text: l('Independent practice', 'التدريب المستقل') },
          { id: 'dc', text: l('Direct correction', 'التصحيح المباشر') },
        ], correct: 'tq' },
        { options: [
          { id: 'mem', text: l('Memorize the correct answer', 'حفظ الإجابة الصحيحة') },
          { id: 'exp', text: l('Explain their mathematical reasoning', 'شرح استدلالهم الرياضي') },
          { id: 'more', text: l('Complete more questions', 'حلّ مزيد من الأسئلة') },
        ], correct: 'exp' },
      ],
      effective: l('Students explain their thinking, helping reveal the misconception.', 'يشرح الطلبة تفكيرهم، فيساعد ذلك على كشف التصوّر الخاطئ.'),
      lessEffective: l('Correcting an answer alone may hide the misconception.', 'قد يُخفي تصحيح الإجابة وحده التصوّر الخاطئ.'),
      recovery: {
        scene: [
          l('A student writes x = 17 again and shrugs: "I added 5."', 'يكتب أحد الطلبة x = 17 مرة أخرى ويهزّ كتفيه: «جمعتُ 5».'),
        ],
        task: 'reattempt',
        hint: l('Ask students to explain the reasoning behind their answers.', 'اطلبي من الطلبة شرح الاستدلال وراء إجاباتهم.'),
      },
    },
    {
      kind: 'match', id: 'c4', slot: '7-10',
      title: l('Every Student Matters', 'كل طالب مهم'),
      prompt: l('Based on the classroom discussion, Ms. Sara identifies three groups of students. Match each group with the most appropriate instructional response.',
        'بناءً على النقاش الصفي، تحدّد المعلمة سارة ثلاث مجموعات من الطلبة. طابقي كل مجموعة مع الاستجابة التعليمية الأنسب.'),
      groups: [
        { id: 'g1', text: l('Struggling with inverse operations', 'يواجهون صعوبة في العمليات العكسية') },
        { id: 'g2', text: l('Expected prerequisite understanding', 'فهم متوقّع للمتطلبات السابقة') },
        { id: 'g3', text: l('Ready for greater challenge', 'مستعدون لتحدٍّ أكبر') },
      ],
      responses: [
        { id: 'r1', text: l('Targeted prerequisite practice through Alef Pathways', 'تدريب مستهدف على المتطلبات السابقة عبر مسارات ألف') },
        { id: 'r2', text: l('Planned NCLE activity', 'نشاط NCLE المخطّط له') },
        { id: 'r3', text: l('Challenging enrichment activities through Alef Pathways', 'أنشطة إثرائية متحدّية عبر مسارات ألف') },
      ],
      pairs: { g1: 'r1', g2: 'r2', g3: 'r3' },
      effective: l('You have planned support, core learning, and enrichment based on readiness.', 'خطّطتِ للدعم والتعلّم الأساسي والإثراء وفق الاستعداد.'),
      lessEffective: l('The planned response may not fully address different learning needs.', 'قد لا تلبّي الاستجابة المخطّطة احتياجات التعلّم المختلفة تلبية كاملة.'),
      recovery: {
        scene: [l('Two groups look at their plan and frown: it does not fit what they showed.', 'تنظر مجموعتان إلى خطتهما بحيرة: لا تناسب ما أظهرتاه.')],
        task: 'reattempt',
        hint: l("Match prerequisite support, core learning, and enrichment to students' demonstrated readiness while maintaining the intended learning outcome.",
          'طابقي الدعم المسبق والتعلّم الأساسي والإثراء مع استعداد الطلبة الظاهر، مع الحفاظ على نتاج التعلّم المقصود.'),
      },
    },
  ],
  branches: [
    {
      id: 'math-b1', draft: true,
      text: l('A student adds instead of subtracting when solving an equation.', 'يجمع أحد الطلبة بدلًا من الطرح عند حلّ معادلة.'),
      scene: [l('On a mini whiteboard: x + 5 = 12, x = 17.', 'على سبورة صغيرة: x + 5 = 12، x = 17.')],
      choice: {
        prompt: l('What do you ask?', 'ماذا تسألين؟'),
        options: [
          { id: 'o1', text: l('"What did you do to both sides, and why?"', '«ماذا فعلتَ بالطرفين، ولماذا؟»'), effective: true, feedback: l('He notices he added 5 instead of subtracting it.', 'يلاحظ أنه جمع 5 بدلًا من طرحها.') },
          { id: 'o2', text: l('"The answer is 7. Fix it."', '«الإجابة 7. صحّحها.»'), effective: false, feedback: l('He changes the number but not his method.', 'يغيّر العدد لكن لا يغيّر طريقته.') },
        ],
      },
    },
    {
      id: 'math-b2', draft: true,
      text: l('A student answers correctly but cannot explain the reasoning.', 'يجيب أحد الطلبة إجابة صحيحة لكنه لا يستطيع شرح استدلاله.'),
      scene: [l('"It\'s 7… I just know it is."', '«إنها 7… أعرف ذلك فحسب.»')],
      choice: {
        prompt: l('What do you ask?', 'ماذا تسألين؟'),
        options: [
          { id: 'o1', text: l('"Why does subtracting 5 from both sides keep it equal?"', '«لماذا يبقى الطرفان متساويين عند طرح 5 منهما؟»'), effective: true, feedback: l('She connects the answer to keeping the balance.', 'تربط الإجابة بالحفاظ على التوازن.') },
          { id: 'o2', text: l('"Good, next question."', '«أحسنت، السؤال التالي.»'), effective: false, feedback: l('The reasoning stays hidden.', 'يبقى الاستدلال خفيًّا.') },
        ],
      },
    },
    {
      id: 'math-b3', draft: true,
      text: l('Students believe the equal sign indicates where to write the answer.', 'يعتقد الطلبة أن علامة المساواة تدلّ على مكان كتابة الإجابة.'),
      scene: [l('"The equals sign means: the answer goes here."', '«علامة المساواة تعني: الإجابة تُكتب هنا.»')],
      choice: {
        prompt: l('How do you respond?', 'كيف تستجيبين؟'),
        options: [
          { id: 'o1', text: l('Show a balance: both sides must stay the same.', 'أعرض ميزانًا: يجب أن يبقى الطرفان متساويين.'), effective: true, feedback: l('The class sees "=" as balance, not a signal.', 'يرى الصف «=» توازنًا لا إشارة.') },
          { id: 'o2', text: l('Move on to the next equation.', 'الانتقال إلى المعادلة التالية.'), effective: false, feedback: l('The idea comes back in the next problem.', 'تعود الفكرة في المسألة التالية.') },
        ],
      },
    },
    {
      id: 'math-b4', draft: true,
      text: l('Advanced students unlock more complex equations.', 'يفتح الطلبة المتقدمون معادلات أكثر تعقيدًا.'),
      scene: [l('Three students finish early: "Can we try harder ones?"', 'ينهي ثلاثة طلبة مبكرًا: «هل يمكننا تجربة معادلات أصعب؟»')],
      choice: {
        prompt: l('What do you offer?', 'ماذا تقدّمين؟'),
        options: [
          { id: 'o1', text: l('Two-step equations that keep the same idea of balance.', 'معادلات بخطوتين تحافظ على فكرة التوازن نفسها.'), effective: true, feedback: l('They stretch while staying on today\'s goal.', 'يتوسّعون مع البقاء على هدف اليوم.') },
          { id: 'o2', text: l('A worksheet on a new topic.', 'ورقة عمل في موضوع جديد.'), effective: false, feedback: l('They drift away from the lesson\'s purpose.', 'يبتعدون عن هدف الدرس.') },
        ],
      },
    },
  ],
  achievement: l('Mathematical Thinking Facilitator', 'ميسّر التفكير الرياضي'),
};
