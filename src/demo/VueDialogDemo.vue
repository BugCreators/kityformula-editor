<script setup>
import { computed, nextTick, ref, shallowRef } from 'vue';
import { FormulaDialogEditor } from '../vue/index.js';

const visible = ref(true);
const editor = shallowRef(null);
const latex = ref('\\frac{a}{b}+\\sqrt{x}');
const history = ref([latex.value]);
const historyIndex = ref(0);
const dialogLatex = computed(() => history.value[historyIndex.value]);
const canUndo = computed(() => historyIndex.value > 0);
const canRedo = computed(() => historyIndex.value < history.value.length - 1);
const ready = ref(false);
const visualError = ref('');
const options = {
  resource: { path: new URL('../resource/', document.baseURI).href },
};
const presets = [
  {
    id: 'dialog-demo',
    label: '示例扩展',
    section: 'extensions',
    groups: [
      {
        id: 'classroom',
        label: '课堂常用',
        items: [
          { id: 'quadratic', label: '一元二次方程', source: 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}' },
          { id: 'energy', label: '质能方程', source: 'E=mc^2' },
        ],
      },
    ],
  },
];
const canConfirm = computed(() => !!dialogLatex.value.trim());

function recordDraft(source) {
  if (source === dialogLatex.value) return;
  history.value.splice(historyIndex.value + 1, history.value.length, source);
  if (history.value.length > 101) history.value.shift();
  historyIndex.value = history.value.length - 1;
  visualError.value = '';
}
async function restoreHistory(command, focusCanvas = false) {
  const next = historyIndex.value + (command === 'undo' ? -1 : 1);
  if (next < 0 || next >= history.value.length) return;
  historyIndex.value = next;
  visualError.value = '';
  if (focusCanvas && ready.value) {
    await nextTick();
    if (!visualError.value) editor.value?.focus();
  }
}
function onHistoryKeydown(event) {
  if (event.isComposing || event.altKey || (!event.ctrlKey && !event.metaKey)) return;
  const key = event.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  event.preventDefault();
  event.stopPropagation();
  restoreHistory(key === 'y' || event.shiftKey ? 'redo' : 'undo');
}

function openDialog() {
  history.value = [latex.value];
  historyIndex.value = 0;
  ready.value = false;
  visualError.value = '';
  visible.value = true;
}
function confirm() {
  if (!canConfirm.value) return;
  latex.value = dialogLatex.value;
  visible.value = false;
}
</script>

<template>
  <main class="dialog-demo">
    <span class="dialog-demo-eyebrow">MODAL FORMULA EDITOR</span>
    <h1>弹窗公式编辑器</h1>
    <p>使用简版 Vue 编辑面板嵌入现有弹窗；弹窗标题、取消与确认操作由宿主页面管理。</p>
    <div class="dialog-demo-preview">
      <span>当前公式</span>
      <code>{{ latex }}</code>
    </div>
    <button type="button" @click="openDialog">编辑公式</button>
  </main>

  <div v-if="visible" class="dialog-demo-overlay" @keydown.esc="visible = false">
    <section
      class="dialog-demo-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <header class="dialog-demo-header">
        <div class="dialog-demo-heading" @keydown="onHistoryKeydown">
          <h2 id="dialog-title">编辑公式</h2>
          <div class="dialog-demo-history">
            <button type="button" :disabled="!canUndo" @click="restoreHistory('undo')">撤销</button>
            <button type="button" :disabled="!canRedo" @click="restoreHistory('redo')">重做</button>
          </div>
        </div>
        <button type="button" aria-label="关闭" @click="visible = false">×</button>
      </header>
      <div class="dialog-demo-body">
        <FormulaDialogEditor
          ref="editor"
          :model-value="dialogLatex"
          :options="options"
          :presets="presets"
          :disabled="!!visualError"
          history-mode="external"
          :show-toolbar="false"
          :show-source="false"
          :show-message="false"
          @update:model-value="recordDraft"
          @historyrequest="restoreHistory($event, true)"
          @ready="ready = true"
          @error="visualError = $event.message"
        />
        <p v-if="!ready || visualError" class="dialog-demo-status" role="status">
          {{ visualError ? '当前源码无法可视化，可继续编辑源码或撤销。' : '正在加载公式编辑器…' }}
        </p>
        <section class="dialog-demo-source" aria-label="LaTeX 源码">
          <label for="dialog-demo-latex">LaTeX 源码</label>
          <textarea
            id="dialog-demo-latex"
            :value="dialogLatex"
            rows="2"
            spellcheck="false"
            aria-label="LaTeX 源码"
            @input="recordDraft($event.target.value)"
            @keydown="onHistoryKeydown"
          ></textarea>
        </section>
      </div>
      <footer class="dialog-demo-footer">
        <span>弹窗统一管理源码与历史，确认后保存。</span>
        <div>
          <button type="button" class="dialog-demo-cancel" @click="visible = false">取消</button>
          <button
            type="button"
            class="dialog-demo-confirm"
            :disabled="!canConfirm"
            @click="confirm"
          >
            确定
          </button>
        </div>
      </footer>
    </section>
  </div>
</template>
