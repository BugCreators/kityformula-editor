import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import vendorAssetPlugin from './scripts/vendor-assets.mjs';

function libraryAssetFileName({ names }) {
  return names.some(
    (name) => name === 'kityformula-editor.css' || name === 'kityformula-editor.vue.css',
  )
    ? '[name].[ext]'
    : 'assets/[name]-[hash].[ext]';
}

export default defineConfig(({ mode }) => ({
  base: './',
  publicDir: false,
  plugins: [vendorAssetPlugin(), vue()],
  build: {
    target: 'chrome86',
    ...(mode === 'library' || mode === 'standalone' || mode === 'core' || mode === 'vue'
      ? {
          copyPublicDir: false,
          emptyOutDir: false,
          lib: {
            entry:
              mode === 'library'
                ? {
                    'kityformula-editor': 'src/index.js',
                    'kityformula-editor.core': 'src/core.js',
                    'kityformula-editor.vue': 'src/vue/index.js',
                  }
                : mode === 'core'
                  ? 'src/core.js'
                  : mode === 'vue'
                    ? 'src/vue/standalone.js'
                    : 'src/index.js',
            cssFileName: mode === 'vue' ? 'kityformula-editor.vue' : 'kityformula-editor',
          },
          rolldownOptions: {
            external: ['kity', 'kity/formula', 'kityformula-render', 'kityformula-parser', 'vue'],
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
              ...(mode === 'core' || mode === 'vue'
                ? {
                    name: mode === 'core' ? 'KityFormulaEditorCore' : 'KityFormulaEditorVue',
                    entryFileNames: output.entryFileNames.replace(
                      'kityformula-editor',
                      'kityformula-editor.' + mode,
                    ),
                  }
                : {}),
              globals: {
                kity: 'Kity',
                'kity/formula': 'KityFormula',
                'kityformula-render': 'KityFormulaRender',
                'kityformula-parser': 'KityFormulaParser',
                vue: 'Vue',
              },
              assetFileNames: libraryAssetFileName,
            })),
          },
        }
      : {
          rolldownOptions: {
            input: {
              index: 'index.html',
              core: 'examples/core.html',
              vue: 'examples/vue.html',
              'vue-dialog': 'examples/vue-dialog.html',
            },
          },
        }),
  },
}));
