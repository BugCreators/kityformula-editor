<script setup>
import { ref, shallowRef } from 'vue';
import { FormulaWorkspace } from '../vue/index.js';

const source = ref('\\frac{a}{b}+\\sqrt{x}');
const mounted = ref(true);
const workspace = shallowRef(null);
const options = {
  resource: { path: new URL('../resource/', document.baseURI).href },
};
// Host templates use the same public schema as built-ins; no parser changes needed.
const presets = [
  {
    id: 'team',
    label: '团队模板',
    glyph: '✧',
    section: 'extensions',
    groups: [
      {
        id: 'physics',
        label: '物理与统计',
        items: [
          { id: 'energy', label: '质能方程', source: 'E=mc^2', keywords: ['energy', '物理'] },
          {
            id: 'mean',
            label: '算术平均值',
            source: 'm=\\frac{1}{n}\\sum_{i=1}^{n}x_i',
            keywords: ['mean', '统计'],
          },
        ],
      },
    ],
  },
];
</script>

<template>
  <div class="vue-demo">
    <FormulaWorkspace
      v-if="mounted"
      ref="workspace"
      v-model="source"
      :options="options"
      :presets="presets"
    >
      <template #actions>
        <button type="button" class="kfw-text-button" @click="mounted = false">卸载编辑器</button>
      </template>
    </FormulaWorkspace>
    <div v-else class="vue-demo-unmounted">
      <span>ƒ</span>
      <h1>编辑器已卸载</h1>
      <p>公式源码已保留，可以继续编辑。</p>
      <button type="button" @click="mounted = true">重新挂载</button>
    </div>
    <p class="vue-demo-credit">KITY FORMULA <span>·</span> 用更自然的方式表达数学</p>
  </div>
</template>
