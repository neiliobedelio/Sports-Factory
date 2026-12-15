// Sample Google Calendar events, in the same shape /api/calendar returns.
// Used on previews (anywhere but the live domain) until the real calendar IDs and API key are set.
// The season is built around the Jan 16, 2027 evaluations; after it ends, the sample moves to the current week
// so the page always has something to show. Titles follow the agreed pattern: [Division] Team vs Opponent.
(function () {
  var TZ = '-07:00'; // Arizona: no daylight saving
  var TVLC = 'Tanque Verde Lutheran Church, 8625 E. Tanque Verde Rd., Tucson, AZ 85749';
  var CPC = 'Christ Presbyterian Church, 6565 E. Broadway Blvd., Tucson, AZ';
  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function at(day, hhmm, mins) {
    var s = ymd(day) + 'T' + hhmm + ':00' + TZ;
    var e = new Date(new Date(s).getTime() + (mins || 60) * 60000);
    var el = new Date(e.getTime() - 7 * 3600000);
    return { start: s, end: ymd(el) + 'T' + pad(el.getUTCHours()) + ':' + pad(el.getUTCMinutes()) + ':00' + TZ };
  }
  function addDays(d, n) { return new Date(d.getTime() + n * 864e5); }
  // Day 0 = the Monday the season starts (dates as UTC midnight of the Arizona date).
  var today = new Date(new Date().getTime() - 7 * 3600000); today = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  var seasonStart = new Date(Date.UTC(2027, 0, 18));
  if (today > addDays(seasonStart, 49)) seasonStart = addDays(today, -((today.getUTCDay() + 6) % 7));
  var id = 0;
  function ev(title, day, hhmm, mins, where, notes) {
    var t = at(day, hhmm, mins);
    return { id: 's' + (++id), title: title, start: t.start, end: t.end, allDay: false, location: where || '', notes: notes || '' };
  }
  function rotate(list, w) { var n = list.length; return list.map(function (_, i) { return list[(i + w) % n]; }); }

  function basketball() {
    var out = [];
    var games = [
      { div: 'Pre-K to K', teams: ['Grizzlies', 'Hornets'], time: '09:00' },
      { div: '1st to 3rd grade', teams: ['Jazz', 'Nets', 'Magic', 'Pacers'], time: '10:00' },
      { div: '4th to 6th grade', teams: ['Bucks', 'Heat', 'Trail Blazers', '76ers'], time: '11:00' },
      { div: 'Middle and high school', teams: ['Warriors', 'Nuggets', 'Suns', 'Knicks'], time: '12:00' },
      { div: 'Girls', teams: ['Sirens', 'Fire'], time: '13:00' }
    ];
    for (var w = 0; w < 7; w++) {
      var tue = addDays(seasonStart, 7 * w + 1), thu = addDays(seasonStart, 7 * w + 3), sat = addDays(seasonStart, 7 * w + 5);
      out.push(ev('[Pre-K to K] Practice', tue, '17:00', 60, 'Court 1, ' + TVLC));
      out.push(ev('[1st to 3rd grade] Practice', tue, '17:00', 60, 'Court 2, ' + TVLC));
      out.push(ev('[4th to 6th grade] Practice', tue, '18:00', 60, 'Court 1, ' + TVLC));
      out.push(ev('[Girls] Practice', thu, '17:00', 60, 'Court 1, ' + TVLC));
      out.push(ev('[Middle and high school] Practice', thu, '18:00', 75, 'Court 1, ' + TVLC));
      if (w === 0) continue; // first week is practices only
      games.forEach(function (g) {
        var t = g.teams.length === 2 ? g.teams : rotate(g.teams, w - 1);
        out.push(ev('[' + g.div + '] ' + t[0] + ' vs ' + t[1], sat, g.time, 50, 'Court 1, ' + TVLC, w === 1 ? 'Arrive 15 minutes early. Bring a water bottle and your jersey.' : ''));
        if (t.length > 2) {
          var other = [t[2], t[3]];
          if (w % 2 === 0) other = [t[3], t[2]];
          out.push(ev('[' + g.div + '] ' + other[0] + ' vs ' + other[1], sat, g.time, 50, 'Court 2, ' + TVLC));
        }
      });
    }
    var final = addDays(seasonStart, 7 * 7 + 5);
    out.push(ev('[1st to 3rd grade] Championship game', final, '10:00', 50, 'Court 1, ' + TVLC, 'Medals for runner-up and league champions.'));
    out.push(ev('[4th to 6th grade] Championship game', final, '11:00', 50, 'Court 1, ' + TVLC, 'Medals for runner-up and league champions.'));
    return out;
  }

  function volleyball() {
    var out = [];
    var teams = ['Flight', 'Rumble', 'Pulse', 'Vibe'];
    for (var w = 0; w < 7; w++) {
      var wed = addDays(seasonStart, 7 * w + 2), sat = addDays(seasonStart, 7 * w + 5);
      out.push(ev('[Grades 3 to 8] Practice', wed, '17:00', 90, 'Court 1, ' + TVLC));
      if (w === 0) continue;
      var t = rotate(teams, w - 1);
      out.push(ev('[Grades 3 to 8] ' + t[0] + ' vs ' + t[1], sat, '15:00', 60, 'Court 1, ' + TVLC));
      out.push(ev('[Grades 3 to 8] ' + t[2] + ' vs ' + t[3], sat, '15:00', 60, 'Court 2, ' + TVLC));
    }
    return out;
  }

  function evaluations() {
    var out = [];
    var evalDay = new Date(Date.UTC(2027, 0, 16));
    if (evalDay < addDays(today, -14)) evalDay = addDays(seasonStart, -2);
    [['Pre-K to K', '09:00', 'Coed evaluations'], ['Grades 1 to 3', '10:00', 'Coed evaluations'], ['Grades 4 to 6', '11:00', 'Coed evaluations'],
      ['Grade 7 to high school', '12:00', 'Coed evaluations'], ['Girls', '13:00', 'Girls evaluations'], ['Grades 3 to 8', '15:00', 'Volleyball evaluations']]
      .forEach(function (s) { out.push(ev('[' + s[0] + '] ' + s[2], evalDay, s[1], 60, TVLC, 'Every player is evaluated first, so teams stay small and balanced.')); });
    var tryA = addDays(evalDay, -12), tryB = addDays(evalDay, -5);
    [tryA, tryB].forEach(function (d) {
      out.push(ev('[2nd to 4th grade] Club tryouts', d, '16:45', 60, TVLC));
      out.push(ev('[5th and 6th grade] Club tryouts', d, '17:45', 90, TVLC));
      out.push(ev('[7th and 8th grade] Club tryouts', d, '19:15', 105, TVLC));
      out.push(ev('[Girls 5th to 8th grade] Club tryouts', addDays(d, 1), '19:00', 60, CPC));
    });
    out.push(ev('[Grades 4 to 6] After school clinic', addDays(seasonStart, 9), '16:30', 90, 'Court 1, ' + TVLC, '$15 drop-in. Proof of payment before the session.'));
    out.push(ev('[Grades 1 to 3] After school clinic', addDays(seasonStart, 23), '16:30', 90, 'Court 1, ' + TVLC, '$15 drop-in. Proof of payment before the session.'));
    return out;
  }

  var make = { basketball: basketball, volleyball: volleyball, evaluations: evaluations };
  window.TSF_CAL_SAMPLE = function (key) {
    var fn = make[key];
    if (!fn) return null;
    var events = fn().sort(function (a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; });
    return { calendar: key, events: events, sample: true };
  };
})();
