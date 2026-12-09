/* The wing (Ms. = girls' class, Mr. = boys' class), shared with the Maths game: the same saved choice
   (localStorage, and CloudStorage inside Telegram). ?class=m / ?class=f override it for testing. */
(function () {
  var KEY = 'mv2_class', cls = 'f';
  function webApp() { var wa = window.Telegram && Telegram.WebApp; return Promise.resolve(wa && wa.CloudStorage ? wa : null); }
  function local() { try { var v = localStorage.getItem(KEY); return v === 'm' || v === 'f' ? v : null; } catch (e) { return null; } }
  function save(c) {
    try { localStorage.setItem(KEY, c); } catch (e) { }
    webApp().then(function (wa) { if (wa) try { wa.CloudStorage.setItem(KEY, c, function () { }); } catch (e) { } });
  }
  function load() {
    var v = local(); if (v) return Promise.resolve(v);
    return webApp().then(function (wa) {
      if (!wa) return null;
      return new Promise(function (ok) {
        var t = setTimeout(function () { ok(null); }, 2000);
        try { wa.CloudStorage.getItem(KEY, function (err, val) { clearTimeout(t); ok(!err && (val === 'm' || val === 'f') ? val : null); }); } catch (e) { clearTimeout(t); ok(null); }
      });
    }).then(function (c) { if (c) try { localStorage.setItem(KEY, c); } catch (e) { } return c; });
  }
  var q = new URLSearchParams(location.search).get('class');
  var forced = q === 'm' || q === 'f' ? q : null;
  cls = forced || local() || 'f';
  window.Cls = {
    get: function () { return cls; },
    forced: forced,
    known: function () { return !!(forced || local()); },
    load: load,
    apply: function (c) { cls = c; },
    set: function (c) {
      cls = c; save(c);
      if (forced) { forced = null; window.Cls.forced = null; try { var u = new URL(location.href); u.searchParams.delete('class'); history.replaceState(history.state, '', u.pathname + u.search + u.hash); } catch (e) { } }
    }
  };
})();
