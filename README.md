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
| `js/main.js` | Hero slideshow and Oro Valley panel, program tabs and league badges, review carousel, countdown, scoreboard roll, coach bio panel |
| `images/` | Hero slideshow and coach photos, the night-colour logo, program flyers (`images/flyers/`) and league badges (`images/leagues/`) |
| `design/tokens.json` | Design system tokens (colour, type, spacing, radius, motion) |
| `js/theme.js` | For utility pages: follows the device's light or dark setting (Night or Day theme) |
| `docs/integrations.md` | How Google Calendar, Exposure Events and Jotform plug in, in both themes |
| `integrations/jotform-custom.css` | Paste-ready Jotform Custom CSS, light and dark |

## Design notes

- Type: Anybody (display, width axis), Atkinson Hyperlegible Next (text), Doto (scoreboard bulbs for numbers and large CTAs). All from Google Fonts.
- Motion: Lights On (load), Letterbox (hero opens on scroll), hero photos slide every 10 seconds, the headline fades in letter by letter, reviews change every 8 seconds. All collapse to final states under `prefers-reduced-motion`, and the slideshow starts paused.
- Slideshow photos, reviews and coach bios are listed at the bottom of `index.html` (`TSF_SLIDES`, `TSF_REVIEWS`, `TSF_COACHES`).
- Turn the bulbs off by changing `sb-on` to `sb-off` on the page wrapper.

## Themes

- Story pages (this homepage, programs, coaches) are always Night: `<html data-theme="night">` and `<meta name="color-scheme" content="dark">`.
- Utility pages (Schedule, Standings, Register, Evaluations, Contact) follow the device: add `<meta name="color-scheme" content="light dark">` and `<script src="js/theme.js"></script>` in `<head>`, before the stylesheets. Day tokens live in `css/site.css` under `.day, [data-theme="day"]`.
- A page whose embed cannot go dark (a plain Google Calendar iframe, an Exposure iframe) is locked to Day instead. See `docs/integrations.md`.

## Still to do

- Swap the stock slideshow photos for real Factory photos (the design system says no stock photography)
- Larger exports of the program flyers (current files are 193 to 377px wide and look soft on sharp screens)
- Training Academy has no flyer yet, so its tab shows a photo
- Check the club is happy quoting Google reviewers by name
- The headline is built letter by letter; edit each `<span class="ch">` if the wording changes
- Photos for Coach David and Coach Jennie (placeholders); bios come from the current site's coaches page
- Volleyball photo and the Under Armour mark (placeholder boxes)
- Confirm the logo treatment (recoloured for dark backgrounds, tagline line removed) with the client
- Register links point to `#register`; connect them to the Jotform registration form and paste `integrations/jotform-custom.css` into the form
- Schedule: Google Calendar, managed by Coach Nikki (one public calendar per sport, plus evaluations; titles follow `[Division] Team vs Opponent`, see docs/integrations.md). Render rows via the Calendar API with a domain-restricted key; add "Add to my calendar"
- Stats and standings: Exposure Events. Check whether its widget renders in-page or in an iframe; the API needs signed requests, so it goes through a small server-side function, never page JavaScript
- Confirm the January 16, 2027 evaluation date and times with the client
- Confirm photo rights; use Factory athletes with signed media releases before launch
