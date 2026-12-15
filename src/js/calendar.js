(function () {
  // Google Calendar schedule, drawn in the site's own style (Schedule page and "calendar" sections).
  // Events come from /api/calendar (netlify/functions/calendar.mjs), which holds the API key.
  // Anywhere but the live domain, or with ?demo in the address, it falls back to sample events
  // (data/sample-calendar/sample.js) and shows a "Sample data" tag.
  var ROOT = (document.currentScript && document.currentScript.src || '').replace(/js\/calendar\.js.*$/, '') || '/';
  var TZ = 'America/Phoenix';
  var demoOK = /[?&]demo\b/.test(location.search) || !/(^|\.)sportsfactory\.info$/i.test(location.hostname);
  var MAX_ROWS = 40;

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bulb(text, ghost, cls) { return '<span class="bulb ' + (cls || 'lit-w') + '"><span class="off" aria-hidden="true">' + ghost + '</span>' + esc(text) + '</span>'; }
  function parts(date, opts) {
    var o = {}; new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: TZ }, opts)).formatToParts(date).forEach(function (p) { o[p.type] = p.value; });
    return o;
  }
  // "[Division] Team vs Opponent" -> { division, title, kind }
  function parseTitle(t) {
    var m = String(t).match(/^\s*\[([^\]]+)\]\s*(.*)$/);
    var division = m ? m[1].trim() : '', rest = (m ? m[2] : t).trim();
    var kind = /\bvs\.?\b/i.test(rest) ? 'Game' : /practice/i.test(rest) ? 'Practice' : /evaluation/i.test(rest) ? 'Evaluation'
      : /tryout/i.test(rest) ? 'Tryout' : /clinic|camp/i.test(rest) ? 'Clinic' : /championship/i.test(rest) ? 'Game' : '';
    return { division: division, title: rest || t, kind: kind };
  }

  var sampleScript = null;
  function sample(key) {
    return new Promise(function (resolve, reject) {
      function done() { var d = window.TSF_CAL_SAMPLE && window.TSF_CAL_SAMPLE(key); d ? resolve(d) : reject(new Error('no sample')); }
      if (window.TSF_CAL_SAMPLE) return done();
      if (!sampleScript) {
        sampleScript = new Promise(function (res, rej) {
          var s = document.createElement('script'); s.src = ROOT + 'data/sample-calendar/sample.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s);
        });
      }
      sampleScript.then(done, reject);
    });
  }
  function load(key) {
    if (location.protocol === 'file:') return sample(key);
    return fetch(ROOT + 'api/calendar?cal=' + encodeURIComponent(key), { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(function (err) { if (!demoOK) throw err; return sample(key); });
  }

  function chips(bar, items, current, onPick, label) {
    if (items.length < 2) { bar.hidden = true; bar.innerHTML = ''; return; }
    bar.hidden = false;
    bar.setAttribute('aria-label', label);
    bar.innerHTML = items.map(function (it) {
      var on = it.value === current;
      return '<button type="button" class="ptab' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-v="' + esc(it.value) + '">' + esc(it.label) + '</button>';
    }).join('');
    bar.onclick = function (e) { var b = e.target.closest('button'); if (b) onPick(b.dataset.v); };
  }

  function init(box) {
    var cfg = JSON.parse(box.querySelector('script[type="application/json"]').textContent);
    var body = box.querySelector('.exp-body');
    var calBar = box.querySelector('.cal-cals'), divBar = box.querySelector('.exp-div'), whenBar = box.querySelector('.exp-when');
    var state = { cal: cfg.calendars.length > 1 ? '' : cfg.calendars[0].key, div: '', when: 'upcoming', more: false };
    var events = [];

    Promise.all(cfg.calendars.map(function (c) {
      return load(c.key).then(function (d) {
        return { ok: true, sample: !!d.sample, updated: d.updated, events: (d.events || []).map(function (e) {
          var p = parseTitle(e.title);
          return Object.assign({}, e, p, { cal: c.key, sport: c.sport, at: new Date(e.start), until: new Date(e.end || e.start) });
        }) };
      }, function () { return { ok: false, events: [] }; });
    })).then(function (results) {
      if (!results.some(function (r) { return r.ok; })) return fail();
      results.forEach(function (r) { events = events.concat(r.events); });
      events.sort(function (a, b) { return a.at - b.at; });
      if (results.some(function (r) { return r.sample; })) box.querySelector('.exp-sample').hidden = false;
      var upd = results.filter(function (r) { return r.ok && !r.sample && r.updated; })[0];
      if (upd) box.querySelector('[data-cal-updated]').textContent = 'Updated ' + new Date(upd.updated).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + '. ';
      var missing = results.filter(function (r) { return !r.ok; }).length;
      if (missing) box.querySelector('[data-cal-partial]').hidden = false;
      whenBar.onclick = function (e) { var b = e.target.closest('button'); if (!b) return; state.when = b.dataset.when; state.more = false; draw(); };
      draw();
    });

    function fail() {
      body.innerHTML = '<p class="exp-msg">The schedule didn’t load. Please check back soon, or <a href="' + esc(cfg.contactHref) + '">contact us</a>.</p>';
      whenBar.hidden = true;
    }

    function draw() {
      if (cfg.calendars.length > 1) {
        chips(calBar, [{ value: '', label: 'All' }].concat(cfg.calendars.map(function (c) { return { value: c.key, label: c.name }; })), state.cal, function (v) { state.cal = v; state.div = ''; state.more = false; draw(); }, 'Calendar');
      }
      var now = Date.now();
      var inCal = events.filter(function (e) { return (!state.cal || e.cal === state.cal) && (!cfg.divisions.length || cfg.divisions.indexOf(e.division) >= 0); });
      // Division chips only make sense within one calendar (each calendar has its own divisions).
      var divs = []; if (state.cal || cfg.calendars.length === 1) inCal.forEach(function (e) { if (e.division && divs.indexOf(e.division) < 0) divs.push(e.division); });
      if (divs.indexOf(state.div) < 0) state.div = '';
      chips(divBar, [{ value: '', label: 'All divisions' }].concat(divs.map(function (d) { return { value: d, label: d }; })), state.div, function (v) { state.div = v; state.more = false; draw(); }, 'Division');
      whenBar.querySelectorAll('button').forEach(function (x) { var on = x.dataset.when === state.when; x.classList.toggle('on', on); x.setAttribute('aria-pressed', String(on)); });

      var list = inCal.filter(function (e) {
        if (state.div && e.division !== state.div) return false;
        return state.when === 'past' ? e.until.getTime() < now : e.until.getTime() >= now;
      });
      if (state.when === 'past') list.reverse();
      if (!list.length) {
        body.innerHTML = '<p class="exp-msg">' + (state.when === 'past' ? 'Nothing in the last two weeks.' : 'Nothing scheduled yet. New dates are added as soon as they’re set.') + '</p>';
        return;
      }
      var shown = state.more ? list : list.slice(0, MAX_ROWS);
      var html = '', day = '';
      shown.forEach(function (e) {
        var d = parts(e.at, { year: 'numeric', month: 'short', day: '2-digit', weekday: 'long' });
        var key = d.year + d.month + d.day;
        if (key !== day) {
          if (day) html += '</div></div>';
          day = key;
          html += '<div class="exp-day"><h3 class="exp-day-h">' + bulb(d.month.toUpperCase() + ' ' + d.day, '888 88') + '<span class="wd">' + d.weekday + ', ' + d.year + '</span></h3><div>';
        }
        var t = e.allDay ? null : parts(e.at, { hour: 'numeric', minute: '2-digit', hour12: true });
        var end = e.allDay ? null : parts(e.until, { hour: 'numeric', minute: '2-digit', hour12: true });
        var tag = e.sport === 'volleyball' ? 'tsf-tag-volley' : 'tsf-tag-hoops';
        var place = e.location ? '<a href="https://maps.google.com/?q=' + encodeURIComponent(e.location) + '" target="_blank" rel="noopener">' + esc(e.location.split(',').slice(0, 2).join(',')) + '</a>' : '';
        html += '<div class="exp-game cal-row">' +
          '<div class="exp-time">' + (t ? bulb((t.hour + ':' + t.minute).padStart(5, ' '), '88:88') + '<small>' + t.dayPeriod + (end ? ' to ' + end.hour + ':' + end.minute + ' ' + end.dayPeriod : '') + '</small>' : '<small>All day</small>') + '</div>' +
          '<div class="cal-what"><b>' + esc(e.title) + '</b>' + (e.notes ? '<span class="cal-notes">' + esc(e.notes) + '</span>' : '') + '</div>' +
          '<div class="exp-meta">' + (e.division ? '<span class="tsf-tag ' + tag + '">' + esc(e.division) + '</span>' : '') +
          (e.kind ? '<span class="cal-kind">' + e.kind + '</span>' : '') + (place ? '<span>' + place + '</span>' : '') + '</div></div>';
      });
      html += '</div></div>';
      if (shown.length < list.length) html += '<p class="cal-more"><button type="button" class="tsf-btn tsf-btn-secondary" data-more>Show ' + (list.length - shown.length) + ' more</button></p>';
      body.innerHTML = html;
      var more = body.querySelector('[data-more]');
      if (more) more.onclick = function () { state.more = true; draw(); };
    }
  }

  document.querySelectorAll('[data-cal]').forEach(init);
})();
