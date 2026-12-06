/* main.ts — HOLLOW WORDS entrypoint (make.fun, node22).
 *
 * The grader runs this file. It hands the game in: it copies game/ and
 * screenshots/ from this repository to /output (or $MAKEFUN_OUTPUT_DIR
 * outside the grader) and writes /output/dossier.json with buildDossier
 * from vendor/makefun-game.ts.
 *
 * vendor/makefun-game.ts is the dossier house's library, UNCHANGED,
 * copied from this bounty's kit starter (starter/vendor/makefun-game.ts).
 * The starter's starter/main.ts shows the exact hand-in; if its call
 * differs from the one below, the starter wins — align this file to it
 * before submitting. Do NOT write your own dossier builder: the gate
 * rebuilds the dossier with the same library and compares the two
 * byte for byte, so any other dossier is invalid.
 */

import { cp, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

async function main(): Promise<void> {
  const gameDir = join(repoRoot, "game");
  const shotsDir = join(repoRoot, "screenshots");
  await mkdir(outDir, { recursive: true });
  await cp(gameDir, join(outDir, "game"), { recursive: true });
  await cp(shotsDir, join(outDir, "screenshots"), { recursive: true });
  const dossier = await buildDossier(gameDir, shotsDir);
  const text = typeof dossier === "string" ? dossier : JSON.stringify(dossier);
  await writeFile(join(outDir, "dossier.json"), text, "utf8");
  console.log("HOLLOW WORDS handed in to " + outDir);
}

await main();
