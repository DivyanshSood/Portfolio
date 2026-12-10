/* ===========================================================================
   Contact links: the phone, WhatsApp, email and booking targets. Re-exported
   by site.mjs; imported directly by browser scripts (src/scripts/contact-form.js)
   and the API routes so the client bundle doesn't pull in all of site.mjs.
   This is the ONE place to change them: when the number or the Calendly slug
   changes, change it here and in public/llms.txt + public/llms-full.txt.

   CALL FIRST (owner decision 2026-12-09): every CTA group offers the channels
   in this order — call (with WhatsApp beside it), then email, then a booked
   meeting. components/brand/ContactCtas.astro renders that order; use it
   rather than hand-placing buttons so the order cannot drift.
   =========================================================================== */

/* The studio phone — the same number as WhatsApp, the Business Profile and
   the JSON-LD `telephone`. PHONE_TEL is the click-to-call href. A tap is
   counted as a lead by the delegated tracker in BaseScripts.astro
   (phone_click → generate_lead + the Ads conversion). PHONE_SCHEMA is the
   one format used in structured data. */
export const PHONE_DISPLAY = "+91 98160 91875";
export const PHONE_TEL = "tel:+919816091875";
export const PHONE_SCHEMA = "+91-98160-91875";

export const WHATSAPP_URL = "https://wa.me/919816091875";

export const CONTACT_EMAIL = "hello@divyanshsood.com";
export const EMAIL_HREF = `mailto:${CONTACT_EMAIL}`;

/* The booked event is 30 minutes (owner, 2026-11-16). Since the call-first
   change it is the third option, labelled "Book a 30-min meeting". The slug
   stays until the owner renames it. */
export const CALENDLY_URL = "https://calendly.com/sood-divyansh007/30min";

/* The four CTAs, in call-first order. Labels are the defaults; a page may
   override a label but not the order. */
export const CTA_CALL = { href: PHONE_TEL, label: `Call ${PHONE_DISPLAY}` };
export const CTA_WHATSAPP = { href: WHATSAPP_URL, label: "WhatsApp" };
export const CTA_EMAIL = { href: EMAIL_HREF, label: "Email me" };
export const CTA_MEETING = { href: CALENDLY_URL, label: "Book a 30-min meeting" };
