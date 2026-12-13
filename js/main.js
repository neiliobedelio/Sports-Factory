// Sport switch: filters the program panels already on the page.
(function () {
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
})();
