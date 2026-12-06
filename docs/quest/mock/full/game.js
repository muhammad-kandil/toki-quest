/* The Maths mission, start to results, staged in the room. Alef's text comes from content.js (verbatim);
   everything in LN and UI is team-written (draft; Arabic needs native review). */
'use strict';
const M = window.MATH, [c1, c2, c3, c4] = M.challenges, BR = M.branches[2];
const L = (en, ar) => ({ en, ar });
/** The words inside “…” / «…» of a doc line. */
const quoted = l => { const en = /“([^”]+)”/.exec(l.en), ar = /«([^»]+)»/.exec(l.ar); return en && ar ? L(en[1], ar[1]) : l; };
const EQ = 'x + 5 = 12', INTENT = L('Solve one-step equations', 'حلّ معادلات بخطوة واحدة');

const LN = {
  morning: L('Good morning, girls. Eyes up here for a moment.', 'صباح الخير يا بنات. انظرن إليّ لحظة.'),
  goal: L("Today's goal: solve one-step equations. Here's what success looks like.", 'هدفنا اليوم: حلّ معادلات بخطوة واحدة. وهذه معايير النجاح.'),
  login: L('Log in and start the activity, please.', 'سجّلن الدخول وابدأن النشاط من فضلكنّ.'),
  pathways: L('Open Pathways and practise on your own.', 'افتحن مسارات ألف وتدرّبن بمفردكنّ.'),
  stepOne: L('Right. Step one: subtract from both sides…', 'لنبدأ. الخطوة الأولى: نطرح من الطرفين…'),
  carryOn: L("Keep going. You'll see the goal from the examples.", 'نكمل. سيتّضح الهدف من الأمثلة.'),
  lost: L('Wait… what are we doing?', 'لحظة… ماذا نفعل الآن؟'),
  before: L('Before the new idea… what do they already know?', 'قبل الفكرة الجديدة… ماذا يعرفن فعلًا؟'),
  warmUp: L('Before we start, solve this one on your mini-whiteboards.', 'قبل أن نبدأ، لتحلّ كلٌّ منكنّ هذه المعادلة على سبّورتها الصغيرة.'),
  thinkFirst: L('Take a moment to think. Then show me your boards.', 'فكّرن لحظة، ثم ارفعن سبوراتكنّ.'),
  discuss: L("Now let's talk about how you got there.", 'والآن لنتحدّث: كيف وصلتنّ إلى الجواب؟'),
  spot: L("17 on Alya's board… That's where I start.", '17 على سبورة علياء… من هنا أبدأ.'),
  notDone: L("I haven't finished…", 'لم أنتهِ بعد…'),
  alya17: L('Miss! x + 5 = 12, so x is 17!', 'يا معلّمة! x + 5 = 12، إذن x = 17!'),
  dana7: L('I got 7… I just know it is.', 'الناتج عندي 7… أعرفه هكذا فقط.'),
  howDid: L('Interesting! How did you get 17, Alya?', 'أخبريني، كيف وصلتِ إلى 17 يا علياء؟'),
  together: L('Umm… I put the 5 and the 12 together?', 'ممم… جمعتُ 5 مع 12؟'),
  check: L("Let's check. If x were 17, what is 17 + 5?", 'لنتحقّق: لو كان x = 17، فكم ناتج 17 + 5؟'),
  not12: L('22… not 12!', '22… وليس 12!'),
  thinking: L("That's exactly the thinking we needed to see.", 'هذا هو التفكير الذي أردتُ أن أراه.'),
  moreQs: L("Let's do more questions like this one.", 'لنحلّ أسئلة أخرى مثل هذه.'),
  remember: L('Remember this answer: x = 7.', 'تذكّرن هذه الإجابة: x = 7.'),
  why17: L("Okay… but why isn't it 17?", 'حسنًا… لكن لماذا ليست 17؟'),
  otherWay: L('Ms. Sara writes the next one the other way round.', 'تكتب المعلمة سارة المعادلة التالية بترتيب معكوس.'),
  thinksEq: L('The class thinks “=” means “write the answer here”.', 'يظنّ الصف أنّ «=» تعني «هنا تُكتب الإجابة».'),
  balance: L('Picture a balance. Both sides must weigh the same.', 'تخيّلن ميزانًا. يجب أن يتساوى الطرفان.'),
  swap: L('Swap the sides. It still balances.', 'نبدّل الطرفين، ويبقى الميزان متوازنًا.'),
  sameAs: L('Oh! It means “the same as”, whichever way round.', 'آه! معناها «يساوي»، من أي جهة قرأناها.'),
  xFirst: L('Always write x first, girls.', 'اكتبن x أولًا دائمًا يا بنات.'),
  butWhat: L('Okay… but what does the “=” mean, then?', 'حسنًا… لكن ماذا تعني «=» إذن؟'),
  groups: L('Three groups. Each needs a different next step.', 'ثلاث مجموعات، ولكلٍّ منها خطوة تالية مختلفة.'),
  practice: L('Alya, Pathways has practice ready for you. What undoes “+ 5”?', 'علياء، تدريب ينتظركِ في مسارات ألف. ما العملية العكسية لـ «⁦+ 5⁩»؟'),
  minus5: L('Minus 5! Okay… I can do these.', 'ناقص 5! طيّب… أستطيع حلّ هذه.'),
  mySteps: L("Today's activity… and this time I show my steps.", 'نشاط اليوم… وهذه المرة أكتب خطواتي.'),
  meToo: L('Me too. Step by step.', 'وأنا أيضًا. خطوة خطوة.'),
  fight: L('3x + 5 = 20? Finally, a proper fight!', '3x + 5 = 20؟ أخيرًا، معادلة تليق بي!'),
  fits: L('Everyone gets the next step that fits.', 'كلُّ واحدة تحصل على الخطوة التالية التي تناسبها.'),
  tooHard: L('This is still too hard for me…', 'ما زال هذا صعبًا عليّ…'),
  tooEasy: L('I can already do these…', 'هذه سهلة عليّ أصلًا…'),
  whereStart: L("I'm not sure where to start…", 'لا أعرف من أين أبدأ…'),
  doneThese: L("We've done these already…", 'حللنا مثل هذه من قبل…'),
  resGood: L('Ten minutes in, and everyone knows their next step.', 'بعد عشر دقائق فقط، كلُّ واحدة تعرف خطوتها التالية.'),
  resDev: L('A good start. Tomorrow we build on it.', 'بداية طيبة، وغدًا نبني عليها.'),
  c2head: L('Find out what they already know.', 'اكتشاف ما تعرفه الطالبات مسبقًا.'),
  c2sub: L('Drag each step onto the board in the order Ms. Sara does them. A tap works too.', 'سحب كل خطوة إلى السبورة بالترتيب الذي تنفّذه المعلمة سارة، أو النقر عليها.'),
  c3sub: L("Build Ms. Sara's move from Alef's phrases.", 'تركيب خطوة المعلمة سارة من عبارات ألف.'), underWay: L('The lesson is under way.', 'انطلق الدرس.'),
  c2full: L('Happy with the order? Undo takes the last step back.', 'هل الترتيب مناسب؟ زر التراجع يعيد آخر خطوة.'), undo: L('Undo last step', 'تراجع عن آخر خطوة'),
  c3kick: L('Alya says 17. Dana wrote 7 but can’t say why.', 'علياء تقول 17. ودانة كتبت 7 ولا تعرف السبب.'),
  c4head: L('Three groups, three next steps.', 'ثلاث مجموعات، وثلاث خطوات تالية.'),
  c4sub: L('Drag each group to the next step that fits.', 'سحب كل مجموعة إلى الخطوة التي تناسبها.'),
  c4sel: L('Now tap the next step.', 'والآن النقر على الخطوة التالية.'),
  c4full: L('Happy with it? Tap a step to send a group back.', 'هل هذه هي الخطة؟ نقرة على أي خطوة تُرجع مجموعتها.'),
  t: {
    c1ok: L('The class knows the goal', 'الصف يعرف هدف التعلّم'), c1less: L('They started without a goal', 'بدأ الصف دون هدف تعلّم واضح'),
    c2ok: L('Clear evidence, in order', 'أدلة واضحة ومرتّبة'), c2less: L('Too fast to read', 'أسرع من أن تُقرأ'),
    c3ok: L('Misconception uncovered', 'انكشف المفهوم الخاطئ'), c3less: L("The answer is fixed. The thinking isn't.", 'صُحّحت الإجابة، لا طريقة التفكير.'),
    brok: L('Equal means balanced', 'المساواة تعني التوازن'), brless: L('A rule, not the idea', 'قاعدة، لا فكرة'),
    c4ok: L('Support, core and enrichment', 'دعم، وتعلّم أساسي، وإثراء'), c4less: L('Not every group got what it needs', 'لم تحصل كل مجموعة على ما تحتاجه'),
  },
};
const UI = {
  subject: L('Maths', 'الرياضيات'), min: L('min', 'دقيقة'), moment: L('Classroom moment', 'موقف صفّي'), results: L('Results', 'النتائج'),
  startK: L('Mission 01 · The First 10 Minutes', 'المهمة 01 · الدقائق العشر الأولى'), startT: L("Ms. Sara's class", 'صف المعلمة سارة'),
  startP: L('Grade 7 maths. The bell is about to ring. You decide what Ms. Sara does next.', 'رياضيات الصف السابع. الجرس على وشك أن يرنّ، وقرارات المعلمة سارة بين يديك.'),
  enter: L('Enter the classroom', 'الدخول إلى الصف'), skip: L('Tap to skip', 'النقر للتخطّي'),
  twice: L('Tap a move. Ms. Sara does it at once.', 'نقرة على خطوة، فتنفّذها المعلمة سارة فورًا.'), nextUp: L('Next class', 'الحصة التالية'),
  alef: L("Alef's wording", 'صياغة ألف'), sara: L('Ms. Sara', 'المعلمة سارة'), students: L('The students', 'الطلبة'),
  saraDoes: L('Ms. Sara does it', 'المعلمة سارة تنفّذ'), change: L('Tap a gold phrase to change it', 'نقرة على العبارة الذهبية لتغييرها'),
  run: L('Run the lesson', 'بدء الحصة'), plan: L("That's the plan", 'هذه هي الخطة'),
  eff: L('Effective decision', 'قرار فعّال'), less: L('Less effective decision', 'قرار أقلّ فاعلية'), hint: L('Hint', 'تلميح'),
  next: L('Continue', 'متابعة'), again: L('Try another move', 'تجربة خطوة أخرى'), recover: L('Recover the moment', 'استدراك اللحظة'),
  recovery: L('Recovery · no XP', 'استدراك · دون نقاط'), recovered: L('Recovered. The class is back on track.', 'تم الاستدراك. عاد الصف إلى المسار.'),
  ready: L('Readiness', 'الاستعداد'), sim: L('Simulated', 'محاكاة'), readyNote: L('A fictional game indicator, not student data.', 'مؤشر افتراضي في اللعبة، وليس بيانات طلبة.'),
  purposeful: L('Purposeful Launch', 'انطلاقة هادفة'), developing: L('Developing Practice', 'ممارسة قيد التطوّر'),
  ach: L('Achievement unlocked', 'إنجاز جديد'), achLocked: L('Earn it with 75 XP or more', 'يُمنح عند 75 نقطة أو أكثر'),
  first: L('first try', 'من المحاولة الأولى'), rec: L('recovered', 'تم الاستدراك'), replay: L('Play again', 'اللعب مجددًا'),
  group: L("’s group", ''), and: L(' & ', ' و'), tried: L('tried', 'سبق اختياره'), sndOn: L('Sound', 'الصوت'), sndOff: L('Muted', 'صامت'),
};
const G = { xp: 0, ready: 40, res: [null, null, null, null], at: 'intro', redraw: null, gain: null };
/* ---------- saving: after every challenge; the campus remembers the last run ---------- */
const KEY = 'tq_mock_full_v1'; let SAVE = { runs: 0, best: 0, last: null, run: null, tried: {} };
try { SAVE = Object.assign(SAVE, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SAVE)); } catch (e) { } };
const tried = k => { SAVE.tried[k] = 1; save(); };
const checkpoint = next => { SAVE.run = { next, xp: G.xp, ready: G.ready, res: G.res.slice() }; save(); };
const fill = (l, o) => { let t = T(l); for (const k in o) t = t.replace('{' + k + '}', o[k]); return t; };

/* ---------- small UI kit ---------- */
function ui(el, on, fromY) { gsap.killTweensOf(el); if (on) { gsap.set(el, { visibility: 'visible' }); gsap.fromTo(el, { opacity: 0, y: fromY == null ? 16 : fromY }, { opacity: 1, y: 0, duration: .35, ease: 'power2.out' }); } else gsap.to(el, { opacity: 0, duration: .2, onComplete: () => gsap.set(el, { visibility: 'hidden' }) }); }
function watching(on) { $('tap').hidden = !on; app.classList.toggle('play', on); }
function where(at) { if (at != null) G.at = at; $('where').innerHTML = G.res.map((r, i) => `<i class="${r || ''} ${G.at === i ? 'now' : ''}"></i>`).join(''); }
const slotOf = c => '\u2066' + c.slot.replace('-', '–') + '\u2069';
const kick = c => `${slotOf(c)} ${T(UI.min)} · ${T(c.title)}`;
function ask(kicker, html, sub, doc) { if (SPEED > BASE_SPEED) rush(false); qa('ask', { kicker, html, sub }); const a = $('ask'), open = a.classList.contains('open') && a.dataset.k === kicker; a.dataset.k = kicker;
  a.innerHTML = `<small>${kicker}</small><h2>${html}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}${doc ? `<button class="more" type="button" aria-expanded="${open}">${T(UI.alef)}</button><p class="doc">${doc}</p>` : ''}`;
  a.classList.toggle('open', open); const m = a.querySelector('.more'); if (m) m.onclick = () => m.setAttribute('aria-expanded', a.classList.toggle('open'));
  if (a.style.visibility !== 'visible') ui(a, true, -12); if (A.scene !== 'results') scene('decision'); }
function clearUI() { G.redraw = null; if (A.scene === 'decision') scene('class'); ui($('ask'), false); ui($('opts'), false); ui($('slots'), false); app.classList.remove('dim'); ring(null); Match.off(); }
/** Aim the camera so the named heads sit between the question and the choices. */
function frameOn(names, zoom, dx) { const top = $('ask').getBoundingClientRect().bottom - app.getBoundingClientRect().top;
  const low = [$('opts'), $('slots')].filter(e => e.style.visibility === 'visible' || e.dataset.live).map(e => e.getBoundingClientRect().top - app.getBoundingClientRect().top)[0] || app.clientHeight * .7;
  const Hd = headsOf(R.cur), x = names.reduce((s, n) => s + Hd[n][0], 0) / names.length + (dx || 0), y = names.reduce((s, n) => s + Hd[n][1], 0) / names.length + 10;
  const room = low - top; return cam([x, y, room < 190 ? Math.min(zoom, 1.15) : zoom, (top + room * .5) / app.clientHeight], 1.1); }
/** Ms. Sara's possible moves rise from her. One tap plays the move, no confirm step. */
function choose(list, o) { return new Promise(res => { let first = true, done = false; const el = $('opts');
  const draw = () => { el.className = 'opts ' + (o.side || 't'); el.dataset.live = 1;
    el.innerHTML = `<div class="step">${T(o.label || UI.sara)}</div>` + list.map(c => `<button class="choice ${SAVE.tried[(o.key || 'x') + ':' + c.id] ? 'seen' : ''}" data-id="${c.id}" data-t="${T(UI.tried)}" type="button"><span>${T(c.text)}</span></button>`).join('');
    el.querySelectorAll('.choice').forEach(b => press(b, () => { if (done) return; done = true; if (o.key) tried(o.key + ':' + b.dataset.id); b.classList.add('sel'); sfx('saraNote', .4, 1.12); gesture('sara', 'nod');
      gsap.to([...el.querySelectorAll('.choice')].filter(x => x !== b), { opacity: .25, duration: .2 }); setTimeout(() => { delete el.dataset.live; res(b.dataset.id); }, 380 / SPEED); },
      () => { if (!done && o.preview && o.preview[b.dataset.id] != null) { o.back = R.cur; pose(o.preview[b.dataset.id], { dur: .3 }); gesture('sara', 'nod'); } }, () => { if (!done && o.back != null) pose(o.back, { dur: .3 }); }));
    if (first) { first = false; ui(el, true); const a = app.getBoundingClientRect(), h = headNow('sara'), p = scr(h[0], h[1]);
      [...el.children].forEach((c, i) => { const r = c.getBoundingClientRect(); gsap.from(c, { x: a.left + p[0] - (r.left + r.width / 2), y: a.top + p[1] - r.top, scale: .25, opacity: 0, duration: .5, delay: i * .12, ease: 'back.out(1.3)' }); }); } };
  G.redraw = () => { o.head(); draw(); }; o.head(); draw(); o.frame && o.frame(); }); }
function card(ok, title, text, hint, btn) { return new Promise(res => { const e = $('end'), g = G.gain; qa('card', { ok, title: T(title), text: T(text), gain: g, xp: G.xp, ready: G.ready }); G.gain = null; e.className = 'end' + (ok ? '' : ' miss');
  const draw = () => { e.innerHTML = `<small>${T(ok ? UI.eff : UI.less)}</small><h3>${T(title)}</h3>
    <div class="gain">${g ? `${g.xp ? `<span><b id="gx">${g.xp}</b> XP</span>` : ''}<span>${T(UI.ready)} ${g.r0}% → ${g.r1}%</span><em>${T(UI.sim)}</em>` : ok && g !== false ? `<em>${T(TX.ui.notScored)}</em>` : ''}</div>
    <p>${T(text)}${hint ? `<i>${T(UI.hint)}: ${T(hint)}</i>` : ''}</p><button type="button">${T(btn)}</button>`;
    e.querySelector('button').onclick = () => { G.redraw = null; ui(e, false); sfx('tap', .4); res(); }; };
  draw(); G.redraw = draw; watching(false); if (!ok) sfx('soft', .35); ui(e, true, 24);
  if (g && g.xp) { sfx('chime', .8); const o = { v: 0 }; gsap.to(o, { v: g.xp, duration: REDUCE ? 0 : 1.2, ease: 'power1.out', onUpdate: () => { const x = $('gx'); if (x) x.textContent = '+' + Math.round(o.v); } }); } }); }
/** The first decision on a challenge sets its 25 XP (Alef's unit). Recovery is played but not scored. */
function score(i, ok) { G.res[i] = ok ? 'ok' : 'less'; const r0 = G.ready; if (ok) G.xp = Math.min(100, G.xp + 25); G.ready += ok ? 15 : 3; where(); G.gain = { xp: ok ? 25 : 0, r0, r1: G.ready }; return () => { }; }
const girls = (kind, list) => (list || ['alya', 'dana', 'meera', 'shaikha']).forEach((c, i) => setTimeout(() => gesture(c, kind), i * 130 / SPEED));
/** A doc recovery decision (two options). Loops until the effective one is chosen. */
async function recover(rec, o) {
  for (let n = 0; ; n++) {
    if (!n && o.scene) await o.scene();
    watching(false); app.classList.add('dim'); ring('sara');
    const ch = o.choice || rec.choice, id = await choose(ch.options, { head: () => ask(T(UI.recovery), T(ch.prompt)), frame: () => frameOn(['sara', 'alya'], 1.3) });
    clearUI(); watching(true); const opt = ch.options.find(x => x.id === id);
    if (opt.effective) { await o.good(opt); await card(true, UI.recovered, opt.feedback, null, UI.next); return; }
    await o.bad(opt); await card(false, o.lessTitle, opt.feedback, rec.hint, UI.again);
  }
}

/* ---------- Alef's challenge title: a 1.6 s lower third over the live scene, during the opening camera push ---------- */
/** Alya's pay-off: the warm light, her own "oh!", the stinger and the warm music */
function payoff() { wash('alya'); vox('oh', .9, 1.06); scene('payoff'); }
function lower(i) { scene('class'); const e = $('lower'), c = M.challenges[i]; e.innerHTML = `<small>${fill(TX.ui.challenge, { n: i + 1 })}</small><b>${T(c.title)}</b><i></i>`;
  if (REDUCE) { gsap.set(e, { visibility: 'visible', clipPath: 'none' }); return wait(1600).then(() => gsap.set(e, { visibility: 'hidden' })); }
  const rtl = lang === 'ar', shut = rtl ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)';
  gsap.set(e, { visibility: 'visible' }); gsap.fromTo(e, { clipPath: shut }, { clipPath: 'inset(0 0% 0 0%)', duration: .5, ease: 'expo.out' });
  return wait(1600).then(() => gsap.to(e, { clipPath: shut, duration: .3, ease: 'power2.in', onComplete: () => gsap.set(e, { visibility: 'hidden' }) })); }

/* ---------- intro ---------- */
async function intro() {
  where('intro'); watching(true); board(null); scene('class');
  bell(.8); cam('right', 7, 'sine.inOut'); await wait(900); pose(6, { dur: .6 }); vox('chatter', .6); chatter(null, 3); cap(M.intro[0]); await wait(1700); await wait(2200);
  await pose(0, { dur: .7 }); vox('whisper', .5); sfx('chair', .4); girls('nod');
  cam('wide', 1.8); cap(M.intro[1]); await wait(3600);
  cam('sara', 1.5); cap(M.intro[2]); await wait(2900); cap(null);
  gesture('sara', 'nod'); await say('sara', LN.morning);
  return C1();
}

/* ---------- C1: The Bell Has Rung (mcq) ---------- */
async function c1Good() {
  cam('teach', 1.7); await play('toBoard'); await board({ text: INTENT, ticks: 3, motion: 'write' }, true); await wait(500);
  await pose(5, { dur: .55 }); app.classList.add('warm'); vox('hmm', .8, 1.04); girls('nod');
  await say('sara', LN.goal); cam('wide', 1.4); await wait(600);
}
async function C1() {
  where(0); watching(true); await pose(0); board(null); cam('sara', 1.6); await lower(0); watching(false); app.classList.add('dim'); ring('sara');
  const id = await choose(c1.options, { key: 'c1', preview: { a: 's15-sara-comes-back', b: 's12-sara-walks', c: 's15-sara-comes-back', d: 's13-sara-writes-a' }, head: () => ask(kick(c1), T(c1.prompt)), frame: () => frameOn(['sara', 'alya'], 1.3, -30) });
  clearUI(); watching(true); const ok = id === c1.correct, pay = score(0, ok);
  if (ok) { await c1Good(); pay(); await card(true, LN.t.c1ok, c1.effective, null, UI.next); checkpoint('c2'); return C2(); }
  await pose(0); cam('sara', 1.1);
  if (id === 'd') { cam('teach', 1.4); await play('toBoard'); await say('sara', LN.stepOne); await board({ eq: EQ, motion: 'write' }, true); }
  else { await say('sara', id === 'a' ? LN.login : LN.pathways); sfx('tap', .6); setTimeout(() => sfx('tap', .5, 1.1), 260 / SPEED); }
  await pose(7, { dur: .6 }); cam('wide', 1.3); girls('shake'); await wait(1300);
  cam('alya', 1.1); react('alya', '?'); await say('alya', quoted(c1.recovery.scene[0]));
  pay(); await card(false, LN.t.c1less, c1.lessEffective, null, UI.recover);
  await recover(c1.recovery, { lessTitle: LN.t.c1less,
    scene: async () => { watching(true); cam('wide', 1.2); cap(c1.recovery.scene[1]); await wait(2800); cap(null); },
    good: async () => { await pose(0); board(null); await c1Good(); },
    bad: async () => { await pose(0); cam('sara', 1); await say('sara', LN.carryOn); await pose(7); cam('alya', 1); react('alya', '?'); await say('alya', LN.lost, 'thought'); } });
  checkpoint('c2'); return C2();
}

/* ---------- C2: Build the Learning Sequence (order) ---------- */
function orderUI(retry) { return new Promise(res => { let seq = (!retry && SAVE.run && SAVE.run.next === 'c2' && SAVE.run.c2 || []).filter(id => c2.cards.some(c => c.id === id)), first = true; const keep = () => { if (SAVE.run && SAVE.run.next === 'c2') { SAVE.run.c2 = retry ? [] : seq.slice(); save(); } }; const el = $('opts'), bp = $('board'), PRE = { present: 's14-sara-writes-b', think: 0, discuss: 2, gaps: 0 }   /* frames where the list rect is clear and Alya's whiteboard is white */, NOTE = [1, 1.122, 1.26, 1.498];
  const head = () => ask(retry ? T(UI.recovery) : kick(c2), T(LN.c2head), T(seq.length === 4 ? LN.c2full : LN.c2sub), T(c2.prompt));
  const list = () => board({ steps: [0, 1, 2, 3].map(i => { const c = c2.cards.find(c => c.id === seq[i]); return c ? c.text : null; }), r: LIST });
  const place = id => { seq.push(id); keep(); sfx('saraNote', .5, NOTE[seq.length - 1]); sfx('pen', .4); pose(PRE[id], { dur: .45 }); gesture('sara', 'nod'); if (id === 'think') girls('tilt');
    head(); draw(); listCam(.5); const row = bp.children[seq.length - 1], rtl = lang === 'ar'; if (row && !REDUCE) gsap.fromTo(row, { clipPath: rtl ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: .7, ease: 'none', clearProps: 'clipPath' }); };
  const draw = () => { const old = {}; el.querySelectorAll('.choice').forEach(b => old[b.dataset.id] = b.getBoundingClientRect().top);
    const cards = c2.cards.filter(c => !seq.includes(c.id));   // a placed step lives on the board only, never twice
    el.className = 'opts t ord'; el.dataset.live = 1; list();
    el.innerHTML = cards.map(c => { const n = seq.indexOf(c.id) + 1; return `<button class="choice ${n ? 'num' : ''}" data-id="${c.id}" type="button"><i class="n" style="font-style:normal">${n || ''}</i><span>${T(c.text)}</span></button>`; }).join('') + (seq.length ? `<button class="undo" type="button">${T(LN.undo)}</button>` : '') + (seq.length === 4 ? `<button class="go" type="button">${T(UI.run)}</button>` : '');
    const un = el.querySelector('.undo'); if (un) un.onclick = () => { seq.pop(); keep(); sfx('page', .5); head(); draw(); listCam(.4); };
    el.querySelectorAll('.choice').forEach(b => { const id = b.dataset.id; if (old[id] != null) gsap.from(b, { y: old[id] - b.getBoundingClientRect().top, duration: .32, ease: 'power2.out' });
      let sx = null, sy, moved = false; const over = e => e.clientY < el.getBoundingClientRect().top - 6;
      b.onpointerdown = e => { sx = e.clientX; sy = e.clientY; moved = false; try { b.setPointerCapture(e.pointerId); } catch (_) { } };
      b.onpointermove = e => { if (sx == null || seq.includes(id)) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 8) return;
        if (!moved) { moved = true; b.classList.add('drag'); sfx('page', .4); } gsap.set(b, { x: dx, y: dy, scale: .9 }); bp.classList.toggle('hot', over(e)); };
      const up = e => { if (sx == null) return; sx = null; bp.classList.remove('hot'); if (!moved) return; b.classList.remove('drag');
        if (over(e)) place(id); else gsap.to(b, { x: 0, y: 0, scale: 1, duration: .3, ease: 'back.out(1.8)' }); };
      b.onpointerup = up; b.onpointercancel = up;
      b.onclick = () => { if (moved) { moved = false; return; } const k = seq.indexOf(id); if (k >= 0) { seq.splice(k, 1); sfx('page', .5); head(); draw(); } else place(id); }; });
    const go = el.querySelector('.go'); if (go) { gsap.from(go, { scale: .8, opacity: 0, duration: .3, ease: 'back.out(2)' }); go.onclick = () => { sfx('page', .6); delete el.dataset.live; bp.classList.remove('hot'); board(null); res(seq); }; }
    if (first) { first = false; ui(el, true); gsap.from(el.children, { y: 18, opacity: 0, duration: .35, stagger: .07, ease: 'back.out(1.6)' }); } };
  G.redraw = () => { head(); draw(); listCam(0); }; head(); draw(); gsap.fromTo(bp, { opacity: 0 }, { opacity: 1, duration: .4 }); listCam(1.1); }); }
/* C2 camera: the painted board sits right under the question with Ms. Sara beside it; the list is written on the board itself */
function listCam(dur) { const a = $('ask'), top = a.offsetTop + a.offsetHeight; return cam({ fit: [252, 644], at: 506, y: top + 8 }, dur); }
async function c2Good() {
  await pose(0); board(null); cam('teach', 1.5); await play('toBoard');
  await board({ eq: EQ, motion: 'write' }, true); await say('sara', LN.warmUp);
  await pose(8, { dur: .6 }); cam('wide', 1.5); sfx('tick', .3); girls('tilt'); await say('sara', LN.thinkFirst); await wait(900);
  await pose(9, { dur: .45 }); sfx('answer', .5); minis(); girls('hop'); await wait(2300);
  await pose(10, { dur: .6 }); cam('sara+alya', 1.3); sfx('whisper', .5); chatter(['dana', 'shaikha'], 2); await say('sara', LN.discuss);
  await pose(9, { dur: .5 }); minis(); cam([486, 610, 1.5, .42], 1.3); await wait(900); ring([486, 585], 96); gesture('sara', 'tilt'); vox('oh2', .7, 1);
  await say('sara', LN.spot, 'thought'); ring(null);
}
/** The less-effective order is played as the player chose it: each step in turn, and the room shows it is not working (s7, no boards up). */
async function c2Bad(order) {
  await pose(0); board(null); const text = id => c2.cards.find(c => c.id === id).text, asked = () => order.indexOf('present') < i; let i = 0;
  for (i = 0; i < order.length; i++) { const id = order[i]; cap(text(id));
    if (id === 'present') { cam('teach', 1.3); await play('toBoard'); await board({ eq: EQ, motion: 'write' }, true); await wait(700); }
    else if (id === 'think') { await pose(asked() ? 8 : 7, { dur: .5 }); cam('wide', 1.2); sfx('tick', .3); girls(asked() ? 'tilt' : 'shake'); await wait(1900); }
    else if (id === 'discuss') { await pose(10, { dur: .55 }); cam('sara+alya', 1.2); sfx('whisper', .5); chatter(['dana', 'shaikha'], 1); if (!asked()) girls('shake'); await wait(2100); }
    else { await pose(asked() ? 11 : 7, { dur: .55 }); cam(asked() ? 'sara+meera' : 'wide', 1.2); gesture('sara', 'tilt'); await wait(1900); }
    cap(null); await wait(250); }
  await pose(7, { dur: .5 }); cam('wide', 1.2); vox('chatter', .6); chatter(null, 3); girls('shake'); cap(c2.recovery.scene[0]); await wait(3200); cap(null);
  cam('meera', 1.1); react('meera', '?'); await say('meera', LN.notDone, 'thought'); cam('wide', 1.2); cap(c2.recovery.scene[1]); await wait(2800); cap(null);
}
async function C2() {
  where(1); watching(true); app.classList.remove('warm'); board(null); await pose(0); cam('sara', 1.6); await lower(1);
  gesture('sara', 'tilt'); await say('sara', LN.before, 'thought');
  for (let first = true; ; first = false) {
    watching(false); app.classList.add('dim'); const order = await orderUI(!first); clearUI(); watching(true);
    const ok = order.join() === c2.correctOrder.join(), pay = first ? score(1, ok) : () => { };
    if (ok) { await c2Good(); app.classList.add('warm'); pay(); await card(true, first ? LN.t.c2ok : UI.recovered, c2.effective, first ? null : c2.recovery.hint, UI.next); break; }
    await c2Bad(order); pay(); await card(false, LN.t.c2less, c2.lessEffective, null, UI.again); await pose(0);   // Alef's hint is the answer: it shows after the retry
  }
  checkpoint('c3'); return C3();
}

/* ---------- C3: Uncover the Misconception (the sentence is built from bubbles) ---------- */
async function c3Fix(skipAsk) {
  if (!skipAsk) { await pose(2, { dur: .45, from: [-10, 0] }); cam('sara+alya', 1.2); await say('sara', LN.howDid); }
  await pose(3, { dur: .5 }); react('alya', '?'); await say('alya', LN.together);
  gesture('sara', 'nod'); await say('sara', LN.check);
  await pose(4, { dur: .4, from: [0, 8] }); cam('alya', 1.1); react('alya', '!'); payoff();
  const own = quoted(c3.recovery.variants[0].scene[0]); await say('alya', L(LN.not12.en + ' ' + own.en, LN.not12.ar + ' ' + own.ar));
  await pose(5, { dur: .55 }); cam('board', 1.3); await board({ eq: 'x = 7', ok: 1 }, true); app.classList.add('warm'); girls('hop'); sfx('cheer', .4); await wait(1500);
  cam('wide', 1.4); await say('sara', LN.thinking);
}
function c3UI() { return new Promise(res => { const picks = [null, null], el = $('opts'), bb = $('build'), POSE = { tq: 2, ip: 0, dc: 5 }; let now = 0, first = true, done = false;
  const txt = i => { const o = c3.slots[i].options.find(o => o.id === picks[i]); return o ? T(o.text) : '…'; };
  const bubble = () => { bb.innerHTML = `<b class="who">${T(UI.sara)}</b><span>` + T(c3.template).replace(/\{([12])\}/g, (_, n) => `<button class="gap ${picks[n - 1] ? 'full' : ''} ${now === n - 1 ? 'now' : ''}" data-i="${n - 1}" type="button">${txt(n - 1)}</button>`) + '</span>';
    bb.querySelectorAll('.gap').forEach(g => g.onclick = () => { if (done) return; now = +g.dataset.i; sfx('tap', .4); draw(); }); };
  const fly = (r0, i) => { const g = bb.querySelector(`.gap[data-i="${i}"]`), r1 = g.getBoundingClientRect(); gsap.from(g, { x: r0.left - r1.left, y: r0.top - r1.top, duration: REDUCE ? 0 : .26, ease: 'back.out(1.6)' }); };
  const draw = () => { ask(kick(c3), T(LN.c3kick), T(LN.c3sub), T(c3.prompt)); bubble(); el.dataset.live = 1; el.className = 'opts chips ' + (now ? 's' : 't');
    el.innerHTML = `<div class="step">${T(now ? UI.students : UI.sara)}</div>` + c3.slots[now].options.map(o => `<button class="choice ${picks[now] === o.id ? 'sel' : ''}" data-id="${o.id}" type="button"><span>${T(o.text)}</span></button>`).join('');
    el.querySelectorAll('.choice').forEach(b => b.onclick = () => { if (done) return; const r0 = b.getBoundingClientRect(), was = now; picks[now] = b.dataset.id; tried('c3:' + now + ':' + b.dataset.id); sfx('saraNote', .45, now ? 1.26 : 1);
      if (now === 0) { pose(POSE[picks[0]], { dur: .45 }); gesture('sara', 'nod'); } else girls('sig', ['alya', 'dana']);
      now = picks[1 - now] ? -1 : 1 - now;
      if (now < 0) { done = true; bubble(); fly(r0, was); delete el.dataset.live; ui(el, false); ring('sara');
        gsap.timeline().to(bb, { scale: 1.07, duration: .18, delay: .5 }).add(() => sfx('saraNote', .4, 1.498)).to(bb, { scale: 1, duration: .3, ease: 'back.out(3)' })
          .to(bb, { opacity: 0, duration: .3, delay: 1.5 / SPEED }).add(() => { bb.dataset.on = ''; res(picks); }); }
      else { draw(); fly(r0, was); } });
    gsap.from(el.children, { y: 16, opacity: 0, duration: .3, stagger: .06, ease: 'back.out(1.6)' });
    if (first) { first = false; ui(el, true); bb.dataset.on = 1; gsap.fromTo(bb, { opacity: 0, scale: .7 }, { opacity: 1, scale: 1, duration: .4, ease: 'back.out(2)' }); }
    if (now === 0) { ring('sara'); frameOn(['sara', 'alya'], 1.25); } else { ring('alya'); frameOn(['sara', 'alya', 'dana'], 1.2); } };
  G.redraw = draw; draw(); }); }
F.hooks.push(() => { const bb = $('build'); if (!bb.dataset.on) return; const h = headNow('sara'), p = scr(h[0], h[1] - 56), w = bb.offsetWidth / 2 + 8, bx = Math.min(V.vw - w, Math.max(w, p[0]));
  gsap.set(bb, { x: bx, y: Math.max(bb.offsetHeight + $('ask').offsetHeight + 70, p[1]), xPercent: -50, yPercent: -100 }); bb.style.setProperty('--tail', Math.min(88, Math.max(12, 50 + (p[0] - bx) / bb.offsetWidth * 100)) + '%'); });
async function C3() {
  where(2); watching(true); app.classList.remove('warm'); await pose(0); board({ eq: EQ }); cam('wide', 1.6); await lower(2);
  await pose(1, { dur: .38, from: [0, 16], ease: 'back.out(2)' }); cam('sara+alya', 1.1); react('alya', '!'); sfx('answer', .35);
  await say('alya', LN.alya17, null, 62);
  cam('dana+meera', 1.2); gesture('dana', 'tilt'); await say('dana', LN.dana7, 'thought');
  watching(false); await pose(0); app.classList.add('dim');
  const picks = await c3UI(); clearUI(); watching(true); vox('answer', .5); if (!REDUCE) await wait(800);
  const ok = picks[0] === c3.slots[0].correct && picks[1] === c3.slots[1].correct, pay = score(2, ok);
  if (ok) { await c3Fix(); pay(); await card(true, LN.t.c3ok, c3.effective, null, UI.next); checkpoint('moment'); return Moment(); }
  const tell = quoted(c3.recovery.choice.options.find(o => !o.effective).text);
  await pose(picks[0] === 'dc' ? 5 : 0); cam('sara+alya', 1.1); await say('sara', picks[0] === 'dc' ? tell : picks[1] === 'mem' ? LN.remember : LN.moreQs);
  await pose(3, { dur: .5 }); cam('alya', 1); react('alya', '?'); await say('alya', LN.why17, 'thought');
  pay(); await card(false, LN.t.c3less, c3.lessEffective, null, UI.recover);
  await recover(c3.recovery, { lessTitle: LN.t.c3less,
    scene: async () => { watching(true); await pose(3); cam('alya+dana', 1.2); gesture('alya', 'tilt'); gesture('dana', 'shake'); cap(c3.recovery.scene[0]); await wait(3000); cap(null); },
    good: async opt => { await pose(2, { dur: .45 }); cam('sara+alya', 1.1); await say('sara', quoted(opt.text)); await c3Fix(true); },
    bad: async opt => { await pose(0); cam('sara+alya', 1.1); await say('sara', quoted(opt.text)); await pose(3); cam('alya', 1); await say('alya', LN.why17, 'thought'); } });
  checkpoint('moment'); return Moment();
}

/* ---------- Classroom moment (doc branch): the student says it in the room ---------- */
async function Moment() {
  where('moment'); watching(true); app.classList.remove('warm'); await pose(0); board(null);
  cam('teach', 1.4); await play('toBoard'); cap(LN.otherWay); await board({ eq: '12 = x + 5', motion: 'write' }, true); await wait(1400); cap(null);
  await pose(7, { dur: .55 }); cam('alya', 1.2); react('alya', '?'); await say('alya', quoted(BR.scene[0]));
  cam('shaikha', 1); react('shaikha', '?'); await wait(1100);
  for (; ;) {
    watching(false); app.classList.add('dim'); ring('sara');
    const id = await choose(BR.choice.options, { key: 'br', head: () => ask(T(UI.moment), T(BR.choice.prompt), T(LN.thinksEq), T(BR.text)), preview: { o1: 2, o2: 5 }, frame: () => frameOn(['sara', 'alya'], 1.3, -20) });
    clearUI(); watching(true); const opt = BR.choice.options.find(o => o.id === id);
    if (opt.effective) {
      await pose(2, { dur: .45 }); cam('sara+alya', 1.1); await say('sara', LN.balance);
      cam('board', 1.2); await wait(700); await board({ eq: 'x + 5 = 12', ok: 0 }, true); cap(LN.swap); sfx('wipe', .5); await wait(2300); cap(null);
      await pose(4, { dur: .45, from: [0, 8] }); cam('alya', 1.1); react('alya', '!'); payoff(); await say('alya', LN.sameAs);
      app.classList.add('warm'); cam('wide', 1.3); girls('nod'); sfx('chime', .6);
      G.gain = false; await card(true, LN.t.brok, opt.feedback, null, UI.next); checkpoint('c4'); return C4();
    }
    await pose(0); cam('sara+alya', 1.1); await say('sara', LN.xFirst);
    await pose(3, { dur: .5 }); cam('alya', 1); react('alya', '?'); await say('alya', LN.butWhat, 'thought');
    G.gain = false; await card(false, LN.t.brless, opt.feedback, null, UI.again); await pose(7);
  }
}

/* ---------- C4: Every Student Matters (drag each group to its next step) ---------- */
const GROUPS = [{ id: 'core', who: ['meera', 'dana'] }, { id: 'inverse', who: ['alya'] }, { id: 'stretch', who: ['shaikha'] }];
const Match = { on: false, at: {}, sel: null, toks: [],
  face(el, who, size) { const h = B0[who], k = size / 78; Object.assign(el.style, { backgroundImage: 'url(img/s0.jpg)', backgroundSize: `${W * k}px ${H * k}px`, backgroundPosition: `${-(h[0] * k - size / 2)}px ${-(h[1] * k - size / 2 + 2)}px` }); },
  head() { const full = Object.keys(this.at).length === 3; ask(kick(c4), T(LN.c4head), T(full ? LN.c4full : this.sel ? LN.c4sel : LN.c4sub), T(c4.prompt)); },
  show() { this.on = true; this.sel = null; const Tk = $('toks'), S = $('slots'); Tk.innerHTML = ''; this.toks = [];
    GROUPS.forEach(g => { const b = document.createElement('button'), grp = c4.groups.find(x => x.id === g.id); b.type = 'button'; b.className = 'tok'; b.dataset.g = g.id;
      b.innerHTML = `<span class="faces">${g.who.map(() => '<span class="face"></span>').join('')}</span><span class="tag"><b></b><span></span></span>`;
      b.querySelectorAll('.face').forEach((f, i) => this.face(f, g.who[i], 48)); Tk.appendChild(b); const t = { el: b, g, dx: 0, dy: 0 }; this.toks.push(t); this.drag(t);
      gsap.from(b, { scale: 0, duration: .45, ease: 'back.out(2)', delay: .5 + this.toks.length * .12 }); });
    S.innerHTML = c4.responses.map(r => `<button class="slot" data-s="${r.id}" type="button"><span class="seat"></span><span class="tx"></span></button>`).join('') + `<button class="go" id="plan" type="button" hidden></button>`;
    S.querySelectorAll('.slot').forEach(s => s.onclick = () => { const cur = Object.keys(this.at).find(g => this.at[g] === s.dataset.s);
      if (this.sel) this.put(this.sel, s.dataset.s); else if (cur) { delete this.at[cur]; sfx('page', .5); this.paint(); } });
    this.paint(); ui(S, true); gsap.from(S.children, { y: 18, opacity: 0, duration: .35, stagger: .07, ease: 'back.out(1.6)' }); },
  off() { this.on = false; $('toks').innerHTML = ''; this.toks = []; },
  put(g, s) { const prev = Object.keys(this.at).find(k => this.at[k] === s); if (prev && prev !== g) delete this.at[prev]; this.at[g] = s; this.sel = null; sfx('tap', .6); sfx('pen', .5);
    const el = document.querySelector(`.slot[data-s="${s}"]`); this.paint(); gsap.fromTo(el, { scale: 1.06 }, { scale: 1, duration: .35, ease: 'back.out(3)' }); girls('sig', GROUPS.find(x => x.id === g).who); { const v = { core: ['hmm', 1], inverse: ['oh', 1.06], stretch: ['oh2', .95] }[g]; vox(v[0], .8, v[1]); } },
  paint() { if (!this.on) return; this.head();
    this.toks.forEach(t => { const grp = c4.groups.find(x => x.id === t.g.id); t.el.classList.toggle('gone', !!this.at[t.g.id]); t.el.classList.toggle('sel', this.sel === t.g.id);
      t.el.querySelector('.tag b').textContent = t.g.who.map(w => T(NAMES[w])).join(T(UI.and)); t.el.querySelector('.tag span').textContent = T(grp.text); t.el.setAttribute('aria-label', t.el.textContent); });
    document.querySelectorAll('.slot').forEach(s => { const g = Object.keys(this.at).find(k => this.at[k] === s.dataset.s), seat = s.firstChild; s.classList.toggle('full', !!g);
      s.querySelector('.tx').textContent = T(c4.responses.find(r => r.id === s.dataset.s).text); seat.innerHTML = '';
      if (g) GROUPS.find(x => x.id === g).who.forEach(w => { const i = document.createElement('i'); this.face(i, w, 38); seat.appendChild(i); }); });
    const p = $('plan'), full = Object.keys(this.at).length === 3; if (p) { p.textContent = T(UI.plan); const was = p.hidden; if (p.hidden && full) gsap.from(p, { scale: .8, opacity: 0, duration: .3, ease: 'back.out(2)' }); p.hidden = !full; if (was !== p.hidden) matchCam(.6); } },
  follow() { const Hd = headsOf(R.cur), vw = V.vw, L = [];
    for (const t of Match.toks) { const x = t.g.who.reduce((s, w) => s + Hd[w][0], 0) / t.g.who.length, y = t.g.who.reduce((s, w) => s + Hd[w][1], 0) / t.g.who.length, [sx, sy] = scr(x, y), tx = Math.min(vw - 62, Math.max(62, sx));
      gsap.set(t.el, { x: tx + t.dx, y: sy + 26 + t.dy, yPercent: -100 }); L.push({ t, tx, sy, x: tx }); }
    /* tags: side by side with no overlap, and above any face that is not their own group's (Ms. Sara's included) */
    const W2 = 108, row = L.filter(o => !o.t.dx && !o.t.dy).sort((a, b) => a.x - b.x);
    row.forEach((o, i) => { o.x = Math.max(o.x, i ? row[i - 1].x + W2 : 56); }); for (let i = row.length - 1; i >= 0; i--) row[i].x = Math.min(row[i].x, i < row.length - 1 ? row[i + 1].x - W2 : vw - 56);
    for (const o of L) { const tag = o.t.el.querySelector('.tag'); if (o.t.dx || o.t.dy) { tag.style.transform = ''; continue; } const y1 = o.sy + 26 - 52, y0 = y1 - tag.offsetHeight; let up = 0;
      for (const c of CAST) { if (o.t.g.who.includes(c)) continue; const p = scr(Hd[c][0], Hd[c][1]), r = [p[0] - 38 * V.S, p[1] - 48 * V.S, p[0] + 38 * V.S, p[1] + 42 * V.S];
        if (o.x - 52 < r[2] && o.x + 52 > r[0] && y0 + up < r[3] && y1 + up > r[1]) up = Math.min(up, r[1] - 6 - y1); }
      tag.style.transform = `translate(${o.x - o.tx}px,${up}px)`; } },
  drag(t) { const b = t.el; let sx = null, sy, moved, hot;
    const over = (x, y) => [...document.querySelectorAll('.slot')].find(s => { const r = s.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top - 8 && y <= r.bottom + 8; });
    b.onpointerdown = e => { sx = e.clientX; sy = e.clientY; moved = false; try { b.setPointerCapture(e.pointerId); } catch (_) { } gsap.killTweensOf(t); };
    b.onpointermove = e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 8) return;
      if (!moved) { moved = true; b.classList.add('drag'); sfx('page', .5); gsap.to(b, { scale: 1.12, duration: .15 }); } t.dx = dx; t.dy = dy;
      const h = over(e.clientX, e.clientY); if (h !== hot) { hot && hot.classList.remove('hot'); if (h) { h.classList.add('hot'); sfx('pen', .3); } hot = h; } };
    const up = e => { if (sx == null) return; sx = null; b.classList.remove('drag'); gsap.to(b, { scale: 1, duration: .2 }); hot && hot.classList.remove('hot');
      if (!moved) { Match.sel = Match.sel === t.g.id ? null : t.g.id; sfx('tap', .5); Match.paint(); return; }
      const h = over(e.clientX, e.clientY); hot = null; if (h) { t.dx = t.dy = 0; Match.put(t.g.id, h.dataset.s); } else gsap.to(t, { dx: 0, dy: 0, duration: .4, ease: 'back.out(1.8)' }); };
    b.onpointerup = up; b.onpointercancel = up; } };
F.hooks.push(() => Match.on && Match.follow());
function matchCam(dur) { const r = app.getBoundingClientRect(), top = $('ask').getBoundingClientRect().bottom - r.top, low = $('slots').getBoundingClientRect().top - r.top, S = app.clientWidth / 700;
  return cam({ fit: [36, 716], at: 700, y: Math.max(top + 96, Math.min(low - 118, top + 200)) }, dur == null ? 1.5 : dur); }
async function C4() {
  where(3); watching(true); app.classList.remove('warm'); await pose(10, { dur: .6 }); board({ eq: 'x = 7', ok: 1 }); cam('wide', 1.6); sfx('whisper', .4); chatter(null, 2); await lower(3);
  cam('sara', 1.1); gesture('sara', 'tilt'); await say('sara', LN.groups, 'thought');
  Match.at = {};
  for (let first = true; ; first = false) {
    watching(false); await pose(0, { dur: .5 }); app.classList.add('dim'); Match.head(); Match.show(); G.redraw = () => Match.paint(); matchCam();
    await new Promise(r => $('plan').onclick = r);
    const at = Object.assign({}, Match.at), wrong = c4.groups.filter(g => at[g.id] !== c4.pairs[g.id]); sfx('page', .6); clearUI(); watching(true);
    const ok = !wrong.length, pay = first ? score(3, ok) : () => { };
    if (ok) {
      await play('toAlya'); app.classList.add('warm'); cam('sara+alya', .9);
      await say('sara', LN.practice); await play('gotIt'); payoff(); react('alya', '!'); await say('alya', LN.minus5);
      cam('dana+meera', 1.2); react('dana', '✓', 'nod'); await say('dana', LN.mySteps, 'thought'); cam('meera', .9); react('meera', null, 'nod'); await say('meera', LN.meToo);
      cam('shaikha', 1.1); react('shaikha', '!'); await say('shaikha', LN.fight);
      cam('wide', 1.4); girls('sig'); sfx('cheer', .4); await say('sara', LN.fits); pay();
      await card(true, first ? LN.t.c4ok : UI.recovered, c4.effective, null, UI.next); break;
    }
    const g = wrong.find(g => g.id === 'inverse') || wrong[0], who = g.id === 'inverse' ? 'alya' : g.id === 'stretch' ? 'shaikha' : 'dana';
    const line = g.id === 'inverse' ? LN.tooHard : g.id === 'stretch' ? LN.tooEasy : at.core === 'pw-enrich' ? LN.whereStart : LN.doneThese;
    await pose(who === 'alya' ? 3 : 7, { dur: .5 }); cam(who, 1.3); react(who, '?'); await say(who, line, 'thought');
    cam('wide', 1.2); cap(c4.recovery.scene[1]); await wait(2800); cap(null);
    pay(); await card(false, LN.t.c4less, c4.lessEffective, c4.recovery.hint, UI.again); Match.at = at;
  }
  return Results();
}

/* ---------- ending: a played recap (what the teacher did + "try this tomorrow"), then one celebration with the title ---------- */
async function Results() {
  where('results'); watching(true); const good = G.xp >= 75, rc = $('recap');
  await pose(5, { dur: .6 }); board({ eq: 'x = 7', ok: 1 }); cam('wide', 1.8); app.classList.toggle('warm', good);
  await say('sara', good ? LN.resGood : LN.resDev); board(null);
  for (let i = 0; i < 4; i++) { const k = 'c' + (i + 1), c = M.challenges[i];
    await pose(MOTION.recap[k], { dur: .6 }); if (i === 1) minis(); cam(i >= 2 ? 'sara+alya' : 'teach', 1.4);
    rc.innerHTML = `<small>${fill(TX.ui.challenge, { n: i + 1 })} · ${T(c.title)}</small><p>${T(TX.recap[k][G.res[i] === 'ok' ? 'ok' : 'rec'])}</p><div class="tm"><small>${T(TX.ui.tomorrowLabel)}</small><p>${T(TX.tomorrow[k])}</p></div>`;
    gsap.set(rc, { visibility: 'visible' }); gsap.fromTo(rc, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .35 }); sfx('page', .4);
    await wait(5200); await gsap.to(rc, { opacity: 0, duration: .2 }); }
  gsap.set(rc, { visibility: 'hidden' }); watching(false);
  SAVE.runs++; SAVE.best = Math.max(SAVE.best, G.xp); SAVE.last = { xp: G.xp, res: G.res.slice() }; SAVE.run = null; save();
  const h = $('hero'); app.classList.remove('warm'); app.classList.add('warm35'); cam({ fit: [0, 896], at: 600, y: app.clientHeight * .5 }, 0); await pose(MOTION.results, { dur: 1 }); cam('wide', 6, 'sine.inOut');   // open wide, push in; warmth in code at .35
  gsap.set(h, { visibility: 'visible' }); gsap.to(h, { opacity: 1, duration: .5 }); scene('results'); bell(.5); vox('cheer', .5);
  const draw = () => { h.innerHTML = `<div class="end res"><small>${T(M.title)} · ${T(UI.results)}</small><h3>${T(good ? UI.purposeful : UI.developing).split(' ').map(w => `<span class="w" style="display:inline-block">${w}</span>`).join(' ')}</h3>
    <div class="big"><b id="rxp">${G.xp}</b><span>/ 100 XP</span></div>
    <div class="row"><span>${T(UI.ready)} <em class="simt">${T(UI.sim)}</em></span><b id="rr">${G.ready}%</b></div><div class="bar" style="margin-bottom:0"><i id="rbar" style="width:${G.ready}%"></i></div>
    <div class="ach ${good ? '' : 'locked'}"><svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><circle cx="16" cy="13" r="9" fill="${good ? '#E9B949' : '#b9add6'}"/><path d="M10 20l-2 9 8-4 8 4-2-9" fill="${good ? '#c98a00' : '#9d8fc0'}"/><path d="M16 8l1.6 3.3 3.6.5-2.6 2.5.6 3.6-3.2-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#fff"/></svg>
      <span>${good ? T(UI.ach) + ': ' : ''}${T(M.achievement)}${good ? '' : ' · ' + T(UI.achLocked)}</span></div>
    </div><button class="back" type="button">${T(TX.ui.backToCampus)}</button>`;
    h.querySelector('button').onclick = () => { G.redraw = null; sfx('tap', .4); gsap.to(h, { opacity: 0, duration: .4, onComplete: () => gsap.set(h, { visibility: 'hidden' }) }); app.classList.remove('warm35'); Campus(); }; };
  draw(); G.redraw = draw; gsap.from(h.firstChild, { y: -24, opacity: 0, duration: .5, delay: .5 });
  const o = { x: 0, r: 40 }; gsap.to(o, { x: G.xp, r: G.ready, duration: 1.2, delay: .6, ease: 'power2.out', onUpdate: () => { const a = $('rxp'), b = $('rbar'), c = $('rr'); if (a) { a.textContent = Math.round(o.x); b.style.width = o.r + '%'; c.textContent = Math.round(o.r) + '%'; } } });
  if (good) { setTimeout(() => vox('clap', .5), 900 / SPEED);   // one celebration, with the title moment
    if (!REDUCE) { gsap.from(h.querySelectorAll('h3 .w'), { y: 22, opacity: 0, scale: .8, duration: .55, stagger: .16, ease: 'back.out(2)', delay: .9 }); gsap.from(h.querySelector('.ach'), { scale: .7, opacity: 0, duration: .6, ease: 'back.out(2.5)', delay: 1.7 }); } setTimeout(() => sfx('badge', .6), 1800 / SPEED); }
}

/* ---------- campus: Maths is the only open room, and it remembers the last run ---------- */
const ROOMS = { math: L('Maths', 'الرياضيات'), science: L('Science', 'العلوم'), english: L('English', 'اللغة الإنجليزية'), arabic: L('Arabic', 'اللغة العربية'), social: L('Social Studies', 'الدراسات الاجتماعية'), islamic: L('Islamic Education', 'التربية الإسلامية') };
const SOON = L('Coming soon', 'قريبًا'), PATHS = 12;   // C1 (4) + classroom moment (2) + C3 phrases (3 + 3)
function greeting() { const r = SAVE.last && SAVE.last.res; if (!r) return null; const odd = SAVE.runs % 2;
  return TX.greet[r.every(x => x === 'ok') ? 'all' : odd ? (r[2] === 'ok' ? 'c3ok' : 'c3rec') : (r[3] === 'ok' ? 'c4ok' : 'c4rec')]; }
let started = false;
function Campus() { const c = $('campus'); c.classList.toggle('first', !SAVE.last && !SAVE.run); c.style.setProperty('--sheet', Math.min(app.clientWidth * MOTION.campus.sheetAt, app.clientHeight * .62) + 'px'); app.classList.remove('dim', 'warm', 'play'); $('end').style.visibility = 'hidden';
  const draw = () => { const g = greeting(), left = PATHS - Object.keys(SAVE.tried).length, been = !!SAVE.last, R = MOTION.campus.rooms;
    c.innerHTML = `<div class="top"><div><h1>${T(TX.ui.campusTitle)}</h1><p>${T(TX.ui.campusFirst)}</p></div><button class="pill lang" type="button">${lang === 'ar' ? 'English' : 'العربية'}</button></div>` +
      '<div class="map">' + Object.keys(R).map(k => `<button class="room ${k === 'math' ? 'open' + (been ? ' been' : '') : ''}" data-k="${k}" style="left:${R[k][0]}%;top:${R[k][1]}%" type="button" ${k === 'math' ? '' : 'disabled'} aria-label="${T(ROOMS[k])}${k === 'math' ? '' : ' · ' + T(SOON)}">${k === 'math' ? `<span>${T(ROOMS[k])}</span>` : ''}</button>`).join('') + '</div>' +
      `<div class="sheet"><small>${T(UI.startK)}</small><h2>${T(UI.startT)}</h2>` +
      (g ? `<div class="hi"><span class="face"></span><q><b>${T(NAMES[g.who])}</b>${T(g)}</q></div><p>${fill(TX.ui.best, { xp: SAVE.best })} · ${T(SAVE.best >= 75 ? UI.purposeful : UI.developing)}${left > 0 ? ' · ' + fill(TX.ui.pathsLeft, { n: left }) : ''}</p>` : `<p>${T(UI.startP)}</p>`) +
      `<button class="go" type="button">${T(SAVE.run ? UI.next : TX.ui.enterClass)}</button></div>`;
    const f = c.querySelector('.face'); if (f) Match.face(f, g.who, 44);
    c.querySelector('.lang').onclick = () => setLang(lang === 'ar' ? 'en' : 'ar');
    const go = async () => { c.querySelectorAll('button').forEach(b => b.disabled = true); await audioInit(); await ready; G.redraw = null; if (!resume()) enterClass(); };
    c.querySelector('.go').onclick = go; c.querySelector('.room.open').onclick = go; };
  draw(); G.redraw = draw; gsap.set(c, { visibility: 'visible' }); gsap.to(c, { opacity: 1, duration: started ? .5 : 0 }); scene('campus'); }
document.addEventListener('pointerdown', () => audioInit(), { once: true, capture: true });
/** Entry: the camera pushes through Ms. Sara's door into the classroom (corridor-door painting). */
const JUMPS = () => ({ c1: C1, c2: C2, c3: C3, moment: Moment, c4: C4 });
const live = on => { try { on ? sessionStorage.setItem('tq_live', '1') : sessionStorage.removeItem('tq_live'); } catch (e) { } };
/** Resume (a reload in the middle of a mission, or Continue on the campus): cut straight to the saved decision. No corridor, no replayed lead-in. */
function resume() { const r = SAVE.run, c = $('campus'), jump = r && JUMPS()[r.next]; if (!jump) return false; started = true; live(true); qa('resume', r.next);
  gsap.killTweensOf(c); gsap.set(c, { visibility: 'hidden', opacity: 0 }); G.redraw = null; G.xp = r.xp; G.ready = r.ready; G.res = r.res.slice();
  app.classList.remove('warm35'); pose(0, { dur: 0 }); board(null); cam('wide', 0); where(); watching(true); rush(true); ready.then(jump); return true; }
async function enterClass() { const d = $('door'), c = $('campus'), D = MOTION.door; started = true; live(true);
  d.style.backgroundImage = 'url(img/corridor-door.jpg)'; d.innerHTML = STAND_ART.includes('corridor-door') ? `<span class="frame" style="left:${D.at[0]}%;top:${D.at[1]}%"></span><span class="stand">stand-in art</span>` : '';
  await doorReady; gsap.set(d, { visibility: 'visible', opacity: 0, scale: D.from || 1, transformOrigin: '50% 50%' }); scene('corridor');
  await gsap.to(d, { opacity: 1, duration: REDUCE ? 0 : .5 }); gsap.set(c, { visibility: 'hidden', opacity: 0 });
  const r = SAVE.run, jump = r && { c2: C2, c3: C3, moment: Moment, c4: C4 }[r.next] || { c2: C2, c3: C3, moment: Moment, c4: C4, results: Results }[new URLSearchParams(location.search).get('at')];
  if (r && jump) { G.xp = r.xp; G.ready = r.ready; G.res = r.res.slice(); } else { G.xp = 0; G.ready = 40; G.res = [null, null, null, null]; }
  app.classList.remove('warm35'); pose(0, { dur: 0 }); board(null); cam(jump ? 'wide' : 'left', 0); where(jump ? undefined : 'intro'); watching(true);
  if (REDUCE) await wait(2200); else { await wait(D.hold * 1000); sfx('steps', .5); await gsap.to(d, { scale: D.zoom, duration: D.push, ease: 'power2.inOut' }); }
  sfx('door', .7); await gsap.to(d, { opacity: 0, duration: REDUCE ? 0 : D.fade, ease: 'sine.inOut' }); gsap.set(d, { visibility: 'hidden' });
  if (jump) { scene('class'); jump(); } else { checkpoint('c1'); intro(); } }

/* ---------- language, sound, start ---------- */
function setLang(l) { lang = l; if (SAVE.lang !== l) { SAVE.lang = l; save(); } app.dir = l === 'ar' ? 'rtl' : 'ltr'; document.documentElement.lang = l;
  $('langB').textContent = l === 'ar' ? 'EN' : 'ع'; $('langB').setAttribute('aria-label', l === 'ar' ? 'English' : 'العربية'); $('snd').textContent = T(A.on ? UI.sndOn : UI.sndOff);
  $('tap').innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8.5 4.5 16 12l-7.5 7.5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'; $('home').setAttribute('aria-label', T(TX.ui.backToCampus));
  where(); if (boardSpec) drawBoard(false); G.redraw && G.redraw(); }
$('langB').onclick = () => setLang(lang === 'ar' ? 'en' : 'ar');
$('snd').setAttribute('aria-pressed', A.on);
$('snd').onclick = () => { soundOn(!A.on); $('snd').textContent = T(A.on ? UI.sndOn : UI.sndOff); $('snd').setAttribute('aria-pressed', A.on); };
$('home').onclick = () => { live(false); location.reload(); };   // progress is saved after every challenge; the campus resumes it
setLang((new URLSearchParams(location.search).get('lang') || SAVE.lang) === 'ar' ? 'ar' : 'en');
pose(0, { dur: 0 }); ready.then(() => cam('left', 0));
{ let wasLive = false; try { wasLive = sessionStorage.getItem('tq_live') === '1'; } catch (e) { } if (!(wasLive && SAVE.run && !new URLSearchParams(location.search).get('at') && resume())) Campus(); }
