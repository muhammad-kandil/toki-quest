import type { Mission } from '../types';
import { choice, draft, lines, src, tr } from '../l';

/** Arabic G7 — ما وراء الكلمات. Authored in Arabic (SIX_SUBJECTS.md §4); English is the translation. */
export const arabic: Mission = {
  id: 'arabic',
  grade: 7,
  topic: src('Main Idea and Supporting Details', 'تحديد الفكرة الرئيسة والتفاصيل الداعمة'),
  title: tr('Beyond the Words', 'ما وراء الكلمات'),
  teacher: { id: 'mariam', name: src('Ms. Mariam', 'المعلمة مريم'), gender: 'f' },
  intro: lines(
    [
      'Ms. Mariam enters her Grade 7 class and shows a short text about trees in cities in Present Mode.',
      'تدخل المعلمة مريم الصف السابع، وتعرض نصًا قصيرًا عن الأشجار في المدن باستخدام وضع العرض.',
    ],
    [
      'Some students find it hard to tell the main idea from details; others have advanced reading skills.',
      'يجد بعض الطلبة صعوبة في التمييز بين الفكرة الرئيسة والتفاصيل، ويمتلك آخرون مهارات قرائية متقدمة.',
    ],
    ["She has ten minutes to uncover students' readiness and prepare them to learn.", 'أمامها عشر دقائق للكشف عن مستويات استعداد الطلبة وتهيئتهم للتعلّم.'],
  ),
  stimulus: tr(
    'Trees help improve the quality of life in cities: they purify the air, ease high temperatures and provide natural spaces that help people relax. That is why modern cities are keen to increase green spaces.',
    'تسهم الأشجار في تحسين جودة الحياة في المدن؛ فهي تنقّي الهواء، وتخفّف من ارتفاع درجات الحرارة، وتوفّر مساحات طبيعية تساعد الإنسان على الاسترخاء. لذلك، تحرص المدن الحديثة على زيادة المساحات الخضراء.',
  ),
  pathways: true,
  challenges: [
    {
      kind: 'mcq',
      id: 'ar-c1',
      slot: '0-2',
      title: draft('The Bell Has Rung', 'قُرِع الجرس'),
      prompt: tr('How should Ms. Mariam begin the lesson?', 'كيف ينبغي للمعلمة مريم أن تبدأ الحصة؟'),
      options: [
        {
          id: 'a',
          text: tr(
            'Ask students to read the whole text and answer the questions independently.',
            'مطالبة الطلبة بقراءة النص كاملًا والإجابة عن الأسئلة بصورة مستقلة.',
          ),
        },
        { id: 'b', text: tr('Explain the meanings of all the vocabulary in the text.', 'شرح معاني جميع المفردات الواردة في النص.') },
        {
          id: 'c',
          text: tr(
            'Present the learning intention and success criteria using Present Mode, clarifying the target reading skill.',
            'عرض هدف التعلّم ومعايير النجاح باستخدام وضع العرض، مع توضيح المهارة القرائية المستهدفة.',
          ),
        },
        { id: 'd', text: tr('Ask students to memorize the main idea of the text.', 'مطالبة الطلبة بحفظ الفكرة الرئيسة للنص.') },
      ],
      correct: 'c',
      effective: draft(
        'Students know the target skill: telling the main idea from supporting details.',
        'يعرف الطلبة المهارة المستهدفة: التمييز بين الفكرة الرئيسة والتفاصيل الداعمة.',
      ),
      lessEffective: draft(
        'Students may read without knowing the skill in focus. Sharing the learning intention first guides their reading.',
        'قد يقرأ الطلبة دون أن يعرفوا المهارة المطلوبة. توضيح هدف التعلّم أولًا يوجّه قراءتهم.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(
          ['A student asks: “Do we memorize the text, or look for something in it?”', 'تسأل إحدى الطالبات: «هل نحفظ النص أم نبحث عن شيء فيه؟»'],
          ['Ms. Mariam pauses to refocus the class.', 'تتوقف المعلمة مريم لتعيد تركيز الصف.'],
        ),
        choice: choice(
          ['How does Ms. Mariam refocus the class?', 'كيف تعيد المعلمة مريم تركيز الصف؟'],
          [
            [
              'r1',
              true,
              ['Pause and share the learning intention and success criteria in Present Mode.', 'التوقف قليلًا وعرض هدف التعلّم ومعايير النجاح باستخدام وضع العرض.'],
              [
                'Students now know what to look for in the text: the main idea and what supports it.',
                'أصبح الطلبة يعرفون ما يبحثون عنه في النص: الفكرة الرئيسة وما يدعمها.',
              ],
            ],
            [
              'r2',
              false,
              ['Ask students to reread the text carefully.', 'الطلب من الطلبة إعادة قراءة النص بتمعّن.'],
              [
                'Rereading helps, but it needs a clear goal. Naming the target skill makes it more effective.',
                'إعادة القراءة مفيدة، لكنها تحتاج إلى هدف واضح. توضيح المهارة المستهدفة يجعلها أكثر فاعلية.',
              ],
            ],
          ],
        ),
      },
    },
    {
      kind: 'order',
      id: 'ar-c2',
      slot: '2-5',
      title: draft('Build the Learning Sequence', 'ابنِ تسلسل التعلّم'),
      prompt: draft(
        'Ms. Mariam wants to see how well students identify the main idea. Arrange the cards in the most appropriate sequence.',
        'تريد المعلمة مريم الكشف عن قدرة الطلبة على تحديد الفكرة الرئيسة. ترتيب البطاقات في التسلسل الأنسب.',
      ),
      cards: [
        { id: 'relation', text: tr('Discuss the relationship between the details and the main idea.', 'مناقشة العلاقة بين التفاصيل والفكرة الرئيسة.') },
        { id: 'present', text: tr('Present the short text.', 'عرض النص القصير.') },
        { id: 'formulate', text: tr('Ask students to formulate the main idea.', 'مطالبة الطلبة بصياغة الفكرة الرئيسة.') },
        { id: 'read', text: tr('Give students time to read and identify the important details.', 'منح الطلبة وقتًا للقراءة وتحديد التفاصيل المهمة.') },
      ],
      correctOrder: ['present', 'read', 'formulate', 'relation'],
      effective: draft(
        'Students built the main idea from the details, showing who can tell them apart and who needs support.',
        'بنى الطلبة الفكرة الرئيسة من التفاصيل، فظهر بوضوح من يميّز بينهما ومن يحتاج إلى دعم.',
      ),
      lessEffective: draft(
        'In this order it is harder to see whether students can tell the main idea from the details.',
        'بهذا الترتيب يصعب معرفة ما إذا كان الطلبة يميّزون الفكرة الرئيسة من التفاصيل.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ['Students write main ideas before reading the text closely.', 'يكتب الطلبة أفكارًا رئيسة قبل أن يقرؤوا النص بتمعّن.'],
          ['The evidence is incomplete. Ms. Mariam rethinks the steps.', 'الأدلة غير مكتملة؛ فتعيد المعلمة مريم التفكير في الخطوات.'],
        ),
        hint: draft(
          'Present the text, give reading time, ask for the main idea, then discuss the relationship.',
          'عرض النص، ثم منح الطلبة وقتًا للقراءة، ثم طلب صياغة الفكرة الرئيسة، ثم مناقشة العلاقة.',
        ),
      },
    },
    {
      kind: 'dropdown',
      id: 'ar-c3',
      slot: '5-7',
      title: draft('Uncover the Misconception', 'اكشف المفهوم الخاطئ'),
      prompt: tr('A student says the main idea of the text is: “Trees purify the air.”', 'يقول أحد الطلبة إن الفكرة الرئيسة للنص هي: «الأشجار تنقّي الهواء».'),
      template: tr('The teacher should use {1} to help the student {2}.', 'ينبغي للمعلمة استخدام {1} لمساعدة الطالب على {2}.'),
      slots: [
        {
          options: [
            { id: 'gq', text: tr('Guided questions', 'الأسئلة الموجّهة') },
            { id: 'direct', text: tr('Giving the answer directly', 'تقديم الإجابة مباشرة') },
            { id: 'reread', text: tr('Rereading the text without guidance', 'إعادة قراءة النص دون توجيه') },
          ],
          correct: 'gq',
        },
        {
          options: [
            {
              id: 'distinguish',
              text: tr('distinguish between the main idea and supporting details', 'التمييز بين الفكرة الرئيسة والتفاصيل الداعمة'),
            },
            { id: 'first', text: tr('memorize the first sentence', 'حفظ الجملة الأولى') },
            { id: 'longest', text: tr('identify the longest sentence in the text', 'تحديد أطول جملة في النص') },
          ],
          correct: 'distinguish',
        },
      ],
      effective: draft(
        'Questions lead the student to see that clean air is a detail supporting a broader idea: quality of life in cities.',
        'تقود الأسئلة الطالب إلى ملاحظة أن تنقية الهواء تفصيل يدعم فكرة أعم عن جودة الحياة في المدن.',
      ),
      lessEffective: draft(
        'A direct answer may fix this one, but the student needs to discover the difference between idea and detail.',
        'قد تصحّح الإجابة المباشرة هذا الخطأ، لكن الطالب يحتاج إلى أن يكتشف بنفسه الفرق بين الفكرة والتفصيل.',
      ),
      recovery: {
        task: 'choose',
        scene: lines(['The student seems sure: “But the text talks about purifying the air!”', 'يبدو الطالب مقتنعًا: «لكن النص يتحدث عن تنقية الهواء!»']),
        choice: choice(
          ['What does Ms. Mariam ask next?', 'ماذا تسأل المعلمة مريم بعد ذلك؟'],
          [
            [
              'q1',
              true,
              ['“Is the text only about air? What do all the sentences share?”', '«هل يتحدث النص عن الهواء فقط؟ ما الذي تشترك فيه كل الجمل؟»'],
              [
                'The student notices that air, heat and relaxation are details supporting one broader idea.',
                'يلاحظ الطالب أن الهواء والحرارة والاسترخاء تفاصيل تدعم فكرة واحدة أعم.',
              ],
            ],
            [
              'q2',
              false,
              ['“Not quite. The main idea is in the first sentence.”', '«ليس تمامًا، فالفكرة الرئيسة في الجملة الأولى».'],
              [
                'The student may remember where the idea sits in this text, but a question helps them find it in any text.',
                'قد يتذكر الطالب موقع الفكرة في هذا النص، لكن السؤال يساعده على تمييزها في أي نص.',
              ],
            ],
          ],
        ),
        variants: [
          {
            id: 'A',
            when: 'Content misconception: a supporting detail is taken as the main idea.',
            scene: lines(['Another student adds: “The main idea is that trees reduce heat.”', 'يضيف طالب آخر: «الفكرة الرئيسة هي أن الأشجار تخفّف الحرارة».']),
            choice: choice(
              ['How does Ms. Mariam uncover this confusion?', 'كيف تكشف المعلمة مريم عن هذا الالتباس؟'],
              [
                [
                  'a1',
                  true,
                  ['Ask: “If we removed this sentence, would the text\'s idea still stand?”', 'تسأل: «لو حذفنا هذه الجملة، هل تبقى فكرة النص قائمة؟»'],
                  [
                    'The student finds the idea still stands, and realizes the sentence is a supporting detail.',
                    'يكتشف الطالب أن الفكرة تبقى قائمة، فيدرك أن الجملة تفصيل داعم لا فكرة رئيسة.',
                  ],
                ],
                [
                  'a2',
                  false,
                  ['Ask the student to look for another answer.', 'تطلب من الطالب البحث عن إجابة أخرى.'],
                  [
                    'The student may find another answer, but not why the first was a detail. A guided question shows why.',
                    'قد يجد الطالب إجابة أخرى، لكنه لن يعرف لماذا كانت إجابته الأولى تفصيلًا. السؤال الموجّه يوضّح ذلك.',
                  ],
                ],
              ],
            ),
          },
          {
            id: 'B',
            when: 'A student states the main idea but cannot justify it.',
            scene: lines([
              'A student says: “Trees improve life in cities,” but cannot explain her choice.',
              'تقول طالبة: «الأشجار تحسّن الحياة في المدن»، لكنها لا تستطيع تفسير اختيارها.',
            ]),
            choice: choice(
              ['What does Ms. Mariam ask for?', 'ماذا تطلب المعلمة مريم؟'],
              [
                [
                  'b1',
                  true,
                  ['Ask her to name two details from the text that support this idea.', 'تطلب منها ذكر تفصيلين من النص يدعمان هذه الفكرة.'],
                  [
                    'Linking the idea to its details turns a good answer into clear understanding the class can share.',
                    'ربط الفكرة بتفاصيلها يحوّل الإجابة الجيدة إلى فهم واضح يستفيد منه الصف.',
                  ],
                ],
                [
                  'b2',
                  false,
                  ['Thank her and move to the next question.', 'تشكرها وتنتقل إلى السؤال التالي.'],
                  [
                    'Thanks motivate, but the success criteria ask for justification. Asking for details helps her meet them.',
                    'الشكر محفّز، لكن معايير النجاح تتطلب تبرير الفكرة. طلب التفاصيل يساعدها على تحقيقها.',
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
      id: 'ar-c4',
      slot: '7-10',
      title: draft('Every Student Matters', 'كل طالب مهم'),
      prompt: draft(
        'Based on the discussion, Ms. Mariam identifies three groups of students. Match each group with the most appropriate response.',
        'بناءً على النقاش، تحدّد المعلمة مريم ثلاث مجموعات من الطلبة. مطابقة كل مجموعة مع الاستجابة الأنسب.',
      ),
      groups: [
        { id: 'explicit', text: tr('Students who struggle to identify explicit information', 'طلبة يواجهون صعوبة في تحديد المعلومات الصريحة') },
        { id: 'skills', text: tr('Students who have the necessary reading skills', 'طلبة يمتلكون المهارات القرائية اللازمة') },
        { id: 'mastery', text: tr('Students who show mastery of the skill', 'طلبة يظهرون تمكّنًا من المهارة') },
      ],
      responses: [
        { id: 'pw-prereq', text: tr('Targeted activities through Alef Pathways Arabic Reading', 'أنشطة مستهدفة عبر مسارات ألف للقراءة باللغة العربية') },
        { id: 'ncle', text: tr('Continue with the planned activity on the Alef Platform', 'متابعة النشاط المخطط له على منصة ألف') },
        {
          id: 'pw-enrich',
          text: tr('Enrichment activities through Alef Pathways using more complex texts', 'أنشطة إثرائية عبر مسارات ألف باستخدام نصوص أكثر تعقيدًا'),
        },
      ],
      pairs: { explicit: 'pw-prereq', skills: 'ncle', mastery: 'pw-enrich' },
      effective: draft(
        'Ms. Mariam has planned support, core learning and enrichment based on readiness, for the stages after the Launch.',
        'خطّطت المعلمة مريم للدعم والتعلّم الأساسي والإثراء وفق مستوى الاستعداد، لتنفيذها في المراحل التالية من الحصة.',
      ),
      lessEffective: draft(
        'Some groups may not get what they need yet. Matching responses to the evidence keeps the learning goal within reach for all.',
        'قد لا تحصل بعض المجموعات على ما تحتاج إليه بعد. ربط الاستجابات بالأدلة يُبقي هدف التعلّم في متناول الجميع.',
      ),
      recovery: {
        task: 'reattempt',
        scene: lines(
          ["Ms. Mariam looks again at the students' main ideas.", 'تعود المعلمة مريم إلى الأفكار الرئيسة التي صاغها الطلبة.'],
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
      id: 'ar-b1',
      draft: true,
      text: tr("A student confuses the text's title with its main idea.", 'يخلط أحد الطلبة بين عنوان النص وفكرته الرئيسة.'),
      scene: lines(['A student says: “The main idea is: Trees in cities.”', 'يقول أحد الطلبة: «الفكرة الرئيسة هي: الأشجار في المدن».']),
      choice: choice(
        ['How does Ms. Mariam respond?', 'كيف تستجيب المعلمة مريم؟'],
        [
          [
            'o1',
            true,
            [
              'Ask: “That\'s the topic. What does the writer say about trees in cities?”',
              'تسأل: «هذا موضوع النص. ماذا يقول الكاتب عن الأشجار في المدن؟»',
            ],
            [
              'The question moves the student from the topic to the idea: what the text says about it.',
              'يساعد السؤال الطالب على الانتقال من الموضوع إلى الفكرة، أي ما يقوله النص عنه.',
            ],
          ],
          [
            'o2',
            false,
            ['Tell the student the title is not the main idea.', 'تخبره أن العنوان ليس هو الفكرة الرئيسة.'],
            [
              'That is accurate, but the student needs a way to tell them apart. Asking what the writer says gives that tool.',
              'التوضيح صحيح، لكن الطالب يحتاج إلى أداة للتمييز بينهما. السؤال عمّا يقوله الكاتب يقدّم هذه الأداة.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'ar-b2',
      draft: true,
      text: tr('A student chooses a supporting detail as the main idea.', 'يختار طالب تفصيلًا داعمًا باعتباره الفكرة الرئيسة.'),
      scene: lines(['A student chooses: “Trees provide spaces to relax.”', 'تختار طالبة: «توفّر الأشجار مساحات للاسترخاء».']),
      choice: choice(
        ['What does Ms. Mariam do?', 'ماذا تفعل المعلمة مريم؟'],
        [
          [
            'o1',
            true,
            ['Ask students to sort the sentences: which one covers all the others?', 'تطلب من الطلبة تصنيف الجمل: أيّها يشمل الجمل الأخرى؟'],
            [
              'Students find that the main idea gathers all the details, and relaxing is just one of them.',
              'يكتشف الطلبة أن الفكرة الرئيسة تجمع التفاصيل كلها، وأن الاسترخاء واحد منها.',
            ],
          ],
          [
            'o2',
            false,
            ['Call on another student for a different answer.', 'تطلب من طالب آخر تقديم إجابة مختلفة.'],
            [
              'The class may hear a sharper answer, but the student may not see why hers differs. Sorting shows the difference.',
              'قد يسمع الصف إجابة أدق، لكن الطالبة قد لا تفهم سبب الاختلاف. التصنيف يوضّح الفرق.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'ar-b3',
      draft: true,
      text: tr(
        'Some students struggle to understand vocabulary that affects the meaning.',
        'يواجه بعض الطلبة صعوبة في فهم المفردات المؤثرة في المعنى.',
      ),
      scene: lines(['A student asks: “What does ‘purify’ mean?”', 'يسأل أحد الطلبة: «ما معنى تنقّي؟»']),
      choice: choice(
        ['How does Ms. Mariam help?', 'كيف تساعده المعلمة مريم؟'],
        [
          [
            'o1',
            true,
            ['Briefly clarify the word from context, then return to the main idea.', 'توضّح معنى الكلمة من سياقها بإيجاز، ثم تعود إلى الفكرة الرئيسة.'],
            [
              'A quick in-context explanation removes the barrier without pulling students away from the learning goal.',
              'التوضيح السريع في السياق يزيل العائق دون أن يُبعد الطلبة عن هدف التعلّم.',
            ],
          ],
          [
            'o2',
            false,
            ['Stop to explain all the vocabulary in the text.', 'تتوقف لشرح جميع مفردات النص.'],
            [
              'Vocabulary matters, but explaining all of it can crowd out the main-idea skill. Clarify what affects meaning.',
              'المفردات مهمة، لكن شرحها كلها قد يطغى على مهارة الفكرة الرئيسة. يكفي توضيح ما يؤثر في المعنى.',
            ],
          ],
        ],
      ),
    },
    {
      id: 'ar-b4',
      draft: true,
      text: tr(
        'An enrichment challenge unlocks for advanced students, comparing two texts.',
        'يُفتح تحدٍّ إثرائي للطلبة المتقدمين يتضمن المقارنة بين نصّين.',
      ),
      scene: lines(['Advanced students finish early and ask for a new challenge.', 'ينهي طلبة متقدمون المهمة مبكرًا ويطلبون تحديًا جديدًا.']),
      choice: choice(
        ['What does Ms. Mariam plan for them?', 'ماذا تخطط لهم المعلمة مريم؟'],
        [
          [
            'o1',
            true,
            ['Two texts on green spaces: compare their main ideas and details.', 'نصّان عن المساحات الخضراء: يقارنون فكرتيهما الرئيستين وتفاصيلهما.'],
            [
              'Comparing two texts deepens the same skill and gives advanced students a fitting challenge.',
              'المقارنة بين نصّين تعمّق المهارة نفسها، وتمثّل تحديًا مناسبًا للمتقدمين.',
            ],
          ],
          [
            'o2',
            false,
            ['Another text at the same level to find its main idea.', 'نص آخر بالمستوى نفسه لتحديد فكرته الرئيسة.'],
            ['Extra practice helps, but comparing two texts grows the skill further.', 'التدرّب الإضافي مفيد، لكن المقارنة بين نصّين تنمّي المهارة أكثر.'],
          ],
        ],
      ),
    },
  ],
  achievement: tr('Reading Comprehension Facilitator', 'ميسّر الفهم القرائي'),
};
