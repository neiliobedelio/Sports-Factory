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
| `basketball-development-league.html` | Basketball Development League (was `/basketball-development-league`) |
| `girls-basketball-development-league.html` | Girls Development League (was `/general-9-1`) |
| `volleyball-development-league.html` | Volleyball Development League (was `/copy-of-after-school-clinics`) |
| `club-basketball.html` | Club Basketball: Tucson Basketball Factory and PEAK pathways, tryouts, monthly fees (was `/general-9-2`) |
| `basketball-training-academy.html` | Training Academy schedule, drop-in registration, liability waiver, camps (was `/general-9-3`) |
| `css/nav.css`, `js/nav.js` | Programs dropdown in the nav (hover or click on desktop, arrow keys and Escape) and the menu sheet for tablets and phones |
| `css/program.css`, `js/program.js` | Shared program-page layout, Exposure Events loader, scoreboard roll |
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

## Program pages

The Programs menu lists the pages in the same order as the current site's menu. To add a program, add its `prog-link` to the dropdown and the menu sheet in `index.html`, then rebuild the program pages so their nav matches.

Every program page uses the same section order: hero (photo, league badge, title, Register), At a glance scoreboard, About (with the season flyer), Schedule and Standings (Exposure Events widgets on a light card), Teams, Register band, More programs, then the shared footer. Club and Training Academy swap Schedule/Standings/Teams for their own sections (pathways, tryouts, fees; weekly schedule, registration and waiver, camps).

Exposure event IDs: basketball development league 279900, girls league 279956, volleyball 279980. Update them each season.

Redirects to set up at launch: `/basketball-development-league` → `/basketball-development-league.html`, `/general-9-1` → `/girls-basketball-development-league.html`, `/copy-of-after-school-clinics` → `/volleyball-development-league.html`, `/general-9-2` → `/club-basketball.html`, `/general-9-3` → `/basketball-training-academy.html`.

## Themes

- Story pages (this homepage, programs, coaches) are always Night: `<html data-theme="night">` and `<meta name="color-scheme" content="dark">`.
- Utility pages (Schedule, Standings, Register, Evaluations, Contact) follow the device: add `<meta name="color-scheme" content="light dark">` and `<script src="js/theme.js"></script>` in `<head>`, before the stylesheets. Day tokens live in `css/site.css` under `.day, [data-theme="day"]`.
- A page whose embed cannot go dark (a plain Google Calendar iframe, an Exposure iframe) is locked to Day instead. See `docs/integrations.md`.

## Still to do

- Club "Buy now" buttons still go to the Wix pricing-plan checkout on sportsfactory.info; replace with the new payment links before the Wix site goes away
- Training Academy registration and waiver form: build it in Jotform (player first and last name, birthday, parent or guardian name, email, phone, address, signature) and embed it in the `data-form-slot="training-academy"` panel
- Player rosters are not copied onto the pages (children's names); the teams link out to Exposure Events. Add them back only if the club wants names published
- Camp flyer slot on the Training Academy page (the last flyer was for March 2026)
- Check the Exposure widgets render on the live host (they could not be loaded from the build environment)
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
