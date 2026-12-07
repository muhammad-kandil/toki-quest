# Carbon micro-scene lines in the game (draft, for native review)

Source: `micro-scenes-carbon.md` (Gemini Carbon, 2026-12-07). All `draft: true`. Student and teacher speech keeps the light Emirati colloquial as written; buttons, hints and notes are MSA and gender-neutral.

**Names follow our cast, not Carbon's.** In our paintings Alya/Ali holds the 17 board and Meera/Majid is the quiet one who writes 12 − 5 = 7, so Carbon's S2 lines go to Alya/Ali and its S3 lines to Meera/Majid (names inside lines swapped to match).

**Changed from Carbon (UI only):** "Call on Dana" in Arabic is «سماع إجابة دانة» (MSA, not «خلّي دانة تجاوب»); the early-call note is «نصف الصف توقّف عن التفكير.. مهلة ثلاث ثوانٍ.» (Carbon's «اصبري / اصبر» addresses the player by gender).

**C4 changed from Carbon:** `c4Hard` ends «انتظريني / انتظرني شوي!» instead of «اصبري / اصبر علي شوي!», so Ali never says «علي» in his own bubble (reviewed). `c4Pay` drops Carbon's em dash in English. The tap hint `c4Look` is new (MSA masdar).

| key | who | girls EN | girls AR | boys EN | boys AR |
|---|---|---|---|---|---|
| `c1Open1` | Dana / Rashid | “Morning, Miss! Laptops open, or wait?” | «صباح الخير أستاذة! نفتح اللابتوب ولا نصبر؟» | “Morning, Ustadh! Laptops open, or wait?” | «صباح الخير أستاذ! نفتح اللابتوب ولا نصبر؟» |
| `c1Open2` | Alya / Ali | “Wait… what are we even solving today?” | «لحظة.. شو درسنا اليوم أصلاً؟» | (same) | (same) |
| `c1BadA` | Alya / Ali | “Miss, solve for what? You didn’t say why!” | «أستاذة، نحل شو؟ ما عرفنا شو الهدف!» | “Ustadh, solve for what? You didn’t say why!” | «أستاذ، نحل شو؟ ما عرفنا شو الهدف!» |
| `c1BadC` | Meera / Majid | “Miss, I’m stuck on question one already!” | «أستاذة، علّقت في أول سؤال، نسيت الطريقة!» | “Ustadh, I’m stuck on question one already!” | «أستاذ، علّقت في أول سؤال، نسيت الطريقة!» |
| `c1BadD` | Shaikha / Saif | “Steps for what? Is this on the quiz?” | «خطوات حق شو؟ هذا داش في الامتحان؟» | (same) | (same) |
| `c1Win` | Dana / Rashid | “Okay, balancing equations. Got it, Miss. Let’s go.” | «أوكي، موازنة المعادلات.. واضح أستاذة، يلا نبدأ.» | “Okay, balancing equations. Got it, Ustadh. Let’s go.” | «أوكي، موازنة المعادلات.. واضح أستاذ، يلا نبدأ.» |
| `c2Mis1` | Meera / Majid | “Think about what, Miss? The board’s still blank.” | «نفكر في شو أستاذة؟ اللوح بعده فاضي!» | “Think about what, Ustadh? The board’s still blank.” | «نفكر في شو أستاذ؟ اللوح بعده فاضي!» |
| `c2Mis2` | Dana / Rashid | “Wait, Miss! I barely read the numbers!” | «لحظة أستاذة.. توني أقرأ الأرقام!» | “Wait, Ustadh! I barely read the numbers!” | «لحظة أستاذ.. توني أقرأ الأرقام!» |
| `c2Mis3` | Ms. Sara / Mr. Saeed (thinking) | “Nobody has explained yet… I’m just guessing their gaps.” | «محد شرح طريقته بعد.. ما أقدر أخمن ثغراتهم.» | (same) | (same) |
| `silBub` | Dana / Rashid | “Miss! Me! I know it, easy!” | «أستاذة! أنا! أعرف الجواب، وايد سهل!» | “Ustadh! Me! I know it, easy!” | «أستاذ! أنا! أعرف الجواب، وايد سهل!» |
| `silHold` | button | Hold silence (3s) | مهلة تفكير (٣ ثوانٍ) | (same) | (same) |
| `silHand` | button | Call on Dana | سماع إجابة دانة | Call on Rashid | سماع إجابة راشد |
| `silTook` | note (MSA) | Half the class stopped thinking. Hold for three seconds. | نصف الصف توقّف عن التفكير.. مهلة ثلاث ثوانٍ. | (same) | (same) |
| `silReady` | Meera / Majid | “Okay, Miss… I think I’ve got it.” | «خلاص أستاذة.. أظن عرفت الحل.» | “Okay, Ustadh… I think I’ve got it.” | «خلاص أستاذ.. أظن عرفت الحل.» |
| `c3Tap` | hint (MSA) | Tap Alya’s board. | لمس لوح علياء. | Tap Ali’s board. | لمس لوح علي. |
| `c3Blurt` | Alya / Ali | “Twelve plus five is seventeen. Done, Miss!” | «اثناعش زائد خمسة يساوي سبعتاعش.. خلصت أستاذة!» | “Twelve plus five is seventeen. Done, Ustadh!” | «اثناعش زائد خمسة يساوي سبعتاعش.. خلصت أستاذ!» |
| `c3Cut` | Dana / Rashid | “No, Alya, it’s seven…” | «لا علياء، الجواب سبعة…» | “No, Ali, it’s seven…” | «لا علي، الجواب سبعة…» |
| `c3FizA` | Alya / Ali | “Oh… seven? Okay, I’ll just write seven.” | «آه.. سبعة؟ خلاص بمسح وبكتب سبعة.» | (same) | (same) |
| `c3FizB` | Alya / Ali | “More questions? So seventeen WAS right?” | «أسئلة زيادة؟ يعني سبعتاعش كانت صح؟» | (same) | (same) |
| `c3Probe` | Ms. Sara / Mr. Saeed | “Hold on, Dana. Alya, test seventeen inside your equation.” | «لحظة دانة. علياء، جرّبي تحطين سبعتاعش في المعادلة.» | “Hold on, Rashid. Ali, test seventeen inside your equation.” | «لحظة راشد. علي، جرّب تحط سبعتاعش في المعادلة.» |
| `c3Stumble` | Alya / Ali | “Wait… seventeen plus five makes twenty-two! Oops.” | «لحظة.. سبعتاعش زائد خمسة يطلع اثنين وعشرين! أوه.» | (same) | (same) |
| `c4Look` | hint (MSA) | Tap each table to see its board. | لمس كل طاولة لرؤية لوحها. | (same) | (same) |
| `c4Ins1` | Alya / Ali (table 1) | “Miss, minus or divide next? I still mix them.” | «أستاذة، أطرح ولا أقسم؟ بعدني ألخبط بينهم.» | “Ustadh, minus or divide next? I still mix them.” | «أستاذ، أطرح ولا أقسم؟ بعدني ألخبط بينهم.» |
| `c4Ins2` | Meera / Majid (table 2) | “Got the warm-up, Miss. Ready for today’s lesson.” | «فهمت المراجعة أستاذة، جاهزة لدرس اليوم.» | “Got the warm-up, Ustadh. Ready for today’s lesson.” | «فهمت المراجعة أستاذ، جاهز لدرس اليوم.» |
| `c4Ins3` | Shaikha / Saif (table 3) | “Finished, Miss! Dana and I made a harder one.” | «خلصنا أستاذة.. أنا ودانة كتبنا مسألة أصعب.» | “Finished, Ustadh! Rashid and I made a harder one.” | «خلصنا أستاذ.. أنا وراشد كتبنا مسألة أصعب.» |
| `c4Hard` | Alya / Ali | “Whoa, Miss! Hard ones already?! Wait for me!” | «أوف أستاذة.. صعبة وايد! انتظريني شوي!» | “Whoa, Ustadh! Hard ones already?! Wait for me!” | «أوف أستاذ.. صعبة وايد! انتظرني شوي!» |
| `c4Easy` | Shaikha / Saif | “Miss, we solved these in two seconds.” | «أستاذة، هذي حليناها في ثانيتين!» | “Ustadh, we solved these in two seconds.” | «أستاذ، هذي حليناها في ثانيتين!» |
| `c4Pay` | Ms. Sara / Mr. Saeed | “Ten minutes in, and every table knows its next move.” | «عشر دقايق بس.. وكل مجموعة عارفة خطوتها الياية.» | (same) | (same) |
