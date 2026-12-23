import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { build } from 'vite';
import vue from '@vitejs/plugin-vue';

test('core and Vue entries exclude the legacy UI and share one ESM engine', async () => {
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    plugins: [vue()],
    build: {
      write: false,
      target: 'chrome86',
      lib: {
        entry: {
          editor: resolve('src/index.js'),
          core: resolve('src/core.js'),
          vue: resolve('src/vue/index.js'),
        },
        formats: ['es'],
      },
      rolldownOptions: {
        external: ['kity', 'kity/formula', 'kityformula-render', 'kityformula-parser', 'vue'],
      },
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
  assert.ok([...visited].every((chunk) => !chunk.imports.includes('vue')));
  assert.ok([...visited].some((chunk) => chunk.imports.includes('kity/formula')));
  visited.clear();
  visit(chunks.find((chunk) => chunk.isEntry && chunk.name === 'editor'));
  assert.ok([...visited].every((chunk) => !chunk.imports.includes('vue')));
  visited.clear();
  visit(chunks.find((chunk) => chunk.isEntry && chunk.name === 'vue'));
  assert.ok([...visited].some((chunk) => chunk.imports.includes('vue')));
  assert.ok(
    [...visited].every((chunk) =>
      Object.keys(chunk.modules).every(
        (name) => !name.includes('/src/ui/') && !name.endsWith('.css') && !name.endsWith('.png'),
      ),
    ),
  );
  assert.equal(
    chunks.filter((chunk) =>
      Object.keys(chunk.modules).some((name) => name.endsWith('/src/editor/editor.js')),
    ).length,
    1,
  );
});
