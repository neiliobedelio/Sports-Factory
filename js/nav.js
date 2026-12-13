(function () {
  // Programs dropdown: opens on click or keyboard, and on hover with a mouse.
  var dd = document.querySelector('.nav-dd');
  var btn = dd && dd.querySelector('.nav-dd-btn');
  var panel = dd && document.getElementById(btn.getAttribute('aria-controls'));
  var closeT = null, hoverAt = 0;
  function setOpen(open, focusFirst) {
    if (!btn) return;
    clearTimeout(closeT);
    btn.setAttribute('aria-expanded', String(open));
    panel.hidden = !open;
    if (open && focusFirst) panel.querySelector('a').focus();
  }
  if (btn) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      // A click right after hover-open keeps the menu open instead of closing it.
      if (open && Date.now() - hoverAt < 600) return;
      setOpen(!open);
    });
    btn.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true, true); }
    });
    var fine = window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine) {
      dd.addEventListener('mouseenter', function () {
        if (btn.getAttribute('aria-expanded') !== 'true') hoverAt = Date.now();
        setOpen(true);
      });
      dd.addEventListener('mouseleave', function () { closeT = setTimeout(function () { setOpen(false); }, 180); });
    }
    panel.addEventListener('keydown', function (e) {
      var links = [].slice.call(panel.querySelectorAll('a'));
      var i = links.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); links[(i + 1) % links.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
    });
    dd.addEventListener('focusout', function (e) {
      if (!dd.contains(e.relatedTarget)) setOpen(false);
    });
  }

  // Menu sheet for tablets and phones.
  var mbtn = document.querySelector('.menu-btn');
  var sheet = document.getElementById('m-menu');
  function setSheet(open) {
    if (!mbtn || !sheet) return;
    mbtn.setAttribute('aria-expanded', String(open));
    mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    sheet.hidden = !open;
  }
  if (mbtn && sheet) {
    mbtn.addEventListener('click', function () { setSheet(sheet.hidden); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('a')) setSheet(false); });
  }

  document.addEventListener('click', function (e) {
    if (btn && !dd.contains(e.target)) setOpen(false);
    if (sheet && !sheet.hidden && !sheet.contains(e.target) && !mbtn.contains(e.target)) setSheet(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (btn && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    if (sheet && !sheet.hidden) { setSheet(false); mbtn.focus(); }
  });

  // Mark the page you're on.
  var here = location.pathname.split('/').pop();
  document.querySelectorAll('.prog-link').forEach(function (a) {
    if (a.getAttribute('href') === here) a.setAttribute('aria-current', 'page');
  });
})();
