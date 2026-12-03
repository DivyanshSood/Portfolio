/* ===========================================================================
   VISIBILITY — the facts behind "I get businesses found on Google and
   recommended by AI", written once and read by the home page, the SEO & GEO
   and Google Business Profile service pages, the results page, the travel
   verticals, the Shiva case study and the Kangra-taxi post.

   THE RULE (same as the rest of the site): every number here is real and has
   a source line. Don't round up, don't extrapolate to sites with no data.
   A site gets a FIRST_MONTH row only once its owner's Search Console has
   been read for its first month.
   =========================================================================== */
import data from "../data/himachal-travel-data.json" with { type: "json" };

/* The ChatGPT call. Reported by the client, Manish Kumar, to Divyansh in
   2026. One call, as told; ChatGPT doesn't tell a business who saw it, so
   nothing more is claimed. */
export const SHIVA_CITATION = {
  slug: "shiva-tour-and-travel",
  name: "Shiva Tour and Travel",
  owner: "Manish Kumar",
  domain: "shivatourandtravel.in",
  url: "https://www.shivatourandtravel.in/",
  place: "Gaggal, Kangra",
  short: "A caller told Shiva Tour and Travel’s owner he had found the business through ChatGPT, and that its website was beautifully made.",
  long: "Manish Kumar runs Shiva Tour and Travel, a two-car taxi and temple-yatra business beside Kangra Airport. After his new site went live, a caller told him he had found the business through ChatGPT, and that the website was beautifully made and up to modern standards. Manish passed it on to me.",
  caveat: "It’s one call, reported by the owner. ChatGPT doesn’t tell a business who it recommended them to, so that is the whole claim: one person, one assistant, and a business that was named in the answer.",
  src: "Reported by the business owner, 2026",
};

/* First month on Google, from each client's Search Console. */
export const FIRST_MONTH = [
  { slug: "sunny-himachal-travels", name: "Sunny Himachal Travels", kind: "Tours + taxi, Dharamshala", impressions: 8695, clicks: 70, window: "First month, 8 Sep–8 Oct 2026", src: "Client's Search Console" },
  { slug: "baglamukhi-travels", name: "Baglamukhi Travels", kind: "Taxi + yatra, Kangra", impressions: 7250, clicks: 148, window: "First 28 days, with 10 pages", src: "Client's Search Console" },
];
export const FIRST_MONTH_MIN = Math.min(...FIRST_MONTH.map((r) => r.impressions));
export const fmt = (n) => n.toLocaleString("en-IN");

/* Google Business Profile: set up new, or the owner's own fixed and tied to
   the site, on nearly every local client build. */
export const GBP_LINE = "Nearly every local client gets a Google Business Profile: the one they already had, fixed and tied to the new site, or a new one I set up and verify with them.";

/* The Himachal travel dataset (src/data/himachal-travel-data.json). */
export const TRAVEL_DATA = data;
export const TRAVEL_DATA_LINE = `${data.counts.places} places, ${fmt(data.counts.roadLegs)} measured road distances and ${data.counts.routePages} taxi-route pages across ${data.counts.sites} Himachal travel sites`;

/* No ads. */
export const NO_ADS_LINE = "Search Console counts only organic results, so none of these impressions were bought. They come from route and place pages that answer what travellers search, and they keep coming in the off season, when people are planning trips rather than taking them. No Google Ads budget needed.";
