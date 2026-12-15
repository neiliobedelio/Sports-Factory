# Tucson Sports Factory: homepage

Static homepage for Tucson Basketball Factory and Tucson Volleyball Factory (youth basketball and volleyball, Tucson, AZ). Built by Gordley Group from the Claude design canvas, on the Tucson Sports Factory design system ("Saguaro night").

## Run it

Needs Node 22.

```sh
npm install
npm start        # checks the content, then serves at http://localhost:8080 and rebuilds on save
npm run build    # checks the content, then writes the site to _site/
npm run validate # only the content check
```

## How it's organised

Content and layout are separate, so the site can be updated (by a person with Claude, or by hand) without touching the design. See **[docs/editing-guide.md](docs/editing-guide.md)** for the person who keeps the site up to date, and **[CLAUDE.md](CLAUDE.md)** for the rules Claude follows when it edits the repo.

| Path | What it is |
| --- | --- |
| `src/_data/` | The "database": one JSON file per table. `site` (contact, locations, nav, footer, SEO and analytics settings), `integrations` (Exposure events, Jotform forms, payment links, Google calendars), `home`, `evaluations`, `coaches`, `slides`, `reviews`, `rosters`, `redirects` |
| `src/programs/*.md` | One file per program page. The file name is the address (`club-basketball.md` → `/club-basketball/`). All content is in the front matter: hero, SEO, and a `sections` list |
| `src/_includes/blocks/` | One template per section type (`about`, `glance`, `pricing`, `rosters`, `exposure-schedule`…). The comment at the top of each lists its fields |
| `src/_includes/layouts/` | `base.njk` (every page) and `program.njk` (program pages) |
| `src/_includes/partials/` | SEO head and structured data, nav, footer, Jotform embed, shared macros (buttons, bulbs, icons) |
| `src/_includes/legal/` | The liability waiver |
| `src/index.njk` | Homepage template (words from `home.json` and the other tables) |
| `src/css/`, `src/js/`, `src/images/`, `src/data/sample-exposure/` | Copied to the site as-is |
| `scripts/validate.mjs` | Content check that runs before every build: valid JSON/YAML, images exist, keys point at real forms, events, rosters and payment links, first-names-only rosters, SEO fields present. Errors stop the build |
| `netlify/functions/exposure.mjs` | Holds the Exposure API keys, signs requests and returns schedule and standings as JSON at `/api/exposure`. Its allowed events come from `integrations.json` |
| `netlify/functions/calendar.mjs` | Reads Coach Nikki's public Google Calendars with the `GOOGLE_CALENDAR_API_KEY` and returns upcoming events as JSON at `/api/calendar?cal=basketball`. Its calendars come from `integrations.json` |
| `src/schedule.njk`, `src/js/calendar.js` | The Schedule page and the script that draws calendar events (filters by calendar and division, upcoming or past two weeks, subscribe links) |
| `netlify.toml` | Netlify build settings |
| `.github/workflows/pages-preview.yml` | Builds a preview to GitHub Pages on pushes to `main` |
| `design/tokens.json` | Design system tokens |
| `docs/integrations.md` | How Google Calendar, Exposure Events and Jotform plug in, in both themes |
| `integrations/jotform-custom.css` | Paste-ready Jotform Custom CSS, light and dark |

Generated for search engines and sharing: page titles and descriptions, canonical URLs, Open Graph and Twitter cards, JSON-LD (organization, the evaluation event, breadcrumbs), `sitemap.xml`, `robots.txt`, a 404 page, and `_redirects` from `redirects.json`. Google Analytics 4 and the Meta pixel switch on when their IDs are filled in `site.json`.

## Design notes

- Type: Anybody (display, width axis), Atkinson Hyperlegible Next (text), Doto (scoreboard bulbs for numbers and large CTAs). All from Google Fonts.
- Motion: Lights On (load), Letterbox (hero opens on scroll), hero photos slide every 10 seconds, the headline fades in letter by letter (built automatically from `home.json` hero.headline), reviews change every 8 seconds. All collapse to final states under `prefers-reduced-motion`, and the slideshow starts paused.
- Turn the bulbs off by changing `sb-on` to `sb-off` on the page wrapper in `src/_includes/layouts/base.njk`.
- Scoreboard numbers get their unlit 8s automatically: every letter or digit becomes 8 (`$52.50` → `$88.88`).

## Program pages

The Programs menu and "More programs" cards list every file in `src/programs/`, sorted by its `order`. To add a program, copy the closest page, rename it and edit its front matter.

League pages use: hero, `glance`, `about` (with the season flyer), `exposure-schedule`, `exposure-standings`, `rosters`, `register-band`, `more-programs`. Club and Training Academy use their own mix (`pathways`, `statement`, `facts-and-flyers`, `pricing`; `weekly-schedule`, `registration`, `camps`).

## Hosting and Exposure Events

The site deploys to Netlify straight from this repo (no build step). The schedule and standings come from Exposure's API through `netlify/functions/exposure.mjs`, so the API keys never reach the browser.

1. In Netlify: Add new site > Import from GitHub > this repo. Settings come from `netlify.toml` (build command `npm run build`, publish `_site`). Turn on deploy previews for pull requests: each change gets its own preview link before it goes live.
2. In Exposure, the event director account opens the dashboard's API section (`/directors#api`) and copies the API Key and Secret Key.
3. In Netlify: Site configuration > Environment variables, add `EXPOSURE_API_KEY` and `EXPOSURE_SECRET_KEY`. If volleyball uses a different Exposure login, also add `EXPOSURE_API_KEY_VOLLEYBALL` and `EXPOSURE_SECRET_KEY_VOLLEYBALL`. Redeploy.
4. Open a league page and check the schedule. If it fails, the page shows a link to Exposure instead, and the function log in Netlify says why.

Responses are cached for 5 minutes, so a new score shows up within about 5 minutes.

## Google Calendar (practices, evaluations, clinics, tryouts)

The Schedule page (`/schedule/`) and any `calendar` section read Coach Nikki's public calendars through `netlify/functions/calendar.mjs`.

1. In each Google Calendar: Settings > Access permissions > Make available to public (See all event details). Copy the Calendar ID from Integrate calendar into `src/_data/integrations.json` (googleCalendar.calendars).
2. In Google Cloud: create an API key, enable the Google Calendar API, and restrict the key to that API.
3. In Netlify: add `GOOGLE_CALENDAR_API_KEY` and redeploy.

Until then, previews show sample events (`src/data/sample-calendar/sample.js`, built around the Jan 16 evaluations and the agreed title pattern) with a "Sample data" tag; the live domain shows a "didn't load, contact us" message instead. Once a calendar has an ID, the page shows "Add it to your phone" links (Google Calendar and iCal) for it. Times always display in Tucson time.

The page follows the brand's Night theme for now. Utility pages are meant to follow the device's light/dark setting, but the Day theme still needs a scoreboard-bulb style and a light-background logo; when those exist, add `theme: device` to `src/schedule.njk`.

Each new season: update the event IDs and `season` in `src/_data/integrations.json` (the pages and the function both read them) and replace the rosters in `src/_data/rosters.json`.

Previews: anywhere except the live domain (sportsfactory.info), including Netlify deploy previews, GitHub Pages and `npm start`, the pages fall back to the sample data in `data/sample-exposure/` when Exposure data isn't available, and show a "Sample data" tag. On sportsfactory.info they never do (add `?demo` to a page address to force it there).

## Themes

- Story pages (this homepage, programs, coaches) are always Night (the default).
- Utility pages (Schedule, Standings, Register, Evaluations, Contact) follow the device: set `theme: device` in the page's front matter. The head then loads `js/theme.js` before the stylesheets. Day tokens live in `src/css/site.css` under `.day, [data-theme="day"]`.
- A page whose embed cannot go dark (a plain Google Calendar iframe, an Exposure iframe) is locked to Day instead. See `docs/integrations.md`.

## Still to do

- Club "Buy now" buttons still go to the Wix pricing-plan checkout on sportsfactory.info; replace the four links in `integrations.json` (payments) before the Wix site goes away
- Training Academy registration and waiver form: build it in Jotform (player first and last name, birthday, parent or guardian name, email, phone, address, signature) then put its id in `integrations.json` (jotform.forms.training-academy-registration); the page embeds it automatically
- Camp flyer slot on the Training Academy page (the last flyer was for March 2026)
- Exposure API keys from the club's director account, and a first test of the live schedule and standings (the build environment could not reach Exposure)
- Move hosting to Netlify (GitHub Pages can't run the Exposure function), connect the domain, and switch GitHub Pages to "GitHub Actions" for the preview build
- Fill in analytics IDs, Search Console verification and social links in `site.json`
- Christ Presbyterian Church ZIP code in `site.json` locations
- Swap the stock slideshow photos for real Factory photos (the design system says no stock photography)
- Larger exports of the program flyers (current files are 193 to 377px wide and look soft on sharp screens)
- Training Academy has no flyer yet, so its tab shows a photo
- Check the club is happy quoting Google reviewers by name
- Photos for Coach David and Coach Jennie (placeholders); bios come from the current site's coaches page
- Volleyball photo and the Under Armour mark (placeholder boxes)
- Confirm the logo treatment (recoloured for dark backgrounds, tagline line removed) with the client
- Homepage Register buttons point to `#evaluations`/`#register`; change `register` on each tab in `home.json` and `hero.primary` (which can take a `form:` key) once the registration forms are final and paste `integrations/jotform-custom.css` into the form
- Schedule: the page and calendar function are built and run on sample events; connect Coach Nikki's calendars (IDs in `integrations.json`, `GOOGLE_CALENDAR_API_KEY` in Netlify)
- Day theme for utility pages: scoreboard-bulb style for light backgrounds and a light-background logo
- Stats and standings: Exposure Events. Check whether its widget renders in-page or in an iframe; the API needs signed requests, so it goes through a small server-side function, never page JavaScript
- Confirm the January 16, 2027 evaluation date and times with the client
- Confirm photo rights; use Factory athletes with signed media releases before launch
