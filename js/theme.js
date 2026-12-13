/* Utility pages only (Schedule, Standings, Register, Evaluations, Contact).
   Follows the visitor's device: Night in dark mode, Day otherwise.
   Load it in <head>, before the stylesheets, as a plain (not deferred) script so the page never flashes the wrong theme.
   Story pages (Home, programs, coaches) skip this and set <html data-theme="night">. */
(function () {
  var dark = window.matchMedia('(prefers-color-scheme: dark)');
  function set() { document.documentElement.dataset.theme = dark.matches ? 'night' : 'day'; }
  set();
  if (dark.addEventListener) dark.addEventListener('change', set);
})();
