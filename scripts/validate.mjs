// Checks the site's content before every build (npm run build, npm start, Netlify deploys).
// It catches the mistakes that would otherwise break a page or quietly ship wrong:
// broken JSON/YAML, missing images, keys that point at nothing (a form, an Exposure event, a roster),
// unknown section types, roster names that are more than a first name, and SEO text that is missing.
//
// Errors stop the build (Netlify keeps the last good version live). Warnings are printed but don't stop it.
// Run on its own: npm run validate
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import * as yaml from "js-yaml";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src");
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);

// ---- Load the tables -------------------------------------------------------------------------
function loadJson(name) {
  const file = join(SRC, "_data", name);
  const text = readFileSync(file, "utf8");
  try {
    return JSON.parse(text);
  } catch (e) {
    const pos = Number((e.message.match(/position (\d+)/) || [])[1]);
    const line = Number.isFinite(pos) ? text.slice(0, pos).split("\n").length : "?";
    err(`src/_data/${name}`, `is not valid JSON near line ${line} (${e.message}). Check for a missing comma or quote.`);
    return null;
  }
}
const dataFiles = readdirSync(join(SRC, "_data")).filter((f) => f.endsWith(".json"));
const db = Object.fromEntries(dataFiles.map((f) => [f.replace(/\.json$/, ""), loadJson(f)]));
const { site, integrations, coaches, slides, reviews, evaluations, rosters, redirects, home } = db;

// ---- Load the program pages -----------------------------------------------------------------
const progDir = join(SRC, "programs");
const programs = readdirSync(progDir).filter((f) => f.endsWith(".md")).map((f) => {
  const text = readFileSync(join(progDir, f), "utf8");
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  let data = {};
  if (!m) err(`src/programs/${f}`, "has no front matter (the block between the --- lines).");
  else {
    try { data = yaml.load(m[1]) || {}; }
    catch (e) { data = null; err(`src/programs/${f}`, `front matter is not valid YAML: ${e.reason} at line ${e.mark?.line + 2}. Check indentation and quotes (text with a colon needs quotes).`); }
  }
  return { file: `src/programs/${f}`, slug: f.replace(/\.md$/, ""), data };
});
const programUrls = new Set(["/", "/schedule/", ...programs.map((p) => `/${p.slug}/`)]);

// ---- Generic checks --------------------------------------------------------------------------
const SPORTS = ["basketball", "volleyball"];
const TOKENS = /\{(phone|email|contact|location:([a-z0-9-]+))\}/g;

// Every "/images/..." anywhere must exist; every object with an image src should have alt text.
function walk(value, where, path = "") {
  if (typeof value === "string") {
    if (value.startsWith("/images/") && !existsSync(join(SRC, value))) err(where, `${path} points at ${value}, which isn't in src/images/.`);
    for (const t of value.matchAll(/\{[a-z][a-z0-9:-]*\}/g)) {
      const known = t[0].match(/^\{(phone|email|contact|location:([a-z0-9-]+))\}$/);
      if (!known) warn(where, `${path} has ${t[0]}, which isn't a known token ({phone}, {email}, {contact}, {location:key}).`);
      else if (known[2] && site && !site.locations?.[known[2]]) err(where, `${path} uses ${t[0]}, but there's no location "${known[2]}" in site.json.`);
    }
  } else if (Array.isArray(value)) value.forEach((v, i) => walk(v, where, `${path}[${i}]`));
  else if (value && typeof value === "object") {
    if (typeof value.src === "string" && value.src && "alt" in value && !String(value.alt).trim())
      warn(where, `${path} has an image with empty alt text (describe the picture for screen readers and Google).`);
    for (const [k, v] of Object.entries(value)) walk(v, where, path ? `${path}.${k}` : k);
  }
}
for (const [name, table] of Object.entries(db)) if (table) walk(table, `src/_data/${name}.json`);
for (const p of programs) if (p.data) walk(p.data, p.file);

const need = (obj, keys, where) => keys.forEach((k) => {
  const v = k.split(".").reduce((o, part) => o?.[part], obj);
  if (v === undefined || v === null || v === "") err(where, `"${k}" is missing.`);
});
const seoCheck = (seo, where) => {
  if (!seo?.title) err(where, "seo.title is missing (the page title in Google and browser tabs).");
  else if (seo.title.length > 65) warn(where, `seo.title is ${seo.title.length} characters; Google cuts titles around 60.`);
  if (!seo?.description) err(where, "seo.description is missing (the summary under the title in Google).");
  else if (seo.description.length < 70 || seo.description.length > 170) warn(where, `seo.description is ${seo.description.length} characters; aim for 70 to 160.`);
};

// ---- Table-specific checks -------------------------------------------------------------------
if (site) {
  need(site, ["name", "url", "contact.phone", "contact.email", "homeLocation"], "site.json");
  if (!site.locations?.[site.homeLocation]) err("site.json", `homeLocation "${site.homeLocation}" isn't in locations.`);
  if (site.url && !/^https:\/\//.test(site.url)) err("site.json", "url must start with https://");
}

const ev = integrations?.exposure?.events || {};
const forms = integrations?.jotform?.forms || {};
const pays = integrations?.payments?.links || {};
if (integrations) {
  const ids = new Set();
  for (const [k, e] of Object.entries(ev)) {
    if (!Number.isInteger(e.id)) err("integrations.json", `exposure event "${k}" needs a numeric id.`);
    if (ids.has(e.id)) err("integrations.json", `exposure id ${e.id} is listed twice.`);
    ids.add(e.id);
    if (!SPORTS.includes(e.sport)) err("integrations.json", `exposure event "${k}" sport must be basketball or volleyball.`);
  }
  for (const [k, f] of Object.entries(forms)) {
    if (f.id && !/^\d{10,20}$/.test(f.id)) err("integrations.json", `Jotform "${k}" id should be the number at the end of the form address (form.jotform.com/<id>).`);
    if (!f.id) warn("integrations.json", `Jotform "${k}" has no id yet; its buttons and embeds show a placeholder.`);
  }
  for (const [k, p] of Object.entries(pays)) {
    if (!/^https:\/\//.test(p.url || "")) err("integrations.json", `payment link "${k}" needs an https:// url.`);
    if (/sportsfactory\.info/.test(p.url || "")) warn("integrations.json", `payment link "${k}" still goes to the old Wix site.`);
  }
}

const cals = integrations?.googleCalendar?.calendars || {};
if (integrations) for (const [k, c] of Object.entries(cals)) {
  if (!SPORTS.includes(c.sport)) err("integrations.json", `Google calendar "${k}" sport must be basketball or volleyball.`);
  if (!c.id) warn("integrations.json", `Google calendar "${k}" has no id yet; previews show sample events and the live site shows a "contact us" message.`);
  else if (!/^[^\s@]+@(group\.calendar\.google\.com|gmail\.com|[a-z0-9.-]+)$/i.test(c.id)) err("integrations.json", `Google calendar "${k}" id should look like abc123@group.calendar.google.com.`);
}

const formRef = (key, where) => key && !forms[key] && err(where, `form "${key}" isn't in integrations.json (jotform.forms).`);
const payRef = (key, where) => key && !pays[key] && err(where, `payment "${key}" isn't in integrations.json (payments.links).`);
const linkRef = (href, where) => {
  if (!href || /^(https?:|mailto:|tel:|#)/.test(href)) return;
  const path = href.split("#")[0] || "/";
  if (!programUrls.has(path)) err(where, `link "${href}" doesn't match a page on the site.`);
};
const buttonRef = (b, where) => {
  if (!b) return;
  if (!b.label) err(where, "a button has no label.");
  if ([b.href, b.form, b.payment].filter(Boolean).length !== 1) err(where, `button "${b.label}" needs exactly one of href, form or payment.`);
  formRef(b.form, where); payRef(b.payment, where); linkRef(b.href, where);
};
// Markdown links inside text fields.
const mdLinks = (text, where) => { for (const m of String(text || "").matchAll(/\]\(([^)]+)\)/g)) linkRef(m[1], where); };

// Program pages and their sections.
const BLOCKS = new Set(readdirSync(join(SRC, "_includes", "blocks")).map((f) => f.replace(/\.njk$/, "")));
const orders = new Map();
for (const { file, slug, data } of programs) {
  if (!data) continue; // already reported as invalid YAML
  need(data, ["title", "order", "sport", "menu.sub", "menu.badge", "hero.photo", "hero.lede", "hero.primary"], file);
  seoCheck(data.seo, file);
  if (data.sport && !SPORTS.includes(data.sport)) err(file, "sport must be basketball or volleyball.");
  if (orders.has(data.order)) warn(file, `order ${data.order} is also used by ${orders.get(data.order)}; menu order between them is unpredictable.`);
  orders.set(data.order, file);
  buttonRef(data.hero?.primary, file); buttonRef(data.hero?.secondary, file);
  (data.sections || []).forEach((s, i) => {
    const where = `${file} sections[${i}] (${s.type})`;
    if (!BLOCKS.has(s.type)) return err(where, `unknown section type. Available: ${[...BLOCKS].sort().join(", ")}.`);
    if (s.type.startsWith("exposure-") && !ev[s.event]) err(where, `event "${s.event}" isn't in integrations.json (exposure.events).`);
    if (s.type === "calendar") (s.calendars || []).forEach((k) => { if (!cals[k]) err(where, `calendar "${k}" isn't in integrations.json (googleCalendar.calendars).`); });
    if (s.type === "rosters" && !rosters?.programs?.[s.roster]) err(where, `roster "${s.roster}" isn't in rosters.json.`);
    if (s.type === "registration") {
      formRef(s.form?.key, where);
      if (s.waiver && !existsSync(join(SRC, "_includes", "legal", `${s.waiver}.html`))) err(where, `waiver "${s.waiver}" isn't in src/_includes/legal/.`);
    }
    buttonRef(s.button, where);
    (s.plans || []).forEach((p) => buttonRef(p.button, where));
    for (const field of ["body", "text", "note", "intro", "lead"]) mdLinks(s[field], where);
  });
  if (!(data.sections || []).length) warn(file, "has no sections.");
  void slug;
}

if (coaches) (coaches.coaches || []).forEach((c, i) => {
  const where = `coaches.json coaches[${i}] (${c.name || "no name"})`;
  need(c, ["name", "summary"], where);
  if (!Array.isArray(c.bio) || !c.bio.length) err(where, "bio needs at least one paragraph.");
  if (!c.photo) warn(where, "has no photo yet (the card shows a placeholder).");
});
if (slides) (slides.slides || []).forEach((s, i) => need(s, ["src", "alt", "caption"], `slides.json slides[${i}]`));
if (reviews) (reviews.reviews || []).forEach((r, i) => need(r, ["by", "before", "highlight"], `reviews.json reviews[${i}]`));

if (evaluations) {
  need(evaluations, ["start", "shortDate", "longDate", "location"], "evaluations.json");
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?[+-]\d\d:\d\d$/.test(evaluations.start || "")) err("evaluations.json", 'start must look like "2027-01-16T09:00:00-07:00" (Arizona is -07:00 all year).');
  else if (new Date(evaluations.start) < new Date()) warn("evaluations.json", "start is in the past; the countdown shows 0.");
  if (site && !site.locations?.[evaluations.location]) err("evaluations.json", `location "${evaluations.location}" isn't in site.json.`);
  (evaluations.sessions || []).forEach((s, i) => {
    if (!/^\d{1,2}:\d\d$/.test(s.time || "")) err(`evaluations.json sessions[${i}]`, 'time must look like "9:00" (put AM or PM in ampm).');
    if (!SPORTS.includes(s.sport)) err(`evaluations.json sessions[${i}]`, "sport must be basketball or volleyball.");
  });
}

// Kids' privacy: rosters are first names only, with a last initial only to tell two players apart.
if (rosters) for (const [prog, divs] of Object.entries(rosters.programs || {})) {
  if (!programs.some((p) => p.slug === prog)) warn("rosters.json", `"${prog}" doesn't match a program page.`);
  for (const d of divs) for (const t of d.teams || []) for (const name of t.players || []) {
    if (!/^[\p{L}'-]+( [\p{L}]\.)?$/u.test(String(name).trim()))
      err(`rosters.json ${prog} / ${t.name}`, `"${name}" must be a first name only (a last initial like "Micah S." is OK). No last names on the site.`);
  }
}

if (redirects) {
  const froms = new Set();
  for (const r of redirects.redirects || []) {
    if (!r.from?.startsWith("/")) err("redirects.json", `"from" must start with / (${r.from}).`);
    if (froms.has(r.from)) err("redirects.json", `${r.from} is listed twice.`);
    froms.add(r.from);
    if (programUrls.has(r.from)) err("redirects.json", `${r.from} is a live page; redirecting it would hide the page.`);
    linkRef(r.to, "redirects.json");
  }
}

if (home) {
  seoCheck(home.seo, "home.json");
  const keys = new Set((home.programs?.tabs || []).map((t) => t.key));
  (home.leagues?.items || []).forEach((l) => { if (!keys.has(l.tab)) err("home.json leagues", `"${l.name}" opens tab "${l.tab}", which doesn't exist.`); });
  (home.programs?.tabs || []).forEach((t) => {
    const where = `home.json programs.tabs (${t.key})`;
    linkRef(t.details, where); linkRef(t.register, where); mdLinks(t.note, where);
    if (!t.photo && !(t.flyers || []).length) warn(where, "has no flyers or photo.");
  });
  buttonRef(home.hero?.primary, "home.json hero"); buttonRef(home.hero?.secondary, "home.json hero");
}

// ---- Report ----------------------------------------------------------------------------------
for (const w of warnings) console.warn(`  warning  ${w}`);
for (const e of errors) console.error(`  ERROR    ${e}`);
if (errors.length) {
  console.error(`\nContent check failed: ${errors.length} error(s). Fix them and build again. Nothing was published.`);
  process.exit(1);
}
console.log(`Content check passed (${programs.length} program pages, ${Object.keys(db).length} data files${warnings.length ? `, ${warnings.length} warning(s)` : ""}).`);
