import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { vendorAssets } from './vendor-assets.mjs';

const [, , destinationDirectory] = process.argv;
if (!destinationDirectory) {
  throw new Error('Usage: node scripts/sync-editor-assets.mjs <destination-directory>');
}

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const target = resolve(destinationDirectory);
const files = [
  'kityformula-editor.js',
  'kityformula-editor.all.js',
  'kityformula-editor.all.min.js',
  'kityformula-editor.css',
  'kityformula-editor.core.js',
  'kityformula-editor.core.all.js',
  'kityformula-editor.core.all.min.js',
  'kityformula-editor.vue.js',
  'kityformula-editor.vue.css',
  'kityformula-editor.vue.all.js',
  'kityformula-editor.vue.all.min.js',
  ...vendorAssets.map((asset) => asset.fileName),
];

for (const file of await readdir(join(dist, 'assets'))) {
  if (file.endsWith('.png')) files.push(join('assets', file));
}

for (const file of await readdir(join(dist, 'chunks'))) {
  files.push(join('chunks', file));
}

for (const file of files) {
  const destination = join(target, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(dist, file), destination);
}
