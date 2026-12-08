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
    ...(mode === 'library'
      ? {
          copyPublicDir: false,
          emptyOutDir: false,
          lib: {
            entry: 'src/index.js',
            cssFileName: 'kityformula-editor',
          },
          rolldownOptions: {
            external: ['kity', 'kityformula-render', 'kityformula-parser'],
            output: [
              { format: 'es', entryFileNames: 'kityformula-editor.js' },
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
            ].map((output) => ({
              ...output,
              globals: {
                kity: 'Kity',
                'kityformula-render': 'KityFormulaRender',
                'kityformula-parser': 'KityFormulaParser',
              },
              assetFileNames: libraryAssetFileName,
            })),
          },
        }
      : {}),
  },
}));
