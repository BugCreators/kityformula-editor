import { defineConfig } from 'vite';
import vendorAssetPlugin from './scripts/vendor-assets.mjs';

function libraryAssetFileName({ names }) {
  return names.includes('kityformula-editor.css') ? '[name].[ext]' : 'assets/[name]-[hash].[ext]';
}

export default defineConfig(({ mode }) => ({
  base: './',
  publicDir: false,
  plugins: [vendorAssetPlugin()],
  build: {
    target: 'chrome86',
    ...(mode === 'library' || mode === 'standalone' || mode === 'core'
      ? {
          copyPublicDir: false,
          emptyOutDir: false,
          lib: {
            entry:
              mode === 'library'
                ? { 'kityformula-editor': 'src/index.js', 'kityformula-editor.core': 'src/core.js' }
                : mode === 'core'
                  ? 'src/core.js'
                  : 'src/index.js',
            cssFileName: 'kityformula-editor',
          },
          rolldownOptions: {
            external: ['kity', 'kityformula-render', 'kityformula-parser'],
            output: (mode === 'library'
              ? [
                  {
                    format: 'es',
                    entryFileNames: '[name].js',
                    chunkFileNames: 'chunks/[name]-[hash].js',
                  },
                ]
              : [
                  {
                    format: 'iife',
                    name: 'KityFormulaEditor',
                    entryFileNames: 'kityformula-editor.all.min.js',
                  },
                  {
                    format: 'iife',
                    name: 'KityFormulaEditor',
                    entryFileNames: 'kityformula-editor.all.js',
                    minify: 'dce-only',
                  },
                ]
            ).map((output) => ({
              ...output,
              ...(mode === 'core'
                ? {
                    name: 'KityFormulaEditorCore',
                    entryFileNames: output.entryFileNames.replace(
                      'kityformula-editor',
                      'kityformula-editor.core',
                    ),
                  }
                : {}),
              globals: {
                kity: 'Kity',
                'kityformula-render': 'KityFormulaRender',
                'kityformula-parser': 'KityFormulaParser',
              },
              assetFileNames: libraryAssetFileName,
            })),
          },
        }
      : { rolldownOptions: { input: { index: 'index.html', core: 'examples/core.html' } } }),
  },
}));
