# Sports Factory website: instructions for Claude

This repo is the website for Tucson Basketball Factory and Tucson Volleyball Factory (youth basketball and volleyball, Tucson, AZ), built by Gordley Group. It replaces a Wix site. The person asking you for changes is usually a club staff member or volunteer, not a developer: explain what you changed in plain words and what visitors will see.

## How the site is built

Eleventy turns content files into static pages. Content and layout are separate:

| What | Where |
| --- | --- |
| Contact details, address, nav links, footer, analytics IDs, social links | `src/_data/site.json` |
| Third-party IDs: Exposure events, Jotform forms, payment links, Google calendars | `src/_data/integrations.json` |
| Homepage words, program tabs, league logos, announcement panel | `src/_data/home.json` |
| Evaluation day (date, countdown, times) | `src/_data/evaluations.json` |
| Coaches (cards and bios) | `src/_data/coaches.json` |
| Homepage slideshow photos | `src/_data/slides.json` |
| Google reviews | `src/_data/reviews.json` |
| Team rosters | `src/_data/rosters.json` |
| Old addresses that redirect to new pages | `src/_data/redirects.json` |
| Program pages (one file each) | `src/programs/*.md` (all content is in the front matter `sections` list) |
| Section designs used by program pages | `src/_includes/blocks/<type>.njk` |
| Page frame: SEO head, nav, footer | `src/_includes/layouts/`, `src/_includes/partials/` |
| Liability waiver (legal text) | `src/_includes/legal/liability-waiver.html` |
| Images | `src/images/` (flyers in `flyers/`, league badges in `leagues/`) |
| Styles and scripts | `src/css/`, `src/js/` |
| Exposure API proxy (server function) | `netlify/functions/exposure.mjs` (reads its allowed events from integrations.json) |
| Google Calendar proxy (server function) | `netlify/functions/calendar.mjs` (reads the calendars from integrations.json) |
| Schedule page | `src/schedule.njk` (a `calendar` section showing all calendars) |

Text fields in data files and front matter accept Markdown links, and these tokens: `{phone}`, `{email}`, `{contact}`, `{location:<key>}` (keys from `site.json` locations). Use the tokens instead of typing the phone, email or address again.

Program pages are lists of sections. Each section has a `type` that matches a file in `src/_includes/blocks/`; the comment at the top of each block file lists its fields. Available types: `about`, `calendar`, `camps`, `exposure-schedule`, `exposure-standings`, `facts-and-flyers`, `glance`, `more-programs`, `pathways`, `pricing`, `register-band`, `registration`, `rosters`, `statement`, `weekly-schedule`. Reorder, add or remove sections by editing the list. Buttons take a `label` and exactly one of `href`, `form` (Jotform key) or `payment` (payment key).

## How to make a change

1. Change content in `src/_data/` or `src/programs/`. Only change templates, CSS or JS when the request is about layout or behaviour, not words, and say so before you do.
2. Run `npm run build`. It runs `scripts/validate.mjs` first; fix every ERROR before going on. Mention any new warnings.
3. Look at the result: `npm start` serves it at http://localhost:8080. For layout changes, check the page at phone width as well as desktop.
4. Commit on a new branch with a plain-English message, push it and open a pull request. Netlify builds a preview link for the pull request; give that link to the person.
5. Publishing means merging to `main`. Only merge when the person clearly says to publish. Never push straight to `main`.
6. Finish with a short summary: what changed, on which page, and anything you couldn't do or weren't sure about.

Never edit `_site/` (build output) or a generated `_redirects` file; edit the source files above.

## Rules that always apply

- **Kids' privacy.** Rosters are first names only, with a last initial only to tell two teammates apart ("Micah S."). Never put a player's last name, birthday, school, photo caption with a full name, or contact details on the site, even if asked; explain why and offer the first-name version. Photos of athletes need a signed media release; if someone sends a new team or player photo, ask whether the family has signed one before adding it.
- **Legal text.** Don't reword the liability waiver or anything else in `src/_includes/legal/` unless the person confirms the club has approved the new wording in writing. Fixing an obvious typo is fine; say that you did.
- **Money.** Prices, fees and payment links must match what the person gave you exactly. Repeat back any price change in your summary. Payment links live in `integrations.json` only.
- **Dates.** Evaluation and tryout dates appear in a few places (evaluations.json, home.json tabs, program page glance and facts, flyers). When a date changes, search the whole `src/` folder for the old date and update every match, then list where you changed it. Flyer images can't be edited here: tell the person which flyer still shows the old date.
- **Brand.** Story pages (home, programs, coaches) are always the dark Night theme. Factory red (#EC1919; #FF5A5A for small text on dark backgrounds) is the only action colour; Sunset orange is the basketball tag colour and Monsoon blue is the volleyball tag colour, for tags and data only. Scoreboard bulb numbers (the Doto font) are for numbers, dates, times and big single-line buttons, 24px and up. No stock photography: real Factory photos only. Write "Sports Factory", "Tucson Basketball Factory", "Tucson Volleyball Factory" exactly that way.
- **Images.** Put new images in `src/images/` with a lowercase-hyphenated name. Resize to at most 2000px wide (flyers about 1200px) and keep each file under about 400 KB (convert big photos to .webp or .jpg). Every image needs alt text that describes it; for a flyer, include its key date and who it's for.
- **SEO.** Every page needs `seo.title` (under about 60 characters, ending "| Sports Factory, Tucson") and `seo.description` (70 to 160 characters). If a page's address changes or a page is removed, add a row to `src/_data/redirects.json` from the old address to the best new page. Never delete existing redirect rows.
- **Third-party embeds.** League games, scores and standings come from Exposure Events; practices, evaluations, clinics and tryouts come from Google Calendar (the calendar IDs are in `integrations.json`; individual events are edited in Google Calendar, not here); forms come from Jotform. Don't paste raw embed code into pages: add the ID to `integrations.json` and reference its key.
- **Secrets.** API keys (Exposure, Google Calendar) live in Netlify environment variables, never in the repo.

## Common requests

- **New season:** update `integrations.json` exposure events (new IDs and `season`), replace `rosters.json` (and its `season`), update `evaluations.json`, the home tabs in `home.json`, each program page's glance numbers and facts, and the flyers. Run the build; it flags anything that points at a missing event or roster.
- **Add a coach:** add an entry to `coaches.json` (name, summary, bio paragraphs, photo). Put the photo in `src/images/` as `coach-<firstname>.jpg`, portrait, at least 800px tall.
- **New registration form:** add it to `integrations.json` jotform forms with the number from its address, then point the button's `form` at the new key.
- **New program page:** copy the closest file in `src/programs/`, rename it (the file name becomes the address), set `order`, and edit its sections. It appears in the Programs menu and "More programs" automatically. Add a tab to `home.json` only if the person asks.
- **Hide something temporarily:** remove it from the list and tell the person exactly what to ask for to bring it back (or set `"show": false` where a field exists, like the homepage announcement).
