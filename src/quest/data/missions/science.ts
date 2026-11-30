import type { Mission } from '../types';
import { choice, draft, lines, tr } from '../l';

/** Science G8 — The Mystery of Motion. Authored in English (SIX_SUBJECTS.md §1). */
export const science: Mission = {
  id: 'science',
  grade: 8,
  topic: tr("Newton's First Law of Motion", 'قانون نيوتن الأول للحركة'),
  title: tr('The Mystery of Motion', 'لغز الحركة'),
  teacher: { id: 'omar', name: tr('Mr. Omar', 'المعلم عمر'), gender: 'm' },
  intro: lines(
    [
      'Mr. Omar enters his classroom carrying a toy car with an object placed on top.',
      'يدخل المعلم عمر صفّه حاملًا سيارة لعبة وُضع فوقها جسم صغير.',
    ],
    [
      'Some students think a moving object needs a constant push. Others already understand forces well.',
      'يعتقد بعض الطلبة أن الجسم المتحرك يحتاج إلى دفع مستمر، بينما يفهم آخرون القوى والحركة فهمًا جيدًا.',
    ],
    [
      'Ten minutes to set the purpose, activate knowledge and uncover misconceptions.',
      'أمامه عشر دقائق لتحديد الهدف، وتنشيط المعرفة السابقة، والكشف عن المفاهيم الخاطئة.',
    ],
  ),
  pathways: true,
  challenges: [
    {
      kind: 'mcq',
      id: 'sci-c1',
      slot: '0-2',
      title: draft('The Bell Has Rung', 'قُرِع الجرس'),
      prompt: tr('How should Mr. Omar begin?', 'كيف ينبغي للمعلم عمر أن يبدأ الحصة؟'),
      options: [
        { id: 'a', text: tr("Display Newton's First Law and ask students to memorize it.", 'عرض قانون نيوتن الأول ومطالبة الطلبة بحفظه.') },
        {
          id: 'b',
          text: tr(
            'Use Present Mode to communicate the learning intention and success criteria, introducing a real-life situation involving motion.',
            'استخدام وضع العرض لتوضيح هدف التعلّم ومعايير النجاح، مع تقديم موقف حياتي يتضمن الحركة.',
          ),
        },
        { id: 'c', text: tr('Ask students to complete the Exit Ticket.', 'مطالبة الطلبة بإكمال بطاقة الخروج.') },
        { id: 'd', text: tr('Ask all students to begin independent Pathways practice.', 'مطالبة جميع الطلبة بالبدء بالتدرّب المستقل على مسارات ألف.') },
      ],
      correct: 'b',
      effective: draft(
        'Students know what they will learn and how they will show it. The toy car now has a purpose.',
        'يعرف الطلبة ما سيتعلمونه وكيف سيُظهرون تعلّمهم، وأصبح لعرض السيارة اللعبة هدف واضح.',
      ),
      lessEffective: draft(
        'Some students may start without knowing the purpose. Sharing the learning intention first gives the demonstration meaning.',
        'قد يبدأ بعض الطلبة دون معرفة الهدف. مشاركة هدف التعلّم أولًا تمنح العرض العملي معناه.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(
          ['A student raises a hand: “What are we supposed to learn today?”', 'يرفع أحد الطلبة يده: «ما الذي يُفترض أن نتعلمه اليوم؟»'],
          ['Mr. Omar pauses. There is still time to refocus the class.', 'يتوقف المعلم عمر قليلًا؛ فما زال هناك وقت لإعادة تركيز الصف.'],
        ),
        choice: choice(
          ['How does Mr. Omar refocus the class?', 'كيف يعيد المعلم عمر تركيز الصف؟'],
          [
            [
              'r1',
              true,
              ['Pause and share the learning intention and success criteria in Present Mode.', 'التوقف قليلًا وعرض هدف التعلّم ومعايير النجاح باستخدام وضع العرض.'],
              [
                'The class now knows the goal. Clarifying purpose before the demonstration helps every student watch with intent.',
                'أصبح الصف يعرف الهدف. توضيح الغاية قبل العرض العملي يساعد كل طالب على المتابعة بتركيز.',
              ],
            ],
            [
              'r2',
              false,
              ['Carry on; the purpose will become clear during the lesson.', 'المتابعة؛ فالهدف سيتضح خلال الحصة.'],
              [
                'It may become clear later, but students who start without a goal often miss what to notice. A short pause helps.',
                'قد يتضح الهدف لاحقًا، لكن من يبدأ دون هدف قد لا يعرف ما ينبغي ملاحظته. التوقف القصير يساعد.',
              ],
            ],
          ],
        ),
      },
    },
    {
      kind: 'order',
      id: 'sci-c2',
      slot: '2-5',
      title: draft('Build the Learning Sequence', 'ابنِ تسلسل التعلّم'),
      prompt: tr(
        'Mr. Omar will push the toy car and suddenly stop it. Arrange the actions.',
        'سيدفع المعلم عمر السيارة اللعبة ثم يوقفها فجأة. ترتيب الإجراءات.',
      ),
      cards: [
        { id: 'explain', text: tr('Ask students to explain what happened.', 'مطالبة الطلبة بتفسير ما حدث.') },
        { id: 'setup', text: tr('Present the toy car demonstration setup.', 'عرض تجهيزات تجربة السيارة اللعبة.') },
        { id: 'demo', text: tr('Conduct the demonstration.', 'تنفيذ العرض العملي.') },
        { id: 'predict', text: tr('Ask students to predict what will happen.', 'مطالبة الطلبة بالتنبؤ بما سيحدث.') },
      ],
      correctOrder: ['setup', 'predict', 'demo', 'explain'],
      effective: draft(
        "Predictions came before the demonstration, so students' explanations reveal what they really think about motion.",
        'جاءت التنبؤات قبل العرض العملي، فكشفت تفسيرات الطلبة ما يعتقدونه فعلًا عن الحركة.',
      ),
      lessEffective: draft(
        'In this order the evidence is harder to read: without a prediction first, it is unclear what students expected.',
        'بهذا الترتيب يصعب تفسير الأدلة؛ فمن دون تنبؤ مسبق لا يتضح ما كان الطلبة يتوقعونه.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ['Students watch the car stop. A few shrug: “So what?”', 'يشاهد الطلبة السيارة تتوقف، ويهزّ بعضهم كتفيه: «وماذا في ذلك؟»'],
          ['Without a prediction to test, the evidence is incomplete.', 'من دون تنبؤ يُختبَر، تبقى الأدلة ناقصة.'],
        ),
        hint: draft('Set up, predict, demonstrate, then ask for explanations.', 'التجهيز، ثم التنبؤ، ثم العرض، ثم طلب التفسير.'),
      },
    },
    {
      kind: 'dropdown',
      id: 'sci-c3',
      slot: '5-7',
      title: draft('Uncover the Misconception', 'اكشف المفهوم الخاطئ'),
      prompt: tr(
        'A student says: “The object moved forward because the stopping car pushed it forward.”',
        'يقول أحد الطلبة: «تحرّك الجسم إلى الأمام لأن السيارة عندما توقفت دفعته إلى الأمام».',
      ),
      template: tr(
        'Mr. Omar should use {1} to help students recognize that {2}.',
        'ينبغي للمعلم عمر استخدام {1} لمساعدة الطلبة على إدراك أن {2}.',
      ),
      slots: [
        {
          options: [
            { id: 'tq', text: tr('Targeted questioning', 'الأسئلة الموجّهة') },
            { id: 'mem', text: tr('Memorization', 'الحفظ') },
            { id: 'dc', text: tr('Direct correction without discussion', 'التصحيح المباشر دون نقاش') },
          ],
          correct: 'tq',
        },
        {
          options: [
            {
              id: 'inertia',
              text: tr('The object tends to maintain its state of motion due to inertia', 'الجسم يميل إلى الحفاظ على حالته الحركية بسبب القصور الذاتي'),
            },
            { id: 'stopforce', text: tr('Stopping creates a forward force', 'التوقف يولّد قوة دافعة إلى الأمام') },
            { id: 'accel', text: tr('Moving objects always accelerate', 'الأجسام المتحركة تتسارع دائمًا') },
          ],
          correct: 'inertia',
        },
      ],
      effective: draft(
        'Questions lead students to notice the object simply kept moving. Inertia, not a push, explains it.',
        'قادت الأسئلة الطلبة إلى ملاحظة أن الجسم استمر في حركته فحسب؛ فالقصور الذاتي لا الدفع هو التفسير.',
      ),
      lessEffective: draft(
        'Correcting or memorizing may hide the misconception. Students need to reason about why the object kept moving.',
        'قد يُخفي التصحيح أو الحفظ المفهومَ الخاطئ؛ يحتاج الطلبة إلى التفكير في سبب استمرار الجسم في الحركة.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(['The student still looks unsure: “But something must have pushed it…”', 'ما زال الطالب مترددًا: «لكن لا بد أن شيئًا ما دفعه...»']),
        choice: choice(
          ['What does Mr. Omar ask next?', 'ماذا يسأل المعلم عمر بعد ذلك؟'],
          [
            [
              'q1',
              true,
              ['“What was the object doing before the car stopped?”', '«ماذا كان الجسم يفعل قبل أن تتوقف السيارة؟»'],
              [
                "The question points to the object's motion before the stop, so the student sees it simply kept going.",
                'يوجّه السؤال الانتباه إلى حركة الجسم قبل التوقف، فيدرك الطالب أنه استمر في حركته فحسب.',
              ],
            ],
            [
              'q2',
              false,
              ['“The answer is inertia. Please write it down.”', '«الإجابة هي القصور الذاتي، اكتبوها من فضلكم».'],
              [
                'The term is right, but giving it directly may leave the push idea in place. A question lets the student revise it.',
                'المصطلح صحيح، لكن تقديمه مباشرة قد يُبقي فكرة الدفع قائمة. السؤال يتيح للطالب مراجعة فكرته بنفسه.',
              ],
            ],
          ],
        ),
        variants: [
          {
            id: 'A',
            when: 'Evidence shows a content misconception: a force is needed to keep the object moving.',
            scene: lines([
              'Another student adds: “Things only move while something keeps pushing them.”',
              'يضيف طالب آخر: «الأشياء لا تتحرك إلا إذا استمر شيء ما في دفعها».',
            ]),
            choice: choice(
              ['How does Mr. Omar uncover this idea?', 'كيف يكشف المعلم عمر عن هذه الفكرة؟'],
              [
                [
                  'a1',
                  true,
                  [
                    'Ask: “When the car stops, what force keeps the object moving?”',
                    'يسأل: «عندما تتوقف السيارة، ما القوة التي تُبقي الجسم متحركًا؟»',
                  ],
                  [
                    'Students look for a force and find none. The question exposes the constant-push idea so it can be revised.',
                    'يبحث الطلبة عن قوة فلا يجدونها؛ فيكشف السؤال فكرة الدفع المستمر لتُراجَع.',
                  ],
                ],
                [
                  'a2',
                  false,
                  ["Restate Newton's First Law and move on.", 'إعادة نصّ قانون نيوتن الأول والانتقال إلى ما بعده.'],
                  [
                    'The law is accurate, but restating it may not shift a firmly held idea. Students need to test the idea themselves.',
                    'القانون صحيح، لكن إعادة نصّه قد لا تغيّر فكرة راسخة؛ يحتاج الطلبة إلى اختبار الفكرة بأنفسهم.',
                  ],
                ],
              ],
            ),
          },
          {
            id: 'B',
            when: 'A student names the right idea (inertia) but cannot justify it.',
            scene: lines([
              'A student says “inertia” but cannot explain why it makes the object move forward.',
              'يقول أحد الطلبة «القصور الذاتي»، لكنه لا يستطيع تفسير سبب تحرّك الجسم إلى الأمام.',
            ]),
            choice: choice(
              ['What does Mr. Omar ask?', 'ماذا يسأل المعلم عمر؟'],
              [
                [
                  'b1',
                  true,
                  ['Ask: “Why did the object keep moving when the car stopped?”', 'يسأل: «لماذا استمر الجسم في الحركة عندما توقفت السيارة؟»'],
                  [
                    'Explaining the why turns a word into understanding, and lets classmates hear the reasoning.',
                    'تفسير السبب يحوّل المصطلح إلى فهم، ويتيح للزملاء سماع طريقة التفكير.',
                  ],
                ],
                [
                  'b2',
                  false,
                  ['Praise the answer and continue.', 'الثناء على الإجابة والمتابعة.'],
                  [
                    'Praise motivates, but the class may not know whether the idea is understood. Asking why makes the thinking visible.',
                    'الثناء محفّز، لكن قد لا يتضح للصف إن كانت الفكرة مفهومة. السؤال عن السبب يُظهر التفكير.',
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
      id: 'sci-c4',
      slot: '7-10',
      title: draft('Every Student Matters', 'كل طالب مهم'),
      prompt: draft(
        'Based on the discussion, Mr. Omar identifies three groups of students. Match each group with the most appropriate response.',
        'بناءً على النقاش، يحدّد المعلم عمر ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة الأنسب.',
      ),
      groups: [
        { id: 'support', text: tr('Struggling with basic force and motion concepts', 'طلبة يواجهون صعوبة في المفاهيم الأساسية للقوة والحركة') },
        { id: 'core', text: tr('Expected prerequisite understanding', 'طلبة يمتلكون الفهم المتوقع للمتطلبات السابقة') },
        { id: 'stretch', text: tr('Ready for greater challenge', 'طلبة مستعدون لتحدٍّ أكبر') },
      ],
      responses: [
        {
          id: 'pw-prereq',
          text: tr('Targeted prerequisite support through Alef Pathways Science', 'دعم مستهدف للمتطلبات السابقة عبر مسارات ألف للعلوم'),
        },
        { id: 'ncle', text: tr("Planned NCLE activity on Newton's First Law", 'النشاط المخطط له على منصة ألف حول قانون نيوتن الأول') },
        {
          id: 'pw-enrich',
          text: tr('Pathways enrichment applying inertia in unfamiliar situations', 'أنشطة إثرائية عبر مسارات ألف لتطبيق القصور الذاتي في مواقف غير مألوفة'),
        },
      ],
      pairs: { support: 'pw-prereq', core: 'ncle', stretch: 'pw-enrich' },
      effective: draft(
        'Mr. Omar has planned support, core learning and enrichment based on readiness, for the stages after the Launch.',
        'خطّط المعلم عمر للدعم والتعلّم الأساسي والإثراء وفق مستوى الاستعداد، لتنفيذها في المراحل التالية من الحصة.',
      ),
      lessEffective: draft(
        'Some groups may not get what they need yet. Matching responses to the evidence keeps the learning goal within reach for all.',
        'قد لا تحصل بعض المجموعات على ما تحتاج إليه بعد. ربط الاستجابات بالأدلة يُبقي هدف التعلّم في متناول الجميع.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ['Mr. Omar looks again at his notes from the discussion.', 'يعود المعلم عمر إلى ملاحظاته من النقاش.'],
          ['The highlighted groups need a response that fits what they showed.', 'تحتاج المجموعات المظلّلة إلى استجابة تناسب ما أظهرته.'],
        ),
        hint: draft(
          'Match prerequisite support, core learning and enrichment to the readiness each group showed.',
          'مطابقة دعم المتطلبات السابقة والتعلّم الأساسي والإثراء مع مستوى الاستعداد الذي أظهرته كل مجموعة.',
        ),
      },
    },
  ],
  branches: [
    {
      id: 'sci-b1',
      draft: true,
      text: tr('A student believes heavier objects always fall faster.', 'يعتقد أحد الطلبة أن الأجسام الأثقل تسقط دائمًا بسرعة أكبر.'),
      scene: lines([
        'A student points at the car: “If the object were heavier, it would fall off faster!”',
        'يشير أحد الطلبة إلى السيارة: «لو كان الجسم أثقل، لسقط أسرع!»',
      ]),
      choice: choice(
        ['How does Mr. Omar respond?', 'كيف يستجيب المعلم عمر؟'],
        [
          [
            'o1',
            true,
            [
              'Ask for a prediction, then drop two objects of different mass at the same time.',
              'يطلب من الطلبة التنبؤ، ثم يُسقط جسمين مختلفين في الكتلة في اللحظة نفسها.',
            ],
            [
              'Testing the prediction lets students see the evidence for themselves and keeps the focus on reasoning.',
              'اختبار التنبؤ يتيح للطلبة رؤية الدليل بأنفسهم، ويُبقي التركيز على التفكير.',
            ],
          ],
          [
            'o2',
            false,
            ['Tell the student that heavier objects do not fall faster, and continue.', 'يخبر الطالب أن الأجسام الأثقل لا تسقط أسرع، ثم يتابع.'],
            [
              'The statement is accurate, but without evidence the belief may stay. A quick test helps it change.',
              'العبارة صحيحة، لكن الاعتقاد قد يبقى دون دليل. اختبار سريع يساعد على تغييره.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'sci-b2',
      draft: true,
      text: tr('Students confuse balanced forces with the absence of motion.', 'يخلط الطلبة بين القوى المتزنة وانعدام الحركة.'),
      scene: lines([
        'A student says: “If the forces are balanced, the car must be standing still.”',
        'يقول أحد الطلبة: «إذا كانت القوى متزنة، فلا بد أن السيارة واقفة».',
      ]),
      choice: choice(
        ['What does Mr. Omar do?', 'ماذا يفعل المعلم عمر؟'],
        [
          [
            'o1',
            true,
            [
              'Roll the car at a steady speed and ask what the forces are doing.',
              'يدفع السيارة لتسير بسرعة ثابتة، ويسأل عمّا تفعله القوى المؤثرة فيها.',
            ],
            [
              'A steady-speed example shows balanced forces can mean constant motion, not only rest.',
              'يُظهر مثال السرعة الثابتة أن القوى المتزنة قد تعني حركة منتظمة، لا السكون فقط.',
            ],
          ],
          [
            'o2',
            false,
            ['Repeat the definition of balanced forces.', 'يعيد تعريف القوى المتزنة.'],
            [
              'A definition helps, but an example of steady motion lets students test their own idea.',
              'التعريف مفيد، لكن مثال الحركة المنتظمة يتيح للطلبة اختبار فكرتهم بأنفسهم.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'sci-b3',
      draft: true,
      text: tr('An advanced student asks how inertia relates to seat belts.', 'يسأل طالب متقدم عن علاقة القصور الذاتي بأحزمة الأمان.'),
      scene: lines(['A student leans forward: “Is this why we wear seat belts?”', 'يميل أحد الطلبة إلى الأمام: «أهذا سبب ارتدائنا أحزمة الأمان؟»']),
      choice: choice(
        ['How does Mr. Omar respond?', 'كيف يستجيب المعلم عمر؟'],
        [
          [
            'o1',
            true,
            [
              'Invite the student to explain the link, then plan it as enrichment.',
              'يدعو الطالب إلى تفسير العلاقة، ثم يخطط لها نشاطًا إثرائيًا.',
            ],
            [
              'The question becomes a chance to apply inertia, and the student is stretched without derailing the lesson.',
              'يصبح السؤال فرصة لتطبيق القصور الذاتي، ويحظى الطالب بتحدٍّ دون أن تخرج الحصة عن مسارها.',
            ],
          ],
          [
            'o2',
            false,
            ['Tell the student it is a topic for another day.', 'يخبر الطالب أن هذا موضوع ليوم آخر.'],
            [
              'Managing time matters, but a brief acknowledgement and an enrichment plan keep curiosity alive.',
              'إدارة الوقت مهمة، لكن الإشادة السريعة بالسؤال والتخطيط لإثراء يحافظان على فضول الطالب.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'sci-b4',
      draft: true,
      text: tr(
        'A recovery challenge requires selecting another demonstration to clarify a misconception.',
        'يتطلب تحدٍّ علاجي اختيار عرض عملي آخر لتوضيح مفهوم خاطئ.',
      ),
      scene: lines([
        'Some students still think the stopping car pushed the object forward.',
        'ما زال بعض الطلبة يعتقدون أن السيارة عندما توقفت دفعت الجسم إلى الأمام.',
      ]),
      choice: choice(
        ['Which demonstration does Mr. Omar choose?', 'أيّ عرض عملي يختار المعلم عمر؟'],
        [
          [
            'o1',
            true,
            [
              'A coin on a card over a cup: flick the card away and watch the coin.',
              'قطعة نقدية على بطاقة فوق كوب: تُسحب البطاقة بسرعة وتُلاحظ القطعة.',
            ],
            [
              'The coin drops straight into the cup: a fresh case of inertia with no push to explain it.',
              'تسقط القطعة مباشرة في الكوب: مثال جديد على القصور الذاتي لا يوجد فيه دفع يفسّره.',
            ],
          ],
          [
            'o2',
            false,
            ['Repeat the same toy car demonstration more slowly.', 'تكرار عرض السيارة اللعبة نفسه ببطء أكبر.'],
            [
              'Repetition helps some students, but a new case shows inertia from a different angle.',
              'التكرار يساعد بعض الطلبة، لكن المثال الجديد يُظهر القصور الذاتي من زاوية مختلفة.',
            ],
          ],
          [
            'o3',
            false,
            ["Show a video summary of Newton's laws.", 'عرض فيديو يلخّص قوانين نيوتن.'],
            [
              'A video can support later learning, but a hands-on case lets students test the misconception now.',
              'قد يدعم الفيديو التعلّم لاحقًا، لكن التجربة العملية تتيح للطلبة اختبار المفهوم الخاطئ الآن.',
            ],
          ],
        ],
      ),
    },
  ],
  achievement: tr('Scientific Thinking Facilitator', 'ميسّر التفكير العلمي'),
};
