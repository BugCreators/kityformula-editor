import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , destinationDirectory] = process.argv;
if (!destinationDirectory) {
  throw new Error('Usage: node scripts/sync-editor-assets.mjs <destination-directory>');
}

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const target = resolve(destinationDirectory);
const files = [
  'kityformula-editor.js',
  'kityformula-editor.css',
  'lib/kitygraph.all.min.js',
  'lib/kity-formula-render.all.min.js',
  'lib/kity-formula-parser.all.min.js',
];

for (const [directory, suffix] of [
  ['assets', '.png'],
  ['resource', '.woff'],
]) {
  for (const file of await readdir(join(dist, directory))) {
    if (file.endsWith(suffix)) files.push(join(directory, file));
  }
}

for (const file of files) {
  const destination = join(target, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(dist, file), destination);
}
