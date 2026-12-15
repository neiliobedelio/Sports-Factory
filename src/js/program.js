(function () {
  // Site root, worked out from this script's own address, so sample files load from any page depth
  // (and under the GitHub Pages preview's /sports-factory/ prefix).
  var ROOT = (document.currentScript && document.currentScript.src || '').replace(/js\/program\.js.*$/, '') || '/';
  // Exposure Events schedule and standings, drawn in the site's own style.
  // Data comes from /api/exposure (netlify/functions/exposure.mjs), which holds the API keys.
  // On a local preview, or with ?demo in the address, it falls back to the sample files in data/sample-exposure.
  var MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  // Sample data is allowed everywhere except the live domain (previews, GitHub Pages, opening the files directly).
  var demoOK = /[?&]demo\b/.test(location.search) || !/(^|\.)sportsfactory\.info$/i.test(location.hostname);
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bulb(text, ghost, cls) { return '<span class="bulb ' + (cls || 'lit-w') + '"><span class="off" aria-hidden="true">' + ghost + '</span>' + esc(text) + '</span>'; }
  function parseDate(d, t) {
    var m = String(d).split('/'), tm = String(t || '').match(/(\d+):(\d+)\s*(AM|PM)/i), h = 0, mi = 0;
    if (tm) { h = (+tm[1] % 12) + (/pm/i.test(tm[3]) ? 12 : 0); mi = +tm[2]; }
    return new Date(+m[2], +m[0] - 1, +m[1], h, mi);
  }
  function sample(type, event) {
    // Loaded as a script (not fetch) so it also works when the page is opened as a file.
    var key = type + '-' + event;
    return new Promise(function (resolve, reject) {
      if (window.TSF_SAMPLE && window.TSF_SAMPLE[key]) return resolve(window.TSF_SAMPLE[key]);
      var s = document.createElement('script');
      s.src = ROOT + 'data/sample-exposure/' + key + '.js';
      s.onload = function () { (window.TSF_SAMPLE && window.TSF_SAMPLE[key]) ? resolve(window.TSF_SAMPLE[key]) : reject(new Error('no sample')); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }
  function load(type, event) {
    if (location.protocol === 'file:') return sample(type, event);
    return fetch('/api/exposure?type=' + type + '&event=' + event, { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function (err) { if (!demoOK) throw err; return sample(type, event); });
  }
  function divChips(box, divisions, onPick) {
    var bar = box.querySelector('.exp-div');
    if (divisions.length < 2) return;
    bar.hidden = false;
    bar.innerHTML = ['All'].concat(divisions).map(function (d, i) {
      return '<button type="button" class="ptab' + (i ? '' : ' on') + '" aria-pressed="' + (i ? 'false' : 'true') + '" data-div="' + esc(i ? d : '') + '">' + esc(d) + '</button>';
    }).join('');
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      bar.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      onPick(b.dataset.div);
    });
  }
  function renderGames(box, data) {
    var body = box.querySelector('.exp-body');
    var games = (data.games || []).map(function (g) { g.at = parseDate(g.date, g.time); g.played = g.home.score != null && g.away.score != null; return g; });
    var state = { div: '', when: games.some(function (g) { return !g.played; }) ? 'upcoming' : 'results' };
    var whenBar = box.querySelector('.exp-when');
    function syncWhen() { whenBar.querySelectorAll('button').forEach(function (x) { var on = x.dataset.when === state.when; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); }); }
    whenBar.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; state.when = b.dataset.when; syncWhen(); draw(); });
    syncWhen();
    var divs = []; games.forEach(function (g) { if (g.division && divs.indexOf(g.division) < 0) divs.push(g.division); });
    divChips(box, divs, function (d) { state.div = d; draw(); });
    function team(t, other, played) {
      var cls = !played ? '' : (+t.score > +other.score ? ' won' : ' lost');
      return '<div class="exp-team' + cls + '"><span class="nm">' + esc(t.name) + '</span>' + (played ? bulb(t.score, String(t.score).replace(/\d/g, '8'), +t.score > +other.score ? 'lit-a' : 'lit-w') : '') + '</div>';
    }
    function draw() {
      var list = games.filter(function (g) { return (!state.div || g.division === state.div) && (state.when === 'results' ? g.played : !g.played); });
      list.sort(function (a, b) { return state.when === 'results' ? b.at - a.at : a.at - b.at; });
      if (!list.length) {
        body.innerHTML = '<p class="exp-msg">' + (state.when === 'results' ? 'No results yet.' : 'No upcoming games. Check back when the next season’s schedule is posted.') + '</p>';
        return;
      }
      var html = '', day = '';
      list.forEach(function (g) {
        var key = g.date;
        if (key !== day) {
          if (day) html += '</div></div>';
          day = key;
          var d = g.at;
          html += '<div class="exp-day"><h3 class="exp-day-h">' + bulb(MONTHS[d.getMonth()] + ' ' + String(d.getDate()).padStart(2, '0'), '888 88') + '<span class="wd">' + DAYS[d.getDay()] + ', ' + d.getFullYear() + '</span></h3><div>';
        }
        var tm = String(g.time).match(/(\d+:\d+)\s*(AM|PM)/i);
        html += '<div class="exp-game"><div class="exp-time">' + (tm ? bulb(tm[1].padStart(5, ' '), '88:88') + '<small>' + tm[2].toUpperCase() + '</small>' : '<small>Time TBD</small>') + '</div>' +
          '<div class="exp-match">' + team(g.away, g.home, g.played) + team(g.home, g.away, g.played) + '</div>' +
          '<div class="exp-meta">' + (g.division ? '<span class="tsf-tag ' + (box.dataset.sport === 'volleyball' ? 'tsf-tag-volley' : 'tsf-tag-hoops') + '">' + esc(g.division) + '</span>' : '') +
          '<span>' + esc([g.court, g.venue].filter(Boolean).join(', ')) + '</span></div></div>';
      });
      body.innerHTML = html + '</div></div>';
    }
    draw();
  }
  function renderStandings(box, data) {
    var body = box.querySelector('.exp-body');
    var cols = data.columns || [];
    var tables = [];
    (data.groups || []).forEach(function (g) { (g.tables || []).forEach(function (t) { tables.push({ div: g.name, title: [g.name, t.name].filter(Boolean).join(', Pool '), rows: t.rows || [] }); }); });
    var divs = []; tables.forEach(function (t) { if (t.div && divs.indexOf(t.div) < 0) divs.push(t.div); });
    var cur = '';
    divChips(box, divs, function (d) { cur = d; draw(); });
    function draw() {
      var list = tables.filter(function (t) { return !cur || t.div === cur; });
      if (!list.length) { body.innerHTML = '<p class="exp-msg">Standings will appear once games are played.</p>'; return; }
      body.innerHTML = '<div class="exp-tables">' + list.map(function (t) {
        return '<div class="exp-table">' + (t.title ? '<h3>' + esc(t.title) + '</h3>' : '') +
          '<table class="tsf-table"><thead><tr><th scope="col"><span class="visually-hidden">Place</span></th><th scope="col">Team</th>' +
          cols.map(function (c) { return '<th scope="col" class="num"><abbr title="' + esc(c.name) + '">' + esc(c.abbr || c.name) + '</abbr></th>'; }).join('') + '</tr></thead><tbody>' +
          t.rows.map(function (r) {
            return '<tr><td class="rank">' + esc(String(r.place || '').replace(/\D+$/, '')) + '</td><td class="team">' + esc(r.name) + '</td>' +
              (r.values || []).map(function (v) { return '<td class="num">' + esc(v) + '</td>'; }).join('') + '</tr>';
          }).join('') + '</tbody></table></div>';
      }).join('') + '</div>';
    }
    draw();
  }
  document.querySelectorAll('[data-exp]').forEach(function (box) {
    var type = box.dataset.exp, link = box.querySelector('.embed-note a');
    load(type, box.dataset.event).then(function (data) {
      if (data.sample) box.querySelector('.exp-sample').hidden = false;
      if (data.updated && !data.sample) {
        var u = new Date(data.updated);
        box.querySelector('[data-exp-updated]').textContent = 'Updated ' + u.toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '. ';
      }
      (type === 'games' ? renderGames : renderStandings)(box, data);
    }).catch(function () {
      box.querySelector('.exp-body').innerHTML = '<p class="exp-msg">The ' + (type === 'games' ? 'schedule' : 'standings') + ' didn’t load. <a href="' + link.href + '" target="_blank" rel="noopener">Open it on Exposure Events</a>.</p>';
      var w = box.querySelector('.exp-when'); if (w) w.hidden = true;
    });
  });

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
