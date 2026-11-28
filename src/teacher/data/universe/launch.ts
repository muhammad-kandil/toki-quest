/**
 * Launch scenarios: L01 (entry hub) and L02–L05 (after-launch pool).
 * Grade 7 · Science · dissolving and the particle model. On the board: a
 * beaker of water on a scale and a spoonful of sugar (200 g + 10 g → 210 g).
 * Yesterday: the particle model of solids and liquids.
 */
import { T, ch, clue, card, fx, uch, uout, scenario, uprofile, type UScenario } from './kit';

/* ================================================================ L01 */
export const L01: UScenario = scenario({
  code: 'L01',
  kind: 'scenario',
  phase: 'launch',
  title: T(['The First Five Minutes', 'الدقائق الخمس الأولى']),
  takeaway: T(['Find where each student is starting before you choose what to do.', 'اكتشفي نقطة انطلاق كل طالب قبل أن تختاري ما تفعلينه.']),
  intro: [T(['Tap each student to look closer. You choose the order.', 'اضغطي على كل طالب لتنظري عن قرب. أنتِ تختارين الترتيب.'])],
  discovers: ['assign', 'see-why', 'ai-helper', 'practice', 'teams', 'present-mode'],
  events: [
    {
      id: 'ahmed', kind: 'early-finisher', on: 'ahmed', interaction: 'investigate',
      line: T(['"Miss, I already know this. Can I do something else?"', '«أستاذة، أنا أعرف هذا الدرس. ممكن أعمل شيئًا آخر؟»']),
      ask: T(['The Confidence Detective: three pieces of evidence before you decide.', 'محقّق الثقة: ثلاثة أدلة قبل أن تقرّري.']),
      investigate: {
        clues: [
          clue('answer', ['His prediction', 'توقّعه'], ['"Water 200 g, sugar 10 g. After it dissolves, what will the scale read?"', '«الماء ٢٠٠ غ، والسكر ١٠ غ. بعد أن يذوب، ماذا سيقرأ الميزان؟»']),
          clue('explain', ['His explanation', 'شرحه'], ['"Why?"', '«لماذا؟»']),
          clue('apply', ['A new situation', 'موقف جديد'], ['"Now we leave the beaker open and boil the water away. What does the scale read then?"', '«والآن نترك الكأس مفتوحة ونغلي الماء حتى يتبخّر. ماذا يقرأ الميزان حينها؟»']),
        ],
        profiles: [
          uprofile('secure', 35, 'u.ahmed:secure', {
            answer: ['"210 g." Straight away.', '«٢١٠ غ.» فورًا.'],
            explain: ['"The sugar particles are still there, spread out between the water particles."', '«جسيمات السكر ما زالت موجودة، منتشرة بين جسيمات الماء.»'],
            apply: ['"Less: the water particles escape as steam, but the sugar stays behind." Right, and he says why.', '«أقل: جسيمات الماء تخرج بخارًا، لكن السكر يبقى.» صحيح، ويقول السبب.'],
          }),
          uprofile('fragile', 35, 'u.ahmed:fragile', {
            answer: ['"210 g." Correct.', '«٢١٠ غ.» صحيحة.'],
            explain: ['"Because mass always stays the same. That\'s the rule."', '«لأن الكتلة تبقى ثابتة دائمًا. هذه هي القاعدة.»'],
            apply: ['"Still 210 g." His rule gives the wrong answer once something can leave the beaker.', '«ما زالت ٢١٠ غ.» قاعدته تقوده إلى إجابة خاطئة حين يمكن لشيء أن يخرج من الكأس.'],
          }),
          uprofile('transfer', 30, 'u.ahmed:transfer', {
            answer: ['"210 g." Correct.', '«٢١٠ غ.» صحيحة.'],
            explain: ['"The sugar is still in there. You can taste it." Clear.', '«السكر ما زال فيها. نقدر أن نتذوّقه.» واضح.'],
            apply: ['"Boiling… I don\'t know how particles fit with that." Using the particle model in a new situation stops him.', '«الغليان… لا أعرف كيف أطبّق الجسيمات عليه.» يتوقّف حين يحتاج إلى استخدام نموذج الجسيمات في موقف جديد.'],
          }),
        ],
      },
      choices: [
        ch(['Assign him a challenge', 'كلّفيه بتحدٍّ'], ['Assign', 'التكليف'], 'ahmedExtend', { ifFlag: 'u.ahmed:secure' }),
        ch(['Let him start the main task now', 'دعيه يبدأ المهمة الرئيسية الآن'], ['Main task', 'المهمة الرئيسية'], 'ahmedAhead', { ifFlag: 'u.ahmed:secure', minutes: 0 }),
        ch(['"When does that rule work, and when not?"', '«متى تنطبق هذه القاعدة، ومتى لا؟»'], ['See Why', 'اعرف السبب'], 'ahmedSeeWhy', { ifFlag: 'u.ahmed:fragile' }),
        ch(['Give him the harder task anyway', 'أعطيه المهمة الأصعب على أي حال'], ['Challenge', 'تحدٍّ'], 'ahmedRuleBreaks', { ifFlag: 'u.ahmed:fragile', minutes: 0 }),
        ch(['Two-minute refresher: draw particles when water boils', 'تذكير في دقيقتين: رسم الجسيمات عند غليان الماء'], ['Targeted support', 'دعم موجّه'], 'ahmedRefresher', { ifFlag: 'u.ahmed:transfer' }),
        ch(['Note it; come back after the launch', 'دوّنيها وعودي إليها بعد الافتتاح'], ['Note for later', 'ملاحظة لاحقة'], 'ahmedNoted', { ifFlag: 'u.ahmed:transfer', minutes: 0 }),
      ],
    },
    {
      id: 'sara', kind: 'needs-help', on: 'sara', interaction: 'investigate',
      line: T(['"Miss… I still don\'t really get yesterday\'s lesson."', '«أستاذة… ما زلت لم أفهم درس أمس جيدًا.»']),
      ask: T(['Find the Missing Piece: her notebook, her tablet, and what she says.', 'ابحثي عن القطعة الناقصة: دفترها، وجهازها، وما تقوله.']),
      investigate: {
        clues: [
          clue('notebook', ['Notebook', 'الدفتر'], ['Yesterday: the particle model.', 'درس الأمس: نموذج الجسيمات.']),
          clue('tablet', ['Tablet', 'الجهاز اللوحي'], ['Yesterday\'s practice questions.', 'أسئلة التدريب من الأمس.']),
          clue('bubble', ['What she says', 'ما تقوله'], ['"What part don\'t you get?"', '«أي جزء لم تفهميه؟»']),
        ],
        profiles: [
          uprofile('prerequisite', 30, 'u.sara:prerequisite', {
            notebook: ['Her diagram of a liquid is one solid blue block, with no particles in it.', 'رسمها للسائل كتلة زرقاء واحدة، دون أي جسيمات.'],
            tablet: ['She stopped at question 2: "What is between the particles in a liquid?"', 'توقّفت عند السؤال ٢: «ماذا يوجد بين جسيمات السائل؟»'],
            bubble: ['"How is water made of particles? It\'s just water."', '«كيف يكون الماء جسيمات؟ هو مجرد ماء!»'],
          }),
          uprofile('misconception', 25, 'u.sara:misconception', {
            notebook: ['"Sugar + water → water. The sugar is gone." Three times, neatly.', '«سكر + ماء ← ماء. السكر اختفى.» ثلاث مرات، بخط مرتّب.'],
            tablet: ['The same answer three times: dissolved means disappeared.', 'الإجابة نفسها ثلاث مرات: الذوبان يعني الاختفاء.'],
            bubble: ['"It disappears, Miss. You can\'t see it, so it isn\'t there."', '«يختفي يا أستاذة. ما دمنا لا نراه، فهو غير موجود.»'],
          }),
          uprofile('explanation', 25, 'u.sara:explanation', {
            notebook: ['Yesterday\'s explanation copied neatly; her own diagram below it is blank.', 'شرح الأمس منسوخ بترتيب، ورسمها تحته فارغ.'],
            tablet: ['She replayed yesterday\'s explanation twice and stopped at the same point.', 'أعادت شرح الأمس مرتين وتوقّفت عند النقطة نفسها.'],
            bubble: ['"I listened. \'Particles spreading out\' just didn\'t make sense to me."', '«استمعتُ، لكنني لم أفهم معنى "الجسيمات تنتشر".»'],
          }),
          uprofile('independent', 20, 'u.sara:independent', {
            notebook: ['Correct diagrams, with a lot of rubbing out.', 'رسومات صحيحة، مع كثير من المسح.'],
            tablet: ['6 of 8 right, slowly, two answers changed at the last second.', '٦ من ٨ صحيحة، ببطء، وإجابتان غيّرتهما في اللحظة الأخيرة.'],
            bubble: ['"I think I get it. I\'m just not sure I\'ll remember."', '«أظن أنني فهمت. لكنني لست متأكدة أنني سأتذكّر.»'],
          }),
        ],
      },
      choices: [
        ch(['Go back one step: draw water as particles together', 'عودي خطوة إلى الوراء: لنرسم الماء جسيمات معًا'], ['Readiness support', 'دعم الاستعداد'], 'saraBridge', { ifFlag: 'u.sara:prerequisite' }),
        ch(['Start the new topic; she\'ll catch up', 'ابدئي الموضوع الجديد، وستلحق'], ['Continue', 'متابعة'], 'saraLater', { ifFlag: 'u.sara:prerequisite', minutes: 0 }),
        ch(['"Show me where the sugar went"', '«أريني أين ذهب السكر»'], ['See Why', 'اعرف السبب'], 'saraSeeWhy', { ifFlag: 'u.sara:misconception' }),
        ch(['Tell her the sugar is still there', 'أخبريها أن السكر ما زال موجودًا'], ['Re-explain', 'إعادة الشرح'], 'saraRule', { ifFlag: 'u.sara:misconception' }),
        ch(['Let her ask for another explanation', 'دعيها تطلب شرحًا آخر'], ['AI Helper', 'المساعد الذكي'], 'saraAnother', { ifFlag: 'u.sara:explanation' }),
        ch(['Explain it again, more slowly', 'اشرحي مرة أخرى، ببطء'], ['Re-explain', 'إعادة الشرح'], 'saraSlower', { ifFlag: 'u.sara:explanation', minutes: 0 }),
        ch(['A short practice set first', 'مجموعة تدريب قصيرة أولًا'], ['Practice', 'التدريب'], 'saraPractice', { ifFlag: 'u.sara:independent' }),
        ch(['"You\'ve got this. Let\'s go on."', '«أنتِ قادرة. لنتابع.»'], ['Encourage', 'تشجيع'], 'saraTrust', { ifFlag: 'u.sara:independent', minutes: 0 }),
      ],
    },
    {
      id: 'omar', kind: 'low-participation', on: 'omar', interaction: 'investigate',
      line: T(['"What are we doing today?"', '«ماذا سنفعل اليوم؟»']),
      ask: T(['What\'s Behind the Silence? Look before you decide.', 'ماذا وراء الصمت؟ انظري قبل أن تقرّري.']),
      investigate: {
        clues: [
          clue('desk', ['His desk', 'طاولته'], ['What is on his desk?', 'ماذا على طاولته؟']),
          clue('face', ['Where he\'s looking', 'إلى أين ينظر'], ['Where is his attention?', 'أين انتباهه؟']),
          clue('reply', ['What he says', 'ما يقوله'], ['"Are you OK, Omar?"', '«هل أنت بخير يا عمر؟»']),
        ],
        profiles: [
          uprofile('purpose', 30, 'u.omar:purpose', {
            desk: ['His book is open on last week\'s chapter.', 'كتابه مفتوح على فصل الأسبوع الماضي.'],
            face: ['He keeps looking from the beaker on the scale to the others.', 'ينظر من الكأس على الميزان إلى زملائه، مرة بعد مرة.'],
            reply: ['"What\'s the scale for? I don\'t know what we\'re supposed to learn."', '«لماذا الميزان؟ لا أعرف ماذا يُفترض أن نتعلّم.»'],
          }),
          uprofile('confidence', 25, 'u.omar:confidence', {
            desk: ['A prediction, "210 g", written and rubbed out. You can still read it.', 'توقّع «٢١٠ غ» مكتوب ثم ممسوح. ما زال بالإمكان قراءته.'],
            face: ['He looks down whenever you look his way.', 'ينظر إلى الأسفل كلما نظرتِ نحوه.'],
            reply: ['"I\'ll probably get it wrong."', '«غالبًا سأخطئ.»'],
          }),
          uprofile('barrier', 25, 'u.omar:barrier', {
            desk: ['His tablet is stuck on the login screen.', 'جهازه عالق على شاشة تسجيل الدخول.'],
            face: ['He watches his neighbour\'s screen from the side.', 'يراقب شاشة جاره من الجانب.'],
            reply: ['"It\'s fine, Miss. I\'ll just watch."', '«لا بأس يا أستاذة. سأتفرّج فقط.»'],
          }),
          uprofile('distraction', 20, 'u.omar:distraction', {
            desk: ['A football pitch drawn in the margin.', 'ملعب كرة قدم مرسوم على الهامش.'],
            face: ['He is still looking back towards the corridor, where they are setting up for sports day.', 'ما زال ينظر نحو الممرّ، حيث يجهّزون لليوم الرياضي.'],
            reply: ['"Is the race today, Miss?"', '«هل السباق اليوم يا أستاذة؟»'],
          }),
        ],
      },
      choices: [
        ch(['Put today\'s learning intention up for everyone', 'اعرضي هدف التعلّم للجميع'], ['Present Mode', 'وضع العرض'], 'omarIntention', { ifFlag: 'u.omar:purpose' }),
        ch(['Tell him quietly what today is about', 'أخبريه بهدوء عن موضوع اليوم'], ['One-to-one', 'حديث فردي'], 'omarWhisper', { ifFlag: 'u.omar:purpose', minutes: 0 }),
        ch(['"Everyone write one prediction. No names."', '«ليكتب كل واحد توقّعًا. دون أسماء.»'], ['Low-risk start', 'بداية بلا مخاطرة'], 'omarLowRisk', { ifFlag: 'u.omar:confidence' }),
        ch(['Tell a partner first', 'دعيه يخبر زميله أولًا'], ['Teams', 'الفرق'], 'omarPartner', { ifFlag: 'u.omar:confidence' }),
        ch(['Share a screen and give him a job', 'شاشة مشتركة ومهمة له'], ['Remove the barrier', 'إزالة العائق'], 'omarWayIn', { ifFlag: 'u.omar:barrier' }),
        ch(['Sort the login after the launch', 'حلّي مشكلة الدخول بعد الافتتاح'], ['Later', 'لاحقًا'], 'omarWatches', { ifFlag: 'u.omar:barrier', minutes: 0 }),
        ch(['"Sports day! What happens to the powder in your sports drink?"', '«اليوم الرياضي! ماذا يحدث للمسحوق في مشروبك الرياضي؟»'], ['Connect to the day', 'ربط بيومه'], 'omarHook', { ifFlag: 'u.omar:distraction' }),
        ch(['Move him nearer the board', 'انقليه إلى مقعد قرب السبورة'], ['Move closer', 'تقريبه من السبورة'], 'omarSeat', { ifFlag: 'u.omar:distraction', minutes: 0 }),
      ],
    },
    {
      id: 'omarGuess', kind: 'new-event', on: 'omar', interaction: 'investigate',
      line: T(['Omar\'s prediction: "200 g. The sugar melts away."', 'توقّع عمر: «٢٠٠ غ. السكر ينصهر ويختفي.»']),
      ask: T(['His first contribution today, and it hides a misconception.', 'أول مشاركة له اليوم، وتخفي فهمًا خاطئًا.']),
      investigate: {
        clues: [
          clue('note', ['His sticky note', 'ورقته اللاصقة'], ['What did he write?', 'ماذا كتب؟']),
          clue('why', ['"Why that number?"', '«لماذا هذا الرقم؟»'], ['Ask him how he got it.', 'اسأليه كيف وصل إليه.']),
        ],
        profiles: [
          uprofile('melts', 1, 'u.omarGuess', {
            note: ['"200 g", with a drawing of an ice cube dripping.', '«٢٠٠ غ»، مع رسم لمكعب ثلج يقطر ماءً.'],
            why: ['"The sugar melts, like ice. Then it\'s just water, so it\'s only the water\'s weight."', '«السكر ينصهر، مثل الثلج. ثم يصير كله ماءً، فيبقى وزن الماء وحده.»'],
          }),
        ],
      },
      choices: [
        ch(['"Where did the sugar particles go?"', '«أين ذهبت جسيمات السكر؟»'], ['See Why', 'اعرف السبب'], 'omarSeeWhy'),
        ch(['Ask the class: 200 g or 210 g?', 'اسألي الصف: ٢٠٠ غ أم ٢١٠ غ؟'], ['Class discussion', 'نقاش صفّي'], 'omarClassVote'),
      ],
    },
    {
      id: 'board', kind: 'new-event', on: 'board',
      line: T(['Bring Learning to Life', 'أحيي التعلّم']),
      ask: T(['How will the lesson open?', 'كيف سيبدأ الدرس؟']),
      choices: [
        ch(['Share the learning intention', 'اعرضي هدف التعلّم'], ['Present Mode', 'وضع العرض'], 'boardPresent'),
        ch(['"Where have you seen something dissolve?"', '«أين رأيتم شيئًا يذوب؟»'], ['Prior-knowledge discussion', 'نقاش المعرفة السابقة'], 'boardDiscuss'),
      ],
    },
    {
      id: 'laptop', kind: 'new-event', on: 'laptop',
      line: T(['Build Your Learning Journey', 'صمّمي رحلة التعلّم']),
      ask: T(['A simplified, illustrative planning view: place today\'s practices in the three lesson stages.', 'عرض تخطيط مبسّط وتوضيحي: ضعي ممارسات اليوم في مراحل الدرس الثلاث.']),
      choices: [ch(['Open the planner', 'افتحي المخطّط'], ['Planning puzzle', 'لغز التخطيط'], 'journey', { minutes: 0 })],
    },
    {
      id: 'bookshelf', kind: 'new-event', on: 'bookshelf',
      line: T(['Something is tucked behind the atlas.', 'هناك شيء مخبّأ خلف الأطلس.']),
      ask: T(['Optional. It won\'t change the lesson.', 'اختياري، ولن يغيّر الدرس.']),
      choices: [ch(['Look behind the atlas', 'انظري خلف الأطلس'], ['Hidden discovery', 'اكتشاف مخفي'], 'recipeCard', { minutes: 0 })],
    },
  ],
  outcomes: [
    uout('ahmedExtend', 'good', ['Ready for more', 'مستعد للمزيد'], ['You assign him his own question: "Does stirring change the mass? Design a test." He starts drawing a table of before-and-after readings.', 'تكلّفينه بسؤاله الخاص: «هل يغيّر التحريك الكتلة؟ صمّم تجربة.» ويبدأ برسم جدول لقراءات الميزان قبل وبعد.'], [fx('ahmed', 1, 1)], { xp: 30, discover: 'assign', setFlag: 'u.stretch', studentDelta: [{ id: 'ahmed', key: 'readiness', delta: 1 }] }),
    uout('ahmedAhead', 'mixed', ['He finishes first, again', 'يُنهي قبل الجميع، مرة أخرى'], ['The main task takes him four minutes. Then he waits. The evidence said he was ready for more.', 'المهمة الرئيسية تأخذ منه أربع دقائق. ثم ينتظر. الأدلة قالت إنه مستعد للمزيد.'], [fx('ahmed', 0, -1)], { xp: 30 }),
    uout('ahmedSeeWhy', 'insight', ['The rule meets the steam', 'القاعدة تصطدم بالبخار'], ['"When does mass stay the same?" He thinks about the open beaker. "Oh. Only if nothing can get out."', '«متى تبقى الكتلة ثابتة؟» يفكّر في الكأس المفتوحة. «آه. فقط إذا لم يخرج شيء.»'], [fx('ahmed', 1, 0)], { xp: 30, discover: 'see-why', setFlag: 'u.evidence' }),
    uout('ahmedRuleBreaks', 'mixed', ['The rule will break later', 'القاعدة ستخذله لاحقًا'], ['The harder task has a fizzy tablet in an open cup. His rule says the mass stays the same, and he doesn\'t notice the bubbles leaving.', 'في المهمة الأصعب قرص فوّار في كوب مفتوح. قاعدته تقول إن الكتلة ثابتة، ولا ينتبه إلى الفقاعات وهي تخرج.'], [fx('ahmed', -1, 0)], { xp: 30, opensNeeds: ['ahmed-evidence'] }),
    uout('ahmedRefresher', 'good', ['One step back, then forward', 'خطوة إلى الوراء، ثم إلى الأمام'], ['Two quick drawings: water particles close together, then flying off as steam. He answers the boiling question himself.', 'رسمتان سريعتان: جسيمات الماء متقاربة، ثم تنطلق بخارًا. ويجيب عن سؤال الغليان بنفسه.'], [fx('ahmed', 1, 1)], { xp: 30 }),
    uout('ahmedNoted', 'mixed', ['Noted, not yet solved', 'دُوِّنت الملاحظة، ولم تُحلّ المشكلة بعد'], ['You write "particles in new situations" next to his name. Until then, every "what if" question will stop him.', 'تكتبين «الجسيمات في مواقف جديدة» بجانب اسمه. وحتى ذلك الحين، سيتوقّف عند كل سؤال «ماذا لو».'], [], { xp: 30, opensNeeds: ['ahmed-evidence'] }),
    uout('saraBridge', 'insight', ['The missing piece', 'القطعة الناقصة'], ['You draw water as dots close together, then add sugar dots between them. "So the sugar goes in the gaps?" The particle model was the missing step. It will need more than five minutes.', 'ترسمين الماء نقاطًا متقاربة، ثم تضيفين نقاط السكر بينها. «إذن السكر يدخل في الفراغات؟» نموذج الجسيمات كان الخطوة الناقصة، وسيحتاج إلى أكثر من خمس دقائق.'], [fx('sara', 1, 1)], { xp: 30, setFlag: 'u.saraBridged', opensNeeds: ['sara-gap'] }),
    uout('saraLater', 'mixed', ['The gap goes with her', 'الفجوة ترافقها'], ['She starts dissolving without the particle model. By the second question she will be stuck again.', 'تبدأ درس الذوبان دون نموذج الجسيمات. وعند السؤال الثاني ستتعثّر من جديد.'], [fx('sara', 0, -1)], { xp: 30, opensNeeds: ['sara-gap'] }),
    uout('saraSeeWhy', 'insight', ['"Gone" means "can\'t see it"', '«اختفى» تعني «لا أراه»'], ['"I can\'t see it, so it\'s gone." The same idea, three times yesterday. Now you both know what to test: if it\'s gone, why is the water sweet?', '«لا أراه، إذن اختفى.» الفكرة نفسها كتبتها ثلاث مرات أمس. الآن تعرفين أنتِ وسارة ما يجب اختباره: إذا اختفى، فلماذا الماء حلو؟'], [fx('sara', 1, 1)], { xp: 30, discover: 'see-why', setFlag: 'u.evidence', opensNeeds: ['sara-gap'] }),
    uout('saraRule', 'mixed', ['Told, not changed', 'سمعت التصحيح، ولم تتغيّر فكرتها'], ['She nods and writes "the sugar is still there". On the next question she writes "it disappears" again.', 'تومئ وتكتب «السكر ما زال موجودًا». وفي السؤال التالي تكتب «يختفي» من جديد.'], [], { xp: 30, opensNeeds: ['sara-gap'] }),
    uout('saraAnother', 'good', ['Another way in', 'مدخل آخر'], ['She asks for it explained differently and gets marbles and rice: pour rice into a jar of marbles and it fills the gaps, and the jar weighs both. "Oh. The sugar is the rice."', 'تطلب شرحًا مختلفًا فتحصل على مثال الكرات الزجاجية والأرز: صُبّ الأرز في وعاء مليء بالكرات الزجاجية فيملأ الفراغات بينها، والوعاء يزن الاثنين معًا. «آه. السكر هو الأرز.»'], [fx('sara', 1, 1)], { xp: 30, discover: 'ai-helper' }),
    uout('saraSlower', 'mixed', ['The same words, slower', 'الكلمات نفسها، أبطأ'], ['She listens carefully. It still doesn\'t land: it was the explanation, not the speed.', 'تستمع بانتباه، لكن الفكرة لا تصلها: المشكلة في الشرح نفسه، لا في سرعته.'], [], { xp: 30, opensNeeds: ['sara-gap'] }),
    uout('saraPractice', 'good', ['A little more, before new', 'قليل من التدريب، قبل الجديد'], ['Four short particle drawings, all right. Her shoulders drop: now she believes it.', 'أربعة رسوم قصيرة للجسيمات، كلها صحيحة. ترتاح كتفاها: الآن تصدّق أنها فهمت.'], [fx('sara', 1, 1)], { xp: 30, discover: 'practice', studentDelta: [{ id: 'sara', key: 'confidence', delta: 1 }] }),
    uout('saraTrust', 'mixed', ['Encouraged, still unsure', 'متشجّعة، لكنها غير واثقة'], ['"You\'ve got this." She smiles, and still checks every answer with her neighbour.', '«أنتِ قادرة.» تبتسم، لكنها ما زالت تتحقّق من كل إجابة مع جارتها.'], [], { xp: 30 }),
    uout('omarIntention', 'good', ['Now he knows', 'الآن يعرف'], ['"Today: find out what happens to the mass when sugar dissolves." Up for everyone. Omar looks at the scale again, differently.', '«اليوم: نكتشف ماذا يحدث للكتلة حين يذوب السكر.» معروض للجميع. وينظر عمر إلى الميزان من جديد، بطريقة مختلفة.'], [fx('omar', 0, 2)], { xp: 30, discover: 'present-mode', setFlag: 'u.intention' }),
    uout('omarWhisper', 'good', ['He knows; his table doesn\'t', 'هو يعرف، وزملاء طاولته لا يعرفون'], ['You tell him quietly and he starts. Two others at his table still look lost.', 'تخبرينه بهدوء فيبدأ. واثنان آخران على طاولته ما زالا تائهين.'], [fx('omar', 0, 1)], { xp: 30 }),
    uout('omarLowRisk', 'insight', ['One prediction, no names', 'توقّع واحد، دون أسماء'], ['Everyone writes a prediction on a sticky note. Omar writes one. His first contribution today.', 'يكتب كل واحد توقّعًا على ورقة لاصقة. ويكتب عمر توقّعه. أول مشاركة له اليوم.'], [fx('omar', 0, 1)], { xp: 30, next: { event: 'omarGuess', after: 0 } }),
    uout('omarPartner', 'good', ['Partner first', 'الزميل أولًا'], ['He tells Sara before the class hears it. "I think 210, because the sugar is still in there," he says, and he\'s right.', 'يخبر سارة قبل أن يسمعه الصف: «أظن ٢١٠، لأن السكر ما زال فيها.» وهو محقّ.'], [fx('omar', 0, 2)], { xp: 30, discover: 'teams', setFlag: 'u.peerVoice', studentDelta: [{ id: 'omar', key: 'participation', delta: 1 }] }),
    uout('omarWayIn', 'good', ['The barrier was the screen', 'العائق كان الشاشة'], ['Shared screen, and his job is to read the scale out loud. The silence was never about the science.', 'شاشة مشتركة، ومهمته أن يقرأ الميزان بصوت مسموع. الصمت لم يكن يومًا بسبب العلوم.'], [fx('omar', 0, 2)], { xp: 30, studentDelta: [{ id: 'omar', key: 'participation', delta: 1 }] }),
    uout('omarWatches', 'mixed', ['Watching from the side', 'يتفرّج من الجانب'], ['He watches the launch on someone else\'s screen. He will join late, if at all.', 'يتابع الافتتاح على شاشة غيره. وسينضم متأخرًا، إن انضم.'], [], { xp: 30, opensNeeds: ['omar-voice'] }),
    uout('omarHook', 'good', ['Sports day, in a bottle', 'اليوم الرياضي، في قارورة'], ['"The powder disappears… but the drink tastes of it." Omar turns from the corridor to the beaker.', '«المسحوق يختفي… لكن طعمه يبقى في المشروب.» يلتفت عمر من الممرّ إلى الكأس.'], [fx('omar', 0, 2)], { xp: 30 }),
    uout('omarSeat', 'mixed', ['Closer, still elsewhere', 'أقرب، لكنه ما زال بعيدًا'], ['He is nearer the board now. His eyes are still on the corridor.', 'صار أقرب إلى السبورة. لكن عينيه ما زالتا على الممرّ.'], [], { xp: 30, opensNeeds: ['omar-voice'] }),
    uout('omarSeeWhy', 'insight', ['Melting, not dissolving', 'انصهار، لا ذوبان في الماء'], ['"It melts, like ice." Now you know what the lesson\'s first example needs to show: melting needs heat; dissolving needs water.', '«ينصهر، مثل الثلج.» الآن تعرفين ما يجب أن يُظهره أول مثال في الدرس: الانصهار يحتاج إلى حرارة، والذوبان يحتاج إلى ماء.'], [fx('omar', 1, 0)], { xp: 30, discover: 'see-why', setFlag: 'u.evidence' }),
    uout('omarClassVote', 'good', ['His prediction starts a discussion', 'توقّعه يفتح نقاشًا'], ['"200 or 210?" The class splits. Two students argue it out with a drawing of particles. Omar\'s prediction started the best discussion of the morning.', '«٢٠٠ أم ٢١٠؟» ينقسم الصف. ويتناقش طالبان برسم للجسيمات. توقّع عمر فتح أفضل نقاش في الصباح.'], [fx('omar', 1, 1)], { xp: 30, setFlag: 'u.peerVoice', studentDelta: [{ id: 'omar', key: 'confidence', delta: 1 }] }),
    uout('boardPresent', 'good', ['The learning intention is up', 'هدف التعلّم معروض'], ['"Today: what happens to the mass when sugar dissolves?" Everyone can see what the scale is for.', '«اليوم: ماذا يحدث للكتلة حين يذوب السكر؟» الجميع يرى لماذا الميزان هنا.'], [fx('omar', 0, 1), fx('sara', 0, 1)], { discover: 'present-mode', setFlag: 'u.intention' }),
    uout('boardDiscuss', 'insight', ['Starting points, out loud', 'نقاط الانطلاق، بصوت مسموع'], ['"Sugar in tea." "Juice powder." "Salt in my mum\'s cooking." "It disappears." The answers show who already has the idea, and who thinks it\'s gone.', '«السكر في الشاي.» «مسحوق العصير.» «الملح في طبخ أمي.» «يختفي.» الإجابات تُظهر من لديه الفكرة، ومن يظن أنه اختفى.'], [fx('ahmed', 0, 1), fx('omar', 0, 1)], { setFlag: 'u.evidence' }),
    uout('journey', 'good', ['Your journey has a shape', 'رحلتكِ صار لها شكل'], ['Launch, facilitate, extend: today\'s plan has a shape. The planner shows one way, not the only way.', 'افتتاح، ثم تيسير، ثم توسّع: صار لخطة اليوم شكل. والمخطّط يعرض طريقة واحدة، لا الطريقة الوحيدة.'], [], { setFlag: 'u.journey' }),
    uout('recipeCard', 'insight', ['An old lab notebook', 'دفتر مختبر قديم'], ['"Sugar test: 210 g before, 210 g after!!!" in a student\'s handwriting from years ago. Someone else was surprised by this too. It goes in your notebook.', '«تجربة السكر: ٢١٠ غ قبل، ٢١٠ غ بعد!!!» بخط طالب قبل سنوات. هناك من تفاجأ بهذا قبلكِ أيضًا. تحفظينه في دفتركِ.'], [], { setFlag: 'u.collect:recipe' }),
  ],
  puzzle: {
    id: 'journey',
    title: T(['Build Your Learning Journey', 'صمّمي رحلة التعلّم']),
    intro: T(['A simplified, illustrative planning view. Place each practice in the stage where it fits. Some fit in more than one.', 'عرض تخطيط مبسّط وتوضيحي. ضعي كل ممارسة في المرحلة التي تناسبها. بعضها يناسب أكثر من مرحلة.']),
    cards: [
      { id: 'intention', text: T(['Share the learning intention', 'عرض هدف التعلّم']), stages: ['launch'] },
      { id: 'prior', text: T(['Find out what students already know', 'معرفة ما يعرفه الطلاب مسبقًا']), stages: ['launch', 'facilitate'] },
      { id: 'try', text: T(['Students run the weighing test', 'الطلاب يُجرون تجربة الوزن']), stages: ['facilitate'] },
      { id: 'compare', text: T(['Compare and discuss predictions', 'مقارنة التوقّعات ومناقشتها']), stages: ['facilitate'] },
      { id: 'support', text: T(['Support students who are stuck', 'دعم الطلاب المتعثّرين']), stages: ['facilitate'] },
      { id: 'reinforce', text: T(['Practise to reinforce', 'التدريب للتثبيت']), stages: ['facilitate', 'extend'] },
      { id: 'check', text: T(['Check understanding at the end', 'التحقّق من الفهم في النهاية']), stages: ['extend'] },
      { id: 'stretch', text: T(['Stretch students who are ready', 'إثراء الطلاب المستعدين']), stages: ['extend'] },
    ],
    badge: 'instructional-architect',
    xp: 100,
    note: T(['This sequence is one example, not a rule. Good lessons come back to practices across stages.', 'هذا الترتيب مثال واحد، لا قاعدة. الدروس الجيدة تعود إلى الممارسات في أكثر من مرحلة.']),
  },
  badges: [
    { id: 'instructional-architect', title: T(['Instructional Architect', 'مهندسة التعلّم']), why: T(['You built the lesson\'s journey across launch, facilitate and extend.', 'بنيتِ رحلة الدرس عبر الافتتاح والتيسير والتوسّع.']), icon: '▣', when: { flag: 'u.journey' } },
    { id: 'first-five', title: T(['Five Minutes Well Spent', 'خمس دقائق في مكانها']), why: T(['You looked before you acted, three times.', 'نظرتِ قبل أن تتصرّفي، ثلاث مرات.']), icon: '◔', when: 'always' },
  ],
});

/* ================================================================ L02 */
export const L02: UScenario = scenario({
  code: 'L02', kind: 'scenario', phase: 'launch', cooldown: 3, requires: { notVisited: ['L02'] },
  title: T(['What Do We Know?', 'ماذا نعرف؟']),
  takeaway: T(['Surface what the class already thinks before you teach, and build from the pattern.', 'أظهري ما يعتقده الصف قبل أن تشرحي، وانطلقي من النمط الذي يظهر.']),
  discovers: ['present-mode'],
  events: [
    {
      id: 'responses', kind: 'new-event', on: 'board', interaction: 'pattern',
      line: T(['"Where have you seen something dissolve?"', '«أين رأيتم شيئًا يذوب؟»']),
      ask: T(['Responses appear on the board. Tap the patterns before you decide where to start.', 'تظهر الإجابات على السبورة. اضغطي على الأنماط قبل أن تقرّري من أين تبدئين.']),
      task: {
        cards: [
          card('r1', ['Response', 'إجابة'], ['"Sugar in tea."', '«السكر في الشاي.»']),
          card('r2', ['Response', 'إجابة'], ['"Juice powder in water."', '«مسحوق العصير في الماء.»']),
          card('r3', ['Response', 'إجابة'], ['"Salt in cooking."', '«الملح في الطبخ.»']),
          card('r4', ['Response', 'إجابة'], ['"The sugar disappears."', '«السكر يختفي.»']),
          card('r5', ['Response', 'إجابة'], ['"Washing powder in the machine."', '«مسحوق الغسيل في الغسّالة.»']),
          card('r6', ['Response', 'إجابة'], ['"It melts."', '«ينصهر.»']),
          card('r7', ['Response', 'إجابة'], ['"It turns into water."', '«يتحوّل إلى ماء.»']),
          card('r8', ['Response', 'إجابة'], ['"I don\'t know."', '«لا أعرف.»']),
        ],
        patterns: [
          { id: 'everyday', label: T(['Everyday dissolving', 'ذوبان من الحياة اليومية']), cards: ['r1', 'r2', 'r3', 'r5'] },
          { id: 'gone', label: T(['Gone, melted, or turned to water', 'اختفى، أو انصهر، أو صار ماءً']), cards: ['r4', 'r6', 'r7'] },
          { id: 'unsure', label: T(['Not sure yet', 'غير متأكد بعد']), cards: ['r8'] },
        ],
        note: T(['Half the class knows dissolving from everyday life; three responses say the sugar is gone, melted, or became water.', 'نصف الصف يعرف الذوبان من حياته اليومية، وثلاث إجابات تقول إن السكر اختفى أو انصهر أو صار ماءً.']),
      },
      choices: [
        uch(['Build from everyday examples, then test "it disappears" on the scale', 'انطلقي من أمثلة الحياة اليومية، ثم اختبري «يختفي» على الميزان'], ['Present Mode', 'وضع العرض'], 'l2Build'),
        uch(['Correct "it disappears" straight away', 'صحّحي «يختفي» فورًا'], ['Correct it', 'تصحيح'], 'l2Correct', { minutes: 0 }),
        uch(['Go to the planned demo', 'انتقلي إلى العرض العملي المخطّط'], ['Plan', 'الخطة'], 'l2Plan', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('l2Build', 'good', ['Starting from them', 'البدء منهم'], ['"Sugar in tea: is the sugar still there? How could we find out?" The class\'s own example becomes the test, and "it disappears" gets weighed, not just told.', '«السكر في الشاي: هل ما زال موجودًا؟ كيف نعرف؟» يصبح مثال الصف هو التجربة، وتُوزن فكرة «يختفي» بدل أن تُصحَّح بالكلام.'], [fx('omar', 0, 1), fx('sara', 1, 0)], { xp: 30, discover: 'present-mode', setFlag: 'u.evidence' }),
    uout('l2Correct', 'mixed', ['Corrected, not changed', 'صُحّحت الفكرة، ولم تتغيّر'], ['You explain why the sugar is still there. The three who wrote it nod, and keep the idea.', 'تشرحين لماذا ما زال السكر موجودًا. والثلاثة الذين كتبوها يومئون، ويحتفظون بالفكرة.'], [], { xp: 30, opensNeeds: ['class-mis'] }),
    uout('l2Plan', 'mixed', ['Back to the plan', 'العودة إلى الخطة'], ['The planned demo is good. It doesn\'t start where they are.', 'العرض العملي المخطّط جيد، لكنه لا يبدأ من حيث هم.'], [], { xp: 30, opensNeeds: ['class-mis'] }),
  ],
});

/* ================================================================ L03 */
export const L03: UScenario = scenario({
  code: 'L03', kind: 'scenario', phase: 'launch', cooldown: 3, requires: { visited: ['L01'], notVisited: ['L03'] },
  title: T(['Ready for More', 'مستعد للمزيد']),
  takeaway: T(['Check that "ready" is real before you extend: fast is not the same as deep.', 'تأكّدي أن «الاستعداد» حقيقي قبل أن تُثري: السرعة لا تعني العمق.']),
  discovers: ['assign', 'see-why'],
  events: [
    {
      id: 'ready', kind: 'early-finisher', on: 'ahmed', interaction: 'compare',
      line: T(['"Miss, can I do the hard one?"', '«أستاذة، ممكن آخذ السؤال الصعب؟»']),
      ask: T(['Reveal his three pieces of work side by side and compare them before you extend.', 'اكشفي أعماله الثلاثة جنبًا إلى جنب وقارنيها قبل أن تُثري.']),
      investigate: {
        clues: [
          clue('answer', ['Prediction', 'التوقّع'], ['Today\'s first question.', 'السؤال الأول اليوم.']),
          clue('explain', ['Explanation', 'الشرح'], ['"Talk me through it."', '«اشرح لي.»']),
          clue('transfer', ['New situation', 'موقف جديد'], ['A fizzy tablet in an open cup, which he hasn\'t seen before.', 'قرص فوّار في كوب مفتوح، لم يره من قبل.']),
        ],
        profiles: [
          uprofile('secure', 1, 'u.l3:secure', {
            answer: ['210 g. Right.', '٢١٠ غ. صحيحة.'],
            explain: ['"The sugar particles spread between the water particles. Nothing leaves."', '«جسيمات السكر تنتشر بين جسيمات الماء. ولا شيء يخرج.»'],
            transfer: ['"Lighter: the gas escapes." Right, with the same reasoning.', '«أخفّ: الغاز يخرج.» صحيحة، وبالتعليل نفسه.'],
          }, 'u.ahmed:secure'),
          uprofile('fragile', 1, 'u.l3:fragile', {
            answer: ['210 g. Right.', '٢١٠ غ. صحيحة.'],
            explain: ['"Mass always stays the same."', '«الكتلة تبقى ثابتة دائمًا.»'],
            transfer: ['"Same mass." Wrong: his rule ignores the gas leaving.', '«الكتلة نفسها.» خاطئة: قاعدته تتجاهل الغاز الخارج.'],
          }, 'u.ahmed:fragile'),
          uprofile('transfer', 1, 'u.l3:transfer', {
            answer: ['210 g. Right.', '٢١٠ غ. صحيحة.'],
            explain: ['Clear.', 'واضح.'],
            transfer: ['Stuck: "I don\'t know how particles explain bubbles."', 'متوقّف: «لا أعرف كيف تفسّر الجسيمات الفقاعات.»'],
          }, 'u.ahmed:transfer'),
        ],
      },
      choices: [
        uch(['Assign an open problem: design your own mass test', 'كلّفيه بمسألة مفتوحة: صمّم تجربتك الخاصة لقياس الكتلة'], ['Assign', 'التكليف'], 'l3Open', { ifFlag: 'u.l3:secure' }),
        uch(['Give him more of the same, with harder numbers', 'أعطيه مسائل من النوع نفسه، بأعداد أصعب'], ['Harder set', 'مجموعة أصعب'], 'l3More', { ifFlag: 'u.l3:secure', minutes: 0 }),
        uch(['"Explain the fizzy tablet before we extend"', '«اشرح القرص الفوّار قبل أن ننتقل»'], ['See Why', 'اعرف السبب'], 'l3Why', { ifFlag: 'u.l3:fragile' }),
        uch(['Extend anyway; he\'s quick', 'أثري على أي حال، فهو سريع'], ['Extend', 'إثراء'], 'l3Anyway', { ifFlag: 'u.l3:fragile', minutes: 0 }),
        uch(['One bridging step, then assign the extension', 'خطوة تمهيدية واحدة، ثم كلّفيه بالإثراء'], ['Assign', 'التكليف'], 'l3Bridge', { ifFlag: 'u.l3:transfer' }),
        uch(['Extend anyway; he\'ll work it out', 'أثري على أي حال، وسيتدبّر الأمر'], ['Extend', 'إثراء'], 'l3Anyway', { ifFlag: 'u.l3:transfer', minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('l3Open', 'good', ['Deeper, not just further', 'أعمق، لا أبعد فقط'], ['"Does stirring, heating or the kind of sugar change the mass? Design the test, predict, then weigh." Harder than anything in the book, and his kind of hard.', '«هل يغيّر التحريك أو التسخين أو نوع السكر الكتلة؟ صمّم التجربة، وتوقّع، ثم زِن.» أصعب من أي شيء في الكتاب، وهو نوع الصعوبة الذي يناسبه.'], [fx('ahmed', 1, 1)], { xp: 30, discover: 'assign', setFlag: 'u.stretch', closesNeeds: ['ahmed-evidence'], studentDelta: [{ id: 'ahmed', key: 'readiness', delta: 1 }] }),
    uout('l3More', 'mixed', ['Faster, not further', 'أسرع، لا أبعد'], ['Ten more "what does the scale read?" questions, done in record time. He is busy, not stretched.', 'عشرة أسئلة أخرى من نوع «ماذا يقرأ الميزان؟»، أنهاها في وقت قياسي. مشغول، لكن دون تحدٍّ حقيقي.'], [], { xp: 30 }),
    uout('l3Why', 'insight', ['The rule meets the bubbles', 'القاعدة تصطدم بالفقاعات'], ['"The bubbles are gas… and they leave the cup. Oh." The extension can wait a day; his reasoning can\'t.', '«الفقاعات غاز… وتخرج من الكوب. آه.» الإثراء يمكنه الانتظار يومًا، أما تفكيره فلا.'], [fx('ahmed', 1, 0)], { xp: 30, discover: 'see-why', setFlag: 'u.evidence', closesNeeds: ['ahmed-evidence'] }),
    uout('l3Anyway', 'mixed', ['Extension on a crack', 'إثراء على أساس متصدّع'], ['He starts the extension fast and hits the same wall on step two.', 'يبدأ الإثراء بسرعة ويصطدم بالجدار نفسه عند الخطوة الثانية.'], [fx('ahmed', 0, -1)], { xp: 30, opensNeeds: ['ahmed-evidence'] }),
    uout('l3Bridge', 'good', ['One step, then up', 'خطوة، ثم إلى الأعلى'], ['A quick drawing of gas particles leaving the cup, then the open test. He finishes both.', 'رسم سريع لجسيمات الغاز وهي تخرج من الكوب، ثم التجربة المفتوحة. ويُنهي الاثنتين.'], [fx('ahmed', 1, 1)], { xp: 30, discover: 'assign', setFlag: 'u.stretch', closesNeeds: ['ahmed-evidence'] }),
  ],
});

/* ================================================================ L04 */
export const L04: UScenario = scenario({
  code: 'L04', kind: 'scenario', phase: 'launch', cooldown: 3, requires: { unresolved: ['sara-gap'], notVisited: ['L04'] },
  title: T(['Find the Missing Piece', 'ابحثي عن القطعة الناقصة']),
  takeaway: T(['"I don\'t get it" can mean four different things. Match the evidence to the need before you help.', '«لم أفهم» قد تعني أربعة أشياء مختلفة. طابقي الدليل مع الحاجة قبل أن تساعدي.']),
  discovers: ['need-help', 'see-why'],
  events: [
    {
      id: 'diagnose', kind: 'needs-help', on: 'sara', interaction: 'match',
      line: T(['Sara is stuck again on the second question.', 'سارة متعثّرة مرة أخرى عند السؤال الثاني.']),
      ask: T(['Match each piece of evidence to what it tells you, then decide.', 'طابقي كل دليل مع ما يدلّ عليه، ثم قرّري.']),
      task: {
        cards: [
          card('e1', ['Evidence', 'دليل'], ['Draws water as a solid block, with no particles.', 'ترسم الماء كتلة واحدة، دون جسيمات.']),
          card('e2', ['Evidence', 'دليل'], ['Writes "the sugar is gone" three times.', 'تكتب «السكر اختفى» ثلاث مرات.']),
          card('e3', ['Evidence', 'دليل'], ['Copied the explanation neatly; her own diagram is blank.', 'نسخت الشرح بترتيب، ورسمها هي فارغ.']),
          card('e4', ['Evidence', 'دليل'], ['Right, slowly, with a lot of rubbing out.', 'صحيحة، ببطء، مع كثير من المسح.']),
        ],
        targets: [
          card('t1', ['Interpretation', 'تفسير'], ['A missing prerequisite', 'متطلّب سابق ناقص']),
          card('t2', ['Interpretation', 'تفسير'], ['A misconception', 'فهم خاطئ']),
          card('t3', ['Interpretation', 'تفسير'], ['Needs another explanation', 'تحتاج إلى شرح آخر']),
          card('t4', ['Interpretation', 'تفسير'], ['Ready for independent practice', 'مستعدة للتدريب المستقل']),
        ],
        answer: { e1: 't1', e2: 't2', e3: 't3', e4: 't4' },
        note: T(['What she can\'t draw, what she repeats, and what she can do alone each point to a different need.', 'ما لا تستطيع رسمه، وما تكرّره، وما تستطيعه وحدها: كلٌّ منها يشير إلى حاجة مختلفة.']),
      },
      investigate: {
        clues: [clue('work', ['Her work today', 'عملها اليوم'], ['Which of these does her page show?', 'أيٌّ من هذه تُظهره ورقتها؟'])],
        profiles: [
          uprofile('prerequisite', 1, 'u.l4:prerequisite', { work: ['She can\'t show where the sugar goes: her water has no particles.', 'لا تستطيع أن تُظهر أين يذهب السكر: الماء في رسمها بلا جسيمات.'] }, 'u.sara:prerequisite'),
          uprofile('misconception', 1, 'u.l4:misconception', { work: ['"Sugar + water = water", again.', '«سكر + ماء = ماء»، مرة أخرى.'] }, 'u.sara:misconception'),
          uprofile('explanation', 1, 'u.l4:explanation', { work: ['Today\'s explanation copied, her own diagram blank.', 'شرح اليوم منسوخ، ورسمها فارغ.'] }, 'u.sara:explanation'),
          uprofile('carried', 1, 'u.l4:carried', { work: ['Yesterday\'s gap is back: her water is a blue block again.', 'عادت فجوة الأمس: الماء في رسمها كتلة زرقاء من جديد.'] }),
        ],
      },
      choices: [
        uch(['Guidance on the missing step only', 'توجيه في الخطوة الناقصة فقط'], ['Need Help', 'أحتاج مساعدة'], 'l4Step', { ifFlag: 'u.l4:prerequisite' }),
        uch(['Start the task; she\'ll pick it up', 'ابدئي المهمة، وستلحق'], ['Continue', 'متابعة'], 'l4Hope', { ifFlag: 'u.l4:prerequisite', minutes: 0 }),
        uch(['"Why does it feel like the sugar is gone?"', '«لماذا يبدو أن السكر اختفى؟»'], ['See Why', 'اعرف السبب'], 'l4Why', { ifFlag: 'u.l4:misconception' }),
        uch(['Tell her again that it\'s still there', 'أخبريها مرة أخرى أنه ما زال موجودًا'], ['Re-explain', 'إعادة الشرح'], 'l4Hope', { ifFlag: 'u.l4:misconception', minutes: 0 }),
        uch(['A different model: marbles and rice', 'نموذج مختلف: الكرات الزجاجية والأرز'], ['Need Help', 'أحتاج مساعدة'], 'l4Picture', { ifFlag: 'u.l4:explanation' }),
        uch(['The same explanation, once more', 'الشرح نفسه، مرة أخرى'], ['Re-explain', 'إعادة الشرح'], 'l4Hope', { ifFlag: 'u.l4:explanation', minutes: 0 }),
        uch(['Guidance on the step she stops at', 'توجيه في الخطوة التي تتوقّف عندها'], ['Need Help', 'أحتاج مساعدة'], 'l4Step', { ifFlag: 'u.l4:carried' }),
        uch(['Let her keep trying alone', 'دعيها تحاول وحدها'], ['Continue', 'متابعة'], 'l4Hope', { ifFlag: 'u.l4:carried', minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('l4Step', 'good', ['One step, named', 'خطوة واحدة، بالاسم'], ['"Draw the water as particles first." Just that. She adds the sugar particles between them herself.', '«ارسمي الماء جسيمات أولًا.» هذا فقط. وتضيف جسيمات السكر بينها بنفسها.'], [fx('sara', 1, 1)], { xp: 30, discover: 'need-help', setFlag: 'u.saraDiagnosed' }),
    uout('l4Why', 'insight', ['"I can\'t see it"', '«لا أراه»'], ['"If I can\'t see it, it isn\'t there." Now you know the idea to replace, not just the answer to fix. Taste and the scale will both argue with it.', '«إذا لم أره، فهو غير موجود.» الآن تعرفين الفكرة التي يجب تغييرها، لا الإجابة فقط. والطعم والميزان كلاهما سيدحضانها.'], [fx('sara', 1, 0)], { xp: 30, discover: 'see-why', setFlag: 'u.saraDiagnosed' }),
    uout('l4Picture', 'good', ['Marbles, then particles', 'الكرات الزجاجية، ثم الجسيمات'], ['Rice poured into a jar of marbles disappears into the gaps, and the jar gets heavier. "So it\'s hiding, not gone!" A different explanation, and it lands.', 'الأرز المصبوب في وعاء الكرات الزجاجية يختفي في الفراغات، والوعاء يصبح أثقل. «إذن هو مختبئ، لا مختفٍ!» شرح مختلف، ووصل.'], [fx('sara', 1, 1)], { xp: 30, discover: 'need-help', setFlag: 'u.saraDiagnosed' }),
    uout('l4Hope', 'mixed', ['Hoping it clicks', 'على أمل أن تفهم'], ['She tries again, the same way. The need is still there; you know a little more about it.', 'تحاول مرة أخرى، بالطريقة نفسها. الحاجة ما زالت قائمة، لكنكِ تعرفين عنها أكثر قليلًا.'], [], { xp: 30 }),
  ],
});

/* ================================================================ L05 */
export const L05: UScenario = scenario({
  code: 'L05', kind: 'scenario', phase: 'launch', cooldown: 3, requires: { visited: ['L01'], notVisited: ['L05'] },
  title: T(['Choose the Right Start', 'اختاري البداية المناسبة']),
  takeaway: T(['Every opening activity has a purpose; match it to what your evidence says students need.', 'لكل نشاط افتتاحي غرض؛ طابقيه مع ما تقوله أدلّتكِ عن حاجة الطلاب.']),
  discovers: ['assign'],
  events: [
    {
      id: 'starts', kind: 'new-event', on: 'laptop', interaction: 'sort',
      line: T(['Four ways to start today', 'أربع طرق لبدء الدرس اليوم']),
      ask: T(['Sort each opening activity by its purpose, then choose.', 'صنّفي كل نشاط افتتاحي حسب غرضه، ثم اختاري.']),
      task: {
        cards: [
          card('a1', ['Activity', 'نشاط'], ['Three warm-up questions on yesterday\'s particle model', 'ثلاثة أسئلة تمهيدية عن نموذج الجسيمات من الأمس']),
          card('a2', ['Activity', 'نشاط'], ['"Where have you seen something dissolve?"', '«أين رأيتم شيئًا يذوب؟»']),
          card('a3', ['Activity', 'نشاط'], ['A puzzling demo: the sugar vanishes. Where did it go?', 'عرض عملي محيّر: السكر يختفي. أين ذهب؟']),
          card('a4', ['Activity', 'نشاط'], ['Design your own mass test, for students who are ready', 'صمّم تجربتك الخاصة لقياس الكتلة، للطلاب المستعدين']),
        ],
        targets: [
          card('p1', ['Purpose', 'الغرض'], ['Check readiness', 'التحقّق من الاستعداد']),
          card('p2', ['Purpose', 'الغرض'], ['Activate prior knowledge', 'تنشيط المعرفة السابقة']),
          card('p3', ['Purpose', 'الغرض'], ['Spark curiosity', 'إثارة الفضول']),
          card('p4', ['Purpose', 'الغرض'], ['Stretch from the start', 'الإثراء من البداية']),
        ],
        answer: { a1: 'p1', a2: 'p2', a3: 'p3', a4: 'p4' },
        note: T(['The same five minutes can check, activate, spark or stretch. Today\'s evidence decides which you need, and it may differ by student.', 'الدقائق الخمس نفسها يمكن أن تتحقّق أو تنشّط أو تثير أو تُثري. وأدلّة اليوم تحدّد ما تحتاجينه، وقد يختلف من طالب لآخر.']),
      },
      choices: [
        uch(['Assign different starts to different students', 'كلّفي كل طالب ببداية مختلفة'], ['Assign', 'التكليف'], 'l5Different'),
        uch(['One warm-up for everyone', 'تمهيد واحد للجميع'], ['One start', 'بداية واحدة'], 'l5One', { minutes: 0 }),
        uch(['The fun one, for energy', 'النشاط الممتع، لبثّ الحيوية'], ['Energy', 'حيوية'], 'l5Fun', { minutes: 0 }),
      ],
    },
  ],
  outcomes: [
    uout('l5Different', 'good', ['Three starts, one lesson', 'ثلاث بدايات، ودرس واحد'], ['The particle warm-up for those who need a check, the vanishing-sugar demo for most, the open test for the ready. Everyone starts where they are.', 'التمهيد عن الجسيمات لمن يحتاج إلى تحقّق، والعرض العملي عن السكر المختفي لمعظم الصف، والتجربة المفتوحة للمستعدين. ويبدأ كلٌّ من حيث هو.'], [fx('ahmed', 0, 1), fx('sara', 0, 1)], { xp: 30, discover: 'assign', setFlag: 'u.differentiated' }),
    uout('l5One', 'mixed', ['Fair, and the same for all', 'عادل، وواحد للجميع'], ['Everyone does the warm-up. Ahmed finishes in a minute; Sara needs ten.', 'الجميع يحلّ التمهيد. أحمد ينهيه في دقيقة، وسارة تحتاج إلى عشر.'], [], { xp: 30 }),
    uout('l5Fun', 'mixed', ['Energy, without a purpose', 'حيوية، دون غرض'], ['The room wakes up. Nobody is closer to the particle model.', 'يستيقظ الصف. لكن لا أحد اقترب من نموذج الجسيمات.'], [fx('omar', 0, 1)], { xp: 30 }),
  ],
});

export const LAUNCH = [L01, L02, L03, L04, L05];
