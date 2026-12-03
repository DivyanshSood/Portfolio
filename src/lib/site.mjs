/* ===========================================================================
   Central site config — booking + founder assets. Both are live and used
   everywhere via imports. FOUNDER_PHOTO may be set to "" — a styled "DS"
   monogram placeholder renders instead; nothing breaks.
   =========================================================================== */

/* Canonical origin — the SINGLE source for absolute URLs (canonicals, JSON-LD
   @id graph, OG tags, sitemap). Must match `site` in astro.config.mjs and stay
   www + https: the bare host 301s to www (a Cloudflare redirect rule), so an @id built from the
   wrong form silently splits the entity graph across two origins.
   src/lib/blog.mjs and src/lib/projects/data.mjs re-export this one. */
export const SITE = "https://www.divyanshsood.com";

/* Booking, WhatsApp and email links live in ./contact-links.mjs (a separate
   file so the contact-form script can import them without this module). */
export { CALENDLY_URL, WHATSAPP_URL, CONTACT_EMAIL } from "./contact-links.mjs";

/* The studio phone — the same number as WhatsApp, the Business Profile and
   the JSON-LD `telephone`. PHONE_TEL is the click-to-call href: every page
   carries one, because a visitor from a "near me" search who wants to ring
   should not have to copy a number out of a WhatsApp link. A tap is counted
   as a lead by the delegated tracker in BaseScripts.astro (phone_click →
   generate_lead + the Ads conversion). */
export const PHONE_DISPLAY = "+91 98160 91875";
export const PHONE_TEL = "tel:+919816091875";

// Founder photos, self-hosted in /public/images as pre-optimised WebP (hero
// 1600w ~43KB, about 1200w ~45KB) with neutral filenames — the public URL is
// part of the page, so it must not leak asset provenance. FOUNDER_PHOTO is the
// hero portrait (direct gaze); FOUNDER_PHOTO_ABOUT is the editorial
// three-quarter shot used on /about.
export const FOUNDER_PHOTO = "/images/divyansh-portrait.webp";
export const FOUNDER_PHOTO_ABOUT = "/images/divyansh-portrait-about.webp";
export const FOUNDER_PHOTO_ALT =
  "Divyansh Sood — founder, Divyansh Sood® Studio, Himachal Pradesh, India";

// Whether a real photo has been supplied (drives the monogram fallback).
export const HAS_FOUNDER_PHOTO = FOUNDER_PHOTO.trim().length > 0;

/* ---------------------------------------------------------------------------
   Google Business Profile reviews — real share link supplied by the client.
   Used as a "Read my Google reviews" proof link across the site.
--------------------------------------------------------------------------- */
export const GOOGLE_REVIEWS_URL = "https://share.google/x2v3pvXR9RIjYF1z0";

/* The studio's own Google rating, shown as linked TEXT with its as-of date
   ("5.0★ · 21 Google reviews ↗") beside the homepage hero CTA and in the
   /testimonials/ header (components/brand/GoogleRating.astro). Owner decision
   2026-11-16, reversing the 13 Nov "no numbers" rule for the studio's own
   rating only; clients' ratings stay off the site.

   NO AggregateRating (or reviewRating) markup, ever: Google forbids marking up
   ratings collected on another site, and a business's ratings of itself are
   self-serving. Text only.

   This constant is the fallback. With GOOGLE_PLACES_API_KEY set, the build
   reads `rating` + `userRatingCount` from the Places API instead and dates
   them the build day (src/lib/google-reviews.mjs → getGoogleRating()). Without
   a key, update value, count AND asOf here by hand from the Business Profile,
   and the matching lines in public/llms.txt + public/llms-full.txt.
   Read from the Business Profile on 2026-11-16: 5.0 from 21 reviews. */
export const GBP_RATING = {
  value: 5.0,
  count: 21,
  asOf: "2026-11-16",
  url: GOOGLE_REVIEWS_URL,
};

/* ---------------------------------------------------------------------------
   Google Business Profile / Maps. GOOGLE_MAPS_URL is the shareable place link
   used for visible "find me on Maps" links. GBP_CID is the listing's Customer
   ID; GOOGLE_MAPS_CID_URL is the canonical cid-based map URL used in structured
   data (hasMap + sameAs) so search engines tie the site to the real listing.
--------------------------------------------------------------------------- */
export const GOOGLE_MAPS_URL = "https://maps.app.goo.gl/ACwV9EfEteWVoTD49";
const GBP_CID = "6503761533006416527";
export const GOOGLE_MAPS_CID_URL = `https://www.google.com/maps?cid=${GBP_CID}`;

/* Places API place ID for the same listing — what src/lib/google-reviews.mjs
   asks for at build time. Leave "" until known: with GOOGLE_PLACES_API_KEY set,
   the first build resolves it by text search and prints it — paste it here so
   later builds skip the lookup (and can't latch onto a different listing). */
export const GBP_PLACE_ID = "";
export const GBP_SEARCH_QUERY = "Divyansh Sood Web Developer, Pushp Vihar Colony, Kangra, Himachal Pradesh";

/* ---------------------------------------------------------------------------
   Google Knowledge Graph MID for the business entity — the stable identifier
   behind the knowledge panel that Google shows for "Divyansh Sood Web
   Developer". All three share.google tokens the owner has handed over
   (x2v3pvXR9RIjYF1z0 in GOOGLE_REVIEWS_URL above, M7xIpivlCgdxBSKZy, and
   dj4F3OwaltFtuvBIS, checked September 2026) resolve to the same panel: google.com/search?kgmid=/g/11z9n1tjmg. The MID is
   recorded here because it outlives those tokens, which are opaque redirects
   Google can retire at any time.

   Deliberately NOT added to `sameAs`: a sameAs URL is meant to be a fetchable
   profile page, and google.com/search is Disallow-ed in Google's own
   robots.txt — pointing an identity claim at a URL no crawler may fetch is a
   dead end. It goes in `identifier` on the Studio node instead (entity.mjs),
   which is where a stated-not-fetched ID belongs.
--------------------------------------------------------------------------- */
export const GOOGLE_KG_MID = "/g/11z9n1tjmg";

/* ---------------------------------------------------------------------------
   The studio's postal address — the SINGLE source for every PostalAddress in
   JSON-LD (the homepage LocalBusiness node and the article publisher node).
   It must match the Google Business Profile and the JustDial listing character
   for character, or the three read as different businesses. Street and
   locality are as published on the JustDial listing (Pushp Vihar Colony,
   Kangra). postalCode 176001 was confirmed against the Business Profile on
   2026-11-07 (the listing reads "Pushp Vihar Colony, Kangra, Himachal Pradesh
   176001").
--------------------------------------------------------------------------- */
export const STUDIO_ADDRESS = {
  "@type": "PostalAddress",
  streetAddress: "Pushp Vihar Colony",
  addressLocality: "Kangra",
  addressRegion: "Himachal Pradesh",
  postalCode: "176001",
  addressCountry: "IN",
};

/* The year the studio's project count starts from: "20+ projects shipped
   since 2025", footer "EST.", schema foundingDate, press kit "Since".
   Owner decision 2026-11-22, from the timeline on /about/: coding since 2019,
   POSTOR SHOP 2023, GoDaddy 2024–2025, own builds 2025, freelancing 2026.
   It was 2022 until then; that year contradicted the confirmed timeline.
   public/llms.txt and llms-full.txt repeat it by hand. */
export const FOUNDED_YEAR = 2025;

/* The Business Profile pin's coordinates, read from the listing's Maps URL
   (@32.1008606,76.2763829) on 2026-11-07. Used as `geo` on the homepage
   LocalBusiness node so the site and the listing name the same point. If the
   pin is ever moved in the Business Profile, update these to match. */
export const STUDIO_GEO = {
  "@type": "GeoCoordinates",
  latitude: 32.1008606,
  longitude: 76.2763829,
};

/* The Business Profile's name, character for character (confirmed by the
   owner 2026-11-13). The site's brand stays "Divyansh Sood® Studio"; this goes
   in `alternateName` so the site and the listing read as one business. */
export const GBP_NAME = "Divyansh Sood Web Developer";

/* Opening hours live in ./hours.mjs (a separate file so browser scripts can
   import them without pulling this whole module into their bundle). */
export { STUDIO_HOURS } from "./hours.mjs";

/* Towns on the Business Profile's service-area list that have no page of
   their own on this site (the rest are in src/lib/locations.mjs). Added to the
   homepage areaServed so the schema and the listing name the same places. */
export const GBP_EXTRA_AREAS = [
  { name: "Baijnath", region: "Himachal Pradesh" },
  { name: "Nurpur", region: "Himachal Pradesh" },
  { name: "Jawalamukhi", region: "Himachal Pradesh" },
  { name: "Sahibzada Ajit Singh Nagar (Mohali)", region: "Punjab" },
];

/* ---------------------------------------------------------------------------
   Starting prices, in rupees — the SINGLE source for every price in page copy
   and FAQ answers. Published by owner decision (2026-10-01), reversing the
   2026-07-28 decision to publish none. They are starting points, not fixed
   prices: every project still gets a fixed quote in writing after one call.
   public/llms.txt and public/llms-full.txt are static and repeat these figures
   by hand — change them there too. No Offer/PriceSpecification node in JSON-LD
   yet: a "from" price marked up as a fixed offer would overstate it.
--------------------------------------------------------------------------- */
export const STARTING_PRICES = {
  basic: 10000,
  hotel: 15000,
  travel: 15000,
  school: 25000,
  store: 25000,
};

/** ₹10,000-style formatting, Indian digit grouping. */
export const inr = (n) => `₹${n.toLocaleString("en-IN")}`;

/* ---------------------------------------------------------------------------
   Verified public profiles — the SINGLE source for schema `sameAs` (Person +
   Studio) via SAME_AS below. Only list URLs that actually resolve to this
   person/studio: `sameAs` is an identity claim, and pointing it at a
   non-existent or wrong profile weakens the entity graph instead of building
   it. That's why the not-yet-created profiles are commented out, not guessed.

   To activate a profile: create it, set its "website" field to point back to
   https://www.divyanshsood.com/, then (1) uncomment its line here with the real
   handle, and (2) mirror the URL into public/llms.txt `## Contact`. Schema
   `sameAs`, the head `rel="me"` links, the footer socials column and the
   fullscreen-menu links all derive from this array — llms.txt is the only file
   that still needs a manual edit.

   URLs here are the CANONICAL profile form: no `?mp_source=`/`?utm_` tracking
   params, because sameAs is an identity claim and a tracked URL is a different
   string to a parser. The marketplace vanity redirects in vercel.json
   (/upwork, /fiverr, /freelancer, /linkedin, /github) point at these same URLs.
--------------------------------------------------------------------------- */
export const SOCIAL_PROFILES = [
  { name: "GitHub", url: "https://github.com/DivyanshSood" },
  { name: "LinkedIn", url: "https://www.linkedin.com/in/divyanshsood/" },
  { name: "Upwork", url: "https://www.upwork.com/freelancers/~016c567f0fc1a21f68" },
  // Seller username `divyansh_sood`, taken from the owner's Fiverr dashboard
  // URL. This is the public profile form — NOT /sellers/<user>/edit (a
  // logged-in-only dashboard page) and not the fiverr.com/s/… share token,
  // which is an opaque redirect that Fiverr can retire.
  { name: "Fiverr", url: "https://www.fiverr.com/divyansh_sood" },
  { name: "Freelancer", url: "https://www.freelancer.com/u/sooddivyansh007" },
  // The Kangra listing behind the owner's jsdl.in/DT-99D82ZYCG6Q share link,
  // stored as its canonical URL (share links are opaque redirects; the
  // `?via=` tracking param is dropped for the same reason as above).
  { name: "JustDial", url: "https://www.justdial.com/Kangra/Divyansh-Sood-Web-Developer-Pushp-Vihar-Colony/9999P1892-1892-260530045850-D7V7_BZDET" },
  // ↓ Uncomment each once the profile is live and its website field links back here:
  // { name: "dev.to", url: "https://dev.to/<handle>" },
  // { name: "Hashnode", url: "https://hashnode.com/@<handle>" },
  // { name: "Behance", url: "https://www.behance.net/<handle>" },
  // { name: "Dribbble", url: "https://dribbble.com/<handle>" },
  // { name: "X", url: "https://x.com/<handle>" },
  // { name: "Product Hunt", url: "https://www.producthunt.com/@<handle>" },
  // { name: "Wikidata", url: "https://www.wikidata.org/wiki/<Qid>" },
];

// URL list consumed directly by JSON-LD `sameAs` on the Person and Studio nodes.
export const SAME_AS = SOCIAL_PROFILES.map((p) => p.url);
