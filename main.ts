// Twin Dusk hand-in: copy the static game and its screenshots to the
// output directory and write the dossier the judge reads.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(out, { recursive: true });
cpSync(join(root, "game"), join(out, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(root, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
});
if (dossier.length === 0) throw new Error("Twin Dusk: dossier came out empty");
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`Twin Dusk handed in: game, 4 screenshots, dossier ${dossier.length} bytes`);
