(function () {
  // Exposure Events widgets (schedule, standings). The widget script turns each
  // [data-href] div into an embed. If nothing appears, say so instead of a blank tray.
  var slots = document.querySelectorAll('[data-exposure] [data-href]');
  if (slots.length) {
    var sport = (slots[0].dataset.href.match(/^https:\/\/(\w+)\.exposureevents/) || [])[1] || 'basketball';
    var js = document.createElement('script');
    js.id = 'exp.widgets';
    js.async = true;
    js.src = 'https://' + sport + '.exposureevents.com/scripts/exposure.widgets.min.js';
    document.head.appendChild(js);
    setTimeout(function () {
      slots.forEach(function (el) {
        if (el.querySelector('iframe')) return;
        var p = el.querySelector('.loading');
        if (p) p.textContent = 'This didn’t load. Use the link below to open it on Exposure Events.';
      });
    }, 12000);
  }

  // Scoreboard roll for bulbs marked data-roll (same effect as the homepage).
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var L = 'ABCDEFGHJKLMNPRSTUVWXYZ', D = '0123456789';
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      var el = e.target, off = el.querySelector('.off'), ghost = off.textContent;
      var fin = el.textContent.slice(ghost.length).padStart(ghost.length, ' ');
      var f = 0, wait = 10;
      el.classList.remove('dark'); el.classList.add('rolling');
      var t = setInterval(function () {
        var lock = ++f - wait;
        if (lock >= fin.length) { clearInterval(t); off.textContent = ghost; el.classList.remove('rolling'); return; }
        off.textContent = fin.split('').map(function (ch, i) {
          if (/[\s:\/$.\-]/.test(ch) || i < lock) return ch;
          return /\d/.test(ch) ? D[Math.random() * 10 | 0] : L[Math.random() * L.length | 0];
        }).join('');
      }, 70);
    });
  }, { threshold: 0.4 });
  document.querySelectorAll('.glance .bulb').forEach(function (el) { el.classList.add('dark'); io.observe(el); });
})();
