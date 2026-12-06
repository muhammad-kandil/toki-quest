/* Phase 1b (approved): Alef's platform as simplified device screens in our flat style (lilac top bar, white rounded
   cards on light grey, teal accents, yellow star chip, rounded sans). Our own drawings and text, never screenshots.
   Each screen is drawn at 320x200 and scaled into its device. Team-written strings: Arabic needs native review. */
(function () {
  var C = { lilac: '#D8B4E2', plum: '#3B1D45', teal: '#2BB5A6', page: '#F3F2F6', grey: '#E4E2EA', ink: '#3B1D45', red: '#E0525A', pink: '#FBDDE2', blue: '#DCEBFB', blueInk: '#2F6FB5', star: '#F6C343' };
  var T = {
    cls: { en: 'Grade 7 · Class B', ar: 'الصف السابع · ب' },
    forYou: { en: 'For You', ar: 'مقترح لك', needsNativeReview: true },
    latest: { en: 'Latest Assigned Tasks', ar: 'أحدث المهام المسندة' },
    lesson: { en: 'Solving Equations', ar: 'حلّ المعادلات' },
    math: { en: 'Maths', ar: 'الرياضيات' },
    start: { en: 'Start', ar: 'ابدأ' },
    q: { en: 'Solve for x:', ar: 'أوجد قيمة س:' },
    submit: { en: 'Submit', ar: 'إرسال' },
    path: { en: 'Pathways', ar: 'المسارات' },
    level: { en: 'Level report', ar: 'تقرير المستوى' },
    alya: { en: 'Alya', ar: 'علياء' }, shaikha: { en: 'Shaikha', ar: 'شيخة' },
    inv: { en: 'Inverse operations', ar: 'العمليات العكسية' },
    one: { en: 'One-step equations', ar: 'معادلات الخطوة الواحدة' },
    facts: { en: 'Number facts to 20', ar: 'حقائق الأعداد حتى ٢٠' },
    two: { en: 'Two-step equations', ar: 'معادلات الخطوتين' },
    words: { en: 'Equations from word problems', ar: 'معادلات من مسائل لفظية' },
    gap: { en: 'Skill gap', ar: 'فجوة مهارية' },
    rec: { en: 'Practice recommended', ar: 'يوصى بالتدريب' },
    chal: { en: 'Challenge', ar: 'تحدٍّ' },
    mastered: { en: 'Mastered', ar: 'متقن' },
    topic: { en: 'Solving One-Step Linear Equations', ar: 'حلّ المعادلات الخطية ذات الخطوة الواحدة' },
    pm: { en: 'Present Mode', ar: 'وضع العرض' },
    kicker: { en: 'Grade 7 · Maths', ar: 'الصف السابع · الرياضيات' }
  };
  var EASEL = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="12" height="8.5" rx="1.2"/><path d="M8 10.5v2.3M8 12.3l-3.6 2.7M8 12.3l3.6 2.7"/></svg>';
  var STAR = '<svg viewBox="0 0 12 12"><path d="M6 .8l1.6 3.3 3.6.5-2.6 2.5.6 3.6L6 9 2.8 10.7l.6-3.6L.8 4.6l3.6-.5z" fill="currentColor"/></svg>';
  var TICK = '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="' + C.teal + '"/><path d="M3.3 6.2l1.8 1.8 3.6-3.8" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var CROSS = '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="6" fill="' + C.red + '"/><path d="M4 4l4 4M8 4l-4 4" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>';
  var DOT = '<svg viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="none" stroke="' + C.blueInk + '" stroke-width="1.6"/><circle cx="6" cy="6" r="2" fill="' + C.blueInk + '"/></svg>';
  function m(s, ar) { return ar ? s.replace(/x/g, 'س').replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : s; }
  function balance(ar, w) {
    return '<svg viewBox="0 0 240 140" style="width:' + w + '" fill="none" stroke="#1F4F4D" stroke-linecap="round"><path d="M119 30v76M90 108h60M30 40h181" stroke-width="6"/><circle cx="120" cy="27" r="8" fill="#B8553A" stroke="none"/><path d="M31 41L12 88M31 41l20 47M210 41l-19 47M210 41l20 47" stroke-width="3"/><path d="M4 88c16 18 50 18 56 0M182 88c16 18 50 18 56 0" stroke-width="4" fill="#F2B441"/>' +
      '<text x="' + (ar ? 210 : 32) + '" y="130" text-anchor="middle" stroke="none" fill="#1F4F4D" font-size="24" font-weight="700">' + m('x + 5', ar) + '</text><text x="' + (ar ? 32 : 210) + '" y="130" text-anchor="middle" stroke="none" fill="#1F4F4D" font-size="24" font-weight="700">' + m('12', ar) + '</text></svg>';
  }
  var css = '.as{position:relative;width:320px;height:200px;overflow:hidden;border-radius:6px;background:' + C.page + ';color:' + C.ink + ';font-family:Nunito,"Noto Naskh Arabic",system-ui,sans-serif;font-size:10px;line-height:1.2;text-align:start}' +
    '.as *{box-sizing:border-box}.as svg{display:block}' +
    '.as .bar{height:28px;background:' + C.lilac + ';display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-weight:800;font-size:11px;color:' + C.plum + '}' +
    '.as .chip{display:flex;align-items:center;gap:3px;background:#fff;border-radius:10px;padding:2px 7px 2px 5px;font-weight:800;font-size:10px;color:' + C.plum + '}.as .chip svg{width:11px;height:11px;color:' + C.star + '}' +
    '.as .acard{background:#fff;border-radius:10px;box-shadow:0 1px 3px rgba(59,29,69,.12)}' +
    '.as .pill{display:inline-flex;align-items:center;justify-content:center;background:' + C.teal + ';color:#fff;font-weight:800;border-radius:12px;padding:4px 14px;font-size:10px}' +
    '.as h6{margin:0;font-size:11px;font-weight:800}' +
    '.as .row{display:flex;align-items:center;gap:7px;padding:10px 9px;border-radius:8px;background:#fff;box-shadow:0 1px 2px rgba(59,29,69,.1)}.as .row>svg{width:13px;height:13px;flex:none}.as .row b{font-weight:800;font-size:10px;flex:1}' +
    '.as .anote{font-size:8.5px;font-weight:800;border-radius:6px;padding:2px 6px;white-space:nowrap}' +
    '.as .seg{flex:1;height:7px;border-radius:4px;background:' + C.grey + ';position:relative}.as .seg.done{background:' + C.teal + '}.as .seg.now{background:#fff;box-shadow:inset 0 0 0 1.6px ' + C.teal + '}' +
    '.as .ans{border:1.6px solid ' + C.grey + ';border-radius:8px;height:38px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;background:#fff}.as .ans.sel{border-color:' + C.teal + ';background:#E6F7F5}' +
    '.as .ph{height:34px;background:' + C.teal + ';display:flex;align-items:center;gap:8px;padding:0 12px;color:#fff;font-weight:800;font-size:11px}.as .av{width:22px;height:22px;border-radius:50%;background:#FBF3E4;flex:none;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}' +
    '[dir=rtl] .as{font-size:10.5px}[dir=rtl] .as .anote{font-size:9px}';
  function forYou(L, ar) {
    return '<div class="as" dir="' + (ar ? 'rtl' : 'ltr') + '"><div class="bar"><span>' + L(T.cls) + '</span><span class="chip">' + STAR + (ar ? '١٢' : '12') + '</span></div>' +
      '<div style="padding:10px 14px"><h6 style="font-size:13px;margin-bottom:7px">' + L(T.forYou) + '</h6>' +
      '<div class="acard" style="padding:9px"><div style="font-size:9px;font-weight:800;opacity:.65;margin-bottom:6px">' + L(T.latest) + '</div>' +
      '<div style="display:flex;gap:10px;align-items:stretch"><div style="width:118px;flex:none"><div style="height:62px;border-radius:7px;background:#DDF3EA;display:flex;align-items:center;justify-content:center">' + balance(ar, '78%') + '</div>' +
      '<div style="font-weight:800;font-size:11px;margin-top:5px">' + L(T.lesson) + '</div><div style="font-size:8.5px;opacity:.6">' + L(T.math) + '</div></div>' +
      '<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:flex-end"><span class="pill">' + L(T.start) + '</span></div></div></div></div></div>';
  }
  function player(L, ar) {
    var segs = ['done', 'done', 'now', '', ''].map(function (c) { return '<div class="seg ' + c + '"></div>'; }).join('');
    var opts = ['7', '17', '12', '5'].map(function (o, i) { return '<div class="ans' + (i === 0 ? ' sel' : '') + '">' + m(o, ar) + '</div>'; }).join('');
    return '<div class="as" dir="' + (ar ? 'rtl' : 'ltr') + '" style="background:#fff"><div style="display:flex;gap:5px;padding:12px 16px 0">' + segs + '</div>' +
      '<div style="padding:14px 16px 0;font-weight:800;font-size:12px">' + L(T.q) + ' <bdi dir="' + (ar ? 'rtl' : 'ltr') + '" style="font-size:14px">' + m('x + 5 = 12', ar) + '</bdi></div>' +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:12px 16px">' + opts + '</div>' +
      '<div style="position:absolute;bottom:11px;' + (ar ? 'left' : 'right') + ':16px"><span class="pill" style="padding:5px 16px">' + L(T.submit) + '</span></div></div>';
  }
  function avatar(c) { return '<span class="av"><svg viewBox="0 0 22 22" style="width:22px;height:22px"><circle cx="11" cy="9" r="4.6" fill="#C98B5E"/><path d="M3 22c1-6 4-8.5 8-8.5s7 2.5 8 8.5z" fill="' + c + '"/><path d="M6 9.5C6 5 8.2 3 11 3s5 2 5 6.5" stroke="#FBF3E4" stroke-width="2.6" fill="none"/></svg></span>'; }
  function report(L, ar) {
    return '<div class="as" dir="' + (ar ? 'rtl' : 'ltr') + '"><div class="ph">' + avatar('#7C5A9E') + '<span style="flex:1">' + L(T.alya) + '</span><span style="font-size:9px;opacity:.85">' + L(T.path) + ' · ' + L(T.level) + '</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:9px;padding:13px 12px">' +
      '<div class="row">' + CROSS + '<b>' + L(T.inv) + '</b><span class="anote" style="background:' + C.pink + ';color:#B3263A">' + L(T.gap) + '</span></div>' +
      '<div class="row">' + CROSS + '<b>' + L(T.one) + '</b><span class="anote" style="background:' + C.pink + ';color:#B3263A">' + L(T.gap) + '</span></div>' +
      '<div class="row">' + DOT + '<b>' + L(T.facts) + '</b><span class="anote" style="background:' + C.blue + ';color:' + C.blueInk + '">' + L(T.rec) + '</span></div></div></div>';
  }
  function enrich(L, ar) {
    return '<div class="as" dir="' + (ar ? 'rtl' : 'ltr') + '"><div class="ph">' + avatar('#2F6FB5') + '<span style="flex:1">' + L(T.shaikha) + '</span><span class="chip" style="color:' + C.plum + '">' + STAR + (ar ? '٤٨' : '48') + '</span></div>' +
      '<div style="display:flex;flex-direction:column;gap:9px;padding:13px 12px">' +
      '<div class="row">' + TICK + '<b>' + L(T.inv) + '</b><span class="anote" style="background:#E6F7F5;color:#17867A">' + L(T.mastered) + '</span></div>' +
      '<div class="row">' + TICK + '<b>' + L(T.one) + '</b><span class="anote" style="background:#E6F7F5;color:#17867A">' + L(T.mastered) + '</span></div>' +
      '<div class="row" style="box-shadow:0 0 0 2px ' + C.star + ';background:#FFF8E1"><span style="width:13px;height:13px;color:' + C.star + '">' + STAR + '</span><b>' + L(T.two) + '</b><span class="anote" style="background:' + C.star + ';color:' + C.plum + '">' + L(T.chal) + '</span></div></div></div>';
  }
  function present(L, ar) {
    return '<div class="as" dir="' + (ar ? 'rtl' : 'ltr') + '" style="background:' + C.lilac + ';padding:0 10px 10px;display:flex;flex-direction:column">' +
      '<div style="height:30px;display:flex;align-items:center;gap:8px;font-weight:800;font-size:9.5px;color:' + C.plum + '"><span style="flex:1;white-space:nowrap;overflow:hidden">' + L(T.topic) + '</span>' +
      '<span style="flex:none;display:flex;align-items:center;gap:3px;background:#1F4F4D;color:#FBF3E4;border-radius:9px;padding:3px 6px;font-size:7.5px;font-weight:800;letter-spacing:' + (ar ? 0 : '.04em') + ';text-transform:uppercase"><span style="width:10px;height:10px;color:#7FE0D3">' + EASEL + '</span>' + L(T.pm) + '</span></div>' +
      '<div style="flex:1;background:#fff;border-radius:8px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px"><div style="font-size:8px;font-weight:800;letter-spacing:' + (ar ? 0 : '.12em') + ';text-transform:uppercase;color:#B8553A">' + L(T.kicker) + '</div>' + balance(ar, '52%') + '</div></div>';
  }
  /* bolder versions for Alya's tablet, seen at an angle from across the room: fewer, larger rows, kept in the
     lower half of the screen because her hand rests on the upper part */
  function forYouBig(L, ar) {
    return '<div class="as big" dir="' + (ar ? 'rtl' : 'ltr') + '"><div class="bar" style="height:42px;font-size:18px"><span>' + L(T.forYou) + '</span><span class="chip" style="font-size:15px">' + STAR + (ar ? '١٢' : '12') + '</span></div>' +
      '<div class="acard" style="position:absolute;left:10px;right:10px;bottom:8px;height:96px;padding:10px 12px;display:flex;gap:12px;align-items:center"><div style="width:96px;height:72px;flex:none;border-radius:8px;background:#DDF3EA;display:flex;align-items:center;justify-content:center">' + balance(ar, '88%') + '</div>' +
      '<div style="flex:1;font-weight:800;font-size:24px;line-height:1.05">' + L(T.lesson) + '</div><span class="pill" style="font-size:19px;padding:9px 20px">' + L(T.start) + '</span></div></div>';
  }
  function reportBig(L, ar) {
    var row = function (t) { return '<div class="row" style="padding:0 12px;height:44px;border-radius:10px"><span style="width:28px;height:28px;flex:none">' + CROSS + '</span><b style="font-size:20px">' + L(t) + '</b></div>'; };
    return '<div class="as big" dir="' + (ar ? 'rtl' : 'ltr') + '"><div class="ph" style="height:42px;font-size:18px">' + avatar('#7C5A9E') + '<span>' + L(T.path) + '</span></div>' +
      '<div style="position:absolute;left:10px;right:10px;bottom:8px;display:flex;flex-direction:column;gap:8px">' + row(T.inv) + row(T.one) + '</div></div>';
  }
  var SCR = { forYou: forYou, player: player, report: report, enrich: enrich, present: present, forYouBig: forYouBig, reportBig: reportBig };
  var isAr = function () { return document.documentElement.lang === 'ar'; };
  var Lc = function (o) { return isAr() ? o.ar : o.en; };
  var st = document.createElement('style'); st.textContent = css; document.head.append(st);
  /* a box that holds one screen, scaled to whatever size the box is */
  function box(kind) { return '<span class="asbox" data-k="' + kind + '"></span>'; }
  function fit(root) {
    [].forEach.call((root || document).querySelectorAll('.asbox'), function (b) {
      if (!b.firstChild) b.innerHTML = '<span class="asz">' + SCR[b.dataset.k](Lc, isAr()) + '</span>';
      var w = b.clientWidth, h = b.clientHeight; if (w) b.firstChild.style.transform = 'scale(' + (w / 320) + ',' + (h / 200) + ')';
    });
  }
  addEventListener('resize', function () { fit(); });
  /* a card picture: a plum tablet on the cream card, its screen lit */
  function pic(kind) { return '<span class="alpic"><span class="dev">' + box(kind) + '</span></span>'; }
  /* a small laptop for a C4 table: off until a plan is handed over */
  function laptop() { return '<span class="allap" aria-hidden="true"><span class="scr"><span class="asbox off"></span></span><span class="base"></span></span>'; }
  function light(lap, kind) {
    var b = lap.querySelector('.asbox'), was = b.dataset.k || '';
    if (was === (kind || '')) return false;
    b.innerHTML = ''; if (kind) { b.dataset.k = kind; b.classList.remove('off'); fit(lap); } else { delete b.dataset.k; b.classList.add('off'); }
    lap.classList.toggle('on', !!kind); return !!kind;
  }
  /* homography: the 320x200 screen onto four corners in image px [TL, TR, BR, BL] */
  function quad(q) {
    var x0 = q[0][0], y0 = q[0][1], x1 = q[1][0], y1 = q[1][1], x2 = q[2][0], y2 = q[2][1], x3 = q[3][0], y3 = q[3][1];
    var dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
    var den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
    var a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
    return 'matrix3d(' + [a / 320, d / 320, 0, g / 320, b / 200, e / 200, 0, k / 200, 0, 0, 1, 0, x0, y0, 0, 1].join(',') + ')';
  }
  /* devices in the paintings: the screen's corners and the hand that rests on it (image px) */
  var DEVICES = {
    'w2-lost': { q: [[287, 1031], [603, 1032], [568, 1099], [207, 1098]], clip: 'M0 0H896V1200H0Z M387 1025L400 1010L450 980L600 970L600 1050L510 1050L450 1067L410 1057L387 1045Z' }
  };
  function onPainting(host, frame, kind) {
    var d = DEVICES[frame]; if (!d) return null;
    var w = document.createElement('div'); w.className = 'alscreen'; w.style.clipPath = 'path(evenodd,"' + d.clip + '")';
    var s = document.createElement('div'); s.className = 'asz'; s.innerHTML = SCR[kind](Lc, isAr()); s.style.transform = quad(d.q);
    w.append(s); host.append(w); return w;
  }
  window.Alef = { box: box, fit: fit, pic: pic, laptop: laptop, light: light, onPainting: onPainting, has: function (f) { return !!DEVICES[f]; }, T: T, EASEL: EASEL };
})();

