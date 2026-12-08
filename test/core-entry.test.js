import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { build } from 'vite';

test('core entry excludes the legacy UI and shares the engine with the main ESM entry', async () => {
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    build: {
      write: false,
      target: 'chrome86',
      lib: {
        entry: { editor: resolve('src/index.js'), core: resolve('src/core.js') },
        formats: ['es'],
      },
      rolldownOptions: { external: ['kity', 'kityformula-render', 'kityformula-parser'] },
    },
  });
  const outputs = Array.isArray(result) ? result : [result];
  const chunks = outputs.flatMap((output) => output.output).filter((file) => file.type === 'chunk');
  const core = chunks.find((chunk) => chunk.isEntry && chunk.name === 'core');
  const visited = new Set();
  function visit(chunk) {
    if (visited.has(chunk)) return;
    visited.add(chunk);
    for (const dependency of chunk.imports) {
      const match = chunks.find((candidate) => candidate.fileName === dependency);
      if (match) visit(match);
    }
  }
  visit(core);
  const modules = [...visited].flatMap((chunk) => Object.keys(chunk.modules));
  assert.ok(modules.some((name) => name.endsWith('/src/editor/editor.js')));
  assert.ok(
    modules.every(
      (name) => !name.includes('/src/ui/') && !name.endsWith('.css') && !name.endsWith('.png'),
    ),
  );
  assert.equal(
    chunks.filter((chunk) =>
      Object.keys(chunk.modules).some((name) => name.endsWith('/src/editor/editor.js')),
    ).length,
    1,
  );
});
