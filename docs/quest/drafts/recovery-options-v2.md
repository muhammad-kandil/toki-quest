# Recovery options v2: proposal (not shipped)

Status: proposal for Kandil and the content lead. Nothing here is in the game yet.
Why: playtest round 3 (Daniel, Huda). The weaker option reads as a strawman ("Well done! Next problem.",
"Keep going…") and the stronger one is often a leading question that hands over the method.

**Important: whose words these are (corrected).** An earlier version of this note said these options came from
Alef's source. That was wrong. The recovery scenes, choice prompts, option texts and feedback lines are team drafts
(`draft()`, `lines()` and `choice()` in `src/quest/data/missions/math.ts`, and the overrides in our staging). Only the
recovery **hint** in each section is Alef's (its English verbatim; the Arabic is our translation). So these
options are ours to change: they can replace today's drafts after Kandil and the content lead approve, with Alef's
hint as the target in each case.

Design rules used:
- Both moves are things a good teacher might really do. The weaker one is reasonable and partly helps; its feedback
  says what it does well before what it misses. No scolding.
- The better move is open but aimed: it asks for the student's reasoning, it does not supply the method.
- In-scene lines address one girl (feminine forms). Lines that describe the player's choice use the verbal-noun style.

---

## C1 · The bell rings: a student asks what today is for
Situation (our draft scene): a student asks "What are we supposed to learn today?"; Ms. Sara needs to refocus the class before challenge 2.
**Target (Alef's hint):** Clarify the learning intention before continuing. / توضيح هدف التعلّم قبل المتابعة.

**Better**
- EN: Pause, put the learning intention and success criteria up in Present Mode, and ask one student to say in her own words what success looks like today.
- AR: التوقف قليلًا، وعرض هدف التعلّم ومعايير النجاح باستخدام وضع العرض، ثم دعوة إحدى الطالبات إلى التعبير بكلماتها عن شكل النجاح اليوم.
- Feedback EN: The goal is on the board and a student has put success into her own words, so the prerequisite check now has a purpose for everyone.
- Feedback AR: الهدف ظاهر للجميع، وعبّرت طالبة عن معيار النجاح بكلماتها، فصار للتحقق من المتطلبات السابقة غاية واضحة لدى الصف كله.

**Reasonable but weaker**
- EN: Answer her out loud ("Today we're solving one-step equations") and go straight into the first example.
- AR: الإجابة عن سؤالها شفهيًا («اليوم نحل معادلات ذات خطوة واحدة»)، ثم الانتقال مباشرة إلى المثال الأول.
- Feedback EN: Naming the topic helps, but it lives in one spoken sentence with no success criteria. Anyone who missed it still doesn't know what good work looks like.
- Feedback AR: ذِكر الموضوع مفيد، لكنه بقي جملة منطوقة واحدة بلا معايير نجاح، ومن فاتتها لا تعرف شكل العمل الجيد.

---

## C3 variant A · Alya wrote 17
Situation: Alya's board says 17 for x + 5 = 12 (she added 5).
**Target (Alef's hint):** Ask students to explain the reasoning behind their answers. / مطالبة الطلبة بتفسير طريقة التفكير وراء إجاباتهم.

**Better**
- EN: "Walk us through it: what did you do with the 5, and why?"
- AR: «اشرحي لنا خطواتك: ماذا فعلتِ بالعدد ٥، ولماذا؟»
- Feedback EN: The question is open, but it points at the step that matters. Alya says in her own words that she added 5, and the class can see where the idea went wrong.
- Feedback AR: السؤال مفتوح، لكنه يوجّه الانتباه إلى الخطوة المهمة. تقول علياء بكلماتها إنها أضافت ٥، فيرى الصف أين اختلف التفكير.

**Reasonable but weaker**
- EN: "Check it: does 17 + 5 make 12?"
- AR: «تحقّقي: هل ١٧ + ٥ يساوي ١٢؟»
- Feedback EN: Checking by substitution is a good habit and shows 17 doesn't work, but Alya may just try another number. Her idea about undoing + 5 hasn't been put into words yet.
- Feedback AR: التحقق بالتعويض عادة جيدة ويُظهر أن ١٧ لا تصلح، لكن علياء قد تجرّب عددًا آخر فحسب، وفكرتها عن التراجع عن إضافة ٥ لم تُصَغ بالكلمات بعد.

---

## C3 variant B · Dana says 7 and shrugs: "It just is."
Situation: Dana has the right answer but can't explain it.
**Target (Alef's hint):** Ask students to explain the reasoning behind their answers. / مطالبة الطلبة بتفسير طريقة التفكير وراء إجاباتهم.

**Better**
- EN: "7 is right. How would you convince Alya that it's 7?"
- AR: «إجابتكِ ٧ صحيحة. كيف تقنعين علياء بأنها ٧؟»
- Feedback EN: Convincing a classmate needs reasons, not just the answer. Dana checks 7 + 5 = 12 and talks about keeping both sides balanced, and Alya hears it too.
- Feedback AR: إقناع الزميلة يحتاج إلى أسباب لا إلى الإجابة فقط. تتحقق دانة من أن ٧ + ٥ = ١٢ وتتحدث عن إبقاء الطرفين متوازنين، وتسمع علياء ذلك أيضًا.

**Reasonable but weaker**
- EN: "Good. Write down the steps you used."
- AR: «أحسنتِ. اكتبي الخطوات التي استخدمتِها.»
- Feedback EN: Writing the steps makes some thinking visible, but she may write the procedure without the why. Saying why both sides change is what turns it into reasoning.
- Feedback AR: كتابة الخطوات تُظهر شيئًا من التفكير، لكنها قد تكتب الإجراء دون السبب. تفسير سبب تغيير الطرفين معًا هو ما يحوّله إلى تفكير.

---

## Not covered
- C2 and C4 have no option choice on the wrong path (Rewind with a reasoning nudge), so nothing to rewrite there.
- C3's base recovery choice (no variant) is not shown in this game.
