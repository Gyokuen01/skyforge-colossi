// SKYFORGE COLOSSI — hand-in entry (Node 22, stdlib only).
// Copies game/ + screenshots/ into the grader output dir and writes the
// dossier via the vendored make.fun builder. Deterministic: same input,
// byte-identical output across runs.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(out, { recursive: true });
// Clear only subfolders we own; never delete the output dir itself.
for (const name of ['game', 'screenshots']) {
  const target = join(out, name);
  if (existsSync(target)) rmSync(target, { recursive: true, force: true });
  cpSync(join(here, name), target, { recursive: true });
}

const dossier = buildDossier(out, {
  text_max_bytes: 4 * 1024 * 1024,
  screenshots: { max: 8, max_bytes: 4 * 1024 * 1024 },
});
writeFileSync(join(out, 'dossier.json'), dossier);

const shots = readdirSync(join(out, 'screenshots')).sort();
console.log(`SKYFORGE COLOSSI hand-in complete: dossier ${dossier.length} bytes, screenshots ${shots.join(', ')}`);
