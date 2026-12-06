import type { Mission } from '../types';
import { choice, lines, tr } from '../l';

/**
 * Mathematics G7 — The Equation Challenge. Authored in English.
 * Primary source: SIX_SUBJECTS.md §3. Extra detail from MISSION01_STORYBOARD.md:
 * challenge titles, C2/C4 prompts, effective/less-effective lines, recovery
 * hints, C3 whiteboard evidence and the C3 variants A/B.
 */
export const math: Mission = {
  id: 'math',
  grade: 7,
  topic: tr('Solving One-Step Linear Equations', 'حل المعادلات الخطية ذات الخطوة الواحدة'),
  title: tr('The Equation Challenge', 'تحدّي المعادلة'),
  teacher: { id: 'sara', name: tr('Ms. Sara', 'المعلمة سارة'), gender: 'f' },
  intro: lines(
    ["The bell rings. Ms. Sara's Grade 7 students open their devices.", 'يُقرَع الجرس، ويفتح طلبة الصف السابع لدى المعلمة سارة أجهزتهم.'],
    [
      'Some students struggle with inverse operations. Others are ready for greater challenge.',
      'يواجه بعض الطلبة صعوبة في العمليات العكسية، بينما يستعد آخرون لتحدٍّ أكبر.',
    ],
    ['She has ten minutes to prepare them for meaningful learning.', 'أمامها عشر دقائق لتهيئتهم لتعلّم ذي معنى.'],
  ),
  pathways: true,
  challenges: [
    {
      kind: 'mcq',
      id: 'math-c1',
      slot: '0-2',
      title: tr('The Bell Has Rung', 'قُرِع الجرس'),
      prompt: tr('How should Ms. Sara begin?', 'كيف ينبغي للمعلمة سارة أن تبدأ الحصة؟'),
      options: [
        { id: 'a', text: tr('Ask students to log in and complete the assigned activity.', 'مطالبة الطلبة بتسجيل الدخول وإكمال النشاط المُسنَد.') },
        { id: 'b', text: tr('Communicate the learning intention and success criteria using Present Mode.', 'توضيح هدف التعلّم ومعايير النجاح باستخدام وضع العرض.') },
        { id: 'c', text: tr('Ask students to open Pathways and practice independently.', 'مطالبة الطلبة بفتح مسارات ألف والتدرّب بصورة مستقلة.') },
        { id: 'd', text: tr('Begin explaining the steps for solving equations.', 'البدء بشرح خطوات حل المعادلات.') },
      ],
      correct: 'b',
      effective: tr('Students understand the learning purpose and success criteria.', 'يفهم الطلبة الغاية من التعلّم ومعايير النجاح.'),
      lessEffective: tr(
        'Some students may start working without understanding the learning purpose.',
        'قد يبدأ بعض الطلبة العمل دون فهم الغاية من التعلّم.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(
          ['A student asks: “What are we expected to learn today?”', 'يسأل أحد الطلبة: «ما الذي يُتوقع منا أن نتعلمه اليوم؟»'],
          ['Ms. Sara needs to refocus the class before Challenge 2.', 'تحتاج المعلمة سارة إلى إعادة تركيز الصف قبل التحدي الثاني.'],
        ),
        hint: tr('Clarify the learning intention before continuing.', 'توضيح هدف التعلّم قبل المتابعة.'),
        choice: choice(
          ['How does Ms. Sara refocus the class?', 'كيف تعيد المعلمة سارة تركيز الصف؟'],
          [
            [
              'r1',
              true,
              ['Pause and share the learning intention and success criteria in Present Mode.', 'التوقف قليلًا وعرض هدف التعلّم ومعايير النجاح باستخدام وضع العرض.'],
              [
                'The class now knows the goal and what success looks like, so the prerequisite check has a purpose.',
                'أصبح الصف يعرف الهدف وشكل النجاح، فصار للتحقق من المتطلبات السابقة غاية واضحة.',
              ],
            ],
            [
              'r2',
              false,
              ['Keep going; students will pick up the goal from the examples.', 'المتابعة؛ فسيفهم الطلبة الهدف من الأمثلة.'],
              [
                'Some will, but others may practice without knowing what success looks like. A short pause helps everyone.',
                'سيفهمه بعضهم، لكن قد يتدرّب آخرون دون معرفة شكل النجاح. التوقف القصير يفيد الجميع.',
              ],
            ],
          ],
        ),
      },
    },
    {
      kind: 'order',
      id: 'math-c2',
      slot: '2-5',
      title: tr('Build the Learning Sequence', 'ابنِ تسلسل التعلّم'),
      prompt: tr(
        "Ms. Sara wants to check students' understanding of inverse operations before introducing the new concept. Arrange the following cards in the most appropriate sequence.",
        'تريد المعلمة سارة التحقق من فهم الطلبة للعمليات العكسية قبل تقديم المفهوم الجديد. ترتيب البطاقات الآتية في التسلسل الأنسب.',
      ),
      cards: [
        { id: 'discuss', text: tr("Discuss students' reasoning and responses.", 'مناقشة تفكير الطلبة وإجاباتهم.') },
        { id: 'present', text: tr('Present a prerequisite problem using Present Mode.', 'عرض مسألة من المتطلبات السابقة باستخدام وضع العرض.') },
        { id: 'gaps', text: tr('Identify gaps in prerequisite knowledge.', 'تحديد الفجوات في المعرفة السابقة.') },
        { id: 'think', text: tr('Give students time to think and respond.', 'منح الطلبة وقتًا للتفكير والإجابة.') },
      ],
      correctOrder: ['present', 'think', 'discuss', 'gaps'],
      effective: tr(
        'You have collected useful evidence of prerequisite understanding.',
        'جُمعت الآن أدلة مفيدة على فهم الطلبة للمتطلبات السابقة.',
      ),
      lessEffective: tr(
        "The sequence may make it harder to interpret students' understanding.",
        'قد يجعل هذا التسلسل تفسير فهم الطلبة أكثر صعوبة.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ["Answers arrive all at once. Some students haven't had time to think.", 'تصل الإجابات دفعة واحدة، ولم يحظَ بعض الطلبة بوقت للتفكير.'],
          ['The evidence is incomplete and hard to read.', 'الأدلة ناقصة ويصعب تفسيرها.'],
        ),
        hint: tr('Present, think and respond, discuss, then identify gaps.', 'العرض، ثم منح الطلبة وقتًا للتفكير والإجابة، ثم المناقشة، ثم تحديد الفجوات.'),
      },
    },
    {
      kind: 'dropdown',
      id: 'math-c3',
      slot: '5-7',
      title: tr('Uncover the Misconception', 'اكشف المفهوم الخاطئ'),
      evidence: tr(
        'The classroom whiteboard displays x + 5 = 12. A student says the answer is 17. Another says 7 but cannot explain why.',
        'تعرض السبورة في الصف المعادلة x + 5 = 12. يقول أحد الطلبة إن الإجابة 17، ويقول آخر إنها 7 لكنه لا يستطيع تفسير السبب.',
      ),
      prompt: tr(
        'Several students provide incorrect answers; others answer correctly but cannot explain their reasoning.',
        'يقدّم عدد من الطلبة إجابات غير صحيحة، بينما يجيب آخرون إجابات صحيحة لكنهم لا يستطيعون تفسير طريقة تفكيرهم.',
      ),
      template: tr('Ms. Sara should use {1} to encourage students to {2}.', 'ينبغي للمعلمة سارة استخدام {1} لتشجيع الطلبة على {2}.'),
      slots: [
        {
          options: [
            { id: 'tq', text: tr('Targeted questioning', 'الأسئلة الموجّهة') },
            { id: 'ip', text: tr('Independent practice', 'التدرّب المستقل') },
            { id: 'dc', text: tr('Direct correction', 'التصحيح المباشر') },
          ],
          correct: 'tq',
        },
        {
          options: [
            { id: 'mem', text: tr('Memorize the correct answer', 'حفظ الإجابة الصحيحة') },
            { id: 'explain', text: tr('Explain their mathematical reasoning', 'تفسير تفكيرهم الرياضي') },
            { id: 'more', text: tr('Complete more questions', 'حل مزيد من الأسئلة') },
          ],
          correct: 'explain',
        },
      ],
      effective: tr('Students explain their thinking, helping reveal the misconception.', 'يفسّر الطلبة تفكيرهم، مما يساعد على كشف المفهوم الخاطئ.'),
      lessEffective: tr('Correcting an answer alone may hide the misconception.', 'قد يؤدي تصحيح الإجابة وحده إلى إخفاء المفهوم الخاطئ.'),
      recovery: {
        task: 'choose',
        scene: lines(['The student who said 17 looks down. The one who said 7 shrugs.', 'يُطرق الطالب الذي قال 17 رأسه، ويهز الطالب الذي قال 7 كتفيه.']),
        hint: tr('Ask students to explain the reasoning behind their answers.', 'مطالبة الطلبة بتفسير طريقة التفكير وراء إجاباتهم.'),
        choice: choice(
          ['What does Ms. Sara ask?', 'ماذا تسأل المعلمة سارة؟'],
          [
            [
              'q1',
              true,
              ['“How did you get your answer? Walk us through it.”', '«كيف توصّلت إلى إجابتك؟ اشرح لنا خطواتك».'],
              [
                'Both students explain their steps, and the class can see exactly where the thinking split.',
                'يشرح الطالبان خطواتهما، فيرى الصف بوضوح أين اختلف التفكير.',
              ],
            ],
            [
              'q2',
              false,
              ["“The answer is 7. Let's check the next one.”", '«الإجابة 7. لننتقل إلى المسألة التالية».'],
              [
                'The answer is right, but the reason behind 17 stays hidden. Asking how reveals what to address.',
                'الإجابة صحيحة، لكن سبب الإجابة 17 يبقى خفيًا. السؤال عن الطريقة يكشف ما يحتاج إلى معالجة.',
              ],
            ],
          ],
        ),
        variants: [
          {
            id: 'A',
            when: 'Storyboard variant A: a student adds rather than subtracts 5 (operation misconception).',
            scene: [tr('“I added 5 instead of subtracting 5.”', '«أضفتُ 5 بدلًا من أن أطرح 5».')],
            choice: choice(
              ['Use targeted questioning to uncover the misconception. What does Ms. Sara ask?', 'استخدام الأسئلة الموجّهة لكشف المفهوم الخاطئ: ماذا تسأل المعلمة سارة؟'],
              [
                [
                  'a1',
                  true,
                  ['“What is happening to x in x + 5? How can we undo it?”', '«ماذا يحدث لـ x في x + 5؟ وكيف نتراجع عن ذلك؟»'],
                  [
                    'The question points to the inverse operation. The student sees that undoing +5 means subtracting 5.',
                    'يوجّه السؤال الانتباه إلى العملية العكسية، فيدرك الطالب أن التراجع عن إضافة 5 يعني طرح 5.',
                  ],
                ],
                [
                  'a2',
                  false,
                  ['“Remember: always subtract. Try again.”', '«تذكّر: اطرح دائمًا. حاول مرة أخرى».'],
                  [
                    'A rule may fix this answer, but not the idea behind it. A question about undoing +5 builds the inverse-operation idea.',
                    'قد تصحّح القاعدة هذه الإجابة، لكنها لا تعالج الفكرة وراءها. السؤال عن التراجع عن إضافة 5 يبني مفهوم العملية العكسية.',
                  ],
                ],
              ],
            ),
          },
          {
            id: 'B',
            when: 'Storyboard variant B: a student answers 7 correctly but cannot justify it.',
            scene: lines(['The student who said 7 shrugs: “It just is.”', 'يهز الطالب الذي قال 7 كتفيه: «هكذا فحسب».']),
            choice: choice(
              ['How does Ms. Sara help the student justify the answer?', 'كيف تساعد المعلمة سارة الطالب على تبرير إجابته؟'],
              [
                [
                  'b1',
                  true,
                  ['“Why do we subtract 5 from both sides, and not just one?”', '«لماذا نطرح 5 من الطرفين، لا من طرف واحد فقط؟»'],
                  [
                    'Explaining that both sides must stay equal turns a correct answer into reasoning the class can use.',
                    'تفسير ضرورة بقاء الطرفين متساويين يحوّل الإجابة الصحيحة إلى تفكير يستفيد منه الصف.',
                  ],
                ],
                [
                  'b2',
                  false,
                  ['“Well done! Next problem.”', '«أحسنت! المسألة التالية».'],
                  [
                    'Praise motivates, but the reasoning stays hidden. Asking why both sides change makes it visible.',
                    'الثناء محفّز، لكن التفكير يبقى خفيًا. السؤال عن سبب تغيير الطرفين معًا يُظهره.',
                  ],
                ],
              ],
            ),
          },
        ],
      },
    },
    {
      kind: 'match',
      id: 'math-c4',
      slot: '7-10',
      title: tr('Every Student Matters', 'كل طالب مهم'),
      prompt: tr(
        'Based on the classroom discussion, Ms. Sara identifies three groups of students. Match each group with the most appropriate instructional response.',
        'بناءً على النقاش الصفي، تحدّد المعلمة سارة ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة التعليمية الأنسب.',
      ),
      groups: [
        { id: 'inverse', text: tr('Struggling with inverse operations', 'طلبة يواجهون صعوبة في العمليات العكسية') },
        { id: 'core', text: tr('Expected prerequisite understanding', 'طلبة يمتلكون الفهم المتوقع للمتطلبات السابقة') },
        { id: 'stretch', text: tr('Ready for greater challenge', 'طلبة مستعدون لتحدٍّ أكبر') },
      ],
      responses: [
        { id: 'pw-prereq', text: tr('Targeted prerequisite practice through Alef Pathways', 'تدريب مستهدف على المتطلبات السابقة عبر مسارات ألف') },
        { id: 'ncle', text: tr('Planned NCLE activity', 'النشاط المخطط له على منصة ألف') },
        { id: 'pw-enrich', text: tr('Challenging enrichment activities through Alef Pathways', 'أنشطة إثرائية متقدمة عبر مسارات ألف') },
      ],
      pairs: { inverse: 'pw-prereq', core: 'ncle', stretch: 'pw-enrich' },
      effective: tr(
        'You have planned support, core learning, and enrichment based on readiness.',
        'اكتملت الآن خطة للدعم والتعلّم الأساسي والإثراء وفق مستوى الاستعداد.',
      ),
      lessEffective: tr(
        'The planned response may not fully address different learning needs.',
        'قد لا تلبي الاستجابة المخطط لها احتياجات التعلّم المختلفة بصورة كاملة.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ['Ms. Sara looks again at the whiteboard evidence.', 'تعود المعلمة سارة إلى الأدلة على السبورة.'],
          ['The highlighted groups need a response that fits what they showed.', 'تحتاج المجموعات المظلّلة إلى استجابة تناسب ما أظهرته.'],
        ),
        hint: tr(
          "Match prerequisite support, core learning, and enrichment to students' demonstrated readiness while maintaining the intended learning outcome.",
          'مطابقة دعم المتطلبات السابقة والتعلّم الأساسي والإثراء مع مستوى الاستعداد الذي أظهره الطلبة، مع الحفاظ على نتاج التعلّم المقصود.',
        ),
      },
    },
  ],
  branches: [
    {
      id: 'math-b1',
      draft: true,
      text: tr('A student adds instead of subtracting when solving an equation.', 'يجمع أحد الطلبة بدلًا من أن يطرح عند حل معادلة.'),
      scene: lines(['A mini-whiteboard reads: x + 3 = 10, so x = 13.', 'على إحدى السبورات الصغيرة: س + 3 = 10، إذن س = 13.']),
      choice: choice(
        ['How does Ms. Sara respond?', 'كيف تستجيب المعلمة سارة؟'],
        [
          [
            'o1',
            true,
            ['Ask the student to substitute 13 back into the equation and check.', 'تطلب من الطالب التعويض بالعدد 13 في المعادلة والتحقق.'],
            [
              'Checking shows 13 + 3 is not 10. The student finds the error and sees why the inverse operation matters.',
              'يُظهر التحقق أن 13 + 3 لا يساوي 10؛ فيكتشف الطالب الخطأ ويدرك أهمية العملية العكسية.',
            ],
          ],
          [
            'o2',
            false,
            ["Write the steps on the student's board.", 'تكتب الخطوات على سبورة الطالب.'],
            [
              'Modeling helps, but the student may copy without seeing the error. Checking by substitution builds understanding.',
              'النمذجة مفيدة، لكن الطالب قد ينسخ دون أن يرى الخطأ. التحقق بالتعويض يبني الفهم.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'math-b2',
      draft: true,
      text: tr('A student answers correctly but cannot explain the reasoning.', 'يجيب أحد الطلبة إجابة صحيحة، لكنه لا يستطيع تفسير طريقة تفكيره.'),
      scene: lines(['A student calls out: “x = 7. I just knew it.”', 'يقول أحد الطلبة: «س = 7. عرفتُ ذلك فحسب».']),
      choice: choice(
        ['What does Ms. Sara do?', 'ماذا تفعل المعلمة سارة؟'],
        [
          [
            'o1',
            true,
            ['Ask the student to explain the answer to a partner, step by step.', 'تطلب من الطالب شرح إجابته لزميله خطوة بخطوة.'],
            [
              'Talking it through helps the student put the reasoning into words, and the partner learns too.',
              'الشرح بصوت مسموع يساعد الطالب على صياغة تفكيره بالكلمات، ويتعلم زميله أيضًا.',
            ],
          ],
          [
            'o2',
            false,
            ['Move on, since the answer is right.', 'تنتقل إلى ما بعده، فالإجابة صحيحة.'],
            [
              'The answer is right, but reasoning is what transfers to new equations. A short explanation makes it secure.',
              'الإجابة صحيحة، لكن التفكير هو ما ينتقل إلى معادلات جديدة. الشرح القصير يرسّخه.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'math-b3',
      draft: true,
      text: tr(
        'Students believe the equal sign indicates where to write the answer.',
        'يعتقد الطلبة أن علامة المساواة تشير إلى المكان الذي تُكتب فيه الإجابة.',
      ),
      scene: lines([
        'A student frowns at 12 = x + 5: “But the answer goes after the equal sign!”',
        'يتأمل أحد الطلبة 12 = س + 5 مستغربًا: «لكن الإجابة تُكتب بعد علامة المساواة!»',
      ]),
      choice: choice(
        ['How does Ms. Sara respond?', 'كيف تستجيب المعلمة سارة؟'],
        [
          [
            'o1',
            true,
            ['Use a balance model: both sides must weigh the same.', 'تستخدم نموذج الميزان: يجب أن يتساوى الطرفان.'],
            [
              'The balance shows the equal sign means “the same as”, so the equation works in either direction.',
              'يُظهر الميزان أن علامة المساواة تعني «يساوي»، فتصح المعادلة في الاتجاهين.',
            ],
          ],
          [
            'o2',
            false,
            ['Tell students to always write x first.', 'تطلب من الطلبة كتابة س أولًا دائمًا.'],
            [
              'A layout rule avoids the confusion for now, but the idea of equality stays unclear. A balance model builds it.',
              'قاعدة الكتابة تتجنب الالتباس مؤقتًا، لكن مفهوم المساواة يبقى غامضًا. نموذج الميزان يبنيه.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'math-b4',
      draft: true,
      text: tr('Advanced students unlock more complex equations.', 'يفتح الطلبة المتقدمون معادلات أكثر تعقيدًا.'),
      scene: lines(['A group finishes quickly: “Can we try harder ones?”', 'تنهي إحدى المجموعات بسرعة: «هل يمكننا تجربة مسائل أصعب؟»']),
      choice: choice(
        ['What does Ms. Sara plan for them?', 'ماذا تخطط لهم المعلمة سارة؟'],
        [
          [
            'o1',
            true,
            ['Equations like 3x + 5 = 20, justifying each step.', 'معادلات مثل 3س + 5 = 20، مع تبرير كل خطوة.'],
            [
              'Two-step equations stretch them while keeping the focus on reasoning, not speed.',
              'المعادلات ذات الخطوتين تمثّل تحديًا لهم، مع إبقاء التركيز على التفكير لا السرعة.',
            ],
          ],
          [
            'o2',
            false,
            ['More one-step equations, solved faster.', 'مزيد من المعادلات ذات الخطوة الواحدة لحلها بسرعة أكبر.'],
            [
              'Speed practice keeps them busy, but a new challenge grows their reasoning further.',
              'التدرّب على السرعة يُبقيهم منشغلين، لكن التحدي الجديد ينمّي تفكيرهم أكثر.',
            ],
          ],
        ],
      ),
    },
  ],
  achievement: tr('Mathematical Thinking Facilitator', 'ميسّر التفكير الرياضي'),
};
