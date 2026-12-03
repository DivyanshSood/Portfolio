/* ===========================================================================
   Where the static build lives. The Vercel adapter wrote it to dist/client/;
   the Cloudflare adapter writes it straight to dist/ (with dist/_worker.js
   beside it). Scripts that read the built pages import DIST from here so they
   work with either adapter. If both exist (a stale folder from the other
   adapter), the one with the newer index.html wins.
   =========================================================================== */
import { existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const built = ["dist/client", "dist"]
  .map((d) => ({ d, f: resolve(ROOT, d, "index.html") }))
  .filter(({ f }) => existsSync(f))
  .sort((a, b) => statSync(b.f).mtimeMs - statSync(a.f).mtimeMs);

/** Static build folder, relative to the repo root (e.g. "dist" or "dist/client"). */
export const DIST = built[0]?.d ?? "dist";
/** Same folder as an absolute path. */
export const DIST_ABS = resolve(ROOT, DIST);
