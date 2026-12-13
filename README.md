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
| `js/main.js` | Basketball / Volleyball switch and the countdown to evaluations |
| `images/` | Hero and program photos |
| `design/tokens.json` | Design system tokens (colour, type, spacing, radius, motion) |

## Design notes

- Type: Anybody (display, width axis), Atkinson Hyperlegible Next (text), Doto (scoreboard bulbs for numbers and large CTAs). All from Google Fonts.
- Motion: Lights On (load), Letterbox (hero opens on scroll), The Stretch (headline width). All collapse to final states under `prefers-reduced-motion`.
- Turn the bulbs off by changing `sb-on` to `sb-off` on the page wrapper.

## Still to do

- Real coach names, roles and portraits (placeholders in the Coaches section)
- Volleyball photo and the Under Armour mark (placeholder boxes)
- Register links point to `#register`; connect them to the Jotform registration form
- Schedule and standings provider embeds
- Confirm the January 16, 2027 evaluation date and times with the client
- Confirm photo rights; use Factory athletes with signed media releases before launch
