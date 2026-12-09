<script setup>
import { computed, ref, shallowRef, watch } from 'vue';
import { KityFormulaEditor } from './editor.js';
import PresetPreview from './PresetPreview.vue';
import {
  getPresetCategories,
  getFormulaPresetCategory,
  mergePresetCategories,
} from '../presets/index.js';

const props = defineProps({
  modelValue: { type: String, default: '\\placeholder' },
  options: { type: Object, default: () => ({}) },
  presets: { type: Array, default: () => [] },
  includeBuiltins: { type: Boolean, default: true },
  title: { type: String, default: '公式编辑器' },
  height: { type: [Number, String], default: 360 },
});
const emit = defineEmits([
  'update:modelValue',
  'ready',
  'error',
  'sourcechange',
  'statechange',
  'focuschange',
  'destroy',
  'presetselect',
  'copy',
]);
const editor = shallowRef(null);
const searchInput = shallowRef(null);
const query = ref('');
const activeId = ref('presets');
const recentIds = ref([]);
const draft = ref(props.modelValue);
const sourceOpen = ref(true);
const zoom = ref(1);
const notice = ref('');
const failure = ref('');
const state = shallowRef({ ready: false, focused: false, canUndo: false, canRedo: false });
const registeredPresets = shallowRef(getFormulaPresetCategory(props.options.locale));
const categories = computed(() => {
  const registered = registeredPresets.value;
  return mergePresetCategories(
    props.includeBuiltins ? getPresetCategories(props.options.locale) : [],
    registered.groups[0].items.length ? [registered] : [],
    props.presets,
  );
});
const allItems = computed(() =>
  categories.value.flatMap((category) =>
    category.groups.flatMap((group) =>
      group.items.map((item) => ({ ...item, category: category.label, group: group.label })),
    ),
  ),
);
const sections = computed(() =>
  [
    { id: 'structures', label: '公式与结构' },
    { id: 'symbols', label: '符号与字母' },
    { id: 'extensions', label: '我的扩展' },
  ]
    .map((section) => ({
      ...section,
      categories: categories.value.filter(
        (category) => (category.section ?? 'extensions') === section.id,
      ),
    }))
    .filter((section) => section.categories.length),
);
const activeCategory = computed(() =>
  categories.value.find((category) => category.id === activeId.value),
);
const matches = computed(() => {
  const term = query.value.trim().toLowerCase();
  return allItems.value.filter((item) =>
    [item.label, item.source, item.category, item.group, ...(item.keywords ?? [])]
      .join(' ')
      .toLowerCase()
      .includes(term),
  );
});
const groups = computed(() => {
  if (query.value.trim()) return [{ id: 'search', label: '搜索结果', items: matches.value }];
  if (activeId.value === 'recent')
    return [
      {
        id: 'recent',
        label: '最近插入',
        items: recentIds.value
          .map((id) => allItems.value.find((item) => item.id === id))
          .filter(Boolean),
      },
    ];
  return activeCategory.value?.groups ?? [];
});
const visibleCount = computed(() =>
  groups.value.reduce((sum, group) => sum + group.items.length, 0),
);
const panelTitle = computed(() =>
  query.value.trim()
    ? '搜索预设'
    : activeId.value === 'recent'
      ? '最近使用'
      : (activeCategory.value?.label ?? '公式预设'),
);
const isSymbolCategory = computed(
  () => !query.value.trim() && activeCategory.value?.section === 'symbols',
);
const sourceDirty = computed(() => draft.value !== props.modelValue);
const scope = computed(() => ({
  state: state.value,
  editor: editor.value,
  categories: categories.value,
  refreshPresets,
  insertPreset,
}));

watch(
  () => props.modelValue,
  (source) => {
    draft.value = source;
  },
);
watch(
  categories,
  (value) => {
    if (activeId.value !== 'recent' && !value.some((category) => category.id === activeId.value))
      activeId.value = value[0]?.id ?? '';
  },
  { immediate: true },
);

function refreshPresets() {
  registeredPresets.value = getFormulaPresetCategory(props.options.locale);
}
function selectCategory(id) {
  activeId.value = id;
  query.value = '';
}
function reportError(error) {
  failure.value = error.message;
  notice.value = '';
  emit('error', error);
}
function run(action) {
  try {
    action();
    failure.value = '';
  } catch (error) {
    reportError(error);
  }
}
function insertPreset(item) {
  if (!state.value.ready) return;
  run(() => {
    editor.value.insert(item.source);
    recentIds.value = [item.id, ...recentIds.value.filter((id) => id !== item.id)].slice(0, 16);
    notice.value = '已插入 ' + item.label;
    emit('presetselect', item);
  });
}
function execute(command, ...args) {
  run(() => {
    const result = editor.value.execute(command, ...args);
    if (command === 'grid.edit')
      notice.value = result ? '矩阵已更新' : '请先将光标放入需要编辑的矩阵单元格。';
  });
}
function updateState(next) {
  state.value = next;
  emit('statechange', next);
}
function updateSource(source) {
  draft.value = source;
  emit('sourcechange', source);
}
function onReady(instance) {
  failure.value = '';
  notice.value = '';
  emit('ready', instance);
}
function applySource() {
  run(() => {
    editor.value.render(draft.value);
    notice.value = '源码已应用';
  });
}
function changeZoom(value) {
  run(() => {
    zoom.value = Math.max(0.5, Math.min(2, Math.round(value * 10) / 10));
    editor.value.getEditor().requestService('render.set.canvas.zoom', zoom.value);
    editor.value.resize();
  });
}
async function copySource() {
  try {
    await navigator.clipboard.writeText(props.modelValue);
    failure.value = '';
    notice.value = 'LaTeX 已复制';
    emit('copy', props.modelValue);
  } catch {
    failure.value = '复制失败，请在下方源码区选择并复制。';
    sourceOpen.value = true;
  }
}
defineExpose({
  getEditor: () => editor.value?.getEditor(),
  refreshPresets,
  insertPreset,
  focus: () => editor.value.focus(),
});
</script>

<template>
  <section
    class="kfw"
    aria-label="公式编辑工作台"
    @keydown.ctrl.k.prevent="searchInput?.focus()"
    @keydown.meta.k.prevent="searchInput?.focus()"
  >
    <header class="kfw-header">
      <div class="kfw-brand">
        <span class="kfw-brand-mark" aria-hidden="true">ƒ</span>
        <div>
          <h1>{{ title }}</h1>
          <p>让数学表达，清晰而自然。</p>
        </div>
        <span class="kfw-badge">FORMULA STUDIO</span>
      </div>
      <div class="kfw-header-actions">
        <slot name="actions" v-bind="scope"></slot>
        <button type="button" class="kfw-button kfw-copy" @click="copySource">
          <span aria-hidden="true">⧉</span> 复制 LaTeX
        </button>
      </div>
    </header>
    <div class="kfw-layout">
      <nav class="kfw-navigation" aria-label="预设分类">
        <div class="kfw-nav-intro">
          <span>素材库</span><span class="kfw-count">{{ allItems.length }}</span>
        </div>
        <button
          type="button"
          class="kfw-nav-item"
          :class="{ 'is-active': activeId === 'recent' }"
          :aria-pressed="activeId === 'recent'"
          @click="selectCategory('recent')"
        >
          <span class="kfw-nav-glyph">◷</span><span>最近使用</span
          ><small>{{ recentIds.length }}</small>
        </button>
        <div v-for="section in sections" :key="section.id" class="kfw-nav-section">
          <p>{{ section.label }}</p>
          <button
            v-for="category in section.categories"
            :key="category.id"
            type="button"
            class="kfw-nav-item"
            :class="{ 'is-active': activeId === category.id }"
            :aria-pressed="activeId === category.id"
            :data-category="category.id"
            @click="selectCategory(category.id)"
          >
            <span class="kfw-nav-glyph" aria-hidden="true">{{
              category.glyph ?? '✧'
            }}</span><span>{{ category.label }}</span
            ><small>{{
              category.groups.reduce((sum, group) => sum + group.items.length, 0)
            }}</small>
          </button>
        </div>
        <slot name="navigation-footer" v-bind="scope"
          ><div class="kfw-nav-tip">
            <span aria-hidden="true">✧</span>
            <p>从一个符号开始，<br />写下你的下一种可能。</p>
          </div></slot
        >
      </nav>
      <main class="kfw-workspace">
        <div class="kfw-document-heading">
          <div>
            <span class="kfw-eyebrow">WORKSPACE</span>
            <h2>把想法写成公式</h2>
          </div>
          <span class="kfw-live"><i></i>{{ state.ready ? '编辑器就绪' : '正在初始化' }}</span>
        </div>
        <div class="kfw-canvas-card">
          <div class="kfw-commandbar" role="toolbar" aria-label="编辑操作" @mousedown.prevent>
            <div class="kfw-command-group">
              <button
                type="button"
                class="kfw-icon-button"
                aria-label="撤销"
                title="撤销 Ctrl+Z"
                :disabled="!state.canUndo"
                @click="execute('undo')"
              >
                ↶
              </button>
              <button
                type="button"
                class="kfw-icon-button"
                aria-label="重做"
                title="重做 Ctrl+Y"
                :disabled="!state.canRedo"
                @click="execute('redo')"
              >
                ↷
              </button>
              <span class="kfw-divider"></span>
              <button
                type="button"
                class="kfw-text-button"
                :disabled="!state.ready"
                @click="execute('selectAll')"
              >
                全选
              </button>
            </div>
            <div class="kfw-command-group">
              <button
                type="button"
                class="kfw-icon-button"
                aria-label="缩小"
                :disabled="!state.ready || zoom <= 0.5"
                @click="changeZoom(zoom - 0.1)"
              >
                −
              </button>
              <button
                type="button"
                class="kfw-zoom"
                aria-label="重置缩放"
                :disabled="!state.ready"
                @click="changeZoom(1)"
              >
                {{ Math.round(zoom * 100) }}%
              </button>
              <button
                type="button"
                class="kfw-icon-button"
                aria-label="放大"
                :disabled="!state.ready || zoom >= 2"
                @click="changeZoom(zoom + 0.1)"
              >
                +
              </button>
            </div>
          </div>
          <KityFormulaEditor
            ref="editor"
            :model-value="modelValue"
            :options="options"
            :height="height"
            @update:model-value="emit('update:modelValue', $event)"
            @sourcechange="updateSource"
            @statechange="updateState"
            @focuschange="emit('focuschange', $event)"
            @ready="onReady"
            @error="reportError"
            @destroy="emit('destroy')"
          >
            <template #footer="{ state: current }"
              ><div class="kfw-canvas-footer" data-testid="editor-state">
                <span class="kfw-focus-status"
                  ><i :class="{ 'is-focused': current.focused }"></i
                  >{{
                    current.ready
                      ? current.focused
                        ? '正在编辑'
                        : '点击画布开始编辑'
                      : '正在加载字体…'
                  }}</span
                ><span>可视化编辑 · LaTeX</span>
              </div></template
            >
          </KityFormulaEditor>
        </div>
        <div class="kfw-grid-tools">
          <span>矩阵操作</span>
          <div @mousedown.prevent>
            <button
              v-for="action in [
                { label: '+ 行', command: 'row.insert' },
                { label: '− 行', command: 'row.delete' },
                { label: '+ 列', command: 'column.insert' },
                { label: '− 列', command: 'column.delete' },
              ]"
              :key="action.command"
              type="button"
              class="kfw-grid-button"
              :disabled="!state.ready"
              :title="'将光标放入矩阵后操作'"
              @click="execute('grid.edit', action.command)"
            >
              {{ action.label }}
            </button>
          </div>
        </div>
        <section class="kfw-source" aria-label="LaTeX 源码">
          <div class="kfw-source-header">
            <button type="button" :aria-expanded="sourceOpen" @click="sourceOpen = !sourceOpen">
              <span class="kfw-code-icon" aria-hidden="true">&lt;/&gt;</span> LaTeX 源码
              <span aria-hidden="true">{{ sourceOpen ? '⌃' : '⌄' }}</span></button
            ><span>{{ draft.length }} 字符<span v-if="sourceDirty"> · 未应用</span></span>
          </div>
          <div v-show="sourceOpen" class="kfw-source-body">
            <textarea
              v-model="draft"
              rows="3"
              spellcheck="false"
              aria-label="LaTeX 源码"
            ></textarea>
            <div class="kfw-source-actions">
              <span>支持直接编辑 LaTeX</span
              ><button
                type="button"
                class="kfw-apply-button"
                :disabled="!state.ready || !sourceDirty"
                @click="applySource"
              >
                应用源码 <span aria-hidden="true">↵</span>
              </button>
            </div>
          </div>
        </section>
        <p class="kfw-notice" :class="{ 'is-error': failure }" role="status">
          {{ failure || notice || '选择右侧预设插入公式，也可以在画布中直接输入。' }}
        </p>
        <slot name="footer" v-bind="scope"
          ><div class="kfw-shortcuts">
            <span><kbd>Ctrl</kbd> + <kbd>Z</kbd> 撤销</span
            ><span><kbd>Ctrl</kbd> + <kbd>K</kbd> 搜索预设</span
            ><span><kbd>←</kbd> <kbd>→</kbd> 移动光标</span>
          </div></slot
        >
      </main>
      <aside class="kfw-library" aria-label="公式预设库">
        <div class="kfw-library-search">
          <span aria-hidden="true">⌕</span
          ><input
            ref="searchInput"
            v-model="query"
            type="search"
            placeholder="搜索符号、公式或 LaTeX"
            aria-label="搜索预设"
            @keydown.esc="query = ''"
          /><kbd v-if="!query">Ctrl K</kbd>
        </div>
        <div class="kfw-library-heading">
          <div>
            <span class="kfw-eyebrow">INSERT FORMULA</span>
            <h2>{{ panelTitle }}</h2>
          </div>
          <span class="kfw-count">{{ visibleCount }}</span>
        </div>
        <div class="kfw-preset-scroll">
          <template v-if="visibleCount">
            <section v-for="group in groups" :key="group.id" class="kfw-preset-group">
              <h3 v-if="group.items.length">{{ group.label }}</h3>
              <div
                class="kfw-preset-grid"
                :class="{
                  'is-symbols': isSymbolCategory,
                  'is-wide': activeId === 'presets' && !query.trim(),
                }"
              >
                <button
                  v-for="item in group.items"
                  :key="item.id"
                  type="button"
                  class="kfw-preset"
                  :class="{ 'is-wide': item.preview?.width > 140 }"
                  :disabled="!state.ready"
                  :aria-label="'插入 ' + item.label"
                  :title="item.label + '\n' + item.source"
                  :data-preset="item.id"
                  @mousedown.prevent
                  @click="insertPreset(item)"
                >
                  <slot name="preset" :item="item" :category="activeCategory"
                    ><PresetPreview :item="item" :resource="options.resource" /><span
                      v-if="!isSymbolCategory"
                      class="kfw-preset-label"
                      >{{ item.label }}</span
                    ></slot
                  >
                </button>
              </div>
            </section>
          </template>
          <div v-else class="kfw-empty">
            <span aria-hidden="true">{{ query ? '⌕' : '◷' }}</span>
            <h3>{{ query ? '没有找到匹配预设' : '从一个预设开始' }}</h3>
            <p>
              {{
                query
                  ? '试试分类名称或 LaTeX 命令，例如 frac。'
                  : '你插入的预设会显示在这里，方便再次使用。'
              }}
            </p>
            <button v-if="query" type="button" @click="query = ''">清除搜索</button>
          </div>
        </div>
        <div class="kfw-library-footer">
          <span aria-hidden="true">↖</span> 点击预设，插入到当前光标位置
        </div>
      </aside>
    </div>
  </section>
</template>
