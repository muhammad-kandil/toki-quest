/**
 * Campus Shop catalogue. Owned by the content designer.
 * Studio decisions (docs/design/review/DECISIONS.md, 2026-11-29):
 *  - Ms. Mariam outfits (modest, UAE-appropriate) and decor for her Grade 7
 *    science room. No Toki items (no Toki in the teacher game).
 *  - Information power-ups only: Rewind, Second look, Parent call. They show
 *    you more; they never buy an outcome. (Extra 5 minutes and Teaching
 *    assistant are cut.)
 *
 * Prices are in thank-you notes (بطاقات شكر), earned only from the Term Pass
 * and the end-of-term bundle (termPass.ts). Nothing is sold for money, and
 * Alef tools, story chapters and lessons are never priced.
 * Balance: check-content.ts prints it (a full term buys most cosmetics and a
 * handful of power-ups, never everything).
 *
 * Slots: one placed item per slot (window, shelf, wall, desk; Ms. Mariam's
 * outfit and her accessories).
 */
import type { Text } from '../../i18n/types';
import { t } from '../../i18n/types';

export interface ShopItem {
  id: string;
  kind: 'outfit' | 'accessory' | 'powerup';
  /** 'toki' is kept only for older saves; no item uses it. */
  target?: 'toki' | 'mariam' | 'classroom';
  name: Text;
  desc: Text;
  price: number;
  slot?: string;
}

export const SHOP_ITEMS: ShopItem[] = [
  /* ---------------- Outfits: Ms. Mariam ---------------- */
  {
    id: 'mariam-abaya-teal', kind: 'outfit', target: 'mariam', slot: 'mariam-outfit', price: 6,
    name: t('Abaya with teal trim', 'عباءة بحواف فيروزية'),
    desc: t('Ms. Mariam\'s favourite for parents\' evening.', 'المفضّلة لدى الأستاذة مريم في أمسية أولياء الأمور.'),
  },
  {
    id: 'mariam-abaya-navy', kind: 'outfit', target: 'mariam', slot: 'mariam-outfit', price: 5,
    name: t('Navy abaya, embroidered cuffs', 'عباءة كحلية بأكمام مطرّزة'),
    desc: t('For assembly mornings and visitors.', 'لصباحات الطابور الصباحي وأيام الزيارات.'),
  },
  {
    id: 'mariam-abaya-sand', kind: 'outfit', target: 'mariam', slot: 'mariam-outfit', price: 6,
    name: t('Sand linen abaya', 'عباءة كتّانية بلون الرمل'),
    desc: t('Light and cool for the hot weeks before the summer break.', 'خفيفة ومنعشة لأسابيع الحرّ قبل العطلة الصيفية.'),
  },
  {
    id: 'mariam-national-day', kind: 'outfit', target: 'mariam', slot: 'mariam-outfit', price: 7,
    name: t('National Day shayla', 'شيلة اليوم الوطني'),
    desc: t('A shayla with a sash in the flag\'s colours, for the school\'s National Day.', 'شيلة ووشاح بألوان العلم، لاحتفال المدرسة باليوم الوطني.'),
  },
  {
    id: 'mariam-lab-coat', kind: 'outfit', target: 'mariam', slot: 'mariam-outfit', price: 4,
    name: t('Science lab coat', 'معطف المختبر'),
    desc: t('Over her abaya, for experiment days, and spills.', 'فوق عباءتها، لأيام التجارب، وللانسكابات.'),
  },
  {
    id: 'mariam-sports', kind: 'outfit', target: 'mariam', slot: 'mariam-outfit', price: 5,
    name: t('Sports day tracksuit', 'بدلة اليوم الرياضي'),
    desc: t('Modest, comfortable, and fast enough for the teachers\' relay.', 'محتشمة ومريحة، وسريعة بما يكفي لسباق التتابع بين المعلمات.'),
  },

  /* ---------------- Accessories: Ms. Mariam ---------------- */
  {
    id: 'mariam-lanyard', kind: 'accessory', target: 'mariam', slot: 'mariam-lanyard', price: 1,
    name: t('Teal lanyard', 'شريط بطاقة فيروزي'),
    desc: t('Keeps the staff card and the store-room key together.', 'يجمع بطاقة العمل ومفتاح المخزن معًا.'),
  },
  {
    id: 'mariam-tote', kind: 'accessory', target: 'mariam', slot: 'mariam-bag', price: 2,
    name: t('Marking tote bag', 'حقيبة التصحيح'),
    desc: t('Big enough for twenty-four notebooks.', 'تتّسع لأربعة وعشرين دفترًا.'),
  },
  {
    id: 'mariam-goggles', kind: 'accessory', target: 'mariam', slot: 'mariam-lanyard', price: 1,
    name: t('Her own safety goggles', 'نظّارتها الواقية'),
    desc: t('The science teacher puts hers on first.', 'معلّمة العلوم ترتدي نظّارتها أولًا.'),
  },

  /* ---------------- Accessories: the Grade 7 science room ---------------- */
  {
    id: 'room-plant', kind: 'accessory', target: 'classroom', slot: 'classroom-window', price: 1,
    name: t('Window plant', 'نبتة النافذة'),
    desc: t('The class waters it on Sundays. It is still alive.', 'يسقيها الصف كل يوم أحد. وما زالت حيّة.'),
  },
  {
    id: 'room-prism', kind: 'accessory', target: 'classroom', slot: 'classroom-window', price: 2,
    name: t('Window prism', 'منشور النافذة'),
    desc: t('The morning sun throws a rainbow on the back wall. Someone always asks why.', 'شمس الصباح ترسم قوس قزح على الجدار الخلفي. ودائمًا يسأل أحدهم: لماذا؟'),
  },
  {
    id: 'room-science-corner', kind: 'accessory', target: 'classroom', slot: 'classroom-shelf', price: 4,
    name: t('Science corner', 'ركن العلوم'),
    desc: t('Magnifiers, beakers and a jar of sand from the dunes.', 'عدسات مكبّرة وكؤوس زجاجية وقارورة رمل من الكثبان.'),
  },
  {
    id: 'room-bookshelf', kind: 'accessory', target: 'classroom', slot: 'classroom-shelf', price: 4,
    name: t('Science book shelf', 'رفّ الكتب العلمية'),
    desc: t('Science books and magazines in Arabic and English, at three reading levels.', 'كتب ومجلات علمية بالعربية والإنجليزية، بثلاثة مستويات قرائية.'),
  },
  {
    id: 'room-scale-bench', kind: 'accessory', target: 'classroom', slot: 'classroom-shelf', price: 2,
    name: t('Digital scale', 'ميزان رقمي'),
    desc: t('The one from the weighing test, now with its own place on the bench.', 'ميزان تجربة الوزن، وقد صار له مكانه على الطاولة.'),
  },
  {
    id: 'room-particle-poster', kind: 'accessory', target: 'classroom', slot: 'classroom-wall', price: 1,
    name: t('Particle model poster', 'ملصق نموذج الجسيمات'),
    desc: t('Solid, liquid, gas: the particles drawn the way the class drew them.', 'صلب، سائل، غاز: الجسيمات مرسومة كما رسمها الصف.'),
  },
  {
    id: 'room-periodic-table', kind: 'accessory', target: 'classroom', slot: 'classroom-wall', price: 3,
    name: t('Periodic table', 'الجدول الدوري'),
    desc: t('Grade 7 won\'t need most of it yet. They read it anyway.', 'لن يحتاج الصف السابع معظمه بعد. لكنهم يقرؤونه على أي حال.'),
  },
  {
    id: 'room-safety-poster', kind: 'accessory', target: 'classroom', slot: 'classroom-wall', price: 1,
    name: t('Lab safety rules', 'قواعد السلامة في المختبر'),
    desc: t('Drawn by the class, in Arabic and English.', 'رسمها الصف، بالعربية والإنجليزية.'),
  },
  {
    id: 'room-art-wall', kind: 'accessory', target: 'classroom', slot: 'classroom-wall', price: 2,
    name: t('Student work wall', 'جدار أعمال الطلاب'),
    desc: t('Everyone\'s best piece of the month, not just the neatest.', 'أفضل عمل لكل طالب هذا الشهر، لا الأرتب فقط.'),
  },
  {
    id: 'desk-karak-mug', kind: 'accessory', target: 'classroom', slot: 'classroom-desk', price: 1,
    name: t('Karak mug', 'كوب الكرك'),
    desc: t('Still warm at the end of break, somehow.', 'ما زال دافئًا في نهاية الفسحة، بطريقة ما.'),
  },
  {
    id: 'desk-name-plate', kind: 'accessory', target: 'classroom', slot: 'classroom-desk', price: 1,
    name: t('Desk name plate', 'لوحة الاسم على المكتب'),
    desc: t('"Ms. Mariam", in Arabic and English.', '«الأستاذة مريم» بالعربية والإنجليزية.'),
  },
  {
    id: 'desk-pencil-pot', kind: 'accessory', target: 'classroom', slot: 'classroom-desk', price: 1,
    name: t('Spare pencil pot', 'علبة الأقلام الاحتياطية'),
    desc: t('For every "Miss, I forgot my pencil."', 'لكل «أستاذة، نسيت قلمي».'),
  },
  {
    id: 'desk-magnifier', kind: 'accessory', target: 'classroom', slot: 'classroom-desk', price: 1,
    name: t('Hand lens', 'عدسة يدوية'),
    desc: t('For looking closer, in every sense.', 'للنظر عن قرب، بكل معنى الكلمة.'),
  },

  /* ---------------- Power-ups: information only (one use per lesson) ---------------- */
  {
    id: 'rewind', kind: 'powerup', price: 3,
    name: t('Rewind', 'إعادة اللحظة'),
    desc: t(
      'See where the choice you didn\'t take would have led, then choose again. The notebook keeps both paths.',
      'اطّلعي على ما كان سيحدث لو اخترتِ غير ذلك، ثم اختاري من جديد. ويحتفظ الدفتر بالمسارين.',
    ),
  },
  {
    id: 'second-look', kind: 'powerup', price: 2,
    name: t('Second look', 'نظرة ثانية'),
    desc: t(
      'Look closer at one student\'s work before you choose, even after the moment has started.',
      'انظري عن قرب إلى عمل طالب قبل أن تختاري، حتى بعد أن يبدأ الموقف.',
    ),
  },
  {
    id: 'parent-call', kind: 'powerup', price: 2,
    name: t('Parent call', 'اتصال بولي الأمر'),
    desc: t(
      'Call one family before the lesson and hear one thing about home that helps you read that student today.',
      'اتصلي بعائلة طالب قبل الدرس، واسمعي شيئًا واحدًا عن البيت يساعدكِ على فهم ذلك الطالب اليوم.',
    ),
  },
];
