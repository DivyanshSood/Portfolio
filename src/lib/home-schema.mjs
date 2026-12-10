/* ===========================================================================
   Homepage JSON-LD (WebSite · Person · ProfessionalService · ItemList · FAQ).
   Extracted from index.astro so the page front-matter stays lean. Returns the
   same serialised string as before.
   =========================================================================== */

import { FIRST_MONTH } from "./visibility.mjs";
import { FOUNDER_PHOTO, GOOGLE_KG_MID, GOOGLE_MAPS_CID_URL, SAME_AS, STUDIO_ADDRESS, STUDIO_GEO, STUDIO_HOURS, GBP_NAME, GBP_EXTRA_AREAS, STARTING_PRICES as P, FOUNDED_YEAR, inr } from "./site.mjs";
import { KNOWS_ABOUT, JOB_TITLE, PERSON_DESCRIPTION, PRICE_RANGE, STUDIO_CONTACT } from "./entity.mjs";
import { projects } from "./projects/data.mjs";
import { LOCATIONS } from "./locations.mjs";

/* Homepage FAQ — the SINGLE source for both the visible accordion in
   index.astro and the FAQPage node below. Google requires FAQ markup to match
   content visible on the page. The previous pair drifted apart and the markup
   had to be removed entirely; deriving both from this array prevents a repeat.
   No answer may contain a price (see the note in site.mjs). */
export const HOME_FAQ = [
  {
    q: "What kind of projects do you take on?",
    a: "Custom-coded marketing sites, e-commerce storefronts, web apps and MVPs, and AI features built into existing products. Recent builds include a school admissions portal, a made-to-order site for a 585K-subscriber creator, and my own AI website builder, Websitekind.ai. If it needs a page-builder or a theme marketplace, I'm the wrong person and I'll say so.",
  },
  {
    q: "How long does a project take?",
    a: "Most websites, stores and MVPs go live in 7–14 days. Larger builds — dashboards, portals, multi-phase products — run 3–4 weeks. Local Himachal sites typically go live in 1–2 weeks. One school says its website and admissions admin panel went live in 7 days, where other agencies had quoted six months.",
  },
  {
    q: "What does a project cost?",
    a: `Websites start at ${inr(P.basic)} for a business site, ${inr(P.hotel)} for a hotel, homestay, travel or taxi site, and ${inr(P.school)} for a school site with an admin panel or an online store. Web apps and AI features are quoted individually. Every project gets a fixed quote in writing after a short call — no hourly creep, no change-order games. What moves the number is scope: page count, whether you need to edit the site yourself, and whether payments or logins are involved.`,
  },
  {
    q: "Can you get my business recommended by ChatGPT and Google?",
    a: "I can make it far more likely, and nobody can honestly guarantee it. Every local site I build is made to be indexed by Google and Bing (ChatGPT's search leans on Bing), has a page for each question customers ask with the answer on it, and comes with a Google Business Profile set up or fixed so the facts match everywhere. After I built Shiva Tour and Travel's site in Kangra, a caller told the owner he had found the business through ChatGPT.",
  },
  {
    q: "Do I need Google Ads to get customers from my website?",
    a: `No. Search Console counts organic results only, and the Himachal travel sites I can show data for passed 1,000 organic Google impressions in their first month: ${FIRST_MONTH.map((r) => `${r.name} drew ${r.impressions.toLocaleString("en-IN")}`).join(" and ")}. Pages that answer what travellers search keep working in the off season, when people are planning trips, and they don't stop when a budget runs out.`,
  },
  {
    q: "Do I own the code?",
    a: "Yes, entirely. Clean repository, README, an architecture walkthrough and a signed IP transfer. No platform lock-in, no monthly rent to me or anyone else, and nothing that forces the next developer to start over. Hosting is yours too.",
  },
  {
    q: "Do you work with clients outside India?",
    a: "Most product work is international. I'm in Himachal Pradesh (IST), which overlaps with US mornings, UK afternoons and Gulf evenings — calls in your time zone, async when you'd rather not meet. Milestone billing, and a repo your future in-house team can take over on day one.",
  },
  {
    q: "Is there a web developer near me in Himachal Pradesh?",
    a: "If you're in Kangra district or the districts around it, yes — I work from Pushp Vihar Colony, Kangra, and meet clients in person where it's practical. Businesses elsewhere in Himachal, in Punjab and Chandigarh, and outside India work with me over WhatsApp, calls and a live draft link, at the same prices. Every town I serve has its own page, listed under website development across Himachal and Punjab.",
  },
];

export function homeJsonLd(SITE) {
  return JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE}/#website`,
        url: `${SITE}/`,
        name: "Divyansh Sood® Studio",
        description:
          "Divyansh Sood® Studio is an independent web design & development studio in Himachal Pradesh, India, building custom-coded, conversion-focused websites, e-commerce stores and web apps for founders worldwide. Most sites live in 7–14 days.",
        inLanguage: "en",
        // #studio, as on every other page (websiteNode in entity.mjs). The home
        // graph said #person while 60 pages said #studio — two publishers for
        // one site.
        publisher: { "@id": `${SITE}/#studio` },
      },
      {
        "@type": "Person",
        "@id": `${SITE}/#person`,
        name: "Divyansh Sood",
        // /about/ — the page that is about the person, and the url authorNode
        // gives the same @id on every post and case study. One entity, one url.
        url: `${SITE}/about/`,
        // Title, bio and expertise come from entity.mjs, which is also what the
        // author node on all 42 blog posts uses. Two copies of these strings is
        // how the homepage Person and the byline Person start disagreeing.
        jobTitle: JOB_TITLE,
        description: PERSON_DESCRIPTION,
        // The Person's image must be the person. This pointed at a WebSeek
        // product screenshot, so every consumer of the entity graph — Google's
        // knowledge panel included — was handed a UI mockup as the founder's
        // photo.
        image: `${SITE}${FOUNDER_PHOTO}`,
        email: "hello@divyanshsood.com",
        telephone: "+91-98160-91875",
        worksFor: { "@id": `${SITE}/#studio` },
        address: { "@type": "PostalAddress", addressLocality: "Kangra", addressRegion: "Himachal Pradesh", addressCountry: "IN" },
        nationality: { "@type": "Country", name: "India" },
        knowsLanguage: ["English", "Hindi"],
        hasOccupation: {
          "@type": "Occupation",
          name: "Freelance Web Developer",
          occupationLocation: { "@type": "Country", name: "India" },
          skills:
            "Web design, front-end and full-stack development, React, Next.js, Astro, e-commerce, SEO, local SEO, Google Business Profile setup, Generative Engine Optimization, conversion rate optimization",
        },
        knowsAbout: KNOWS_ABOUT,
        sameAs: [...SAME_AS],
      },
      {
        "@type": ["ProfessionalService", "Organization"],
        "@id": `${SITE}/#studio`,
        name: "Divyansh Sood® Studio",
        alternateName: ["Divyansh Sood Studio", GBP_NAME],
        slogan: "Built from the Himalayas. Shipping for the world.",
        foundingDate: String(FOUNDED_YEAR),
        numberOfEmployees: { "@type": "QuantitativeValue", value: 1 },
        knowsLanguage: ["English", "Hindi"],
        url: `${SITE}/`,
        image: `${SITE}${FOUNDER_PHOTO}`,
        logo: `${SITE}/icon.svg`,
        description:
          "Built from the Himalayas. Shipping for the world. Independent 1-person web design & development studio building custom-coded, conversion-focused websites, stores and web apps for founders worldwide. Most sites & MVPs in 7–14 days; larger builds, 3–4 weeks.",
        founder: { "@id": `${SITE}/#person` },
        employee: { "@id": `${SITE}/#person` },
        ...STUDIO_CONTACT,
        priceRange: PRICE_RANGE,
        serviceType: [
          "Custom website design and development",
          "School website development",
          "Hotel and homestay website development",
          "Travel and taxi website development",
          "E-commerce store development",
          "Web application and MVP development",
          "SEO, AEO and Generative Engine Optimization",
          "AI search visibility: getting businesses recommended by ChatGPT, Gemini and Perplexity",
          "Google Business Profile setup and optimization",
          "Conversion rate optimization",
          "White-label web development for agencies",
        ],
        keywords:
          "freelance web developer, freelance web designer, custom web development, get cited by ChatGPT, AI search visibility, Google Business Profile setup, local SEO Himachal, conversion-focused websites, Next.js developer, Astro developer, e-commerce development, web app MVP, SEO, GEO, AEO, Himachal Pradesh, India",
        areaServed: [
          { "@type": "Country", name: "India" },
          { "@type": "Place", name: "Worldwide" },
          { "@type": "State", name: "Himachal Pradesh", containedInPlace: { "@type": "Country", name: "India" } },
          // Every town with its own location page (src/lib/locations.mjs).
          ...LOCATIONS.map((l) =>
            l.slug === "chandigarh"
              ? { "@type": "AdministrativeArea", name: l.city, containedInPlace: { "@type": "Country", name: "India" } }
              : { "@type": "City", name: l.city, containedInPlace: { "@type": "State", name: l.region === "hp" ? "Himachal Pradesh" : "Punjab" } }
          ),
          // Business Profile service areas with no page here (site.mjs).
          ...GBP_EXTRA_AREAS.map((a) => ({ "@type": "City", name: a.name, containedInPlace: { "@type": "State", name: a.region } })),
        ],
        address: STUDIO_ADDRESS,
        geo: STUDIO_GEO,
        // Same hours as the Business Profile (site.mjs STUDIO_HOURS).
        openingHoursSpecification: {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
          opens: STUDIO_HOURS.opens,
          closes: STUDIO_HOURS.closes,
        },
        hasMap: GOOGLE_MAPS_CID_URL,
        sameAs: [...SAME_AS, GOOGLE_MAPS_CID_URL],
        // Same Knowledge Graph MID the publisher node carries (entity.mjs) — the
        // homepage LocalBusiness and the article publisher must name the same
        // entity, or they read as two businesses that happen to share a name.
        identifier: { "@type": "PropertyValue", propertyID: "Google Knowledge Graph MID", value: GOOGLE_KG_MID },
        makesOffer: [
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Strategy & Research", description: "Customer-journey audit and a clear path from first click to conversion, grounded in real behaviour." } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Design & Prototyping", description: "High-fidelity interface design and clickable prototypes before a line of code is written." } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Development", description: "Fast, accessible, search-friendly front-ends — React, Next.js, Astro or headless." } },
          { "@type": "Offer", itemOffered: { "@type": "Service", name: "Support & Growth", description: "Ongoing iteration, A/B tests, performance tuning and monthly reporting." } },
          { "@type": "Offer", url: `${SITE}/services/website-development/`, itemOffered: { "@type": "Service", name: "Custom website development", description: "Hand-coded business websites, marketing sites and redesigns — technical SEO and Core Web Vitals built in from the first commit, live in 7–14 days, full code ownership." } },
          { "@type": "Offer", url: `${SITE}/services/ecommerce-website-development/`, itemOffered: { "@type": "Service", name: "Ecommerce website development", description: "Custom-coded D2C storefronts — Razorpay/Stripe payments, drop mechanics, full code ownership, no platform rent." } },
          { "@type": "Offer", url: `${SITE}/services/web-app-development/`, itemOffered: { "@type": "Service", name: "Web app & MVP development", description: "Portals, dashboards, admin panels and AI products — full-stack React/Next.js/Astro, live in weeks." } },
          { "@type": "Offer", url: `${SITE}/services/landing-page-design/`, itemOffered: { "@type": "Service", name: "Landing page design", description: "High-converting landing pages — copy, design and code as one argument, with tracking built in." } },
          { "@type": "Offer", url: `${SITE}/services/website-redesign/`, itemOffered: { "@type": "Service", name: "Website redesign", description: "Slow, dated or builder-based sites rebuilt in custom code, with every URL mapped and redirected so search rankings carry over." } },
          { "@type": "Offer", url: `${SITE}/services/seo-geo-services/`, itemOffered: { "@type": "Service", name: "SEO & AI search visibility (GEO)", description: "Get found on Google and recommended by ChatGPT, Gemini and Perplexity: technical SEO, structured data, Bing and Google indexing, consistent business facts and quotable pages, built into the site." } },
          { "@type": "Offer", url: `${SITE}/services/google-business-profile-setup/`, itemOffered: { "@type": "Service", name: "Google Business Profile setup", description: "A new or fixed Google Business Profile for a local business: category, services, service area, photos, review link and facts that match the website exactly." } },
        ],
        // No aggregateRating or Review entries here on purpose: per
        // src/lib/site.mjs we only link out to the real Google reviews URL
        // and never publish star counts we can't independently verify.
      },
      {
        "@type": "ItemList",
        "@id": `${SITE}/#work`,
        name: "Selected work — Divyansh Sood® Studio",
        // Derived from the single project source (projects/data.mjs), ordered by
        // the canonical num so the list can never drift from the case studies.
        itemListElement: [...projects]
          .sort((a, b) => a.num.localeCompare(b.num))
          .map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE}/projects/${p.slug}/`,
            name: `${p.name} ${p.headlineTail}`,
          })),
      },
      // Restored 2026-07-28 alongside a visible FAQ accordion on the homepage.
      // Both render from HOME_FAQ above, so the markup and the visible content
      // cannot drift apart again.
      {
        "@type": "FAQPage",
        "@id": `${SITE}/#faq`,
        mainEntity: HOME_FAQ.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  });
}
