(function () {
  // Menu per telefono
  document.querySelectorAll('[data-menu]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var m = document.querySelector('.mmenu');
      if (!m) return;
      var open = m.hasAttribute('hidden');
      if (open) m.removeAttribute('hidden'); else m.setAttribute('hidden', '');
      document.body.style.overflow = open ? 'hidden' : '';
      document.querySelectorAll('[data-menu]').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    });
  });
  document.addEventListener('keydown', function (e) {
    var m = document.querySelector('.mmenu');
    if (e.key === 'Escape' && m && !m.hasAttribute('hidden')) { m.setAttribute('hidden', ''); document.body.style.overflow = ''; }
  });

  // Slideshow della home
  var slides = document.querySelectorAll('.slide');
  if (slides.length && window.SLIDES) {
    var dots = document.querySelectorAll('.dot');
    var i = 0, timer;
    var show = function (k) {
      i = (k + slides.length) % slides.length;
      slides.forEach(function (s, n) { s.style.opacity = n === i ? 1 : 0; s.style.pointerEvents = n === i ? 'auto' : 'none'; s.tabIndex = n === i ? 0 : -1; });
      dots.forEach(function (d, n) { d.style.background = n === i ? '#FFFFFF' : 'rgba(255,255,255,0.35)'; });
      var c = window.SLIDES[i];
      var set = function (k, v) { var el = document.querySelector('[data-k="' + k + '"]'); if (el) el.textContent = v; };
      set('numcat', c.num + ' — ' + c.cat); set('title', c.title); set('line', c.line); set('cta', c.cta);
      var cta = document.querySelector('[data-k="cta"]'); if (cta) cta.setAttribute('href', c.href);
    };
    var restart = function () { clearInterval(timer); timer = setInterval(function () { show(i + 1); }, 5000); };
    document.querySelectorAll('[data-go]').forEach(function (b) { b.addEventListener('click', function () { show(+b.getAttribute('data-go')); restart(); }); });
    var p = document.querySelector('[data-prev]'), n = document.querySelector('[data-next]');
    if (p) p.addEventListener('click', function () { show(i - 1); restart(); });
    if (n) n.addEventListener('click', function () { show(i + 1); restart(); });
    // scorrimento con il dito
    var x0 = null;
    document.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    document.addEventListener('touchend', function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) { show(i + (dx < 0 ? 1 : -1)); restart(); }
    }, { passive: true });
    show(0); restart();
  }

  // Vetrina matrimoni: i primi tre fissi, gli altri cambiano ogni giorno
  var grid = document.getElementById('wgrid');
  if (grid) {
    var cards = Array.prototype.slice.call(grid.querySelectorAll('.wcard'));
    var byId = {}; cards.forEach(function (c) { byId[c.getAttribute('data-id')] = c; });
    var d = new Date();
    var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var rnd = function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
    var fixed = ['4', '11', '22'];
    var rest = cards.map(function (c) { return c.getAttribute('data-id'); }).filter(function (id) { return fixed.indexOf(id) === -1; });
    for (var k = rest.length - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)); var t = rest[k]; rest[k] = rest[j]; rest[j] = t; }
    var order = fixed.concat(rest);
    order.forEach(function (id) { grid.appendChild(byId[id]); });
    var mesi = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
    var today = document.getElementById('today');
    if (today) today.textContent = ' · scelti per oggi, ' + d.getDate() + ' ' + mesi[d.getMonth()];
    var btn = document.getElementById('toggleAll');
    var all = false;
    var apply = function () {
      order.forEach(function (id, n) { if (all || n < 6) byId[id].removeAttribute('hidden'); else byId[id].setAttribute('hidden', ''); });
      if (btn) btn.textContent = all ? 'Mostra meno' : btn.getAttribute('data-all');
    };
    if (btn) btn.addEventListener('click', function () { all = !all; apply(); if (!all) grid.scrollIntoView({ behavior: 'smooth' }); });
    apply();
  }
})();
