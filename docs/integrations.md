# Embeds: Google Calendar, Exposure Events and Jotform

The site plugs into three platforms:

| Platform | What it supplies | Where it shows up |
| --- | --- | --- |
| Google Calendar | Practices, games, evaluations, clinics | Schedule page, "This week" tray on Home, evaluation times |
| Exposure Events | Team stats, scores, standings, brackets for leagues and tournaments | Standings page, scores on schedule rows, team pages |
| Jotform | Registration, evaluations sign-up, contact, waivers | Register page, Contact page |

The rule: the platform supplies data, we supply the frame. A foreign widget never sits loose on the page; it sits in a tray core, with our filters and headings outside it so they work while it loads.

## Dark mode and embeds

Utility pages follow the visitor's device (see Two themes). Each platform handles that differently, and the page has to look right either way:

- **Our own rows** (rendered from an API) follow the theme automatically. This is the preferred path for anything people check often.
- **Jotform** runs in the visitor's browser, so its Custom CSS can follow the device with `@media (prefers-color-scheme: dark)`. Both themes are below.
- **An iframe we can't theme** (Google's calendar embed, for example) stays light. A white box on a dark page is a broken state, so a page that has to use one is locked to Day: set `data-theme="day"` and `<meta name="color-scheme" content="light">` on that page and skip the device script.

## Google Calendar (schedule)

Coach Nikki owns and manages the calendars. Keep one public calendar per sport (Basketball, Volleyball), plus one for evaluations and clinics, so the sport switch maps to calendars and titles never need the sport.

**Event title pattern** (agreed with the coaches). The site reads the part in square brackets as the division and tags the row with it:

| Event | Title | Example |
| --- | --- | --- |
| Game | `[Division] Team vs Opponent` | `[Girls 14U] Factory Monsoon vs Rincon Ridge` |
| Practice | `[Division] Practice` | `[Coed 12U] Practice` |
| Clinic | `[Grades] Clinic name` | `[Grades 4 to 6] After school clinic` |
| Evaluation | `[Grades] Evaluations` | `[Grades 1 to 3] Coed evaluations` |

Put the court in Location (`Court 1, Tanque Verde Lutheran Church`) and leave the description for notes to parents. A title without brackets still shows, untagged, so a typo never hides a game.

1. **Preferred: render our own rows.** Fetch events from the Google Calendar API (`events.list` on the public calendar ID) with an API key restricted to the site's domain and to the Calendar API. Map each event to a `ScheduleRow`: start time in `score`/bulb style, title as the matchup, location as the court. Tag rows from the title pattern above.
2. **Fallback: the Google embed iframe.** Light only. Set `bgcolor` to `#FFFFFF`, hide the title, print and tabs, use Agenda view on phones, and lock the page to Day.
3. **Always add** "Add to my calendar" (the calendar's public subscribe link) under the tray. For parents this is worth more than the page itself.

## Exposure Events (stats and standings)

- **Now: Exposure widgets.** Exposure provides copy-and-paste widgets for schedule, scoreboard, brackets, divisions, standings, games and teams, with CSS styling. Before building, check what the embed code produces. If it renders into our page, our tokens and dark mode apply directly. If it is an iframe, use Exposure's styling options with the Day colours and lock that page to Day.
- **Later: the Exposure API** (events, divisions, teams, standings, games). Requests are signed with an API key, so the key stays on a small server-side function (Netlify, Vercel or Cloudflare), never in the page's JavaScript. That function returns plain JSON, and we render `StandingsTable` and scores in both themes.
- Standings show the sport tag in the tray header, rank in condensed Anybody or bulbs, and "Open full standings on Exposure" under the tray.

## Jotform (forms)

Use Jotform's Form Designer for layout, then paste this into its Custom CSS. Class names are Jotform's current ones; check them in the inspector after a Jotform update. The first block is Day, the second follows the device into Night.

```css
@import url("https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&display=swap");
:root { color-scheme: light dark; }
body, .form-all { background:#FFFFFF; font-family:"Atkinson Hyperlegible Next", system-ui, sans-serif; color:#0B1F1A; box-shadow:none; }
.form-label { font-size:15px; font-weight:700; color:#0B1F1A; }
.form-sub-label, .form-description { color:#46605A; font-size:14px; }
.form-textbox, .form-dropdown, .form-textarea { background:#FFFFFF; color:#0B1F1A; border:1px solid #6E8A82; border-radius:12px; min-height:48px; font-size:17px; }
.form-textbox:focus, .form-dropdown:focus, .form-textarea:focus { outline:3px solid #005FCC; outline-offset:2px; }
.form-error-message { background:none; color:#8E1A12; font-weight:700; }
.form-submit-button { background:#C2134A; color:#FFFFFF; border-radius:999px; padding:14px 28px; font-weight:700; border:0; }

@media (prefers-color-scheme: dark) {
  body, .form-all { background:#12302A; color:#EEF3F0; }
  .form-label { color:#EEF3F0; }
  .form-sub-label, .form-description { color:#A3BDB5; }
  .form-textbox, .form-dropdown, .form-textarea { background:#0B1F1A; color:#EEF3F0; border-color:#6E9A8E; }
  .form-textbox:focus, .form-dropdown:focus, .form-textarea:focus { outline-color:#56C8E0; }
  .form-error-message { color:#FFB4A8; }
  .form-submit-button { background:#FF5C87; color:#0B1F1A; }
}
```

Labels above fields, helper text under labels, errors under fields. Submit button text is always "Register" (or "Send message" on Contact), so the confirmation can say "You're registered."

Embed with the Jotform iframe snippet inside a tray core, 640px max width, with Jotform's auto-height script so the page never double-scrolls. The tray's core colour matches the form's background in both themes (`#FFFFFF` day, `#12302A` night), so the edge of the iframe disappears.

## States for every embed

- **Loading:** a skeleton of three rows the height of real rows, so nothing jumps.
- **Empty:** "No games this week. Next tip-off is Saturday, January 23."
- **Failed:** "The schedule didn't load. Open it on Google Calendar." (or Exposure). Never a blank tray.
