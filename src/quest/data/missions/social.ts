import type { Mission } from '../types';
import { choice, draft, lines, tr } from '../l';

/**
 * Social Studies G7 — Where People Choose to Live. Authored in English
 * (SIX_SUBJECTS.md §5). No Alef Pathways here: NCLE resources and
 * teacher-led differentiation only.
 */
export const social: Mission = {
  id: 'social',
  grade: 7,
  topic: tr('Factors Influencing Population Distribution', 'العوامل المؤثرة في التوزيع السكاني'),
  title: tr('Where People Choose to Live', 'أين يختار الناس أن يعيشوا'),
  teacher: { id: 'khalid', name: tr('Mr. Khalid', 'المعلم خالد'), gender: 'm' },
  intro: lines(
    [
      'Mr. Khalid displays a densely populated coastal city beside a sparsely populated desert.',
      'يعرض المعلم خالد مدينة ساحلية مكتظة بالسكان إلى جانب منطقة صحراوية قليلة السكان.',
    ],
    [
      'Why the difference? Some students think only of climate. Others see jobs, resources and roads.',
      'لماذا هذا الاختلاف؟ يفكر بعض الطلبة في المناخ وحده، ويرى آخرون الوظائف والموارد والطرق.',
    ],
    ['Ten minutes to uncover their understanding and prepare them for the activity.', 'أمامه عشر دقائق للكشف عن فهمهم وتهيئتهم للنشاط.'],
  ),
  pathways: false,
  challenges: [
    {
      kind: 'mcq',
      id: 'soc-c1',
      slot: '0-2',
      title: draft('The Bell Has Rung', 'قُرِع الجرس'),
      prompt: tr('What is the most effective introduction?', 'ما المقدمة الأكثر فاعلية؟'),
      options: [
        { id: 'a', text: tr('Ask students to memorize population figures.', 'مطالبة الطلبة بحفظ الأرقام السكانية.') },
        {
          id: 'b',
          text: tr(
            'Display contrasting environments using Present Mode and introduce the learning intention and success criteria.',
            'عرض بيئات متباينة باستخدام وضع العرض، وتقديم هدف التعلّم ومعايير النجاح.',
          ),
        },
        { id: 'c', text: tr('Provide a list of geographical definitions.', 'تقديم قائمة بالتعريفات الجغرافية.') },
        { id: 'd', text: tr('Ask students to complete an assessment immediately.', 'مطالبة الطلبة بإكمال تقييم على الفور.') },
      ],
      correct: 'b',
      effective: draft(
        'The contrast sparks curiosity, and students know what they are learning and what success looks like.',
        'يثير التباين فضول الطلبة، ويعرفون ما سيتعلمونه وكيف يبدو النجاح.',
      ),
      lessEffective: draft(
        'Students may start without a reason to wonder why people live where they do. A contrast and a clear goal create one.',
        'قد يبدأ الطلبة دون دافع للتساؤل عن سبب سكن الناس حيث يسكنون. التباين والهدف الواضح يصنعان هذا الدافع.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(
          ['A student asks: “Are we memorizing numbers today?”', 'يسأل أحد الطلبة: «هل سنحفظ أرقامًا اليوم؟»'],
          ['Mr. Khalid sees the class waiting for direction.', 'يرى المعلم خالد أن الصف ينتظر توجيهًا.'],
        ),
        choice: choice(
          ['How does Mr. Khalid refocus the class?', 'كيف يعيد المعلم خالد تركيز الصف؟'],
          [
            [
              'r1',
              true,
              ['Show the two environments and share the learning intention and success criteria.', 'عرض البيئتين، ومشاركة هدف التعلّم ومعايير النجاح.'],
              ['Students now have a question to explore and know what success looks like.', 'أصبح لدى الطلبة سؤال يستكشفونه، ويعرفون كيف يبدو النجاح.'],
            ],
            [
              'r2',
              false,
              ['Give a quick definition of population distribution.', 'تقديم تعريف سريع للتوزيع السكاني.'],
              [
                'A definition helps later, but a visual contrast and a clear goal give students a reason to think first.',
                'التعريف مفيد لاحقًا، لكن التباين البصري والهدف الواضح يمنحان الطلبة سببًا للتفكير أولًا.',
              ],
            ],
          ],
        ),
      },
    },
    {
      kind: 'order',
      id: 'soc-c2',
      slot: '2-5',
      title: draft('Build the Learning Sequence', 'ابنِ تسلسل التعلّم'),
      prompt: draft(
        'Mr. Khalid wants to uncover what students already think. Arrange the cards in the most appropriate sequence.',
        'يريد المعلم خالد الكشف عمّا يفكر فيه الطلبة مسبقًا. ترتيب البطاقات في التسلسل الأنسب.',
      ),
      cards: [
        {
          id: 'discuss',
          text: tr('Discuss possible factors influencing population distribution.', 'مناقشة العوامل المحتملة المؤثرة في التوزيع السكاني.'),
        },
        { id: 'display', text: tr('Display two contrasting geographical environments.', 'عرض بيئتين جغرافيتين متباينتين.') },
        { id: 'compare', text: tr('Ask students to identify similarities and differences.', 'مطالبة الطلبة بتحديد أوجه التشابه والاختلاف.') },
        { id: 'observe', text: tr('Allow students to observe both environments.', 'إتاحة الفرصة للطلبة لملاحظة البيئتين.') },
      ],
      correctOrder: ['display', 'observe', 'compare', 'discuss'],
      effective: draft(
        'Students observed and compared before discussing factors, so their ideas show what they already understand.',
        'لاحظ الطلبة وقارنوا قبل مناقشة العوامل، فكشفت أفكارهم ما يفهمونه مسبقًا.',
      ),
      lessEffective: draft(
        'In this order students may discuss factors before really looking, so the evidence of their thinking is thinner.',
        'بهذا الترتيب قد يناقش الطلبة العوامل قبل التمعّن في الصور، فتقلّ الأدلة على تفكيرهم.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ['Students name factors without looking closely at the images.', 'يذكر الطلبة عوامل دون التمعّن في الصور.'],
          ['The evidence is thin. Mr. Khalid rethinks the steps.', 'الأدلة قليلة؛ فيعيد المعلم خالد التفكير في الخطوات.'],
        ),
        hint: draft('Display, observe, compare, then discuss factors.', 'العرض، ثم الملاحظة، ثم المقارنة، ثم مناقشة العوامل.'),
      },
    },
    {
      kind: 'dropdown',
      id: 'soc-c3',
      slot: '5-7',
      title: draft('Uncover the Misconception', 'اكشف المفهوم الخاطئ'),
      prompt: tr(
        'A student says, “People only live in places where the weather is good.”',
        'يقول أحد الطلبة: «يعيش الناس فقط في الأماكن التي يكون طقسها جيدًا».',
      ),
      template: tr(
        'Mr. Khalid should use {1} to help students recognize that population distribution is influenced by {2}.',
        'ينبغي للمعلم خالد استخدام {1} لمساعدة الطلبة على إدراك أن التوزيع السكاني يتأثر {2}.',
      ),
      slots: [
        {
          options: [
            { id: 'mem', text: tr('Memorization', 'الحفظ') },
            { id: 'cq', text: tr('Comparative questioning', 'الأسئلة المقارِنة') },
            { id: 'dc', text: tr('Direct correction without discussion', 'التصحيح المباشر دون نقاش') },
          ],
          correct: 'cq',
        },
        {
          options: [
            { id: 'climate', text: tr('Climate alone', 'بالمناخ وحده') },
            { id: 'combo', text: tr('A combination of physical and human factors', 'بمزيج من العوامل الطبيعية والبشرية') },
            { id: 'gov', text: tr('Government decisions alone', 'بالقرارات الحكومية وحدها') },
          ],
          correct: 'combo',
        },
      ],
      effective: draft(
        'Comparing the two places, students see that water, jobs and transport matter as well as climate.',
        'عند المقارنة بين المكانين، يدرك الطلبة أن المياه والوظائف والنقل مهمة إلى جانب المناخ.',
      ),
      lessEffective: draft(
        'Correcting or memorizing may leave the climate-only idea in place. Comparing places lets students revise it.',
        'قد يُبقي التصحيح أو الحفظ فكرة المناخ وحده قائمة. المقارنة بين الأماكن تتيح للطلبة مراجعتها.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(['The student insists: “Nobody would choose to live in the heat.”', 'يصرّ الطالب: «لا أحد يختار العيش في الحر».']),
        choice: choice(
          ['What does Mr. Khalid ask next?', 'ماذا يسأل المعلم خالد بعد ذلك؟'],
          [
            [
              'q1',
              true,
              ['“Many people live in hot cities. What else might draw them there?”', '«يعيش كثيرون في مدن حارة. ما الذي قد يجذبهم إليها أيضًا؟»'],
              [
                'The student starts listing jobs, ports and services. The climate-only idea begins to shift.',
                'يبدأ الطالب في ذكر الوظائف والموانئ والخدمات؛ فتبدأ فكرة المناخ وحده بالتغيّر.',
              ],
            ],
            [
              'q2',
              false,
              ["“That's not true. Let's move on.”", '«هذا غير صحيح. لننتقل إلى ما بعده».'],
              [
                'The correction is accurate, but the student may not see why. A comparative question lets them find other factors.',
                'التصحيح دقيق، لكن الطالب قد لا يرى السبب. السؤال المقارِن يتيح له اكتشاف عوامل أخرى.',
              ],
            ],
          ],
        ),
        variants: [
          {
            id: 'A',
            when: 'Content misconception: climate alone decides where people live.',
            scene: lines(["Another student agrees: “That's why deserts are empty.”", 'يوافقه طالب آخر: «لهذا السبب تكون الصحارى خالية».']),
            choice: choice(
              ['How does Mr. Khalid uncover this idea?', 'كيف يكشف المعلم خالد عن هذه الفكرة؟'],
              [
                [
                  'a1',
                  true,
                  [
                    'Ask: “The coastal city and the desert are both hot. Why are they so different?”',
                    'يسأل: «المدينة الساحلية والصحراء حارّتان كلتاهما، فلماذا تختلفان كثيرًا؟»',
                  ],
                  [
                    'Holding climate constant points students to water, trade, jobs and roads.',
                    'تثبيت عامل المناخ يوجّه الطلبة إلى المياه والتجارة والوظائف والطرق.',
                  ],
                ],
                [
                  'a2',
                  false,
                  ['Show a population map and say climate is only one factor.', 'يعرض خريطة سكانية ويقول إن المناخ عامل واحد فقط.'],
                  [
                    'The map is useful, but stating the conclusion skips the thinking. A comparison lets students reach it.',
                    'الخريطة مفيدة، لكن إعلان الاستنتاج يتجاوز مرحلة التفكير. المقارنة تتيح للطلبة الوصول إليه.',
                  ],
                ],
              ],
            ),
          },
          {
            id: 'B',
            when: 'A student names a valid factor but cannot justify it.',
            scene: lines([
              'A student says “jobs” but cannot explain why jobs attract people.',
              'يقول أحد الطلبة «الوظائف»، لكنه لا يستطيع تفسير سبب جذبها للناس.',
            ]),
            choice: choice(
              ['What does Mr. Khalid ask?', 'ماذا يسأل المعلم خالد؟'],
              [
                [
                  'b1',
                  true,
                  ['“What would a family need before moving to a new city?”', '«ما الذي تحتاج إليه أسرة قبل الانتقال إلى مدينة جديدة؟»'],
                  [
                    'Thinking as a family helps the student connect jobs, housing and services to where people settle.',
                    'التفكير من منظور الأسرة يساعد الطالب على ربط الوظائف والسكن والخدمات بأماكن الاستقرار.',
                  ],
                ],
                [
                  'b2',
                  false,
                  ['“Good answer. Who has another factor?”', '«إجابة جيدة. من لديه عامل آخر؟»'],
                  [
                    'Collecting factors keeps momentum, but asking why builds the reasoning behind each one.',
                    'جمع العوامل يحافظ على الحماس، لكن السؤال عن السبب يبني التفكير وراء كل عامل.',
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
      id: 'soc-c4',
      slot: '7-10',
      title: draft('Every Student Matters', 'كل طالب مهم'),
      prompt: draft(
        'Based on the discussion, Mr. Khalid identifies three groups of students. Match each group with the most appropriate response.',
        'بناءً على النقاش، يحدّد المعلم خالد ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة الأنسب.',
      ),
      groups: [
        {
          id: 'maps',
          text: tr('Struggling to interpret maps and geographical features', 'طلبة يواجهون صعوبة في قراءة الخرائط وتفسير المعالم الجغرافية'),
        },
        { id: 'basic', text: tr('Recognize basic population distribution factors', 'طلبة يدركون العوامل الأساسية للتوزيع السكاني') },
        { id: 'advanced', text: tr('Advanced geographical understanding', 'طلبة يمتلكون فهمًا جغرافيًا متقدمًا') },
      ],
      responses: [
        {
          id: 'guided',
          text: tr(
            'Guided map-reading practice and relevant NCLE support resources',
            'تدريب موجّه على قراءة الخرائط، وموارد الدعم ذات الصلة على منصة ألف',
          ),
        },
        { id: 'ncle', text: tr('Planned NCLE Social Studies activity', 'نشاط الدراسات الاجتماعية المخطط له على منصة ألف') },
        {
          id: 'enrich',
          text: tr(
            'Enrichment comparing population distribution across contrasting regions using maps and evidence',
            'إثراء بالمقارنة بين التوزيع السكاني في مناطق متباينة باستخدام الخرائط والأدلة',
          ),
        },
      ],
      pairs: { maps: 'guided', basic: 'ncle', advanced: 'enrich' },
      effective: draft(
        'Mr. Khalid has planned support, core learning and enrichment based on readiness, for the stages after the Launch.',
        'خطّط المعلم خالد للدعم والتعلّم الأساسي والإثراء وفق مستوى الاستعداد، لتنفيذها في المراحل التالية من الحصة.',
      ),
      lessEffective: draft(
        'Some groups may not get what they need yet. Matching responses to the evidence keeps the learning goal within reach for all.',
        'قد لا تحصل بعض المجموعات على ما تحتاج إليه بعد. ربط الاستجابات بالأدلة يُبقي هدف التعلّم في متناول الجميع.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ["Mr. Khalid looks again at the students' comparisons.", 'يعود المعلم خالد إلى مقارنات الطلبة.'],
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
      id: 'soc-b1',
      draft: true,
      text: tr(
        'A student believes all coastal regions have high population densities.',
        'يعتقد أحد الطلبة أن جميع المناطق الساحلية ذات كثافة سكانية مرتفعة.',
      ),
      scene: lines(['A student says: “If a place is on the coast, it must be crowded.”', 'يقول أحد الطلبة: «إذا كان المكان على الساحل، فلا بد أنه مزدحم».']),
      choice: choice(
        ['How does Mr. Khalid respond?', 'كيف يستجيب المعلم خالد؟'],
        [
          [
            'o1',
            true,
            ['Show a sparsely populated coastline and ask what is different there.', 'يعرض ساحلًا قليل السكان ويسأل عمّا يختلف فيه.'],
            [
              'A counter-example invites students to look for other factors, such as water, terrain and access.',
              'المثال المعاكس يدعو الطلبة إلى البحث عن عوامل أخرى، مثل المياه والتضاريس وسهولة الوصول.',
            ],
          ],
          [
            'o2',
            false,
            ['Explain that some coasts have few people.', 'يوضّح أن بعض السواحل قليلة السكان.'],
            [
              'True, but students learn more by spotting the exception and explaining it themselves.',
              'هذا صحيح، لكن الطلبة يتعلمون أكثر عندما يكتشفون الاستثناء ويفسّرونه بأنفسهم.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'soc-b2',
      draft: true,
      text: tr('Students confuse population size with population density.', 'يخلط الطلبة بين عدد السكان والكثافة السكانية.'),
      scene: lines([
        'A student says: “This country has more people, so it must be more crowded.”',
        'يقول أحد الطلبة: «عدد سكان هذه الدولة أكبر، إذن لا بد أنها أكثر ازدحامًا».',
      ]),
      choice: choice(
        ['What does Mr. Khalid do?', 'ماذا يفعل المعلم خالد؟'],
        [
          [
            'o1',
            true,
            [
              'Compare two areas of different size with the same number of people.',
              'يقارن بين منطقتين مختلفتين في المساحة يسكنهما العدد نفسه من الناس.',
            ],
            [
              'Seeing the same people spread over more space makes density concrete.',
              'رؤية العدد نفسه من السكان موزعًا على مساحة أكبر تجعل مفهوم الكثافة ملموسًا.',
            ],
          ],
          [
            'o2',
            false,
            ['Write the density formula on the board.', 'يكتب قانون الكثافة السكانية على السبورة.'],
            [
              'The formula is useful, but a visual comparison helps students see what it measures first.',
              'القانون مفيد، لكن المقارنة البصرية تساعد الطلبة أولًا على فهم ما يقيسه.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'soc-b3',
      draft: true,
      text: tr('A student asks why cities thrive in desert environments.', 'يسأل أحد الطلبة عن سبب ازدهار المدن في البيئات الصحراوية.'),
      scene: lines([
        'A student looks at the desert image: “Then how do desert cities grow so big?”',
        'ينظر أحد الطلبة إلى صورة الصحراء: «إذن كيف تكبر المدن الصحراوية إلى هذا الحد؟»',
      ]),
      choice: choice(
        ['How does Mr. Khalid respond?', 'كيف يستجيب المعلم خالد؟'],
        [
          [
            'o1',
            true,
            ['Turn it back to the class: “What could make a desert city thrive?”', 'يعيد السؤال إلى الصف: «ما الذي قد يجعل مدينة صحراوية تزدهر؟»'],
            [
              "Students reason about trade, resources, infrastructure and planning, which is the lesson's goal.",
              'يفكر الطلبة في التجارة والموارد والبنية التحتية والتخطيط، وهذا هو هدف الحصة.',
            ],
          ],
          [
            'o2',
            false,
            ['Answer the question quickly and continue.', 'يجيب عن السؤال بسرعة ويتابع.'],
            [
              'A quick answer respects time, but the question is a ready-made chance for the class to reason.',
              'الإجابة السريعة تراعي الوقت، لكن السؤال فرصة جاهزة ليفكر الصف كله.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'soc-b4',
      draft: true,
      text: tr(
        'Advanced students unlock a city-planning challenge selecting a suitable location for a settlement.',
        'يفتح الطلبة المتقدمون تحدّي تخطيط مدينة لاختيار موقع مناسب لتجمّع سكاني.',
      ),
      scene: lines(['Advanced students finish early: “Can we design our own city?”', 'ينهي طلبة متقدمون مبكرًا: «هل يمكننا تصميم مدينتنا الخاصة؟»']),
      choice: choice(
        ['What does Mr. Khalid plan for them?', 'ماذا يخطط لهم المعلم خالد؟'],
        [
          [
            'o1',
            true,
            [
              'A map showing water, terrain and roads, with a site they must justify.',
              'خريطة تُظهر المياه والتضاريس والطرق، مع موقع عليهم تبرير اختياره.',
            ],
            [
              'Choosing and defending a site applies every factor at once, which is a fitting stretch.',
              'اختيار الموقع والدفاع عنه يطبّق العوامل كلها معًا، وهذا تحدٍّ مناسب.',
            ],
          ],
          [
            'o2',
            false,
            ['Free drawing of their ideal city.', 'رسم مدينتهم المثالية بحرّية.'],
            [
              'Creativity is welcome, but grounding it in maps and evidence keeps it tied to the learning goal.',
              'الإبداع مرحّب به، لكن ربطه بالخرائط والأدلة يُبقيه مرتبطًا بهدف التعلّم.',
            ],
          ],
        ],
      ),
    },
  ],
  achievement: tr('Geographical Inquiry Facilitator', 'ميسّر الاستقصاء الجغرافي'),
};
