import { cpSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const project = fileURLToPath(new URL('.', import.meta.url));
const output = '/output';
const frames = readdirSync(join(project, 'screenshots')).filter((name) => /^\d-.*\.jpg$/i.test(name));
if (frames.length !== 4) {
  throw new Error('REFRACT needs the four rendered JPG frames in screenshots/ before packaging.');
}
mkdirSync(output, { recursive: true });

for (const directory of ['game', 'screenshots']) {
  cpSync(join(project, directory), join(output, directory), { recursive: true });
}

const dossier = buildDossier(output, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(output, 'dossier.json'), dossier);
