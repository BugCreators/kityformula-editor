import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { build, createServer } from 'vite';
import vendorAssetPlugin, { vendorAssets } from '../scripts/vendor-assets.mjs';

const renderChunk = vendorAssets.find((asset) => /^lib\/canvg-.+\.js$/.test(asset.fileName));
assert.ok(renderChunk, 'the lazy renderer chunk is included in vendor assets');

const expectedAssets = [
  ['lib/kity.formula.min.js', 'kity/kity.formula.min.js'],
  ['lib/kity.formula.esm.js', 'kity/kity.formula.esm.js'],
  ['lib/kity-formula-render.all.js', 'kityformula-render/kity-formula-render.all.js'],
  ['lib/kity-formula-render.all.min.js', 'kityformula-render/kity-formula-render.all.min.js'],
  ['lib/kity-formula-parser.all.min.js', 'kityformula-parser/kity-formula-parser.all.min.js'],
  [renderChunk.fileName, renderChunk.source],
  ...['MAIN', 'CAL', 'FRAK', 'BB', 'ROMAN'].map((font) => [
    'resource/KF_AMS_' + font + '.woff',
    'kityformula-render/resource/KF_AMS_' + font + '.woff',
  ]),
];

test('serves vendor scripts and fonts under root and nested development bases', async (context) => {
  for (const base of ['/', '/embedded/']) {
    await context.test(base, async () => {
      const server = await createServer({
        configFile: false,
        publicDir: false,
        appType: 'custom',
        base,
        logLevel: 'silent',
        plugins: [vendorAssetPlugin()],
        server: { host: '127.0.0.1', port: 0 },
      });
      try {
        await server.listen();
        const origin = 'http://127.0.0.1:' + server.httpServer.address().port;
        for (const [fileName, source] of expectedAssets) {
          const response = await fetch(origin + base + fileName + '?v=1');
          assert.equal(response.status, 200, fileName);
          assert.match(
            response.headers.get('content-type'),
            fileName.endsWith('.woff') ? /^font\/woff/ : /^text\/javascript/,
          );
          assert.deepEqual(
            Buffer.from(await response.arrayBuffer()),
            await readFile(
              typeof source === 'string' ? new URL('../vendor/' + source, import.meta.url) : source,
            ),
            fileName,
          );
        }
        assert.equal(
          (await fetch(origin + base + 'lib/kitygraph.all.min.js')).status,
          404,
          'the old alias is no longer published',
        );
        assert.equal(
          (await fetch(origin + base + 'lib/kity.min.js')).status,
          404,
          'the full Kity bundle is no longer published',
        );
      } finally {
        await server.close();
      }
    });
  }
});

test('emits vendor scripts and all runtime fonts without public copies', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'kf-vendor-assets-'));
  try {
    const entry = join(directory, 'entry.js');
    await writeFile(entry, 'export const ready = true;');
    const result = await build({
      configFile: false,
      publicDir: false,
      logLevel: 'silent',
      plugins: [vendorAssetPlugin()],
      build: { write: false, rolldownOptions: { input: entry } },
    });
    const assets = result.output.filter((file) => file.type === 'asset');
    assert.deepEqual(
      assets.map((file) => file.fileName).sort(),
      expectedAssets.map(([fileName]) => fileName).sort(),
    );
    for (const [fileName, source] of expectedAssets) {
      assert.deepEqual(
        Buffer.from(assets.find((file) => file.fileName === fileName).source),
        await readFile(
          typeof source === 'string' ? new URL('../vendor/' + source, import.meta.url) : source,
        ),
        fileName,
      );
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
