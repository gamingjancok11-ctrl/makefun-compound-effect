// Hand-in program for The Compound Effect, a compound-word chain game (Node 22, standard
// library only). The game itself is the static site under game/: open game/index.html from any
// static server and it plays offline, keyboard and mouse, no build step and no network.
//
// This program copies game/ and screenshots/ from beside itself to /output and writes
// /output/dossier.json with buildDossier from the vendored make.fun library, which is copied
// unchanged from the competition kit. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for
// /output, so a local check is:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// To play locally instead:  node serve.ts   then open the printed local address.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate scorer's caps: at most 4 screenshots of 256 KiB, game/ within 993 entries and
// 48 MiB, no path under game/ over 1000 bytes, dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Preflight, so a broken entry fails here with a plain reason instead of inside the grader:
// the page must exist and screenshots/ must hold the 3 or 4 renders the gate expects.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing; nothing to hand in');
  process.exit(1);
}
const shotCount = existsSync(join(here, 'screenshots'))
  ? readdirSync(join(here, 'screenshots')).filter((name) => !name.startsWith('.')).length
  : 0;
if (shotCount < 3 || shotCount > 4) {
  console.error(`main.ts: screenshots/ holds ${shotCount} files; the gate wants 3 or 4`);
  process.exit(1);
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
