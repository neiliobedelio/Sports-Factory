# Tucson Sports Factory: homepage

Static homepage for Tucson Basketball Factory and Tucson Volleyball Factory (youth basketball and volleyball, Tucson, AZ). Built by Gordley Group from the Claude design canvas, on the Tucson Sports Factory design system ("Saguaro night").

## Run it

No build step. Open `index.html`, or serve the folder:

```sh
python3 -m http.server 8000
```

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | The homepage |
| `css/bundle.css` | Design system component classes (`tsf-*`), copied from the design system |
| `css/site.css` | Night theme tokens as CSS variables, the scoreboard bulb style, page layout and breakpoints |
| `js/main.js` | Basketball / Volleyball switch, countdown to evaluations, and the coach bio panel |
| `images/` | Hero, program and coach photos, and the night-colour logo |
| `design/tokens.json` | Design system tokens (colour, type, spacing, radius, motion) |
| `js/theme.js` | For utility pages: follows the device's light or dark setting (Night or Day theme) |
| `docs/integrations.md` | How Google Calendar, Exposure Events and Jotform plug in, in both themes |
| `integrations/jotform-custom.css` | Paste-ready Jotform Custom CSS, light and dark |

## Design notes

- Type: Anybody (display, width axis), Atkinson Hyperlegible Next (text), Doto (scoreboard bulbs for numbers and large CTAs). All from Google Fonts.
- Motion: Lights On (load), Letterbox (hero opens on scroll), The Stretch (headline width). All collapse to final states under `prefers-reduced-motion`.
- Turn the bulbs off by changing `sb-on` to `sb-off` on the page wrapper.

## Themes

- Story pages (this homepage, programs, coaches) are always Night: `<html data-theme="night">` and `<meta name="color-scheme" content="dark">`.
- Utility pages (Schedule, Standings, Register, Evaluations, Contact) follow the device: add `<meta name="color-scheme" content="light dark">` and `<script src="js/theme.js"></script>` in `<head>`, before the stylesheets. Day tokens live in `css/site.css` under `.day, [data-theme="day"]`.
- A page whose embed cannot go dark (a plain Google Calendar iframe, an Exposure iframe) is locked to Day instead. See `docs/integrations.md`.

## Still to do

- Photos for Coach David and Coach Jennie (placeholders); bios come from the current site's coaches page
- Volleyball photo and the Under Armour mark (placeholder boxes)
- Confirm the logo treatment (recoloured for dark backgrounds, tagline line removed) with the client
- Register links point to `#register`; connect them to the Jotform registration form and paste `integrations/jotform-custom.css` into the form
- Schedule: Google Calendar, managed by Coach Nikki (one public calendar per sport, plus evaluations; titles follow `[Division] Team vs Opponent`, see docs/integrations.md). Render rows via the Calendar API with a domain-restricted key; add "Add to my calendar"
- Stats and standings: Exposure Events. Check whether its widget renders in-page or in an iframe; the API needs signed requests, so it goes through a small server-side function, never page JavaScript
- Confirm the January 16, 2027 evaluation date and times with the client
- Confirm photo rights; use Factory athletes with signed media releases before launch
