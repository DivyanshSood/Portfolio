/* ===========================================================================
   IndexNow ping — runs automatically after `astro build` (npm `postbuild`).
   Notifies Bing, Yandex, Seznam, Naver (and the engines that use Bing's index:
   DuckDuckGo, Yahoo, Ecosia) the instant a production deploy ships. Google does
   NOT use IndexNow — this is purely the "everything-but-Google" channel.

   KEY must match the file served at https://www.divyanshsood.com/<KEY>.txt
   (see public/e566ac6cd12040fca466d550fa1b5cac.txt). This key was generated in
   Bing Webmaster Tools so it's bound to the verified property (clears the old
   403 UserForbiddedToAccessSite).

   Guarded so it ONLY fires on production builds (Cloudflare Pages main) — local builds and
   preview deploys are skipped. Failures never break the deploy.

   ONLY FRESH URLS (3 Dec 2026): it used to submit every sitemap URL on every
   deploy. Bing's guidance is to ping a URL when it changes; re-pinging 118
   unchanged URLs on each push trains Bing to treat the pings as noise. Now it
   submits URLs whose sitemap <lastmod> is within FRESH_DAYS of the build
   (lastmod dates are hand-maintained and honest, see src/lib/page-updated.mjs).
   Set INDEXNOW_ALL=1 in the build env for a one-off full resubmission.
   =========================================================================== */
import { readdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { DIST_ABS } from "./dist-dir.mjs";

const KEY = "e566ac6cd12040fca466d550fa1b5cac";
const HOST = "www.divyanshsood.com";
// IndexNow is a shared protocol — submitting to one participating endpoint is
// meant to fan out to the rest. In practice Bing's shared endpoint
// (api.indexnow.org) can return 403 UserForbiddedToAccessSite until the domain
// is verified for IndexNow in Bing Webmaster Tools, which would silently block
// the whole channel. So we hit Yandex directly too (it accepts today) — every
// submission is idempotent, so double-pinging is harmless.
const ENDPOINTS = [
  "https://api.indexnow.org/indexnow",
  "https://yandex.com/indexnow",
];

// Production builds only: Cloudflare Pages on the main branch. Preview and
// local builds never ping.
const isProduction = process.env.CF_PAGES === "1" && process.env.CF_PAGES_BRANCH === "main";
if (!isProduction) {
  console.log("[indexnow] skipped — not a production build");
  process.exit(0);
}

try {
  const dir = pathToFileURL(DIST_ABS + "/");
  const files = (await readdir(dir)).filter((f) => /^sitemap-\d+\.xml$/.test(f));

  const FRESH_DAYS = 3;
  const cutoff = Date.now() - FRESH_DAYS * 86400000;
  const all = process.env.INDEXNOW_ALL === "1";
  const urls = [];
  let total = 0;
  for (const f of files) {
    const xml = await readFile(new URL(f, dir), "utf8");
    for (const m of xml.matchAll(/<url>([\s\S]*?)<\/url>/g)) {
      const loc = m[1].match(/<loc>([^<]+)<\/loc>/)?.[1];
      const lastmod = m[1].match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
      if (!loc) continue;
      total++;
      if (all || !lastmod || Date.parse(lastmod) >= cutoff) urls.push(loc);
    }
  }

  if (urls.length === 0) {
    console.log(`[indexnow] none of ${total} sitemap URLs changed in the last ${FRESH_DAYS} days — nothing to submit`);
    process.exit(0);
  }
  console.log(`[indexnow] ${urls.length} of ${total} URLs ${all ? "(INDEXNOW_ALL)" : `changed in the last ${FRESH_DAYS} days`}`);

  const body = JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList: urls,
  });

  for (const endpoint of ENDPOINTS) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body,
      });
      const host = new URL(endpoint).host;
      // 200/202 = accepted. 403 from Bing usually means the domain isn't yet
      // verified for IndexNow in Bing Webmaster Tools — a one-time setup, not a
      // code bug. Log it clearly but keep going / never fail the build.
      const note = res.status === 403 ? " (verify the site for IndexNow in Bing Webmaster Tools)" : "";
      console.log(`[indexnow] ${host}: submitted ${urls.length} URLs → HTTP ${res.status}${note}`);
    } catch (err) {
      console.warn(`[indexnow] ${endpoint} ping failed (non-fatal): ${err?.message ?? err}`);
    }
  }
} catch (err) {
  // Never fail the build over a ping problem.
  console.warn(`[indexnow] ping failed (non-fatal): ${err?.message ?? err}`);
}
