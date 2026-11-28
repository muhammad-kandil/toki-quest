/**
 * "Next morning" beat (DECISIONS.md, 2026-11-29): after the first session the
 * opening film is replaced by a short narrator line over yesterday's plan
 * pinned on the board, with the student who still needs help highlighted.
 * Owned by the content designer. One sentence each.
 *
 * Choose the line in this order:
 *  1. the first need in `needs` that is still unresolved → its line, and
 *     highlight its student (none for the class-wide misconception);
 *  2. otherwise the previous session's ending → `endings[id]`;
 *  3. otherwise `fallback`.
 */
import type { Text } from '../../i18n/types';
import { t } from '../../i18n/types';

export interface MorningNeedLine {
  need: string;
  /** Student to highlight in the beat; omitted for a class-wide need. */
  highlight?: string;
  line: Text;
}

export const NEXT_MORNING: { needs: MorningNeedLine[]; endings: Record<string, Text>; fallback: Text } = {
  needs: [
    {
      need: 'sara-gap', highlight: 'sara',
      line: t('Yesterday\'s plan is pinned on the board, and Sara\'s name is at the top of it.', 'خطة الأمس مثبّتة على السبورة، واسم سارة في أعلاها.'),
    },
    {
      need: 'omar-voice', highlight: 'omar',
      line: t('Omar is back in his seat by the window, and you still haven\'t heard his idea.', 'عاد عمر إلى مقعده قرب النافذة، ولم تسمعي فكرته بعد.'),
    },
    {
      need: 'ahmed-evidence', highlight: 'ahmed',
      line: t('Ahmed is first through the door again, and you still don\'t know how far his rule really holds.', 'أحمد أول من يدخل مرة أخرى، وما زلتِ لا تعرفين إلى أي حدّ تصمد قاعدته.'),
    },
    {
      need: 'class-mis',
      line: t('Half the class still thinks the sugar disappears, and yesterday\'s scale is waiting on the bench.', 'ما زال نصف الصف يظن أن السكر يختفي، وميزان الأمس ينتظر على الطاولة.'),
    },
  ],
  endings: {
    'END-B': t('Yesterday ended with a piece missing, and this morning starts with it.', 'انتهى الأمس بقطعة ناقصة، وهذا الصباح يبدأ بها.'),
    'END-D': t('Yesterday\'s plan is already on the board: the weighing test first, then Sara\'s small group.', 'خطة الأمس على السبورة بالفعل: تجربة الوزن أولًا، ثم مجموعة سارة الصغيرة.'),
    'END-C': t('Two students walk in together, still arguing happily about yesterday\'s beaker.', 'يدخل طالبان معًا، وما زالا يتناقشان بحماس في كأس الأمس.'),
    'END-A': t('A new morning with the same class, and one thing is different today.', 'صباح جديد مع الصف نفسه، وشيء واحد مختلف اليوم.'),
  },
  fallback: t('Seven forty, and the corridor is still quiet.', 'السابعة وأربعون دقيقة، والممرّ ما زال هادئًا.'),
};
