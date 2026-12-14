# Updating the Sports Factory website with Claude

This guide is for whoever keeps the website up to date. You don't need to know how to code. You tell Claude what you want changed, Claude makes the change and sends you a preview link, and nothing goes live until you say "publish".

## How it works

The old Wix site had an editor where you clicked on text to change it. This site works differently: all the words, dates, prices, photos and links are kept in a handful of simple files (think of them as tables in a database), and the design is kept separately. When something changes, Claude edits the right file, checks the result, and builds a preview. Because the design isn't touched, the site keeps looking right no matter who makes the edit.

Every change goes through three steps:

1. **You ask.** In plain words, with the details (exact dates, prices, names, and any new photo or flyer attached).
2. **You check the preview.** Claude gives you a preview link. Open it on your phone and your computer and make sure it looks right.
3. **You say "publish".** Claude publishes it. The live site updates in a minute or two.

If something looks wrong in the preview, just say what's wrong and Claude fixes it. If something goes wrong after publishing, ask Claude to "undo the last change"; every version is saved.

## One-time setup

You need:

- A **GitHub account** with access to the `neiliobedelio/sports-factory` repository (ask Neil at Gordley Group to add you).
- **Claude** with GitHub connected: Claude Code on claude.ai or in the Claude desktop app, pointed at that repository. When you start a session, make sure it's working in `sports-factory`.
- (Optional) A **Netlify** login if you want to see the deploy history yourself. Claude can give you the preview links without it.

The repository has a file called `CLAUDE.md` with the site's rules (privacy, brand, where everything lives). Claude reads it automatically, so you don't need to explain how the site is built.

## What to ask for

Be specific and include everything Claude needs. Some examples that work well:

**Dates and events**
- "The next evaluation day is Saturday, March 6, 2027 at Tanque Verde Lutheran Church. Same times as last time. Update the countdown and everywhere else the date appears."
- "Club tryouts moved to Monday, February 1 and Monday, February 8, same times."
- "Hide the Oro Valley 'Opening soon' panel on the homepage."

**People**
- "Add a coach: Coach Maria. Card text: 'Former Pima College point guard who coaches our girls teams.' Bio below. Photo attached." (then paste the bio)
- "Coach David's photo is attached; put it on his card."

**Prices and payments**
- "Club fees for 5th grade and up are now $135 a month, or $67.50 every two weeks."
- "Here are the new payment links for club fees: (paste the four links, saying which is which)."

**Registration forms**
- "The Training Academy Jotform is done: https://form.jotform.com/123456789012345. Put it on the Training Academy page."

**Seasons, schedules and rosters**
- "New season: Winter 2027. The new Exposure event numbers are 281000 for basketball, 281050 for girls, and 281100 for volleyball."
- "Here are the Winter 2027 rosters (spreadsheet attached). First names only."
- "Add Mia to the Monsoon team in volleyball."

**Pages and words**
- "Change the volleyball registration cost to $185."
- "Add a section to the Club Basketball page with our travel tournament list: (list)."
- "Make a new program page for Summer Camp, modelled on the Training Academy page. Details below."

**Search and sharing (what Google and Facebook show)**
- "Change the Google description for the volleyball page to: (text)."
- "Add our Instagram: https://instagram.com/…"
- "Here's our Google Analytics measurement ID: G-XXXXXXX."

## Things Claude will check or push back on

These rules protect the kids and the club, and they come from the site's rules file, so Claude follows them every time:

- **Rosters are first names only.** A last initial is fine when two teammates share a first name. Claude won't add last names, birthdays, schools or contact details for players.
- **Photos of athletes** need a signed media release. Claude will ask before adding a new photo of players.
- **The liability waiver** is legal text. Claude won't reword it unless you confirm the club approved the new wording in writing.
- **Prices and dates** are repeated back to you in Claude's summary so you can double-check them.
- **Flyers are pictures.** Claude can't change the date printed on a flyer image. When a date changes, it tells you which flyers need a new version from the designer.

Before every preview, the site runs an automatic check. If something is broken (a missing photo, a typo in a link, a form that doesn't exist, a last name in a roster), the check stops the build and the live site isn't touched. Claude will tell you what it found and fix it.

## Where things live (if you're curious)

| To change… | The file is… |
| --- | --- |
| Phone, email, address, footer, menu links | `src/_data/site.json` |
| Homepage words and program tabs | `src/_data/home.json` |
| Evaluation date and times | `src/_data/evaluations.json` |
| Coaches | `src/_data/coaches.json` |
| Slideshow photos | `src/_data/slides.json` |
| Reviews | `src/_data/reviews.json` |
| Rosters | `src/_data/rosters.json` |
| Forms, Exposure events, payment links | `src/_data/integrations.json` |
| Old Wix addresses that forward to new pages | `src/_data/redirects.json` |
| A program page | `src/programs/<page-name>.md` |

You can open these on GitHub to read them. It's fine to make a small text fix there yourself, but asking Claude is safer: it runs the check and gives you a preview first.

## Things that live outside the website

Some content is managed in other tools and shows up on the site automatically, so there's nothing to ask Claude for:

- **Game schedules, scores and standings:** Exposure Events. Updates appear on the league pages within about 5 minutes.
- **Registration and contact form questions:** Jotform. Edit the form in Jotform; the site shows the latest version.
- **Practices, evaluations, clinics and tryouts:** Google Calendar (Coach Nikki). They appear on the Schedule page within about 5 minutes. Start every event title with the division in square brackets, like `[Girls] Practice` or `[1st to 3rd grade] Jazz vs Nets`, so parents can filter by division, and put the court and place in Location.

When a new season starts in Exposure or a brand-new form is made in Jotform, its number changes, and that's when you ask Claude to update the site.
