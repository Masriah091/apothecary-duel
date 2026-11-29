// Apothecary Duel — hand-in entrypoint (Node 22, standard library only).
//
// What this file does, in order:
//   1. Finds the repo root from its own location (never a hardcoded path).
//   2. Copies game/ and screenshots/ into MAKEFUN_OUTPUT_DIR (or /output
//      when the variable is unset, matching the grader's container).
//      The output directory is never deleted first: wiping it would also
//      wipe anything the grader placed beside our files.
//   3. Builds dossier.json with the vendored make.fun library and the
//      scorer's own caps, so a refusal here is a refusal the scorer
//      would make too.
//
// Run it locally before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Two runs must write byte-identical output (the game itself is seeded
// and deterministic; this file only copies files and hashes them).

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

// The scorer's caps (from the kit's gate): text budget for the source the
// judge reads, at most 4 screenshots of 256 KiB each, and the game tree
// limits. An entry over any of these is refused before it is judged.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function handIn(): void {
  const repoRoot = fileURLToPath(new URL('.', import.meta.url));
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

  mkdirSync(outDir, { recursive: true });
  cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  if (existsSync(join(repoRoot, 'screenshots'))) {
    cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  }

  try {
    writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: dossier refused — ${err.message}`);
      console.error('main.ts: fix the file or cap above, then run main.ts again.');
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`main.ts: handed in game/ + screenshots/ to ${outDir}`);
}

handIn();
