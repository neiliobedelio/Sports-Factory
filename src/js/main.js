(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Hero slideshow: a new photo every 10 seconds, with progress bars and a pause button.
  (function () {
    var slides = document.querySelectorAll('.slide');
    var dots = document.querySelectorAll('.hp-dot');
    var data = window.TSF_SLIDES || [];
    if (!slides.length) return;
    var cur = 0, paused = reduce, timer = null, flip = 0;
    var panel = document.querySelector('.hero-panel');
    var pauseBtn = document.querySelector('[data-hp="pause"]');
    var num = document.querySelector('[data-slide-num]');
    var cap = document.querySelector('[data-slide-cap]');
    var cappers = document.querySelectorAll('.hero-cap, .hp-sub, .hp-title, .hp-desc');
    function go(i) {
      i = (i + slides.length) % slides.length;
      if (i === cur) return;
      slides.forEach(function (s, k) {
        s.classList.toggle('is-on', k === i);
        s.classList.toggle('was-on', k === cur);
      });
      cur = i;
      dots.forEach(function (d, k) {
        d.classList.remove('on', 'done');
        if (k === i) { void d.offsetWidth; d.classList.add('on'); }
        else if (k < i) d.classList.add('done');
        d.setAttribute('aria-current', k === i ? 'true' : 'false');
      });
      if (num) num.textContent = String(i + 1).padStart(2, '0');
      if (cap && data[i]) cap.textContent = data[i].cap;
      flip++;
      cappers.forEach(function (el) {
        el.classList.remove('ra', 'rb'); void el.offsetWidth; el.classList.add(flip % 2 ? 'rb' : 'ra');
      });
      restart();
    }
    function restart() {
      clearInterval(timer);
      if (!paused) timer = setInterval(function () { go(cur + 1); }, 10000);
    }
    function setPaused(p) {
      paused = p;
      if (panel) panel.classList.toggle('hp-paused', p);
      if (pauseBtn) {
        pauseBtn.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
        pauseBtn.querySelector('[data-icon="play"]').hidden = !p;
        pauseBtn.querySelector('[data-icon="pause"]').hidden = p;
      }
      if (!p) { var d = dots[cur]; if (d) { d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); } }
      restart();
    }
    dots.forEach(function (d) { d.addEventListener('click', function () { go(Number(d.dataset.slide)); }); });
    if (pauseBtn) pauseBtn.addEventListener('click', function () { setPaused(!paused); });
    setPaused(paused);

    // Phone: the panel folds into an "Opening Soon" pill.
    var tog = document.querySelector('[data-hp="toggle"]');
    var body = document.getElementById('hp-body');
    if (tog && body) tog.addEventListener('click', function () {
      var open = tog.getAttribute('aria-expanded') !== 'true';
      tog.setAttribute('aria-expanded', String(open));
      body.classList.toggle('open', open);
    });
  })();

  // Program tabs. League badges open their program's tab.
  (function () {
    var tabs = document.querySelectorAll('.ptab');
    var panels = document.querySelectorAll('.prog-panel');
    if (!tabs.length) return;
    function pick(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.classList.toggle('on', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
    }
    tabs.forEach(function (t, k) {
      t.addEventListener('click', function () { pick(k); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (d) { e.preventDefault(); pick((k + d + tabs.length) % tabs.length, true); }
      });
    });
    document.querySelectorAll('.league[data-pick]').forEach(function (b) {
      b.addEventListener('click', function () {
        pick(Number(b.dataset.pick));
        document.getElementById('programs').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });
  })();

  // Testimonials: every 8 seconds, paused while the pointer is over the panel.
  (function () {
    var tv = document.querySelector('[data-tv]');
    var list = window.TSF_REVIEWS || [];
    if (!tv || !list.length) return;
    var q = 0, hold = false, flip = 0;
    var fig = tv.querySelector('.tv-quote');
    var dots = tv.querySelectorAll('.tv-dot');
    function set(k, v) { var el = tv.querySelector('[data-t="' + k + '"]'); if (el) el.textContent = v; }
    function go(i) {
      q = (i + list.length) % list.length;
      var t = list[q];
      set('pre', t.pre); set('em', t.em); set('post', t.post); set('by', t.by);
      set('pos', (q + 1) + '/' + list.length);
      dots.forEach(function (d, k) {
        d.classList.toggle('on', k === q);
        d.setAttribute('aria-current', k === q ? 'true' : 'false');
      });
      flip++;
      fig.classList.remove('ra', 'rb'); void fig.offsetWidth; fig.classList.add(flip % 2 ? 'rb' : 'ra');
    }
    tv.addEventListener('click', function (e) {
      var b = e.target.closest('[data-tv-go], [data-tv-dot]');
      if (!b) return;
      if (b.dataset.tvGo) go(q + (b.dataset.tvGo === 'next' ? 1 : -1));
      else go(Number(b.dataset.tvDot));
    });
    tv.addEventListener('mouseenter', function () { hold = true; });
    tv.addEventListener('mouseleave', function () { hold = false; });
    if (!reduce) setInterval(function () { if (!hold) go(q + 1); }, 8000);
  })();

  // Countdown to evaluations. The date comes from data-target, set from src/_data/evaluations.json ("start").
  var el = document.getElementById('countdown');
  if (el) {
    var tip = new Date(el.dataset.target || '2027-01-16T09:00:00-07:00').getTime();
    var days = Math.max(0, Math.ceil((tip - Date.now()) / 86400000));
    var lit = el.querySelectorAll('span')[1];
    if (lit) lit.textContent = String(Math.min(days, 99)).padStart(2, ' ');
    el.setAttribute('aria-label', days + ' days to tip-off');
  }

  // Scoreboard roll: bulb numbers stay dark until seen, flick through random
  // characters, then lock left to right. The real value stays in the DOM.
  (function () {
    var els = document.querySelectorAll('[data-roll]');
    if (!els.length || !('IntersectionObserver' in window)) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ', DIGITS = '0123456789';
    function roll(el) {
      var off = el.querySelector('.off'), ghost = off.textContent;
      var fin = el.textContent.slice(ghost.length).padStart(ghost.length, ' ');
      var k = Number(el.dataset.roll), wait = 12 + 3 * (k % 3), f = 0;
      el.classList.remove('dark'); el.classList.add('rolling');
      var t = setInterval(function () {
        f++;
        var lock = f - wait;
        if (lock >= fin.length) {
          clearInterval(t); off.textContent = ghost; el.classList.remove('rolling'); return;
        }
        off.textContent = fin.split('').map(function (ch, i) {
          if (/[\s:\/]/.test(ch) || i < lock) return ch;
          return /\d/.test(ch) ? DIGITS[Math.random() * 10 | 0] : LETTERS[Math.random() * LETTERS.length | 0];
        }).join('');
      }, 70);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); roll(e.target); }
      });
    }, { threshold: 0.4 });
    els.forEach(function (el) { el.classList.add('dark'); io.observe(el); });
  })();

  // Coach bios: one full-width panel under the cards.
  var coaches = window.TSF_COACHES || [];
  var bio = document.getElementById('bio');
  if (!bio || !coaches.length) return;
  var buttons = document.querySelectorAll('[data-coach]');
  var tpl = document.getElementById('para-tpl');
  var open = null;
  function show(i) {
    var n = coaches.length;
    i = (i + n) % n;
    var c = coaches[i];
    open = i;
    bio.querySelector('[data-bio-name]').textContent = c.name;
    bio.querySelector('[data-bio-pos]').textContent = (i + 1) + '/' + n;
    bio.querySelector('[data-bio-init]').textContent = c.name.replace('Coach ', '').charAt(0);
    var img = bio.querySelector('[data-bio-img]');
    bio.querySelector('[data-bio-photo]').hidden = !c.photo;
    bio.querySelector('[data-bio-initial]').hidden = !!c.photo;
    if (c.photo) { img.src = c.photo; img.alt = c.name; }
    var paras = bio.querySelector('[data-bio-paras]');
    paras.innerHTML = '';
    c.paras.forEach(function (t) {
      var p = tpl.content.firstElementChild.cloneNode(false);
      p.textContent = t;
      paras.appendChild(p);
    });
    buttons.forEach(function (b) { b.setAttribute('aria-expanded', String(Number(b.dataset.coach) === i)); });
    bio.hidden = false;
  }
  function close() {
    open = null;
    bio.hidden = true;
    buttons.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var i = Number(b.dataset.coach);
      if (open === i) { close(); } else { show(i); bio.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
    });
  });
  bio.addEventListener('click', function (e) {
    var a = e.target.closest('[data-bio]');
    if (!a) return;
    if (a.dataset.bio === 'close') close();
    if (a.dataset.bio === 'prev') show(open - 1);
    if (a.dataset.bio === 'next') show(open + 1);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && open !== null) close();
  });
})();
