#!/usr/bin/env node
/* ===========================================================================
   verify-seo.mjs — checks the crawlable surface of the built site.
   Run after `npm run build`:  npm run verify:seo

   Companion to verify-llms.mjs, which covers the machine-readable files. This
   one reads the built site (dist/, or dist/client/ under Vercel) and
   public/_redirects (or vercel.json), and asserts the things a July 2026
   audit proved were worth guarding. Every check below either caught a real
   defect or would have caught one that shipped:

   1. noindex + foreign canonical. /portfolio-pdf/ shipped as a live 200
      carrying BOTH noindex and canonical→/portfolio/. Google's guidance rules
      the combination out: the canonical says "consolidate into /portfolio/",
      the noindex says "drop me", and the noindex can carry across to the
      canonical target — risking deindexation of the real portfolio page.

   2. Orphans. Every indexable page needs ≥2 inbound internal links. A page
      reachable only from the sitemap is a page Google will crawl slowly and
      rank poorly, and the site has had orphans before (the fix was the footer
      service/location columns plus RelatedPosts).

   3. Redirect shadowing a real page. A redirect whose source also
      exists as a built page silently hides that page — it can never be
      reached, and nothing in the build warns you.

   4. Redirect chains and dead ends. Every redirect destination must resolve to
      a real built page and must not itself be a redirect source. Chains bleed
      equity and burn crawl budget; a destination that 404s is worse than the
      404 the redirect was added to prevent.

   5. Sitemap lastmod coverage. 32 of 75 URLs shipped without one — including
      the homepage, every service page and every city page. lastmod is the main
      recrawl-scheduling signal for Bing and Google, so this guards the
      page-updated.mjs map from silently falling behind new pages.

   6. Generic anchor text. 19 links on the service pages said only "Read →".
      Anchor text is the strongest topical signal a page can pass, and service
      pages are among the most authoritative on the site.

   Plus the standing per-page hygiene checks (7): exactly one H1, a canonical,
   a title and meta description within sane lengths, and alt text on every
   non-decorative image; the doorway guard on location pages (8); and (9) a
   "Skip to content" link as the first focusable element, pointing at exactly
   one #main (16 Nov 2026 audit: the first Tab stop was the logo); and (10)
   town-to-town links that run both ways, with every town linked from at least
   four others (same audit: eight towns had 6 or fewer inbound links).

   Exit code is non-zero if any check fails, so this can gate a deploy.
   =========================================================================== */

import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { DIST } from "./dist-dir.mjs";
const SITE = "https://www.divyanshsood.com";

let failures = 0;
const pass = (m) => console.log(`  \x1b[32mPASS\x1b[0m  ${m}`);
const fail = (m) => {
  failures++;
  console.log(`  \x1b[31mFAIL\x1b[0m  ${m}`);
};
const warn = (m) => console.log(`  \x1b[33mWARN\x1b[0m  ${m}`);

if (!existsSync(DIST)) {
  console.error(`${DIST} not found — run \`npm run build\` first.`);
  process.exit(1);
}

/* ── Collect every built HTML page ─────────────────────────────────────────
   Keyed by URL path with a trailing slash, matching trailingSlash:"always" —
   the same form the canonicals and the sitemap use, so all three can be
   compared without normalising at every call site. */
function walk(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = join(dir, e);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (e.endsWith(".html")) out.push(p);
  }
  return out;
}

const pages = new Map();
for (const file of walk(DIST)) {
  const rel = relative(DIST, file).split(sep).join("/");
  // "index.html" → "/", "blog/x/index.html" → "/blog/x/", "404.html" → "/404.html"
  const path = rel === "index.html" ? "/" : rel.endsWith("/index.html") ? `/${rel.slice(0, -"index.html".length)}` : `/${rel}`;
  pages.set(path, readFileSync(file, "utf8"));
}
console.log(`\nRead ${pages.size} built pages from ${DIST}`);

const attr = (html, re) => html.match(re)?.[1]?.trim();
const decode = (s) =>
  s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
const isNoindex = (html) => /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
const canonicalOf = (html) => attr(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
const toPath = (u) => {
  try {
    return new URL(u, SITE).pathname;
  } catch {
    return null;
  }
};

// Indexable = a real page we expect in the index. 404 is excluded by name
// because it is served as a 404 rather than linked to.
const indexable = [...pages].filter(([p, h]) => !isNoindex(h) && p !== "/404.html");

/* ── 1. noindex must never combine with a canonical pointing elsewhere ───── */
console.log("\n1. noindex + foreign canonical (would have caught /portfolio-pdf/)");
{
  const bad = [];
  for (const [path, html] of pages) {
    if (!isNoindex(html)) continue;
    const c = canonicalOf(html);
    if (!c) continue;
    const cp = toPath(c);
    if (cp && cp !== path) bad.push(`${path} is noindex but canonicals to ${cp}`);
  }
  if (bad.length) bad.forEach(fail);
  else pass(`no page combines noindex with a canonical pointing elsewhere`);
}

/* ── 2. Every indexable page needs ≥2 inbound internal links ─────────────── */
console.log("\n2. Orphan guard (≥2 inbound internal links per indexable page)");
{
  const inbound = new Map(indexable.map(([p]) => [p, 0]));
  for (const [from, html] of pages) {
    const seen = new Set();
    for (const m of html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      let to = toPath(m[1]);
      if (!to) continue;
      if (!to.endsWith("/") && !to.includes(".")) to += "/";
      // Self-links and repeat links from the same page count once.
      if (to === from || seen.has(to)) continue;
      seen.add(to);
      if (inbound.has(to)) inbound.set(to, inbound.get(to) + 1);
    }
  }
  const orphans = [...inbound].filter(([, n]) => n < 2);
  if (orphans.length) orphans.forEach(([p, n]) => fail(`${p} has ${n} inbound internal link(s), needs 2`));
  else pass(`all ${inbound.size} indexable pages have ≥2 inbound internal links`);
}

/* ── 2b. Body-only inbound links (contextual equity) ─────────────────────── */
// Check 2 counts the header, mobile menu and footer, which appear on every
// page — so a page linked ONLY from the footer passes with ~60 "inbound
// links" that all carry the same boilerplate weight. Contextual links from
// page content are what tell Google a page matters. This strips the site
// chrome (and ignores 404.html as a source) and warns below 2. A warning, not
// a failure: /privacy/ is rightly footer-only.
console.log("\n2b. Contextual links (≥2 inbound from page content, chrome excluded)");
{
  const FOOTER_ONLY_OK = new Set(["/privacy/"]);
  const body = (html) =>
    html
      .replace(/<header\b[\s\S]*?<\/header>/gi, "")
      .replace(/<div class="menu"[\s\S]*?<\/nav>/i, "")
      .replace(/<footer\b[\s\S]*?<\/footer>/gi, "");
  const inbound = new Map(indexable.map(([p]) => [p, 0]));
  for (const [from, html] of pages) {
    if (from === "/404.html") continue;
    const seen = new Set();
    for (const m of body(html).matchAll(/<a\b[^>]*\bhref=["']([^"']+)["']/gi)) {
      let to = toPath(m[1]);
      if (!to) continue;
      if (!to.endsWith("/") && !to.includes(".")) to += "/";
      if (to === from || seen.has(to)) continue;
      seen.add(to);
      if (inbound.has(to)) inbound.set(to, inbound.get(to) + 1);
    }
  }
  const weak = [...inbound].filter(([p, n]) => n < 2 && !FOOTER_ONLY_OK.has(p));
  if (weak.length) weak.forEach(([p, n]) => warn(`${p} has ${n} contextual inbound link(s) — add links from related content`));
  else pass(`all ${inbound.size - FOOTER_ONLY_OK.size} content pages have ≥2 contextual inbound links`);
}

/* ── 2c. robots.txt: one rule group, so every named bot gets the Disallows ── */
// A crawler obeys only the most specific group naming it (RFC 9309). The
// file once gave GPTBot, Bingbot & co. their own "Allow: /" groups, which
// silently exempted them from Disallow: /api/ and the vanity redirects.
console.log("\n2c. robots.txt groups");
{
  const txt = readFileSync("public/robots.txt", "utf8");
  const lines = txt.split("\n").map((l) => l.replace(/#.*/, "").trim()).filter(Boolean);
  let groups = 0;
  let prevUA = false;
  for (const l of lines) {
    const ua = /^user-agent:/i.test(l);
    if (ua && !prevUA) groups++;
    prevUA = ua;
  }
  if (groups > 1) fail(`robots.txt has ${groups} rule groups — named bots skip the shared Disallow lines`);
  else if (!/^disallow:\s*\/api\//im.test(txt)) fail(`robots.txt no longer disallows /api/`);
  else pass(`robots.txt is a single group that disallows /api/`);
}

/* ── Redirects, shared by checks 3 and 4 ────────────────────────────────── */
// Cloudflare Pages reads public/_redirects ("source destination status" per
// line); the old Vercel setup read vercel.json. Check whichever deploys.
const REDIRECTS_FILE = existsSync("public/_redirects") ? "public/_redirects" : "vercel.json";
const redirects =
  REDIRECTS_FILE === "public/_redirects"
    ? readFileSync(REDIRECTS_FILE, "utf8")
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"))
        .map((l) => {
          const [source, destination, status] = l.split(/\s+/);
          return { source, destination, status };
        })
    : JSON.parse(readFileSync(REDIRECTS_FILE, "utf8")).redirects ?? [];
console.log(`\nRedirects read from ${REDIRECTS_FILE}: ${redirects.length}`);
const slash = (p) => (p.endsWith("/") || p.includes(".") ? p : `${p}/`);
const sources = new Set(redirects.map((r) => slash(r.source)));

/* ── 3. A redirect source must not also exist as a built page ────────────── */
console.log("\n3. No redirect shadows a real page");
{
  const bad = redirects
    .map((r) => r.source)
    .filter((s) => pages.has(slash(s)) || pages.has(s))
    .map((s) => `redirect source ${s} also exists as a built page — the page is unreachable`);
  if (bad.length) bad.forEach(fail);
  else pass(`none of the ${redirects.length} redirect sources collide with a built page`);
}

/* ── 4. Destinations resolve, and are not themselves redirect sources ────── */
console.log("\n4. Redirect destinations resolve and don't chain");
{
  const bad = [];
  // Vanity redirects that hand off to an off-site profile (/upwork, /fiverr,
  // /github, /whatsapp…) have no built page to check — and toPath() would
  // otherwise read upwork.com's pathname as if it were ours and fail it. Only
  // the origin decides: an absolute URL on a different host is out of scope.
  const isExternal = (u) => {
    try {
      return new URL(u, SITE).origin !== new URL(SITE).origin;
    } catch {
      return false;
    }
  };
  // A redirect with a `has: host` condition only fires on another host (the
  // *.vercel.app production alias forwarding to www), never on www itself, and
  // its `:path` destination is a pattern, not a page — nothing here to check.
  const hostScoped = (r) => (r.has ?? []).some((h) => h.type === "host");
  for (const r of redirects) {
    if (isExternal(r.destination) || hostScoped(r)) continue;
    const d = slash(toPath(r.destination) ?? r.destination);
    if (sources.has(d)) bad.push(`${r.source} → ${r.destination}, which is itself a redirect source (chain)`);
    else if (!pages.has(d) && !existsSync(join(DIST, d.replace(/^\//, "")))) {
      bad.push(`${r.source} → ${r.destination}, which is not a built page`);
    }
  }
  if (bad.length) bad.forEach(fail);
  else {
    const ext = redirects.filter((r) => isExternal(r.destination)).length;
    const hosts = redirects.filter((r) => !isExternal(r.destination) && hostScoped(r)).length;
    pass(`all ${redirects.length - ext - hosts} on-site redirect destinations are single-hop and resolve (${ext} off-site vanity and ${hosts} host-scoped redirects skipped)`);
  }
}

/* ── 5. Every sitemap URL carries a lastmod ──────────────────────────────── */
console.log("\n5. Sitemap lastmod coverage");
{
  const smPath = join(DIST, "sitemap-0.xml");
  if (!existsSync(smPath)) fail("sitemap-0.xml not found");
  else {
    const xml = readFileSync(smPath, "utf8");
    const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
    const missing = entries.filter((e) => !/<lastmod>/.test(e)).map((e) => e.match(/<loc>(.*?)<\/loc>/)?.[1]);
    if (missing.length) {
      missing.forEach((u) => fail(`no lastmod: ${u} — add it to PAGE_UPDATED in src/lib/page-updated.mjs`));
    } else pass(`all ${entries.length} sitemap URLs carry a lastmod`);
  }
}

/* ── 6. No internal anchor may use generic link text ─────────────────────── */
console.log("\n6. Descriptive anchor text");
{
  // "here"/"this" are the classic offenders; "read"/"read more"/"learn more"
  // are what the service pages actually shipped.
  const GENERIC = ["read", "read more", "read this", "click here", "here", "this", "learn more", "more", "link", "see more", "find out more"];
  const strip = (s) =>
    s
      .replace(/<[^>]+>/g, " ")
      .replace(/&[a-z]+;/gi, " ")
      .replace(/[→↗»›\-–—.!]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

  const bad = [];
  for (const [path, html] of pages) {
    for (const m of html.matchAll(/<a\b[^>]*\bhref=["'](\/[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const text = strip(m[2]);
      // Empty text is an icon/image link — alt text carries it, so skip.
      if (text && GENERIC.includes(text)) bad.push(`${path}: <a href="${m[1]}">${text}</a>`);
    }
  }
  if (bad.length) bad.forEach(fail);
  else pass("no internal link uses generic anchor text");
}

/* ── 7. Standing per-page hygiene ────────────────────────────────────────── */
console.log("\n7. Per-page hygiene (H1, canonical, title, description, alt text)");
{
  const problems = [];
  for (const [path, html] of indexable) {
    const h1s = [...html.matchAll(/<h1\b/gi)].length;
    if (h1s !== 1) problems.push(`${path}: ${h1s} <h1> elements, expected exactly 1`);

    if (!canonicalOf(html)) problems.push(`${path}: no <link rel="canonical">`);

    // Measured as the searcher sees it: "&amp;" is one character, not five.
    // Google cuts at about 580px, which is 55–60 characters (16 Nov 2026 audit:
    // 24 titles were over 60). Base.astro's fitTitle() drops the brand suffix first.
    const title = decode(attr(html, /<title>([\s\S]*?)<\/title>/i) ?? "");
    if (!title) problems.push(`${path}: no <title>`);
    else if (title.length > 60) warn(`${path}: title is ${title.length} chars (>60 truncates in SERPs)`);

    const desc = attr(html, /<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["']/i);
    if (!desc) problems.push(`${path}: no meta description`);
    else if (desc.length > 165) warn(`${path}: meta description is ${desc.length} chars (>165 truncates)`);

    // alt="" is valid and means "decorative" — only a missing alt is a defect.
    const noAlt = [...html.matchAll(/<img\b(?![^>]*\balt=)[^>]*>/gi)].length;
    if (noAlt) problems.push(`${path}: ${noAlt} <img> without an alt attribute`);
  }
  if (problems.length) problems.forEach(fail);
  else pass(`all ${indexable.length} indexable pages pass H1 / canonical / title / description / alt`);
}

/* ── 8. Location pages must not be name-swapped copies (doorway guard) ────── */
// Google's spam policy treats near-identical town pages as doorway pages. The
// 15 generated pages come from src/lib/locations.mjs; this fails the build if
// two location pages share a title or a lead paragraph — with the town names
// masked out first, so "X in Solan" vs "X in Una" counts as the same. (The H1
// is "Web developer in <town>" on purpose, so it is only checked for presence.)
console.log("\n8. Location pages are distinct (doorway guard)");
{
  const locs = indexable.filter(([p]) => p.startsWith("/web-developer-"));
  const text = (h) => (h ?? "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const towns = locs.map(([p]) => p.slice("/web-developer-".length, -1).replace(/-/g, " "));
  const mask = (s) => towns.reduce((acc, t) => acc.replace(new RegExp(t, "gi"), "X"), s.toLowerCase());
  const fields = {
    title: (h) => attr(h, /<title>([\s\S]*?)<\/title>/i),
    h1: (h) => text(h.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1]),
    // PageHero renders the lead as .intro, or as .ph-sub under a separate H1.
    lead: (h) => text(h.match(/<p class="(?:intro|ph-sub)[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1]),
  };
  const dupes = [];
  for (const [name, get] of Object.entries(fields)) {
    const seen = new Map();
    for (const [p, h] of locs) {
      const v = get(h);
      if (!v) {
        dupes.push(`${p}: no ${name} found`);
        continue;
      }
      const key = mask(v);
      if (name !== "h1" && seen.has(key)) dupes.push(`${p} and ${seen.get(key)} share a ${name} once town names are masked`);
      seen.set(key, p);
    }
  }
  if (dupes.length) dupes.forEach(fail);
  else pass(`all ${locs.length} location pages have their own title and lead`);
}

/* ── 9. Skip link: first focusable element, one #main target ─────────────── */
// Every page with the site header gets Base.astro's "Skip to content" link
// (WCAG 2.4.1). It must be the first thing Tab reaches, point at #main, and
// #main must exist exactly once, or the link scrolls nowhere.
console.log("\n9. Skip link (first focusable, exactly one #main)");
{
  const problems = [];
  let checked = 0;
  for (const [path, html] of pages) {
    if (!/data-header/.test(html)) continue; // print-only pages have no chrome
    checked++;
    const skips = [...html.matchAll(/<a\b[^>]*\bhref="#main"[^>]*>/gi)].length;
    if (skips !== 1) problems.push(`${path}: ${skips} skip links to #main, expected 1`);
    const mains = [...html.matchAll(/\bid="main"/g)].length;
    if (mains !== 1) problems.push(`${path}: ${mains} elements with id="main", expected 1`);
    const body = html.slice(html.search(/<body\b/i));
    const first = body.match(/<(a|button|input|select|textarea|summary)\b[^>]*>/i)?.[0] ?? "";
    if (!/\bhref="#main"/.test(first)) problems.push(`${path}: first focusable element is ${first.slice(0, 60) || "missing"}, not the skip link`);
  }
  if (problems.length) problems.forEach(fail);
  else pass(`all ${checked} pages open with a skip link to their one #main`);
}

/* ── 10. Town pages link each other both ways, ≥4 inbound each ───────────── */
// The "Also serving" block (NearbyAreas, fed by `near` in src/lib/locations.mjs)
// is the only place most towns link each other. One-way lists left Kullu,
// Nahan and the Punjab towns with a handful of inbound links while Kangra had
// dozens. Rule: if A lists B, B lists A, and every town is listed by ≥4 others.
console.log("\n10. Town links are reciprocal (≥4 other towns link each one)");
{
  const MIN = 4;
  const HUB = "/web-developer-himachal-pradesh/";
  const towns = indexable.map(([p]) => p).filter((p) => p.startsWith("/web-developer-") && p !== HUB);
  const out = new Map();
  for (const t of towns) {
    const nav = pages.get(t).match(/<nav\b[^>]*aria-label="Other areas I serve"[^>]*>([\s\S]*?)<\/nav>/i)?.[1] ?? "";
    out.set(t, new Set([...nav.matchAll(/href="([^"]+)"/g)].map((m) => toPath(m[1])).filter((p) => p !== HUB && p !== t)));
  }
  const problems = [];
  for (const [t, links] of out) {
    if (!links.size) problems.push(`${t}: no "Also serving" town links found`);
    for (const to of links) {
      if (!out.has(to)) problems.push(`${t} links ${to}, which is not a town page`);
      else if (!out.get(to).has(t)) problems.push(`${t} lists ${to}, but ${to} doesn't list it back`);
    }
    const inbound = [...out].filter(([, l]) => l.has(t)).length;
    if (inbound < MIN) problems.push(`${t} is listed by ${inbound} other town(s), needs ${MIN}`);
  }
  if (problems.length) problems.forEach(fail);
  else pass(`all ${towns.length} town pages link each other both ways, each listed by ≥${MIN} others`);
}

/* ── Summary ─────────────────────────────────────────────────────────────── */
console.log("");
if (failures) {
  console.log(`\x1b[31m${failures} check(s) failed.\x1b[0m\n`);
  process.exit(1);
}
console.log("\x1b[32mAll SEO checks passed.\x1b[0m\n");
