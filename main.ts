// Gobble Escape — the entry program (Node 22, standard library only).
// It hands the game in: it copies this repository's game/ and screenshots/
// beside this file to /output (or $MAKEFUN_OUTPUT_DIR outside the grader)
// and writes /output/dossier.json with buildDossier from the vendored
// make.fun library, so the dossier is exactly the one the gate expects.
//
//   mkdir -p out1 out2
//   MAKEFUN_OUTPUT_DIR=out1 node main.ts
//   MAKEFUN_OUTPUT_DIR=out2 node main.ts
// Both runs must write byte-identical output: the program reads no clock,
// no randomness and no environment beyond MAKEFUN_OUTPUT_DIR, and it copies
// files in a fixed order, so the dossier it writes is deterministic.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const gameDir = join(here, 'game');
const shotsDir = join(here, 'screenshots');

// The scorer's caps for this bounty (from the kit's RULES.txt): at most 4
// screenshots of 256 KiB each, game/ at most 993 entries and 48 MiB, and the
// dossier text capped at 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/**
 * A quick pre-flight check of the entry's own files, so a local run names the
 * problem in plain words instead of failing silently in the grader: game/
 * and its index.html must exist, screenshots/ must hold 3 or 4 JPEG/PNG
 * images, each at most 256 KiB. Returns one line per problem found.
 */
function preflightProblems(): string[] {
  const problems: string[] = [];
  if (!existsSync(gameDir) || !lstatSync(gameDir).isDirectory()) {
    problems.push('game/ is missing or is not a directory');
  } else if (!existsSync(join(gameDir, 'index.html'))) {
    problems.push('game/index.html is missing');
  }
  if (!existsSync(shotsDir) || !lstatSync(shotsDir).isDirectory()) {
    problems.push('screenshots/ is missing or is not a directory');
  } else {
    const shots = readdirSync(shotsDir)
      .filter((name) => !name.startsWith('.'))
      .sort();
    if (shots.length < 3 || shots.length > 4) {
      problems.push(`screenshots/ holds ${shots.length} image(s), expected 3 or 4`);
    }
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (!lstatSync(path).isFile()) {
        problems.push(`screenshots/${name} is not a regular file`);
        continue;
      }
      if (lstatSync(path).size > 262144) {
        problems.push(`screenshots/${name} is over 256 KiB`);
      }
      const head = readFileSync(path).subarray(0, 8);
      const isPng = head.equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
      const isJpeg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!isPng && !isJpeg) problems.push(`screenshots/${name} is neither a PNG nor a JPEG`);
    }
  }
  return problems;
}

const problems = preflightProblems();
if (problems.length > 0) {
  for (const problem of problems) console.error(`main.ts: ${problem}`);
  process.exitCode = 1;
} else {
  mkdirSync(outDir, { recursive: true });
  // Clear any earlier run's output first: a re-run into the same directory
  // must not keep stale files, or the two runs would not be byte-identical.
  rmSync(join(outDir, 'game'), { recursive: true, force: true });
  rmSync(join(outDir, 'screenshots'), { recursive: true, force: true });
  cpSync(gameDir, join(outDir, 'game'), { recursive: true });
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });
  try {
    const dossierPath = join(outDir, 'dossier.json');
    writeFileSync(dossierPath, buildDossier(outDir, caps));
    const bytes = statSync(dossierPath).size;
    console.log(`main.ts: wrote ${dossierPath} (${bytes} bytes)`);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: buildDossier refused this entry: ${err.message}`);
    } else {
      throw err;
    }
    process.exitCode = 1;
  }
}
