import type { Mission } from '../types';
import { choice, draft, lines, src, tr } from '../l';

/**
 * Islamic Education G7 — Doing the Right Thing / الأمانة في المواقف اليومية.
 * Authored in Arabic (SIX_SUBJECTS.md §6); English is the translation.
 * No Alef Pathways here: Alef Platform (NCLE) resources and teacher-led
 * differentiation only.
 */
export const islamic: Mission = {
  id: 'islamic',
  grade: 7,
  topic: src('Honesty and Trustworthiness', 'الصدق والأمانة وتطبيقهما في الحياة اليومية'),
  title: src('Doing the Right Thing', 'الأمانة في المواقف اليومية'),
  teacher: { id: 'ahmed', name: src('Mr. Ahmed', 'المعلم أحمد'), gender: 'm' },
  intro: lines(
    ['Mr. Ahmed enters his Grade 7 class and presents a situation from school break.', 'يدخل المعلم أحمد الصف السابع، ويعرض موقفًا حدث في أثناء الفسحة المدرسية.'],
    [
      'Some students can define trustworthiness but find it hard to apply in real situations.',
      'يستطيع بعض الطلبة تعريف الأمانة، لكنهم يجدون صعوبة في تطبيقها في المواقف الحياتية.',
    ],
    [
      'He has ten minutes to uncover how they understand the value and how it shapes behavior.',
      'أمامه عشر دقائق للكشف عن فهمهم للقيمة وأبعادها السلوكية.',
    ],
  ),
  stimulus: tr(
    'During school break, Khalid found some money in the schoolyard, and no one was nearby. He thought about keeping it, while one of his friends suggested handing it in to the school administration.',
    'أثناء الفسحة المدرسية، وجد خالد مبلغًا من المال في ساحة المدرسة، ولم يكن أحد بالقرب منه. فكّر في الاحتفاظ به، بينما اقترح عليه أحد أصدقائه تسليمه إلى إدارة المدرسة.',
  ),
  pathways: false,
  challenges: [
    {
      kind: 'mcq',
      id: 'isl-c1',
      slot: '0-2',
      title: draft('The Bell Has Rung', 'قُرِع الجرس'),
      prompt: tr('What is the most appropriate practice to begin the lesson?', 'ما الممارسة الأنسب لبدء الحصة؟'),
      options: [
        { id: 'a', text: tr('Ask students to memorize the definition of trustworthiness.', 'مطالبة الطلبة بحفظ تعريف الأمانة.') },
        {
          id: 'b',
          text: tr(
            'Present the real-life situation using Present Mode, and clarify the learning intention and success criteria.',
            'عرض الموقف الحياتي باستخدام وضع العرض، وتوضيح هدف التعلّم ومعايير النجاح.',
          ),
        },
        { id: 'c', text: tr('Ask students to answer the assessment questions straight away.', 'مطالبة الطلبة بالإجابة عن أسئلة التقويم مباشرة.') },
        { id: 'd', text: tr('Give the right response to the situation without discussing it.', 'تقديم الحل الصحيح للموقف دون مناقشته.') },
      ],
      correct: 'b',
      effective: draft(
        "Students connect with Khalid's situation and know the goal is to apply trustworthiness, not just define it.",
        'يتفاعل الطلبة مع موقف خالد، ويعرفون أن الهدف هو تطبيق الأمانة لا تعريفها فقط.',
      ),
      lessEffective: draft(
        'Students may know the definition without linking it to behavior. A real situation and a clear goal make the value concrete.',
        'قد يعرف الطلبة التعريف دون أن يربطوه بالسلوك. الموقف الحياتي مع هدف واضح يجعل القيمة ملموسة.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(
          ['A student asks: “Are we memorizing another definition today?”', 'يسأل أحد الطلبة: «هل سنحفظ تعريفًا آخر اليوم؟»'],
          ['Mr. Ahmed sees the class needs a clear goal.', 'يدرك المعلم أحمد أن الصف يحتاج إلى هدف واضح.'],
        ),
        choice: choice(
          ['How does Mr. Ahmed refocus the class?', 'كيف يعيد المعلم أحمد تركيز الصف؟'],
          [
            [
              'r1',
              true,
              [
                "Show Khalid's situation and share the learning intention and success criteria in Present Mode.",
                'عرض موقف خالد، ومشاركة هدف التعلّم ومعايير النجاح باستخدام وضع العرض.',
              ],
              [
                'Students now have a situation to think about and a goal that shows what understanding looks like.',
                'أصبح لدى الطلبة موقف يفكرون فيه، وهدف يوضّح ما سيُظهرونه من فهم.',
              ],
            ],
            [
              'r2',
              false,
              ['Read the definition of trustworthiness aloud, then continue.', 'قراءة تعريف الأمانة بصوت مرتفع، ثم المتابعة.'],
              [
                'The definition helps, but students need a situation to apply it to. A clear goal links the value to behavior.',
                'التعريف مفيد، لكن الطلبة يحتاجون إلى موقف يطبّقونه فيه. الهدف الواضح يربط القيمة بالسلوك.',
              ],
            ],
          ],
        ),
      },
    },
    {
      kind: 'order',
      id: 'isl-c2',
      slot: '2-5',
      title: draft('Build the Learning Sequence', 'ابنِ تسلسل التعلّم'),
      prompt: draft(
        'Mr. Ahmed wants to uncover how students understand trustworthiness. Arrange the cards in the most appropriate sequence.',
        'يريد المعلم أحمد الكشف عن فهم الطلبة لقيمة الأمانة. ترتيب البطاقات في التسلسل الأنسب.',
      ),
      cards: [
        { id: 'link', text: tr("Link students' justifications to the value of trustworthiness.", 'ربط تبريرات الطلبة بقيمة الأمانة.') },
        { id: 'present', text: tr('Present the real-life situation.', 'عرض الموقف الحياتي.') },
        { id: 'discuss', text: tr('Discuss the options and the possible consequences of each.', 'مناقشة الخيارات والنتائج المحتملة لكل خيار.') },
        { id: 'think', text: tr('Give students time to think and suggest a suitable action.', 'منح الطلبة وقتًا للتفكير واقتراح تصرّف مناسب.') },
      ],
      correctOrder: ['present', 'think', 'discuss', 'link'],
      effective: draft(
        'Students thought and proposed before discussing, so their justifications reveal how well they understand the value.',
        'فكّر الطلبة واقترحوا قبل النقاش، فكشفت تبريراتهم مدى فهمهم للقيمة.',
      ),
      lessEffective: draft(
        'In this order the value may be stated before students think, so it is harder to see what they really believe.',
        'بهذا الترتيب قد تُطرح القيمة قبل أن يفكر الطلبة، فيصعب معرفة ما يعتقدونه فعلًا.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ['Students repeat similar answers before thinking about the situation.', 'يردد الطلبة إجابات متشابهة قبل أن يفكروا في الموقف.'],
          ['The evidence is unclear. Mr. Ahmed rethinks the steps.', 'الأدلة غير واضحة؛ فيعيد المعلم أحمد التفكير في الخطوات.'],
        ),
        hint: draft(
          'Present the situation, give thinking time, discuss options, then link to the value.',
          'عرض الموقف، ثم منح الطلبة وقتًا للتفكير، ثم مناقشة الخيارات، ثم الربط بالقيمة.',
        ),
      },
    },
    {
      kind: 'dropdown',
      id: 'isl-c3',
      slot: '5-7',
      title: draft('Uncover the Misconception', 'اكشف المفهوم الخاطئ'),
      prompt: tr(
        'A student says: “There\'s no problem keeping the money as long as nobody saw Khalid.”',
        'يقول أحد الطلبة: «لا مشكلة في الاحتفاظ بالمال ما دام أحد لم يرَ خالدًا».',
      ),
      template: tr('The teacher should use {1} to help the student realize that {2}.', 'ينبغي للمعلم استخدام {1} لمساعدة الطالب على إدراك أن {2}.'),
      slots: [
        {
          options: [
            { id: 'nodisc', text: tr('Giving the answer without discussion', 'تقديم الإجابة دون مناقشة') },
            { id: 'dialogue', text: tr('Dialogue and guided questions', 'الحوار والأسئلة الموجّهة') },
            { id: 'define', text: tr('Asking the student to memorize the definition', 'مطالبة الطالب بحفظ التعريف') },
          ],
          correct: 'dialogue',
        },
        {
          options: [
            { id: 'others', text: tr('trustworthiness depends on others being present', 'الأمانة تعتمد على وجود الآخرين') },
            {
              id: 'moral',
              text: tr(
                'trustworthiness is a moral responsibility whether or not others see us',
                'الأمانة مسؤولية أخلاقية سواء رآنا الآخرون أم لم يرونا',
              ),
            },
            { id: 'property', text: tr('trustworthiness is limited to personal belongings', 'الأمانة تقتصر على الممتلكات الشخصية') },
          ],
          correct: 'moral',
        },
      ],
      effective: draft(
        'Through dialogue, the student realizes trustworthiness does not depend on others watching.',
        'يدرك الطالب من خلال الحوار أن الأمانة لا تتوقف على رقابة الآخرين.',
      ),
      lessEffective: draft(
        'The student may accept an answer without being convinced. Dialogue helps him rethink the idea himself.',
        'قد يقبل الطالب الإجابة دون أن يقتنع بها. الحوار يساعده على مراجعة فكرته بنفسه.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(['The student repeats: “But nobody saw him…”', 'يكرر الطالب: «لكن لم يرَه أحد...»']),
        choice: choice(
          ['What does Mr. Ahmed ask next?', 'ماذا يسأل المعلم أحمد بعد ذلك؟'],
          [
            [
              'q1',
              true,
              [
                '“If it were your money and you lost it, what would you hope the finder does?”',
                '«لو كان المال مالك وفقدته، ماذا تتمنى أن يفعل من يجده؟»',
              ],
              [
                "The question puts the student in the owner's place, so he sees trustworthiness matters whether seen or not.",
                'يضع السؤال الطالب مكان صاحب المال، فيرى أن الأمانة واجبة سواء رآه أحد أم لا.',
              ],
            ],
            [
              'q2',
              false,
              ['“That\'s wrong. Trustworthiness is always required.”', '«هذا خطأ، والأمانة واجبة دائمًا».'],
              [
                "The statement is true, but it may not change the student's view. A question lets him reach the idea himself.",
                'العبارة صحيحة، لكنها قد لا تغيّر قناعة الطالب. السؤال يتيح له الوصول إلى الفكرة بنفسه.',
              ],
            ],
          ],
        ),
        variants: [
          {
            id: 'A',
            when: 'Value misconception: trustworthiness depends on being watched.',
            scene: lines(['Another student agrees: “If nobody knows, nobody gets hurt.”', 'يوافقه طالب آخر: «إذا لم يعرف أحد، فلن يتضرر أحد».']),
            choice: choice(
              ['How does Mr. Ahmed uncover this idea?', 'كيف يكشف المعلم أحمد عن هذه الفكرة؟'],
              [
                [
                  'a1',
                  true,
                  [
                    'Ask: “Whose money is it? What happens to that person if it isn\'t returned?”',
                    'يسأل: «من صاحب المال؟ وماذا يحدث له إذا لم يُعَد إليه؟»',
                  ],
                  [
                    'Students realize someone is affected even if no one saw, and the moral responsibility becomes clear.',
                    'يكتشف الطلبة أن هناك متضررًا حتى لو لم يرَ أحد، فتتضح المسؤولية الأخلاقية.',
                  ],
                ],
                [
                  'a2',
                  false,
                  ['Remind them that betraying a trust is a serious wrong.', 'يذكّرهم بأن خيانة الأمانة خطأ كبير.'],
                  [
                    'The reminder matters, but students need to see the effect on others to be convinced.',
                    'التذكير مهم، لكن الطلبة يحتاجون إلى رؤية أثر التصرّف في الآخرين حتى يقتنعوا.',
                  ],
                ],
              ],
            ),
          },
          {
            id: 'B',
            when: 'A student names the right action but cannot justify it.',
            scene: lines([
              'A student says: “He should hand it in to the office,” but cannot explain why.',
              'يقول أحد الطلبة: «يجب أن يسلّمه إلى الإدارة»، لكنه لا يستطيع تفسير السبب.',
            ]),
            choice: choice(
              ['What does Mr. Ahmed ask?', 'ماذا يسأل المعلم أحمد؟'],
              [
                [
                  'b1',
                  true,
                  ['“Why is handing it in trustworthy, even if no one saw?”', '«لماذا يُعدّ تسليمه تصرّفًا أمينًا حتى لو لم يرَه أحد؟»'],
                  [
                    'Justifying the action links behavior to the value, and helps the class understand the why.',
                    'تبرير التصرّف يربط السلوك بالقيمة، ويساعد الصف على فهم السبب لا الإجابة فقط.',
                  ],
                ],
                [
                  'b2',
                  false,
                  ['Praise the answer and move to the next question.', 'يثني على الإجابة وينتقل إلى السؤال التالي.'],
                  [
                    'Praise motivates, but the success criteria ask for justification. Asking why shows understanding.',
                    'الثناء محفّز، لكن معايير النجاح تتطلب تبرير السلوك. السؤال عن السبب يُظهر الفهم.',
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
      id: 'isl-c4',
      slot: '7-10',
      title: draft('Every Student Matters', 'كل طالب مهم'),
      prompt: draft(
        'Based on the discussion, Mr. Ahmed identifies three groups of students. Match each group with the most appropriate response.',
        'بناءً على النقاش، يحدّد المعلم أحمد ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة الأنسب.',
      ),
      groups: [
        { id: 'concept', text: tr('Students who struggle to understand the concept of trustworthiness', 'طلبة يواجهون صعوبة في فهم مفهوم الأمانة') },
        {
          id: 'apply',
          text: tr('Students who understand the concept and apply it in familiar situations', 'طلبة يفهمون المفهوم ويطبّقونه في مواقف مألوفة'),
        },
        { id: 'analyze', text: tr('Students who can analyze situations and justify their decisions', 'طلبة يستطيعون تحليل المواقف وتبرير قراراتهم') },
      ],
      responses: [
        {
          id: 'simple',
          text: tr('Simple examples and guided support using Alef Platform resources', 'تقديم أمثلة مبسطة ودعم موجّه باستخدام موارد منصة ألف'),
        },
        { id: 'ncle', text: tr('Continue with the planned activity on the Alef Platform', 'متابعة النشاط المخطط له على منصة ألف') },
        {
          id: 'complex',
          text: tr(
            'More complex real-life situations that require making and justifying a decision',
            'تقديم مواقف حياتية أكثر تعقيدًا تتطلب اتخاذ القرار وتبريره',
          ),
        },
      ],
      pairs: { concept: 'simple', apply: 'ncle', analyze: 'complex' },
      effective: draft(
        'Mr. Ahmed has planned support, core learning and enrichment based on readiness, for the stages after the Launch.',
        'خطّط المعلم أحمد للدعم والتعلّم الأساسي والإثراء وفق مستوى الاستعداد، لتنفيذها في المراحل التالية من الحصة.',
      ),
      lessEffective: draft(
        'Some groups may not get what they need yet. Matching responses to the evidence keeps the learning goal within reach for all.',
        'قد لا تحصل بعض المجموعات على ما تحتاج إليه بعد. ربط الاستجابات بالأدلة يُبقي هدف التعلّم في متناول الجميع.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ["Mr. Ahmed looks again at the students' justifications.", 'يعود المعلم أحمد إلى تبريرات الطلبة.'],
          ['The highlighted groups need a response that fits what they showed.', 'تحتاج المجموعات المظلّلة إلى استجابة تناسب ما أظهرته.'],
        ),
        hint: draft(
          'Match teacher-led support, core learning and enrichment to the readiness each group showed.',
          'مطابقة الدعم الذي يقوده المعلم والتعلّم الأساسي والإثراء مع مستوى الاستعداد الذي أظهرته كل مجموعة.',
        ),
      },
    },
  ],
  branches: [
    {
      id: 'isl-b1',
      draft: true,
      text: tr(
        'A student believes trustworthiness is limited to money and belongings.',
        'يعتقد أحد الطلبة أن الأمانة تقتصر على المال والممتلكات.',
      ),
      scene: lines([
        "A student says: “Trustworthiness just means not taking other people's money.”",
        'يقول أحد الطلبة: «الأمانة تعني فقط ألّا آخذ مال غيري».',
      ]),
      choice: choice(
        ['How does Mr. Ahmed respond?', 'كيف يستجيب المعلم أحمد؟'],
        [
          [
            'o1',
            true,
            ['Ask: “If a friend tells you a secret, is keeping it trustworthiness too?”', 'يسأل: «إذا أخبرك صديقك بسرّ، فهل حفظه أمانة أيضًا؟»'],
            [
              "The new example widens the student's view: trustworthiness covers words, secrets and work too.",
              'يوسّع المثال الجديد فهم الطالب للأمانة لتشمل الكلمة والسرّ والعمل.',
            ],
          ],
          [
            'o2',
            false,
            ['Write a list of kinds of trustworthiness on the board.', 'يكتب على السبورة قائمة بأنواع الأمانة.'],
            [
              "A list helps, but an example close to the student's life makes the idea clearer and deeper.",
              'القائمة مفيدة، لكن مثالًا قريبًا من حياة الطالب يجعل الفكرة أوضح وأعمق.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'isl-b2',
      draft: true,
      text: tr('A student confuses honesty with trustworthiness.', 'يخلط طالب بين الصدق والأمانة.'),
      scene: lines(['A student says: “Honesty and trustworthiness are the same thing.”', 'يقول أحد الطلبة: «الصدق والأمانة شيء واحد».']),
      choice: choice(
        ['What does Mr. Ahmed do?', 'ماذا يفعل المعلم أحمد؟'],
        [
          [
            'o1',
            true,
            [
              'Show two short situations and ask which is about honesty and which about trustworthiness.',
              'يعرض موقفين قصيرين، ويسأل: أيّهما عن الصدق، وأيّهما عن الأمانة؟',
            ],
            ['Comparing the two situations shows how the values connect and how they differ.', 'المقارنة بين الموقفين تُظهر الصلة بين القيمتين والفرق بينهما.'],
          ],
          [
            'o2',
            false,
            ['Give the definition of each value separately.', 'يقدّم تعريف كل قيمة على حدة.'],
            [
              'Definitions help, but situations help the student tell the values apart in real life.',
              'التعريفات مفيدة، لكن المواقف تساعد الطالب على التمييز بين القيمتين في الحياة.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'isl-b3',
      draft: true,
      text: tr('A student raises a situation about digital trustworthiness.', 'يطرح أحد الطلبة موقفًا يتعلق بالأمانة الرقمية.'),
      scene: lines(["A student asks: “If I know my friend's password, can I use it?”", 'يسأل أحد الطلبة: «إذا عرفتُ كلمة مرور صديقي، فهل أستخدمها؟»']),
      choice: choice(
        ['How does Mr. Ahmed respond?', 'كيف يستجيب المعلم أحمد؟'],
        [
          [
            'o1',
            true,
            ['Welcome the question and ask the class to apply trustworthiness to it.', 'يرحّب بالسؤال، ويطلب من الصف تطبيق قيمة الأمانة عليه.'],
            [
              "The question links the value to students' digital lives and shows trustworthiness includes what is unseen.",
              'يربط السؤال القيمة بحياة الطلبة الرقمية، ويُظهر أن الأمانة تشمل ما لا يُرى.',
            ],
          ],
          [
            'o2',
            false,
            ['Save the question for a technology lesson.', 'يؤجّل السؤال إلى درس عن التقنية.'],
            [
              'Deferring is understandable, but the question is a chance to apply the value to a situation close to students.',
              'التأجيل مفهوم، لكن السؤال فرصة لتطبيق القيمة في موقف قريب من الطلبة.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'isl-b4',
      draft: true,
      text: tr(
        'An enrichment challenge unlocks: making an ethical decision under peer pressure.',
        'يُفتح تحدٍّ إثرائي يتضمن اتخاذ قرار أخلاقي عند مواجهة ضغط الأصدقاء.',
      ),
      scene: lines(['Advanced students finish early and ask for a harder situation.', 'ينهي طلبة متقدمون المهمة مبكرًا ويطلبون موقفًا أصعب.']),
      choice: choice(
        ['What does Mr. Ahmed plan for them?', 'ماذا يخطط لهم المعلم أحمد؟'],
        [
          [
            'o1',
            true,
            ['A situation where friends push to hide a mistake, with a decision to justify.', 'موقف يضغط فيه الأصدقاء لإخفاء خطأ، مع قرار يجب تبريره.'],
            [
              'Peer pressure makes the decision harder and asks students to justify their stance in depth.',
              'ضغط الأصدقاء يجعل القرار أصعب، ويتطلب من الطلبة تبرير موقفهم بعمق.',
            ],
          ],
          [
            'o2',
            false,
            ["More questions on Khalid's situation.", 'مزيد من الأسئلة عن موقف خالد نفسه.'],
            [
              'Extra questions reinforce understanding, but a new, more complex situation is a better stretch.',
              'الأسئلة الإضافية تعزّز الفهم، لكن موقفًا جديدًا أكثر تعقيدًا يمثّل تحديًا أنسب.',
            ],
          ],
        ],
      ),
    },
  ],
  achievement: tr('Values and Behavior Facilitator', 'ميسّر القيم والسلوك'),
};
