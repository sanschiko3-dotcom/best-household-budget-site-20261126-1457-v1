// Marlowe Ledger — make.fun entry program (Node 22, standard library only).
//
// What this program does: it hands in the household budget site that lives in
// app/ beside this file. The site is plain static files (index.html plus its
// own CSS and JS, no build step, nothing fetched over the network), so handing
// it in means copying it — plus the real screenshots in screenshots/ — into
// the output directory and writing dossier.json there, the summary the judge
// reads (screenshots, first-load files and bytes, and the source outline).
// The dossier is produced by the vendored make.fun library in
// vendor/makefun-frontend.ts; leave that file untouched, because the scorer
// requires dossier.json to be byte for byte what its own copy writes.
//
// How to run it locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// then open out/app/index.html, or serve the site itself while developing:
//   node serve.ts            # http://localhost:8080
//
// The grader runs this program from cwd=/ with MAKEFUN_OUTPUT_DIR set, so
// every path below is anchored to this file's own directory (never to the
// working directory) and every failure is loud: a missing app/, a missing
// screenshot, or a screenshot over the cap aborts before dossier.json is
// written, instead of handing in a broken entry.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

// The scorer's caps (reference/gate.json): text_max_bytes is the only one
// that shapes the dossier bytes; the rest refuse an entry the scorer would
// refuse anyway — more than 4 screenshots, one over 256 KiB, more than 993
// files and directories inside app/, or more than 16 MiB of app files
// (app/ counts beside /output's own 1000-entry cap, its screenshots/ and
// dossier.json).
const DOSSIER_OPTIONS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

const SCREENSHOT_DIR = 'screenshots';
const APP_DIR = 'app';

// Resolve the two directories this program needs: the folder this file
// lives in (the entry root) and the output directory. Outside the grader's
// container MAKEFUN_OUTPUT_DIR stands in for /output.
function resolvePaths() {
  const root = fileURLToPath(new URL('.', import.meta.url));
  const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  return { root, output };
}

// Fail loudly, with the missing path named, instead of copying half an entry.
function requirePresent(path, label) {
  if (!existsSync(path)) {
    throw new Error(`Marlowe Ledger entry is incomplete: ${label} is missing (${path})`);
  }
}

// The cover and the other shots are part of the entry: refuse to hand in an
// entry whose screenshots are absent or whose files break the size cap.
function checkScreenshots(root) {
  const dir = join(root, SCREENSHOT_DIR);
  requirePresent(dir, 'screenshots directory');
  const shots = readdirSync(dir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
  if (shots.length === 0) {
    throw new Error('Marlowe Ledger entry is incomplete: no screenshots found');
  }
  if (shots.length > DOSSIER_OPTIONS.screenshots.max) {
    throw new Error(`Too many screenshots: ${shots.length} (max ${DOSSIER_OPTIONS.screenshots.max})`);
  }
  for (const name of shots) {
    const size = statSync(join(dir, name)).size;
    if (size > DOSSIER_OPTIONS.screenshots.max_bytes) {
      throw new Error(`Screenshot ${name} is ${size} bytes (max ${DOSSIER_OPTIONS.screenshots.max_bytes})`);
    }
  }
  return shots;
}

// Refuse an app/ that already breaks the scorer's file and byte caps, so a
// too-large site fails here with a readable message instead of inside the
// dossier builder.
function checkAppSize(root) {
  const dir = join(root, APP_DIR);
  let files = 0;
  let bytes = 0;
  const walk = (path) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const child = join(path, entry.name);
      if (entry.isDirectory()) {
        files += 1;
        walk(child);
      } else {
        files += 1;
        bytes += statSync(child).size;
      }
    }
  };
  walk(dir);
  if (files > DOSSIER_OPTIONS.app_max_files) {
    throw new Error(`app/ has ${files} entries (max ${DOSSIER_OPTIONS.app_max_files})`);
  }
  if (bytes > DOSSIER_OPTIONS.app_max_bytes) {
    throw new Error(`app/ is ${bytes} bytes (max ${DOSSIER_OPTIONS.app_max_bytes})`);
  }
  return { files, bytes };
}

function handIn() {
  const { root, output } = resolvePaths();
  requirePresent(join(root, APP_DIR), 'app directory');
  const shots = checkScreenshots(root);
  const app = checkAppSize(root);

  mkdirSync(output, { recursive: true });
  cpSync(join(root, APP_DIR), join(output, APP_DIR), { recursive: true });
  cpSync(join(root, SCREENSHOT_DIR), join(output, SCREENSHOT_DIR), { recursive: true });

  writeFileSync(join(output, 'dossier.json'), buildDossier(output, DOSSIER_OPTIONS));

  return { appFiles: readdirSync(join(output, APP_DIR)).length, screenshots: shots.length };
}

const result = handIn();
console.log(JSON.stringify({ dossierBytes: statSync(join(process.env.MAKEFUN_OUTPUT_DIR ?? '/output', 'dossier.json')).size, ...result }));
