# Arabic strings with masculine student forms in the girls' class

**Correction.** An earlier version of this file said every string below was Alef's, not draft, and kept word for word.
That was wrong. Most of them are team drafts (`draft()`, `lines()`, `choice()` in `src/quest/data/missions/math.ts`),
which are ours to change. Only the rows marked **Alef** come from Alef's content: their English is verbatim and the
Arabic is our translation, which must stay faithful to it.

Our girls' class (Ms. Sara) can therefore take feminine forms in every **draft** row. That change is not made yet:
today's team test runs on `main`, which stays untouched. It is ready to make after the test.
The boys' class (Mr. Saeed, branch `claude/mr-ms-class`) uses these masculine forms as they are.

## Singular, about one student (shown in the game)
| Where | Whose | String |
|---|---|---|
| C1 recovery scene | draft | يسأل أحد الطلبة: «ما الذي يُتوقع منا أن نتعلمه اليوم؟» |
| C3 evidence (setup) | **Alef** | يقول أحد الطلبة إن الإجابة 17، ويقول آخر إنها 7 لكنه لا يستطيع تفسير السبب. |
| C3 variant A, option 2 | draft | «تذكّر: اطرح دائمًا. حاول مرة أخرى». |
| C3 variant A, feedback | draft | … فيدرك الطالب أن التراجع عن إضافة 5 يعني طرح 5. |
| C3 variant B scene | draft | يهز الطالب الذي قال 7 كتفيه: «هكذا فحسب». |
| C3 variant B prompt | draft | كيف تساعد المعلمة سارة الطالب على تبرير إجابته؟ |
| C3 variant B, option 2 | draft | «أحسنت! المسألة التالية». |
| C4 title | **Alef** | كل طالب مهم |

## Plural "الطلبة" with masculine agreement (shown; common generic usage)
- Intro (draft): يُقرَع الجرس، ويفتح طلبة الصف السابع لدى المعلمة سارة أجهزتهم.
- C1 options A and C (Alef): مطالبة الطلبة بتسجيل الدخول … / مطالبة الطلبة بفتح مسارات ألف …
- C2 prompt and cards (Alef): فهم الطلبة … / مناقشة تفكير الطلبة … / منح الطلبة وقتًا …
- C3 prompt, template and slot (Alef): … لكنهم لا يستطيعون تفسير طريقة تفكيرهم. Template: لتشجيع الطلبة على {2}. Slot: تفسير تفكيرهم الرياضي
- C4 groups (Alef): طلبة يواجهون … / طلبة يمتلكون … / طلبة مستعدون …

## In the source but not shown in this game
C3 base recovery scene (يُطرق الطالب … ويهز الطالب … كتفيه), its base choice, and the four branches.
