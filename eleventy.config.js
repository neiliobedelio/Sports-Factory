// Eleventy build for the Sports Factory site.
//
//   src/_data/        the "database": one JSON file per table (coaches, reviews, integrations…)
//   src/programs/     one Markdown file per program page; the page is built from its front matter
//   src/_includes/    layouts, shared partials (nav, footer, SEO head) and section blocks
//   src/css, js, images, data   copied to the site as-is
//
// Build: npm run build  (validates the data first, then writes _site/)
// Local preview: npm start
import { readFileSync } from "node:fs";
import { HtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";

const site = JSON.parse(readFileSync("src/_data/site.json", "utf8"));
const md = markdownIt({ html: true, linkify: false, typographer: false });

const esc = (t) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const digits = (phone) => String(phone).replace(/\D/g, "");

// Tokens anyone can type in a text field instead of repeating contact details:
//   {phone}  {email}  {contact}  {location:tanque-verde}
// Unknown tokens are left alone so the validator can flag them.
function fill(text) {
  const c = site.contact;
  return String(text ?? "")
    .replace(/\{phone\}/g, `[${c.phone}](tel:${digits(c.phone)})`)
    .replace(/\{email\}/g, `[${c.email}](mailto:${c.email})`)
    .replace(/\{contact\}/g, c.person)
    .replace(/\{location:([a-z0-9-]+)\}/g, (m, key) => {
      const l = site.locations[key];
      return l ? `${l.name}, ${l.street}, ${[l.city, [l.state, l.zip].filter(Boolean).join(" ")].join(", ")}` : m;
    });
}

export default function (eleventyConfig) {
  // Set PATH_PREFIX=/Sports-Factory/ for the GitHub Pages preview; Netlify serves from the root.
  eleventyConfig.addPlugin(HtmlBasePlugin);

  for (const dir of ["css", "js", "images", "data"]) eleventyConfig.addPassthroughCopy(`src/${dir}`);
  eleventyConfig.addWatchTarget("src/_data/");

  eleventyConfig.addFilter("fill", fill);
  // Markdown with checkmark bullets (the site's .ticks list) unless plain: true.
  eleventyConfig.addFilter("md", (text, plain) => {
    const html = md.render(fill(text));
    return plain ? html : html.replace(/<ul>/g, '<ul class="ticks">');
  });
  eleventyConfig.addFilter("mdInline", (text) => md.renderInline(fill(text)));

  // Scoreboard "unlit" bulbs behind a value: every letter or digit becomes 8, punctuation stays.
  eleventyConfig.addFilter("ghost", (v) => String(v).replace(/[A-Za-z0-9]/g, "8"));
  eleventyConfig.addFilter("digits", digits);
  eleventyConfig.addFilter("dictKeys", (o) => Object.keys(o || {}).filter((k) => !k.startsWith("_")));
  // Clock times line up in the bulbs: " 9:00" and "10:00" take the same width.
  eleventyConfig.addFilter("padTime", (t) => String(t).padStart(5, " "));
  eleventyConfig.addFilter("absUrl", (path) => new URL(path || "/", site.url).href);
  eleventyConfig.addFilter("formUrl", (id) => (id ? `https://form.jotform.com/${id}` : ""));
  eleventyConfig.addFilter("exposureUrl", (ev) => `https://${ev.sport}.exposureevents.com/${ev.id}`);
  eleventyConfig.addFilter("tagClass", (sport) => (sport === "volleyball" ? "tsf-tag-volley" : "tsf-tag-hoops"));
  eleventyConfig.addFilter("isoDate", (d) => new Date(d).toISOString());
  eleventyConfig.addFilter("stripTags", (html) => String(html).replace(/<[^>]+>/g, "").trim());

  // Homepage headline, built letter by letter for the fade-in. A line break in the text starts a new line.
  eleventyConfig.addFilter("letterHeadline", (text) => {
    let i = 0;
    return String(text).split("\n").map((line) => {
      const words = line.split(" ").map((w) => {
        const chars = [...w].map((ch) => `<span class="ch" style="--i: ${i++}">${esc(ch)}</span>`).join("");
        i++; // the space (or line break) after the word
        return `<span class="wd">${chars}</span>`;
      });
      return words.join(" ");
    }).join("<br>");
  });

  // Look up a record by key and stop the build with a clear message if it doesn't exist.
  eleventyConfig.addFilter("lookup", function (table, key, what) {
    if (!key) return undefined;
    const row = table?.[key];
    if (!row) throw new Error(`Unknown ${what || "key"} "${key}" on ${this.page?.inputPath}`);
    return row;
  });

  // Structured data (JSON-LD) so Google understands the organization, the evaluation day and page hierarchy.
  const address = (l) => ({ "@type": "PostalAddress", streetAddress: l.street, addressLocality: l.city, addressRegion: l.state, postalCode: l.zip || undefined, addressCountry: "US" });
  eleventyConfig.addFilter("schemaOrganization", (s) => ({
    "@context": "https://schema.org",
    "@type": "SportsOrganization",
    "@id": new URL("/#organization", s.url).href,
    name: s.name,
    alternateName: s.brands,
    url: s.url,
    logo: new URL(s.logo, s.url).href,
    email: s.contact.email,
    telephone: s.contact.phone,
    sport: ["Basketball", "Volleyball"],
    address: address(s.locations[s.homeLocation]),
    sameAs: Object.values(s.social || {}).filter(Boolean),
  }));
  eleventyConfig.addFilter("schemaEvent", (ev, s) => {
    const l = s.locations[ev.location];
    return {
      "@context": "https://schema.org",
      "@type": "Event",
      name: `${s.name} evaluations`,
      startDate: ev.start,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      location: { "@type": "Place", name: l.name, address: address(l) },
      organizer: { "@id": new URL("/#organization", s.url).href },
      description: ev.intro,
    };
  });
  eleventyConfig.addFilter("schemaBreadcrumb", (title, url, s) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Programs", item: new URL("/#programs", s.url).href },
      { "@type": "ListItem", position: 2, name: title, item: new URL(url, s.url).href },
    ],
  }));
  // JSON for a <script> tag: escape "<" so text can never close the tag.
  eleventyConfig.addFilter("scriptJson", (v) => JSON.stringify(v).replace(/</g, "\\u003c"));

  // The lists js/main.js reads (window.TSF_COACHES, TSF_SLIDES, TSF_REVIEWS), in the shape it expects.
  const prefix = (process.env.PATH_PREFIX || "/").replace(/\/?$/, "/");
  const withBase = (src) => (src && src.startsWith("/") ? prefix + src.slice(1) : src || "");
  eleventyConfig.addFilter("mainJs", (rows, kind) => rows.map((r) =>
    kind === "coaches" ? { name: r.name, photo: withBase(r.photo), paras: r.bio }
    : kind === "slides" ? { src: withBase(r.src), pos: r.position, cap: r.caption, alt: r.alt }
    : { by: r.by, pre: r.before, em: r.highlight, post: r.after }));

  eleventyConfig.addCollection("programs", (api) =>
    api.getFilteredByTag("programs").sort((a, b) => (a.data.order ?? 99) - (b.data.order ?? 99)));

  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/",
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
