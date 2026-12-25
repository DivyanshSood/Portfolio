/* ===========================================================================
   TOOLS — the single list of free tools under /tools/<slug>/.

   Read by the /tools/ hub (cards + ItemList), the "Related free tools" block
   on every tool page (src/components/brand/RelatedTools.astro), the sitemap
   lastmod map (page-updated.mjs) and the OG card generator. Adding a tool =
   a page in src/pages/tools/ + an entry here + a line in both llms*.txt.

   `updated` follows the same rule as page-updated.mjs: the day the tool's
   visible copy last changed materially, as a literal.
   `related` lists 3 sibling slugs — it's also what keeps every tool page
   above verify-seo's two-inbound-links floor.
   =========================================================================== */

export const TOOL_GROUPS = [
  { id: "plan", title: "Planning a website", note: "Budget, compare, launch" },
  { id: "local", title: "Hotels, homestays, taxi & travel", note: "Bookings, payments, reviews" },
  { id: "seo", title: "Google, local SEO & AI search", note: "Snippets, schema, GEO" },
  { id: "dev", title: "Developers & site owners", note: "Tags, files, images, audits" },
];

export const TOOLS = [
  // ---- Planning a website ----
  { slug: "website-cost-calculator", group: "plan", name: "Website cost calculator", tag: "Pricing · India", short: "Published starting prices, typical timelines and what adds scope, then a brief for a fixed quote.", related: ["website-running-cost-calculator", "lighthouse-report-explainer", "whatsapp-link-generator"], updated: "2026-11-22" },
  { slug: "website-running-cost-calculator", group: "plan", name: "Website running-cost calculator", tag: "Budget · Yearly", short: "Domain, hosting, email and add-ons over one and three years, against a monthly builder plan.", related: ["website-cost-calculator", "lighthouse-report-explainer", "utm-link-builder"], updated: "2026-12-03" },

  // ---- Hotels, homestays, taxi & travel ----
  { slug: "whatsapp-link-generator", group: "local", name: "WhatsApp link generator", tag: "WhatsApp · QR", short: "A wa.me link with a pre-filled booking message, a QR code and a button for your website.", related: ["google-maps-directions-link-generator", "upi-qr-code-generator", "tour-itinerary-maker"], updated: "2026-11-22" },
  { slug: "upi-qr-code-generator", group: "local", name: "UPI QR code generator", tag: "Payments · Print", short: "A UPI payment QR for any UPI ID, with an optional fixed amount, and a printable counter card.", related: ["vcard-qr-code-generator", "whatsapp-link-generator", "taxi-fare-chart-maker"], updated: "2026-11-22" },
  { slug: "vcard-qr-code-generator", group: "local", name: "Contact card (vCard) QR", tag: "Contacts · QR", short: "A QR code that saves your name, phone, WhatsApp, email and address to a guest’s contacts.", related: ["whatsapp-link-generator", "upi-qr-code-generator", "google-maps-directions-link-generator"], updated: "2026-11-22" },
  { slug: "taxi-fare-chart-maker", group: "local", name: "Taxi fare chart maker", tag: "Taxi · Fares", short: "Per-km rates, minimum km, driver allowance and tolls into a clean fare chart for your site or WhatsApp.", related: ["tour-itinerary-maker", "whatsapp-link-generator", "google-maps-directions-link-generator"], updated: "2026-11-22" },
  { slug: "tour-itinerary-maker", group: "local", name: "Tour itinerary maker", tag: "Travel · PDF", short: "A day-by-day trip plan with stays, vehicle and inclusions, as a printable PDF and WhatsApp text.", related: ["taxi-fare-chart-maker", "whatsapp-link-generator", "google-maps-directions-link-generator"], updated: "2026-11-22" },
  { slug: "google-maps-directions-link-generator", group: "local", name: "Google Maps directions link", tag: "Maps · Links", short: "A “Get directions” link and button for your place, ready for booking confirmations.", related: ["whatsapp-link-generator", "vcard-qr-code-generator", "local-business-schema-generator"], updated: "2026-11-22" },

  // ---- Google, local SEO & AI search ----
  { slug: "serp-snippet-preview", group: "seo", name: "SERP snippet preview", tag: "SEO · Snippets", short: "Your title and meta description on desktop and mobile, measured in pixels, with fixes.", related: ["faq-schema-generator", "utm-link-builder", "website-cost-calculator"], updated: "2026-11-22" },
  { slug: "local-business-schema-generator", group: "seo", name: "Local business schema generator", tag: "Schema · JSON-LD", short: "JSON-LD for a hotel, homestay, travel agency, school or any local business.", related: ["faq-schema-generator", "google-business-profile-description-checker", "ai-crawler-robots-txt-generator"], updated: "2026-11-22" },
  { slug: "faq-schema-generator", group: "seo", name: "FAQ schema generator", tag: "Schema · FAQ", short: "Question-and-answer pairs into valid FAQPage JSON-LD, with an honest note on what Google shows.", related: ["local-business-schema-generator", "serp-snippet-preview", "ai-crawler-robots-txt-generator"], updated: "2026-12-03" },
  { slug: "google-business-profile-description-checker", group: "seo", name: "Business Profile description checker", tag: "Local SEO · GBP", short: "Write your Google Business Profile description within 750 characters, with checks for what gets rejected.", related: ["local-business-schema-generator", "google-maps-directions-link-generator", "serp-snippet-preview"], updated: "2026-11-22" },
  { slug: "ai-crawler-robots-txt-generator", group: "seo", name: "AI crawler robots.txt generator & tester", tag: "GEO · robots.txt", short: "Choose which AI crawlers may read your site, get the robots.txt, then test any URL against Googlebot or GPTBot.", related: ["local-business-schema-generator", "faq-schema-generator", "serp-snippet-preview"], updated: "2026-12-03" },
  { slug: "utm-link-builder", group: "seo", name: "UTM link builder", tag: "Analytics · GA4", short: "Campaign links with UTM tags for posters, WhatsApp, Instagram and ads, so GA4 shows what worked.", related: ["whatsapp-link-generator", "serp-snippet-preview", "website-running-cost-calculator"], updated: "2026-11-22" },

  // ---- Developers & site owners ----
  { slug: "favicon-generator", group: "dev", name: "Favicon generator", tag: "Icons · Manifest", short: "Every favicon size, an .ico, the web app manifest and the head tags, from one image or a letter.", related: ["image-compressor", "lighthouse-report-explainer", "serp-snippet-preview"], updated: "2026-11-22" },
  { slug: "image-compressor", group: "dev", name: "Image compressor (WebP/AVIF)", tag: "Images · Speed", short: "Resize and convert photos to WebP or AVIF in your browser, in batches, with before-and-after sizes.", related: ["favicon-generator", "lighthouse-report-explainer", "website-running-cost-calculator"], updated: "2026-11-22" },
  { slug: "lighthouse-report-explainer", group: "dev", name: "Lighthouse report explainer", tag: "Speed · Audits", short: "Drop a Lighthouse JSON report and get the scores and the biggest fixes in plain English.", related: ["image-compressor", "favicon-generator", "website-cost-calculator"], updated: "2026-12-03" },
];

export const TOOL_BY_SLUG = Object.fromEntries(TOOLS.map((t) => [t.slug, t]));
export const toolPath = (slug) => `/tools/${slug}/`;
