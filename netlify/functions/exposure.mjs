// Exposure Events proxy for the Sports Factory site.
// Holds the API key and secret key, signs requests, caches responses at the
// CDN, and returns trimmed JSON for the schedule and standings on program pages.
//
// GET /api/exposure?type=games|standings&event=279900
//
// Environment variables (Netlify > Site configuration > Environment variables):
//   EXPOSURE_API_KEY, EXPOSURE_SECRET_KEY   from the event director dashboard (/directors#api)
//   Optional per-sport overrides: EXPOSURE_API_KEY_VOLLEYBALL, EXPOSURE_SECRET_KEY_VOLLEYBALL
import { createHmac } from 'node:crypto';

// Only these events can be requested, so the function can't be used as an open proxy.
// Update each season (also update the data-event attributes on the program pages).
const EVENTS = {
  279900: 'basketball', // Basketball Development League, Fall 2026
  279956: 'basketball', // Girls Development League, Fall 2026
  279980: 'volleyball', // Volleyball Development League, Fall 2026
};

const json = (status, body, cache) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    // Browsers keep it 1 minute; Netlify's CDN keeps it 5 and serves stale for 10 while refreshing.
    'Cache-Control': cache ? 'public, max-age=60' : 'no-store',
    'Netlify-CDN-Cache-Control': cache ? 'public, s-maxage=300, stale-while-revalidate=600' : 'no-store',
  },
});

function keysFor(sport) {
  const up = sport.toUpperCase();
  const key = process.env['EXPOSURE_API_KEY_' + up] || process.env.EXPOSURE_API_KEY;
  const secret = process.env['EXPOSURE_SECRET_KEY_' + up] || process.env.EXPOSURE_SECRET_KEY;
  return key && secret ? { key, secret } : null;
}

// Signature per Exposure's getting-started guide:
// HMAC-SHA256 over "{KEY}&{VERB}&{TIMESTAMP}&{RELATIVE URI}" in upper case, Base64.
export function sign(key, secret, verb, path, timestamp) {
  const msg = [key, verb, timestamp, path].join('&').toUpperCase();
  return createHmac('sha256', Buffer.from(secret, 'utf8')).update(Buffer.from(msg, 'utf8')).digest('base64');
}

async function call(sport, keys, path, params) {
  const ts = new Date().toISOString();
  const url = `https://${sport}.exposureevents.com${path}?${new URLSearchParams(params)}`;
  const res = await fetch(url, {
    headers: {
      Accept: 'application/json',
      Timestamp: ts,
      Authentication: `${keys.key}.${sign(keys.key, keys.secret, 'GET', path, ts)}`,
    },
  });
  if (!res.ok) throw new Error(`Exposure ${res.status} on ${path}`);
  return res.json();
}

const team = (t = {}) => ({ name: t.Name || 'TBD', score: t.Score ?? null, teamId: t.TeamId ?? null });

async function games(sport, keys, event) {
  const out = [];
  for (let page = 1; page <= 20; page++) {
    const data = await call(sport, keys, '/api/v1/games', { eventid: event, page, pagesize: 100 });
    const g = data.Games || {};
    for (const r of g.Results || []) {
      out.push({
        id: r.Id,
        date: r.Date,            // m/d/yyyy
        time: r.Time || '',      // h:mm AM
        division: r.Division?.Name || '',
        court: r.VenueCourt?.Court?.Name || '',
        venue: r.VenueCourt?.Venue?.Name || '',
        home: team(r.HomeTeam),
        away: team(r.AwayTeam),
      });
    }
    if (!g.Total || page * (g.PageSize || 100) >= g.Total) break;
  }
  return { games: out };
}

async function standings(sport, keys, event) {
  const data = await call(sport, keys, '/api/v1/standings', { eventid: event });
  return {
    columns: (data.Columns || []).map((c) => ({ name: c.Name, abbr: c.Abbr })),
    groups: (data.Groups || []).map((g) => ({
      name: g.Name,
      tables: (g.List || []).map((l) => ({
        name: l.Name,
        rows: (l.Participants || []).map((p) => ({ place: p.Place, name: p.Name, values: p.Columns || [] })),
      })),
    })),
  };
}

export default async (req) => {
  const q = new URL(req.url).searchParams;
  const type = q.get('type');
  const event = Number(q.get('event'));
  const sport = EVENTS[event];
  if (!sport || !['games', 'standings'].includes(type)) return json(400, { error: 'bad_request' });
  const keys = keysFor(sport);
  if (!keys) return json(503, { error: 'not_configured' });
  try {
    const body = type === 'games' ? await games(sport, keys, event) : await standings(sport, keys, event);
    return json(200, { ...body, event, sport, updated: new Date().toISOString(), exposureUrl: `https://${sport}.exposureevents.com/${event}` }, true);
  } catch (e) {
    console.error(e);
    return json(502, { error: 'upstream' });
  }
};

export const config = { path: '/api/exposure' };
