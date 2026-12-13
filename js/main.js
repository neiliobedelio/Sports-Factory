(function () {
  // Sport switch: filters the program panels already on the page.
  var sw = document.querySelector('.tsf-switch');
  if (sw) {
    sw.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-s]');
      if (!b) return;
      var s = b.dataset.s;
      sw.dataset.sport = s;
      sw.querySelectorAll('button[data-s]').forEach(function (x) {
        x.setAttribute('aria-pressed', x === b ? 'true' : 'false');
      });
      document.querySelectorAll('[data-panel]').forEach(function (p) {
        p.hidden = p.dataset.panel !== s;
      });
    });
  }

  // Countdown to evaluations, Saturday January 16, 2027 at 9 AM (Arizona).
  var el = document.getElementById('countdown');
  if (el) {
    var tip = new Date('2027-01-16T09:00:00-07:00').getTime();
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
