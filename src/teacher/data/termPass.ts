/**
 * Term Pass: 12 stages, two lanes, both free. Owned by the content designer.
 * Studio decisions (docs/design/review/DECISIONS.md, 2026-11-29):
 *  - Stages move on MEANINGFUL FIRSTS (PASS_FIRSTS below), not on lessons
 *    played: each first moves the pass one stage.
 *  - Alef tools are NEVER Term Pass rewards (Alef rule): tools come from play.
 *  - Classroom lane: Ms. Mariam outfits, science-room decor, thank-you notes.
 *    Professional lane: story chapters, planner pages, community spotlights,
 *    each with its full text (`body`). Never priced.
 */
import type { Text } from '../../i18n/types';
import { t } from '../../i18n/types';

export interface TermPassStage {
  stage: number;
  classroom: { kind: 'item' | 'notes'; id?: string; notes?: number };
  /** 'resource' is kept in the type for older saves only; no stage uses it. */
  professional: { kind: 'resource' | 'chapter' | 'planner' | 'spotlight'; id?: string; label: Text; body?: Text };
}

/** A meaningful first: each one moves the Term Pass one stage. `rule` is for the engine (not player-facing). */
export type PassFirst = 'tool-used-well' | 'new-ending' | 'new-evidence-path' | 'try-it-monday-done';
export const PASS_FIRSTS: { id: PassFirst; label: Text; rule: string }[] = [
  {
    id: 'tool-used-well',
    label: t('First time you used a tool well', 'أول مرة استخدمتِ فيها أداة استخدامًا جيدًا'),
    rule: 'Once per tool id: the first outcome with tone good or insight whose `discover` is that tool.',
  },
  {
    id: 'new-ending',
    label: t('An ending you hadn\'t reached before', 'نهاية لم تصلي إليها من قبل'),
    rule: 'Once per ending id (END-A, END-B, END-C, END-D).',
  },
  {
    id: 'new-evidence-path',
    label: t('A new evidence path', 'مسار أدلّة جديد'),
    rule: 'Once per scenario code + evidence profile id the first time it is investigated (e.g. L01 Sara: misconception).',
  },
  {
    id: 'try-it-monday-done',
    label: t('A "Try it Monday" marked done', 'خطوة «جرّبيها يوم الاثنين» أنجزتِها'),
    rule: 'A Try-it-Monday card marked as tried in a real lesson (at most one per day, as now).',
  },
];

export const TERM_PASS: TermPassStage[] = [
  {
    stage: 1,
    classroom: { kind: 'item', id: 'room-plant' },
    professional: {
      kind: 'planner', id: 'planner-first-move',
      label: t('Planner: my first Monday move', 'المخطّط: أول خطوة لي يوم الاثنين'),
      body: t(
        'Pick one move from today\'s session to try in a real lesson this week. Write down the class, the moment you will use it, and what you will look for as evidence that it worked.',
        'اختاري خطوة واحدة من جلسة اليوم لتجرّبيها في درس حقيقي هذا الأسبوع. اكتبي الصف، واللحظة التي ستستخدمينها فيها، وما الدليل الذي ستبحثين عنه لتعرفي أنها نجحت.',
      ),
    },
  },
  {
    stage: 2,
    classroom: { kind: 'notes', notes: 3 },
    professional: {
      kind: 'chapter', id: 'ch-six-weeks',
      label: t('Story: six weeks in', 'قصة: بعد ستة أسابيع'),
      body: t(
        'Six weeks ago, Ms. Mariam thought she knew this class from its register. Now she knows that Ahmed explains things to himself under his breath, that Sara checks every answer twice, and that Omar listens far more than he speaks. She still learns something new about them every day.',
        'قبل ستة أسابيع، ظنّت الأستاذة مريم أنها تعرف هذا الصف من كشف الأسماء. والآن تعرف أن أحمد يشرح الأشياء لنفسه همسًا، وأن سارة تراجع كل إجابة مرتين، وأن عمر يصغي أكثر بكثير مما يتكلّم. وما زالت تكتشف فيهم شيئًا جديدًا كل يوم.',
      ),
    },
  },
  {
    stage: 3,
    classroom: { kind: 'item', id: 'mariam-abaya-navy' },
    professional: {
      kind: 'chapter', id: 'ch-first-year',
      label: t('Story: Ms. Mariam\'s first year', 'قصة: سنة الأستاذة مريم الأولى'),
      body: t(
        'In her first year, Ms. Mariam planned every minute and still ran out of time. Her mentor teacher gave her one piece of advice: "Watch them for the first five minutes before you teach anything." She has started every lesson that way since.',
        'في سنتها الأولى، كانت الأستاذة مريم تخطّط لكل دقيقة، ومع ذلك ينفد وقتها. وأعطتها معلّمتها المرشدة نصيحة واحدة: «راقبيهم في الدقائق الخمس الأولى قبل أن تشرحي أي شيء.» ومنذ ذلك الحين تبدأ كل درس بهذه الطريقة.',
      ),
    },
  },
  {
    stage: 4,
    classroom: { kind: 'notes', notes: 4 },
    professional: {
      kind: 'spotlight', id: 'spot-go-further',
      label: t('Community: the "go further" card', 'المجتمع: بطاقة «انطلق أبعد»'),
      body: t(
        'An example of what teachers share: one "go further" question on a card beside the scale, for whoever finishes the weighing test early. "Does stirring change the mass? Design a test." Students pick it up without asking.',
        'مثال مما تتشاركه المعلمات: سؤال «انطلق أبعد» واحد على بطاقة بجانب الميزان، لمن ينهي تجربة الوزن مبكرًا. «هل يغيّر التحريك الكتلة؟ صمّم تجربة.» ويأخذها الطلاب دون أن يسألوا.',
      ),
    },
  },
  {
    stage: 5,
    classroom: { kind: 'item', id: 'room-particle-poster' },
    professional: {
      kind: 'planner', id: 'planner-one-a-week',
      label: t('Planner: one move a week', 'المخطّط: خطوة واحدة كل أسبوع'),
      body: t(
        'One new move a week is enough. Write this week\'s move at the top of your lesson plan, use it in at least two lessons, and note one thing a student did differently because of it.',
        'خطوة جديدة واحدة كل أسبوع تكفي. اكتبي خطوة هذا الأسبوع في أعلى خطة درسكِ، واستخدميها في درسين على الأقل، ودوّني شيئًا واحدًا فعله طالب بشكل مختلف بسببها.',
      ),
    },
  },
  {
    stage: 6,
    classroom: { kind: 'notes', notes: 5 },
    professional: {
      kind: 'planner', id: 'planner-three-piles',
      label: t('Planner: three piles', 'المخطّط: ثلاث مجموعات'),
      body: t(
        'At the end of a lesson, sort the students\' last answers into three piles: "got it", "nearly", "not yet". The "not yet" pile is tomorrow\'s first five minutes; the "got it" pile is tomorrow\'s extension.',
        'في نهاية الدرس، صنّفي آخر إجابات الطلاب في ثلاث مجموعات: «فهم»، و«اقترب»، و«ليس بعد». مجموعة «ليس بعد» هي الدقائق الخمس الأولى في الغد، ومجموعة «فهم» هي إثراء الغد.',
      ),
    },
  },
  {
    stage: 7,
    classroom: { kind: 'item', id: 'mariam-lab-coat' },
    professional: {
      kind: 'chapter', id: 'ch-staffroom',
      label: t('Story: the staff room at seven', 'قصة: غرفة المعلمين في السابعة صباحًا'),
      body: t(
        'At seven, the staff room smells of karak. The Grade 8 science teacher asks Ms. Mariam how she got her class to stop saying the sugar "disappears". She shows him the scale, and the sticky notes from Monday.',
        'في السابعة، تفوح من غرفة المعلمين رائحة الكرك. يسأل معلّم العلوم في الصف الثامن الأستاذة مريم كيف جعلت صفّها يتوقّف عن قول إن السكر «يختفي». فتريه الميزان، والأوراق اللاصقة من يوم الاثنين.',
      ),
    },
  },
  {
    stage: 8,
    classroom: { kind: 'notes', notes: 6 },
    professional: {
      kind: 'spotlight', id: 'spot-boards',
      label: t('Community: twenty-four boards up', 'المجتمع: أربع وعشرون سبورة مرفوعة'),
      body: t(
        'An example of what teachers share: "I ask one question and every student holds up a mini board at the same time. The volunteers used to show me five answers. Now I see twenty-four, and the wrong ones are the useful ones."',
        'مثال مما تتشاركه المعلمات: «أطرح سؤالًا واحدًا، ويرفع كل طالب سبورة صغيرة في الوقت نفسه. كان المتطوّعون يُرونني خمس إجابات. والآن أرى أربعًا وعشرين، والخاطئة منها هي الأكثر فائدة.»',
      ),
    },
  },
  {
    stage: 9,
    classroom: { kind: 'notes', notes: 6 },
    professional: {
      kind: 'planner', id: 'planner-review',
      label: t('Planner: what worked this term', 'المخطّط: ما الذي نجح هذا الفصل'),
      body: t(
        'Look back over your notebook. Write down the one move you will keep, the one you will change, and the student whose story surprised you most this term.',
        'راجعي دفتركِ. اكتبي الخطوة التي ستحتفظين بها، والخطوة التي ستغيّرينها، والطالب الذي فاجأتكِ قصته أكثر من غيره هذا الفصل.',
      ),
    },
  },
  {
    stage: 10,
    classroom: { kind: 'notes', notes: 7 },
    professional: {
      kind: 'chapter', id: 'ch-sara',
      label: t('Story: Sara\'s notebook', 'قصة: دفتر سارة'),
      body: t(
        'On the first page of Sara\'s notebook, a liquid is one solid blue block. A few pages later, the block has become dots with sugar in the gaps, and in the margin, in small letters: "hiding, not gone".',
        'في الصفحة الأولى من دفتر سارة، السائل كتلة زرقاء واحدة. وبعد صفحات قليلة، صارت الكتلة نقاطًا وبين فراغاتها السكر، وعلى الهامش بخط صغير: «مختبئ، لا مختفٍ».',
      ),
    },
  },
  {
    stage: 11,
    classroom: { kind: 'item', id: 'room-scale-bench' },
    professional: {
      kind: 'chapter', id: 'ch-last-bell',
      label: t('Story: the last bell', 'قصة: الجرس الأخير'),
      body: t(
        'The last bell of term. Omar stays behind to help stack the beakers. "Miss," he says, without being asked, "next term can I be the one who reads the scale?"',
        'الجرس الأخير في الفصل. يبقى عمر ليساعد في ترتيب الكؤوس الزجاجية. ويقول دون أن يسأله أحد: «أستاذة، في الفصل القادم، هل أكون أنا من يقرأ الميزان؟»',
      ),
    },
  },
  {
    stage: 12,
    classroom: { kind: 'notes', notes: 8 },
    professional: {
      kind: 'spotlight', id: 'spot-my-move',
      label: t('Community: share your go-to move', 'المجتمع: شاركي خطوتكِ المفضّلة'),
      body: t(
        'Your notebook knows which move you used most this term. If you want to, share it with other teachers in the Alef community: one sentence on what you did, and one on what a student did next. Sharing is always optional.',
        'يعرف دفتركِ الخطوة التي استخدمتِها أكثر من غيرها هذا الفصل. وإن رغبتِ، شاركيها مع المعلمات الأخريات في مجتمع «ألف»: جملة عمّا فعلتِه، وجملة عمّا فعله الطالب بعدها. والمشاركة اختيارية دائمًا.',
      ),
    },
  },
];

/** Bundle given with the end-of-term certificate (tuned so a term buys most cosmetics + a handful of power-ups). */
export const END_OF_TERM: { notes: number } = { notes: 8 };
