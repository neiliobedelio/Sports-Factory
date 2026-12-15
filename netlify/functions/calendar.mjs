// Google Calendar proxy for the Sports Factory site.
// Reads upcoming events from Coach Nikki's public calendars and returns trimmed JSON
// for the Schedule page and "calendar" sections. The API key stays on the server.
//
// GET /api/calendar?cal=basketball            (a key in src/_data/integrations.json googleCalendar.calendars)
//
// Environment variable (Netlify > Site configuration > Environment variables):
//   GOOGLE_CALENDAR_API_KEY   a Google Cloud API key restricted to the Google Calendar API
import integrations from '../../src/_data/integrations.json' with { type: 'json' };

const GC = integrations.googleCalendar;

const json = (status, body, cache) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': cache ? 'public, max-age=60' : 'no-store',
    'Netlify-CDN-Cache-Control': cache ? 'public, s-maxage=300, stale-while-revalidate=600' : 'no-store',
  },
});

export function trim(item) {
  const allDay = !item.start?.dateTime;
  return {
    id: item.id,
    title: item.summary || 'Untitled',
    start: item.start?.dateTime || item.start?.date,
    end: item.end?.dateTime || item.end?.date,
    allDay,
    location: item.location || '',
    notes: (item.description || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400),
  };
}

export default async (req) => {
  const key = new URL(req.url).searchParams.get('cal');
  const cal = GC.calendars[key];
  if (!cal) return json(400, { error: 'bad_request' });
  const apiKey = process.env.GOOGLE_CALENDAR_API_KEY;
  if (!cal.id || !apiKey) return json(503, { error: 'not_configured' });

  const now = Date.now();
  const params = new URLSearchParams({
    key: apiKey,
    singleEvents: 'true',
    orderBy: 'startTime',
    timeMin: new Date(now - 14 * 864e5).toISOString(),
    timeMax: new Date(now + (GC.daysAhead || 60) * 864e5).toISOString(),
    maxResults: '250',
    timeZone: GC.timeZone,
  });
  try {
    const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal.id)}/events?${params}`);
    if (!res.ok) throw new Error(`Google Calendar ${res.status}: ${(await res.text()).slice(0, 200)}`);
    const data = await res.json();
    const events = (data.items || []).filter((e) => e.status !== 'cancelled').map(trim);
    return json(200, { calendar: key, name: cal.name, sport: cal.sport, events, updated: new Date().toISOString() }, true);
  } catch (e) {
    console.error(e);
    return json(502, { error: 'upstream' });
  }
};

export const config = { path: '/api/calendar' };
