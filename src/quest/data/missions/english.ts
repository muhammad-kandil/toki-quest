import type { Mission } from '../types';
import { choice, draft, lines, tr } from '../l';

/** English G7 — Reading Between the Lines. Authored in English (SIX_SUBJECTS.md §2). */
export const english: Mission = {
  id: 'english',
  grade: 7,
  topic: tr('Making Inferences Using Textual Evidence', 'الاستنتاج باستخدام الأدلة النصية'),
  title: tr('Reading Between the Lines', 'القراءة بين السطور'),
  teacher: { id: 'emma', name: tr('Ms. Emma', 'المعلمة إيما'), gender: 'f' },
  intro: lines(
    ['Ms. Emma presents a short passage about Adam, waiting outside a classroom door.', 'تعرض المعلمة إيما نصًا قصيرًا عن آدم، وهو ينتظر خارج باب الصف.'],
    [
      'Some students find the facts but miss the meaning. Others infer without evidence.',
      'يجد بعض الطلبة المعلومات الصريحة لكنهم لا يصلون إلى المعنى، ويستنتج آخرون دون دليل.',
    ],
    [
      'A third group reads deeply. Ms. Emma has ten minutes to recognize these needs.',
      'ومجموعة ثالثة تُظهر فهمًا قويًا. أمام المعلمة إيما عشر دقائق للتعرّف على هذه الاحتياجات.',
    ],
  ),
  stimulus: tr(
    'Adam stood outside the classroom, repeatedly checking his watch. He held his presentation notes tightly and took a deep breath before opening the door.',
    'وقف آدم خارج غرفة الصف، ينظر إلى ساعته مرارًا. كان يمسك ملاحظات عرضه التقديمي بإحكام، وأخذ نفَسًا عميقًا قبل أن يفتح الباب.',
  ),
  pathways: true,
  challenges: [
    {
      kind: 'mcq',
      id: 'eng-c1',
      slot: '0-2',
      title: draft('The Bell Has Rung', 'قُرِع الجرس'),
      prompt: tr('How should Ms. Emma begin?', 'كيف ينبغي للمعلمة إيما أن تبدأ الحصة؟'),
      options: [
        { id: 'a', text: tr('Ask students to read the entire assigned activity independently.', 'مطالبة الطلبة بقراءة النشاط المُسنَد كاملًا بصورة مستقلة.') },
        { id: 'b', text: tr('Explain every unfamiliar word.', 'شرح كل كلمة غير مألوفة.') },
        {
          id: 'c',
          text: tr(
            'Use Present Mode to introduce the learning intention and success criteria, focusing on inferences supported by textual evidence.',
            'استخدام وضع العرض لتقديم هدف التعلّم ومعايير النجاح، مع التركيز على الاستنتاجات المدعومة بالأدلة النصية.',
          ),
        },
        { id: 'd', text: tr('Ask students to complete a grammar activity.', 'مطالبة الطلبة بإكمال نشاط في القواعد.') },
      ],
      correct: 'c',
      effective: draft(
        "Students know today's goal: inferences backed by evidence from the text.",
        'يعرف الطلبة هدف اليوم: استنتاجات مدعومة بأدلة من النص.',
      ),
      lessEffective: draft(
        'Students may start reading without knowing what to look for. Sharing the learning intention first focuses their reading.',
        'قد يبدأ الطلبة القراءة دون أن يعرفوا عمّا يبحثون. مشاركة هدف التعلّم أولًا توجّه قراءتهم.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(
          ['A student whispers: “Are we just reading, or looking for something?”', 'يهمس أحد الطلبة: «هل نقرأ فقط، أم نبحث عن شيء محدد؟»'],
          ['Ms. Emma notices the uncertainty around the room.', 'تلاحظ المعلمة إيما الحيرة في أرجاء الصف.'],
        ),
        choice: choice(
          ['How does Ms. Emma refocus the class?', 'كيف تعيد المعلمة إيما تركيز الصف؟'],
          [
            [
              'r1',
              true,
              ['Pause and share the learning intention and success criteria in Present Mode.', 'التوقف قليلًا وعرض هدف التعلّم ومعايير النجاح باستخدام وضع العرض.'],
              [
                'Now students read with a purpose: find clues and back up their inferences.',
                'الآن يقرأ الطلبة بهدف: البحث عن القرائن ودعم استنتاجاتهم بها.',
              ],
            ],
            [
              'r2',
              false,
              ['Let students keep reading and explain the goal afterwards.', 'ترك الطلبة يتابعون القراءة، وتوضيح الهدف بعد ذلك.'],
              [
                'Explaining later can work, but students may miss the clues they need. Knowing the goal first guides what they notice.',
                'قد ينجح التوضيح لاحقًا، لكن قد تفوت الطلبةَ القرائنُ التي يحتاجون إليها. معرفة الهدف أولًا توجّه ملاحظتهم.',
              ],
            ],
          ],
        ),
      },
    },
    {
      kind: 'order',
      id: 'eng-c2',
      slot: '2-5',
      title: draft('Build the Learning Sequence', 'ابنِ تسلسل التعلّم'),
      prompt: draft(
        'Ms. Emma wants to see how students build inferences. Arrange the cards in the most appropriate sequence.',
        'تريد المعلمة إيما أن ترى كيف يبني الطلبة استنتاجاتهم. ترتيب البطاقات في التسلسل الأنسب.',
      ),
      cards: [
        { id: 'justify', text: tr('Ask students to justify their inferences with textual evidence.', 'مطالبة الطلبة بتبرير استنتاجاتهم بالأدلة النصية.') },
        { id: 'passage', text: tr('Present a short reading passage.', 'عرض نص قرائي قصير.') },
        { id: 'infer', text: tr('Ask students to infer how Adam is feeling.', 'مطالبة الطلبة باستنتاج شعور آدم.') },
        { id: 'clues', text: tr('Ask students to identify relevant clues.', 'مطالبة الطلبة بتحديد القرائن ذات الصلة.') },
      ],
      correctOrder: ['passage', 'clues', 'infer', 'justify'],
      effective: draft(
        "Students moved from clues to inference to justification, so Ms. Emma can see where each student's reasoning stands.",
        'انتقل الطلبة من القرائن إلى الاستنتاج ثم التبرير، فأصبح بإمكان المعلمة إيما رؤية مستوى تفكير كل طالب.',
      ),
      lessEffective: draft(
        'In this order it is harder to tell whether inferences rest on clues or on guesses.',
        'بهذا الترتيب يصعب التمييز بين الاستنتاجات القائمة على القرائن وتلك القائمة على التخمين.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ['Hands go up with answers, but nobody points to the text.', 'تُرفع الأيدي بالإجابات، لكن لا أحد يشير إلى النص.'],
          ['The evidence is unclear. Ms. Emma rethinks the steps.', 'الأدلة غير واضحة؛ فتعيد المعلمة إيما التفكير في الخطوات.'],
        ),
        hint: draft('Present the text, find clues, infer, then justify.', 'عرض النص، ثم تحديد القرائن، ثم الاستنتاج، ثم التبرير.'),
      },
    },
    {
      kind: 'dropdown',
      id: 'eng-c3',
      slot: '5-7',
      title: draft('Uncover the Misconception', 'اكشف المفهوم الخاطئ'),
      prompt: tr('A student says Adam is nervous but explains, “I just think he is.”', 'يقول أحد الطلبة إن آدم متوتر، لكنه يوضّح: «أظن ذلك فحسب».'),
      template: tr('Ms. Emma should use {1} to encourage the student to {2}.', 'ينبغي للمعلمة إيما استخدام {1} لتشجيع الطالب على {2}.'),
      slots: [
        {
          options: [
            { id: 'direct', text: tr('Directly provide the explanation', 'تقديم التفسير مباشرة') },
            { id: 'ebq', text: tr('Evidence-based questioning', 'الأسئلة القائمة على الأدلة') },
            { id: 'vocab', text: tr('Vocabulary memorization', 'حفظ المفردات') },
          ],
          correct: 'ebq',
        },
        {
          options: [
            { id: 'repeat', text: tr("Repeat the teacher's answer", 'تكرار إجابة المعلمة') },
            { id: 'support', text: tr('Support the inference using clues from the text', 'دعم الاستنتاج بقرائن من النص') },
            { id: 'every', text: tr('Identify every unfamiliar word', 'تحديد كل كلمة غير مألوفة') },
          ],
          correct: 'support',
        },
      ],
      effective: draft(
        'The student points to the watch and the deep breath. The inference now stands on evidence.',
        'يشير الطالب إلى الساعة والنفَس العميق؛ فأصبح الاستنتاج قائمًا على الدليل.',
      ),
      lessEffective: draft(
        'The inference may be right, but without clues the reasoning stays hidden. Questions help the student find the evidence.',
        'قد يكون الاستنتاج صحيحًا، لكن التفكير يبقى خفيًا دون قرائن. الأسئلة تساعد الطالب على إيجاد الدليل.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(['The student shrugs again: “He just seems nervous.”', 'يهز الطالب كتفيه مجددًا: «يبدو متوترًا فحسب».']),
        choice: choice(
          ['What does Ms. Emma ask next?', 'ماذا تسأل المعلمة إيما بعد ذلك؟'],
          [
            [
              'q1',
              true,
              ['“Which words in the text make you think so?”', '«ما الكلمات في النص التي جعلتك تظن ذلك؟»'],
              [
                'The student rereads and finds the watch, the notes and the deep breath. The reasoning becomes visible.',
                'يعيد الطالب القراءة فيجد الساعة والملاحظات والنفَس العميق؛ فيظهر تفكيره.',
              ],
            ],
            [
              'q2',
              false,
              ["“Good. Adam is nervous. Let's move on.”", '«أحسنت، آدم متوتر. لننتقل إلى ما بعده».'],
              [
                'Affirming helps, but the class does not see how the inference was built. Asking for clues models the skill.',
                'التأكيد مفيد، لكن الصف لا يرى كيف بُني الاستنتاج. طلب القرائن يقدّم نموذجًا للمهارة.',
              ],
            ],
          ],
        ),
        variants: [
          {
            id: 'A',
            when: 'Evidence shows an inference not supported by the text (personal experience or a guess).',
            scene: lines([
              "Another student says: “He's late, because I'm always late on Mondays.”",
              'يقول طالب آخر: «إنه متأخر، لأنني أتأخر دائمًا يوم الاثنين».',
            ]),
            choice: choice(
              ['How does Ms. Emma respond?', 'كيف تستجيب المعلمة إيما؟'],
              [
                [
                  'a1',
                  true,
                  ['Ask: “What in the text tells us he is late?”', 'تسأل: «ما الذي في النص يخبرنا أنه متأخر؟»'],
                  [
                    'The student checks the idea against the text. Experience is a starting point; the text decides.',
                    'يقارن الطالب فكرته بالنص؛ فالتجربة الشخصية نقطة بداية، والنص هو الحَكَم.',
                  ],
                ],
                [
                  'a2',
                  false,
                  ['Say: “That isn\'t right. He isn\'t late.”', 'تقول: «هذا غير صحيح، إنه ليس متأخرًا».'],
                  [
                    'The correction is fair, but the student may not learn to check ideas against the text. A question builds that habit.',
                    'التصحيح في محله، لكن الطالب قد لا يتعلم مقارنة أفكاره بالنص. السؤال يبني هذه العادة.',
                  ],
                ],
              ],
            ),
          },
          {
            id: 'B',
            when: 'A student gives a sound inference but cannot justify it.',
            scene: lines([
              'A student says “nervous” with confidence but cannot point to a single clue.',
              'يقول أحد الطلبة «متوتر» بثقة، لكنه لا يستطيع الإشارة إلى أي قرينة.',
            ]),
            choice: choice(
              ['What does Ms. Emma do?', 'ماذا تفعل المعلمة إيما؟'],
              [
                [
                  'b1',
                  true,
                  ['Ask the student to underline two clues that support the inference.', 'تطلب من الطالب وضع خط تحت قرينتين تدعمان الاستنتاج.'],
                  [
                    'Underlining clues turns a feeling into evidence, and shows the class how to justify an inference.',
                    'تحديد القرائن يحوّل الانطباع إلى دليل، ويُري الصف كيف يُبرَّر الاستنتاج.',
                  ],
                ],
                [
                  'b2',
                  false,
                  ['Accept the answer, since the inference is reasonable.', 'قبول الإجابة، لأن الاستنتاج معقول.'],
                  [
                    'The inference is reasonable, but the success criteria ask for evidence. Asking for clues helps the student meet them.',
                    'الاستنتاج معقول، لكن معايير النجاح تتطلب دليلًا. طلب القرائن يساعد الطالب على تحقيقها.',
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
      id: 'eng-c4',
      slot: '7-10',
      title: draft('Every Student Matters', 'كل طالب مهم'),
      prompt: draft(
        'Based on the discussion, Ms. Emma identifies three groups of students. Match each group with the most appropriate response.',
        'بناءً على النقاش، تحدّد المعلمة إيما ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة الأنسب.',
      ),
      groups: [
        { id: 'explicit', text: tr('Struggling to identify explicit information', 'طلبة يواجهون صعوبة في تحديد المعلومات الصريحة') },
        { id: 'basic', text: tr('Able to identify clues and make basic inferences', 'طلبة قادرون على تحديد القرائن وتقديم استنتاجات بسيطة') },
        { id: 'strong', text: tr('Strong inference and justification skills', 'طلبة يمتلكون مهارات قوية في الاستنتاج والتبرير') },
      ],
      responses: [
        {
          id: 'pw-prereq',
          text: tr(
            'Targeted prerequisite reading practice through Alef Pathways English Reading',
            'تدريب قرائي مستهدف على المتطلبات السابقة عبر مسارات ألف لقراءة اللغة الإنجليزية',
          ),
        },
        { id: 'ncle', text: tr('Planned NCLE reading activity', 'نشاط القراءة المخطط له على منصة ألف') },
        {
          id: 'pw-enrich',
          text: tr(
            'Pathways enrichment using more complex texts at an appropriate reading level',
            'أنشطة إثرائية عبر مسارات ألف باستخدام نصوص أكثر تعقيدًا ضمن مستوى قرائي مناسب',
          ),
        },
      ],
      pairs: { explicit: 'pw-prereq', basic: 'ncle', strong: 'pw-enrich' },
      effective: draft(
        'Ms. Emma has planned support, core reading and enrichment based on readiness, for the stages after the Launch.',
        'خطّطت المعلمة إيما للدعم والقراءة الأساسية والإثراء وفق مستوى الاستعداد، لتنفيذها في المراحل التالية من الحصة.',
      ),
      lessEffective: draft(
        'Some groups may not get what they need yet. Matching responses to the evidence keeps the learning goal within reach for all.',
        'قد لا تحصل بعض المجموعات على ما تحتاج إليه بعد. ربط الاستجابات بالأدلة يُبقي هدف التعلّم في متناول الجميع.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ["Ms. Emma looks again at the students' clues and inferences.", 'تعود المعلمة إيما إلى قرائن الطلبة واستنتاجاتهم.'],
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
      id: 'eng-b1',
      draft: true,
      text: tr(
        'A student infers solely from personal experience rather than evidence.',
        'يستنتج أحد الطلبة اعتمادًا على تجربته الشخصية وحدها بدلًا من الأدلة.',
      ),
      scene: lines([
        'A student says: “Adam is bored. I always check my watch when I\'m bored.”',
        'يقول أحد الطلبة: «آدم يشعر بالملل؛ فأنا أنظر إلى ساعتي دائمًا عندما أشعر بالملل».',
      ]),
      choice: choice(
        ['How does Ms. Emma respond?', 'كيف تستجيب المعلمة إيما؟'],
        [
          [
            'o1',
            true,
            ['Ask: “What else in the text fits, or doesn\'t fit, with bored?”', 'تسأل: «ما الذي في النص يتفق مع الشعور بالملل، أو لا يتفق معه؟»'],
            [
              "Weighing all the clues shows the notes and deep breath point elsewhere, without dismissing the student's idea.",
              'موازنة القرائن كلها تُظهر أن الملاحظات والنفَس العميق تشير إلى شعور آخر، دون التقليل من فكرة الطالب.',
            ],
          ],
          [
            'o2',
            false,
            ["Tell the student that personal experience doesn't count.", 'تخبر الطالب أن التجربة الشخصية لا تُحتسب.'],
            [
              'Experience can spark an inference; it just needs checking against the text. Framing it that way keeps the student engaged.',
              'قد تُطلق التجربة الشخصية استنتاجًا، لكنها تحتاج إلى التحقق منها بالنص. هذا الطرح يُبقي الطالب متفاعلًا.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'eng-b2',
      draft: true,
      text: tr("Students disagree about a character's emotions.", 'يختلف الطلبة حول مشاعر إحدى الشخصيات.'),
      scene: lines(['One group says Adam is nervous; another says he is excited.', 'تقول مجموعة إن آدم متوتر، وتقول أخرى إنه متحمس.']),
      choice: choice(
        ['What does Ms. Emma do?', 'ماذا تفعل المعلمة إيما؟'],
        [
          [
            'o1',
            true,
            ['Ask each side to defend its view with clues from the text.', 'تطلب من كل فريق الدفاع عن رأيه بقرائن من النص.'],
            [
              'Disagreement becomes a reason to return to the text. Both sides practice justifying with evidence.',
              'يصبح الاختلاف دافعًا للعودة إلى النص، ويتدرّب الفريقان على التبرير بالأدلة.',
            ],
          ],
          [
            'o2',
            false,
            ['Settle it quickly by giving the class her own reading.', 'تحسم الأمر سريعًا بإخبار الصف بقراءتها الخاصة.'],
            [
              'A quick answer saves time, but the class loses a chance to weigh evidence. The debate itself builds the skill.',
              'الإجابة السريعة توفّر الوقت، لكن الصف يخسر فرصة موازنة الأدلة؛ فالنقاش نفسه يبني المهارة.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'eng-b3',
      draft: true,
      text: tr('A student struggles with vocabulary essential to the passage.', 'يواجه أحد الطلبة صعوبة في مفردات أساسية لفهم النص.'),
      scene: lines(['A student asks quietly: “What does ‘repeatedly’ mean?”', 'يسأل أحد الطلبة بصوت خافت: «ما معنى كلمة repeatedly؟»']),
      choice: choice(
        ['How does Ms. Emma help?', 'كيف تساعده المعلمة إيما؟'],
        [
          [
            'o1',
            true,
            ['Briefly clarify the word in context, then return to the clues.', 'توضّح معنى الكلمة في سياقها بإيجاز، ثم تعود إلى القرائن.'],
            [
              'A quick, in-context explanation removes the barrier while keeping the focus on inference.',
              'التوضيح السريع في السياق يزيل العائق، ويُبقي التركيز على الاستنتاج.',
            ],
          ],
          [
            'o2',
            false,
            ['Stop and teach all the unfamiliar words in the passage.', 'تتوقف لتشرح جميع الكلمات غير المألوفة في النص.'],
            [
              'Vocabulary matters, but teaching every word can crowd out the inference goal. Clarify what blocks meaning.',
              'المفردات مهمة، لكن شرح كل كلمة قد يطغى على هدف الاستنتاج. يكفي توضيح ما يعيق فهم المعنى.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'eng-b4',
      draft: true,
      text: tr(
        'Advanced readers unlock an ambiguous text with multiple defensible interpretations.',
        'يفتح القرّاء المتقدمون نصًا غامضًا يحتمل أكثر من تفسير يمكن الدفاع عنه.',
      ),
      scene: lines(['Two strong readers finish early and ask for something harder.', 'ينهي قارئان متقدمان العمل مبكرًا، ويطلبان شيئًا أصعب.']),
      choice: choice(
        ['What does Ms. Emma plan for them?', 'ماذا تخطط لهما المعلمة إيما؟'],
        [
          [
            'o1',
            true,
            ['An ambiguous text where they defend different interpretations with evidence.', 'نص غامض يدافعان فيه عن تفسيرات مختلفة بالأدلة.'],
            [
              'Ambiguity stretches strong readers: there is no single answer, only better-justified ones.',
              'الغموض يمثّل تحديًا للقرّاء المتقدمين: فلا توجد إجابة واحدة، بل إجابات أفضل تبريرًا.',
            ],
          ],
          [
            'o2',
            false,
            ['More passages at the same level.', 'مزيد من النصوص في المستوى نفسه.'],
            [
              'Extra practice keeps them busy, but a richer text grows their skill further.',
              'التدرّب الإضافي يُبقيهما منشغلَين، لكن النص الأغنى ينمّي مهارتهما أكثر.',
            ],
          ],
        ],
      ),
    },
  ],
  achievement: tr('Strategic Reading Facilitator', 'ميسّر القراءة الاستراتيجية'),
};
