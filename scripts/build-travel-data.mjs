#!/usr/bin/env node
/* ===========================================================================
   build-travel-data — the public, aggregated Himachal travel dataset behind
   /himachal-travel-data/.

   Every travel and taxi site the studio builds keeps its road distances,
   places, fares and pass dates in data files. This script reads those files
   from local clones of the client repos and writes two things into this repo:

     src/data/himachal-travel-data.json   summary + tables the page renders
     public/data/himachal-road-distances.csv   the merged road-distance table

   It is NOT run on deploy (the build host can't see the private client
   repos). Run it by hand after a client's data changes, then commit both
   outputs:

     CLIENTS_DIR=/path/to/clones node scripts/build-travel-data.mjs

   where CLIENTS_DIR holds kangra-valley-travels, ankushtravel.com,
   shiva-tour-and-travel, sunnyhimachaltravels, leisurehimachal,
   baglamukhitravels and nagarkottravels side by side.

   WHAT IS PUBLISHED, AND WHAT ISN'T
   - Road distances: OSRM routes over OpenStreetMap data. Published in full
     as a CSV, under ODbL with OpenStreetMap attribution (a derived database
     of OSM data has to keep ODbL).
   - Drive times: only the temple-circuit figures read by hand off Google
     Maps directions, as a "typically X–Y min" range. OSRM's own minutes are
     not published (they're far too fast for hill roads).
   - Fares: ONLY fares the operator confirmed. Estimated fares in a client's
     price file are skipped. No operator is named and no single operator's
     rate sheet is reproduced: the page shows rupees-per-km ranges by car
     class, plus confirmed one-way fares on common routes.
   - Nothing personal: no phone numbers, names or addresses of anyone.
   =========================================================================== */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const DIR = process.env.CLIENTS_DIR;
if (!DIR || !existsSync(DIR)) {
  console.error("Set CLIENTS_DIR to the folder holding the client repo clones.");
  process.exit(1);
}
const p = (...a) => resolve(DIR, ...a);
const json = (f) => JSON.parse(readFileSync(f, "utf8"));
const ts = (f) => import(pathToFileURL(f).href);
const round1 = (n) => Math.round(n * 10) / 10;

/* ── 1. Places + road legs (OSRM) ─────────────────────────────────────────── */
const kvt = json(p("kangra-valley-travels/src/data/distances.json"));
const ank = json(p("ankushtravel.com/src/data/distances.json"));

// One place list. A place from the second source within 1.5 km of one the
// first source lists is the same place under a different id. Places within one
// source are never merged (McLeodganj and the Dalai Lama Temple are 1 km apart).
const places = []; // { key, name, lat, lng }
const idMap = new Map(); // "kvt:<id>" | "ank:<id>" -> key
const km = (a, b) => {
  const R = 6371, toR = (d) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat), dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};
function addPlace(src, id, name, lat, lng) {
  const near = places.find((x) => !x.key.startsWith(src + ":") && km(x, { lat, lng }) < 1.5);
  if (near) { idMap.set(`${src}:${id}`, near.key); return; }
  const key = `${src}:${id}`;
  places.push({ key, name, lat: Math.round(lat * 1e4) / 1e4, lng: Math.round(lng * 1e4) / 1e4 });
  idMap.set(key, key);
}
for (const [id, pt] of Object.entries(kvt.points)) addPlace("kvt", id, pt.label, pt.lat, pt.lng);
for (const [id, pl] of Object.entries(ank.places)) addPlace("ank", id, pl.name, pl.lat, pl.lng);
const nameOf = new Map(places.map((x) => [x.key, x.name]));

const legs = new Map(); // "keyA|keyB" sorted -> { a, b, km, source }
function addLeg(a, b, dist, source) {
  if (!a || !b || a === b || !(dist > 0)) return;
  const k = [a, b].sort().join("|");
  if (!legs.has(k)) legs.set(k, { a, b, km: dist, source });
}
for (const [pair, leg] of Object.entries(kvt.legs)) {
  const [x, y] = pair.split("|");
  addLeg(idMap.get(`kvt:${x}`), idMap.get(`kvt:${y}`), leg.exactKm ?? leg.km, "OSRM / OpenStreetMap");
}
for (const pr of ank.pairs) addLeg(idMap.get(`ank:${pr.from}`), idMap.get(`ank:${pr.to}`), pr.kmExact ?? pr.km, "OSRM / OpenStreetMap");

const legKm = (aName, bName) => {
  const a = places.find((x) => x.name === aName)?.key, b = places.find((x) => x.name === bName)?.key;
  const l = a && b ? legs.get([a, b].sort().join("|")) : null;
  return l ? Math.round(l.km) : null;
};

/* ── 2. Popular transfers (from the merged table) ────────────────────────── */
const TRANSFERS = [
  ["Gaggal Airport (DHM)", "Dharamshala"], ["Gaggal Airport (DHM)", "McLeodganj"], ["Gaggal Airport (DHM)", "Palampur"],
  ["Gaggal Airport (DHM)", "Bir"], ["Gaggal Airport (DHM)", "Dalhousie"], ["Gaggal Airport (DHM)", "Manali"],
  ["Gaggal Airport (DHM)", "Shimla"], ["Gaggal Airport (DHM)", "Kasol"], ["Pathankot Junction", "Dharamshala"],
  ["Pathankot Junction", "Dalhousie"], ["Amb Andaura station", "Dharamshala"], ["Dharamshala", "Manali"],
  ["Dharamshala", "Dalhousie"], ["Manali", "Kaza"], ["Shimla", "Manali"], ["Kangra town", "Baglamukhi temple"],
];
const transfers = TRANSFERS.map(([a, b]) => ({ from: a, to: b, km: legKm(a, b) })).filter((t) => t.km);

/* ── 3. Temple circuit drive times (Google Maps, read by hand) ───────────── */
const gm = json(p("kangra-valley-travels/src/data/gmaps.json"));
const label = (id) => gm.points?.[id]?.label || kvt.points[id]?.label || id;
const temples = Object.entries(gm.legs)
  .filter(([k]) => k.startsWith("kangra|"))
  .map(([k, v]) => ({ from: "Kangra town", to: label(k.split("|")[1]), km: round1(v.km), lo: v.lo, hi: v.hi, via: v.via }))
  .filter((t) => t.km >= 3)
  .sort((a, b) => a.km - b.km)
  .slice(0, 16);

/* ── 4. Confirmed fares only ─────────────────────────────────────────────── */
const fares = []; // { route, km, cls, oneWay }
// (a) The Kangra Airport operator: only lines whose comment says ✓ Innova.
{
  const src = readFileSync(p("shiva-tour-and-travel/src/data/prices.ts"), "utf8");
  const { ROUTES } = await ts(p("shiva-tour-and-travel/src/data/routes.ts"));
  const kmBySlug = new Map(ROUTES.map((r) => [r.slug, r.km]));
  const block = src.slice(src.indexOf("ROUTE_PRICES"), src.indexOf("};", src.indexOf("ROUTE_PRICES")));
  for (const m of block.matchAll(/"([a-z0-9-]+)":\s*\{\s*dzire:\s*(\d+|null),\s*innova:\s*(\d+|null)\s*\},?\s*\/\/\s*(.*)/g)) {
    const [, slug, , innova, note] = m;
    if (!/✓/.test(note) || innova === "null") continue;
    const d = kmBySlug.get(slug);
    if (!d) continue;
    fares.push({ route: slug.replace(/-/g, " "), km: d, cls: "SUV (Innova Crysta)", oneWay: Number(innova) });
  }
}
// (b) The Dharamshala operator: route files with faresConfirmed: true.
{
  const dir = p("sunnyhimachaltravels/src/content/taxi");
  const CLS = { dzire: "Sedan (Dzire)", ertiga: "MUV (Ertiga)", "innova-crysta": "SUV (Innova Crysta)", "tempo-traveller": "Tempo Traveller" };
  for (const f of readdirSync(dir).filter((x) => x.endsWith(".md"))) {
    const fm = readFileSync(join(dir, f), "utf8").split(/^---$/m)[1] || "";
    if (!/^faresConfirmed:\s*true/m.test(fm)) continue;
    const d = Number(fm.match(/^distanceKm:\s*(\d+)/m)?.[1]);
    const from = fm.match(/^from:\s*(.+)$/m)?.[1]?.trim(), to = fm.match(/^to:\s*(.+)$/m)?.[1]?.trim();
    for (const m of fm.matchAll(/vehicle:\s*([a-z-]+),\s*oneWay:\s*(\d+)/g)) {
      if (d && CLS[m[1]]) fares.push({ route: `${from} to ${to}`.toLowerCase(), km: d, cls: CLS[m[1]], oneWay: Number(m[2]) });
    }
  }
}
// Rupees per km only on runs of 60 km or more: short transfers carry a
// minimum fare, so their per-km figure says nothing about longer trips.
const byClass = {};
for (const f of fares) if (f.km >= 60) (byClass[f.cls] ||= []).push(f.oneWay / f.km);
const fareClasses = Object.entries(byClass).map(([cls, r]) => ({
  cls, n: r.length, perKmMin: Math.round(Math.min(...r)), perKmMax: Math.round(Math.max(...r)),
}));
// Common routes: one row per route, the SUV fare where confirmed.
const seen = new Set();
const fareRoutes = fares
  .filter((f) => f.km >= 40)
  .sort((a, b) => a.km - b.km)
  .filter((f) => { const k = f.route + f.cls; if (seen.has(k)) return false; seen.add(k); return true; })
  .map((f) => ({ route: f.route.replace(/\b\w/g, (c) => c.toUpperCase()).replace(/ To /g, " to ").replace("Mcleodganj", "McLeodganj"), km: f.km, cls: f.cls, oneWay: f.oneWay }));

/* ── 5. Mountain passes (dated, sourced reports) ─────────────────────────── */
const { ROADS } = await ts(p("leisurehimachal/src/data/roads.ts"));
const passes = ROADS.map((r) => ({ name: r.name, altitude: r.altitude, usual: r.usual }));

/* ── 6. Counts across the travel sites ───────────────────────────────────── */
const count = async (f, key) => { try { return (await ts(p(f)))[key]?.length || 0; } catch { return 0; } };
const regexCount = (f, re) => { try { return (readFileSync(p(f), "utf8").match(re) || []).length; } catch { return 0; } };
const routePages =
  (await count("baglamukhitravels/src/data/routes.ts", "ROUTES")) +
  (await count("shiva-tour-and-travel/src/data/routes.ts", "ROUTES")) +
  (await count("ankushtravel.com/src/data/routes.ts", "routes")) +
  regexCount("nagarkottravels/src/data/routes.ts", /^\s*slug:\s*['"]/gm) +
  readdirSync(p("sunnyhimachaltravels/src/content/taxi")).filter((x) => x.endsWith(".md")).length;

const out = {
  _about: "Generated by scripts/build-travel-data.mjs from the studio's client data files. Aggregates only; see the script header for what is and isn't published.",
  generated: new Date().toISOString().slice(0, 10),
  checked: { osrm: [kvt.checked, ank.generated].sort().pop(), gmaps: gm.checked, passes: ROADS.map((r) => r.records?.map((x) => x.date) || []).flat().sort().pop() },
  counts: {
    places: places.length,
    roadLegs: legs.size,
    routePages,
    confirmedFares: fares.length,
    passes: passes.length,
    sites: 7,
  },
  transfers,
  temples,
  fareClasses,
  fareRoutes,
  passes,
};

mkdirSync(resolve("src/data"), { recursive: true });
writeFileSync(resolve("src/data/himachal-travel-data.json"), JSON.stringify(out, null, 2) + "\n");

const csvEsc = (s) => (/[",\n]/.test(String(s)) ? `"${String(s).replace(/"/g, '""')}"` : String(s));
const P = new Map(places.map((x) => [x.key, x]));
const rows = [...legs.values()]
  .map((l) => { const [a, b] = [P.get(l.a), P.get(l.b)].sort((x, y) => x.name.localeCompare(y.name)); return [a, b, l]; })
  .sort((x, y) => x[0].name.localeCompare(y[0].name) || x[1].name.localeCompare(y[1].name))
  .map(([a, b, l]) => [a.name, b.name, round1(l.km), a.lat, a.lng, b.lat, b.lng].map(csvEsc).join(","));
const header = [
  "# Himachal road distances, Divyansh Sood Studio, https://www.divyanshsood.com/himachal-travel-data/",
  `# Road km by OSRM over OpenStreetMap data, checked ${out.checked.osrm}. Approximate: hill roads change after landslides and monsoon work.`,
  "# Contains information from OpenStreetMap (c) OpenStreetMap contributors, available under the Open Database License (ODbL) 1.0. This table is also under ODbL 1.0.",
  "from,to,road_km,from_lat,from_lng,to_lat,to_lng",
];
mkdirSync(resolve("public/data"), { recursive: true });
writeFileSync(resolve("public/data/himachal-road-distances.csv"), header.join("\n") + "\n" + rows.join("\n") + "\n");

console.log(`[travel-data] ${places.length} places, ${legs.size} road legs, ${routePages} route pages, ${fares.length} confirmed fares, ${passes.length} passes`);
