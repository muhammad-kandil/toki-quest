# Carbon micro-scene lines in the game (draft, for native review)

Source: `micro-scenes-carbon.md` (Gemini Carbon, 2026-12-07). All `draft: true`. All Arabic is simple classroom Fusha (MSA): the Emirati-colloquial speech was rewritten on owner request (2026-12-07). Buttons, hints and notes stay gender-neutral; the tap prompts use the imperative «المس» in both classes.

**Names follow our cast, not Carbon's.** In our paintings Alya/Ali holds the 17 board and Meera/Majid is the quiet one who writes 12 − 5 = 7, so Carbon's S2 lines go to Alya/Ali and its S3 lines to Meera/Majid (names inside lines swapped to match).

**Changed from Carbon (UI only):** "Call on Dana" in Arabic is «سماع إجابة دانة» (MSA, not «خلّي دانة تجاوب»); the early-call note is «نصف الصف توقّف عن التفكير.. مهلة ثلاث ثوانٍ.» (Carbon's «اصبري / اصبر» addresses the player by gender).

**C4 changed from Carbon:** `c4Hard` ends «انتظريني / انتظرني شوي!» instead of «اصبري / اصبر علي شوي!», so Ali never says «علي» in his own bubble (reviewed). `c4Pay` drops Carbon's em dash in English. The tap hint `c4Look` is new (MSA masdar).

| key | who | girls EN | girls AR | boys EN | boys AR |
|---|---|---|---|---|---|
| `c1Open1` | Dana / Rashid | “Morning, Miss! Laptops open, or wait?” | «صباح الخير يا أستاذة! هل نفتح الحواسيب أم ننتظر؟» | “Morning, Ustadh! Laptops open, or wait?” | «صباح الخير يا أستاذ! هل نفتح الحواسيب أم ننتظر؟» |
| `c1Open2` | Alya / Ali | “Wait… what are we even solving today?” | «لحظة.. ماذا سندرس اليوم أصلًا؟» | (same) | (same) |
| `c1BadA` | Alya / Ali | “Miss, solve for what? You didn’t say why!” | «أستاذة، نحلّ ماذا؟ لم نعرف ما الهدف!» | “Ustadh, solve for what? You didn’t say why!” | «أستاذ، نحلّ ماذا؟ لم نعرف ما الهدف!» |
| `c1BadC` | Meera / Majid | “Miss, I’m stuck on question one already!” | «أستاذة، توقفتُ عند السؤال الأول، نسيتُ الطريقة!» | “Ustadh, I’m stuck on question one already!” | «أستاذ، توقفتُ عند السؤال الأول، نسيتُ الطريقة!» |
| `c1BadD` | Shaikha / Saif | “Steps for what? Is this on the quiz?” | «خطوات لأيّ شيء؟ هل سيأتي هذا في الامتحان؟» | (same) | (same) |
| `c1Win` | Dana / Rashid | “Okay, balancing equations. Got it, Miss. Let’s go.” | «حسنًا، موازنة المعادلات.. الأمر واضح يا أستاذة، هيا نبدأ.» | “Okay, balancing equations. Got it, Ustadh. Let’s go.” | «حسنًا، موازنة المعادلات.. الأمر واضح يا أستاذ، هيا نبدأ.» |
| `c2Mis1` | Meera / Majid | “Think about what, Miss? The board’s still blank.” | «نفكّر في ماذا يا أستاذة؟ السبورة ما زالت فارغة!» | “Think about what, Ustadh? The board’s still blank.” | «نفكّر في ماذا يا أستاذ؟ السبورة ما زالت فارغة!» |
| `c2Mis2` | Dana / Rashid | “Wait, Miss! I barely read the numbers!” | «لحظة يا أستاذة.. ما زلتُ أقرأ الأرقام!» | “Wait, Ustadh! I barely read the numbers!” | «لحظة يا أستاذ.. ما زلتُ أقرأ الأرقام!» |
| `c2Mis3` | Ms. Sara / Mr. Saeed (thinking) | “Nobody has explained yet… I’m just guessing their gaps.” | «لم يشرح أحدٌ طريقته بعد.. لا أستطيع أن أخمّن ثغراتهم.» | (same) | (same) |
| `silBub` | Dana / Rashid | “Miss! Me! I know it, easy!” | «أستاذة! أنا! أعرف الجواب، إنه سهل جدًا!» | “Ustadh! Me! I know it, easy!” | «أستاذ! أنا! أعرف الجواب، إنه سهل جدًا!» |
| `silHold` | button | Hold silence (3s) | مهلة تفكير (3 ثوانٍ) | (same) | (same) |
| `silHand` | button | Call on Dana | سماع إجابة دانة | Call on Rashid | سماع إجابة راشد |
| `silTook` | note (MSA) | Half the class stopped thinking. Hold for three seconds. | نصف الصف توقّف عن التفكير.. مهلة ثلاث ثوانٍ. | (same) | (same) |
| `silReady` | Meera / Majid | “Okay, Miss… I think I’ve got it.” | «حسنًا يا أستاذة.. أظن أنني عرفتُ الحل.» | “Okay, Ustadh… I think I’ve got it.” | «حسنًا يا أستاذ.. أظن أنني عرفتُ الحل.» |
| `c3Tap` | hint (MSA) | Tap Alya’s board. | لمس لوح علياء. | Tap Ali’s board. | لمس لوح علي. |
| `c3Blurt` | Alya / Ali | “Twelve plus five is seventeen. Done, Miss!” | «اثنا عشر زائد خمسة يساوي سبعة عشر.. انتهيتُ يا أستاذة!» | “Twelve plus five is seventeen. Done, Ustadh!” | «اثنا عشر زائد خمسة يساوي سبعة عشر.. انتهيتُ يا أستاذ!» |
| `c3Cut` | Dana / Rashid | “No, Alya, it’s seven…” | «لا يا علياء، الجواب سبعة…» | “No, Ali, it’s seven…” | «لا يا علي، الجواب سبعة…» |
| `c3FizA` | Alya / Ali | “Oh… seven? Okay, I’ll just write seven.” | «آه.. سبعة؟ حسنًا، سأمسح وأكتب سبعة.» | (same) | (same) |
| `c3FizB` | Alya / Ali | “More questions? So seventeen WAS right?” | «أسئلة إضافية؟ هل يعني هذا أن سبعة عشر كانت صحيحة؟» | (same) | (same) |
| `c3Probe` | Ms. Sara / Mr. Saeed | “Hold on, Dana. Alya, test seventeen inside your equation.” | «لحظة يا دانة. علياء، جرّبي أن تعوّضي بسبعة عشر في المعادلة.» | “Hold on, Rashid. Ali, test seventeen inside your equation.” | «لحظة يا راشد. علي، جرّب أن تعوّض بسبعة عشر في المعادلة.» |
| `c3Stumble` | Alya / Ali | “Wait… seventeen plus five makes twenty-two! Oops.” | «لحظة.. سبعة عشر زائد خمسة يساوي اثنين وعشرين! أوه.» | (same) | (same) |
| `c4Look` | hint (MSA) | Tap each table to see its board. | لمس كل طاولة لرؤية لوحها. | (same) | (same) |
| `c4Ins1` | Alya / Ali (table 1) | “Miss, minus or divide next? I still mix them.” | «أستاذة، هل أطرح أم أقسم؟ ما زلتُ أخلط بينهما.» | “Ustadh, minus or divide next? I still mix them.” | «أستاذ، هل أطرح أم أقسم؟ ما زلتُ أخلط بينهما.» |
| `c4Ins2` | Meera / Majid (table 2) | “Got the warm-up, Miss. Ready for today’s lesson.” | «فهمتُ المراجعة يا أستاذة، أنا جاهزة لدرس اليوم.» | “Got the warm-up, Ustadh. Ready for today’s lesson.” | «فهمتُ المراجعة يا أستاذ، أنا جاهز لدرس اليوم.» |
| `c4Ins3` | Shaikha / Saif (table 3) | “Finished, Miss! Dana and I made a harder one.” | «انتهينا يا أستاذة.. أنا ودانة كتبنا مسألة أصعب.» | “Finished, Ustadh! Rashid and I made a harder one.” | «انتهينا يا أستاذ.. أنا وراشد كتبنا مسألة أصعب.» |
| `c4Hard` | Alya / Ali | “Whoa, Miss! Hard ones already?! Wait for me!” | «أوه يا أستاذة.. إنها صعبة جدًا! انتظريني قليلًا!» | “Whoa, Ustadh! Hard ones already?! Wait for me!” | «أوه يا أستاذ.. إنها صعبة جدًا! انتظرني قليلًا!» |
| `c4Easy` | Shaikha / Saif | “Miss, we solved these in two seconds.” | «أستاذة، هذه حللناها في ثانيتين!» | “Ustadh, we solved these in two seconds.” | «أستاذ، هذه حللناها في ثانيتين!» |
| `c4Pay` | Ms. Sara / Mr. Saeed | “Ten minutes in, and every table knows its next move.” | «عشر دقائق فقط.. وكل مجموعة تعرف خطوتها التالية.» | (same) | (same) |

## Opening motion (branch `claude/opening-motion`, draft)

| key | where | EN | AR | note |
|---|---|---|---|---|
| `boardTitle` | written in marker on the class whiteboard, under today's date | One-step equations | المعادلات ذات الخطوة الواحدة | new; same in both classes. The date is the real day ("7 December" / «7 ديسمبر», Western digits). |
| `pWho` | (removed) | — | — | the karak table now has no people, so nobody is addressed before the wing is picked |
