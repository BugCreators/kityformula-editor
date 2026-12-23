<script setup>
import {
  computed,
  getCurrentInstance,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  watch,
} from 'vue';
import { KityFormulaEditor } from './editor.js';
import PresetPreview from './PresetPreview.vue';
import PresetPopover from './PresetPopover.vue';
import PresetPanel from './PresetPanel.vue';
import {
  getFormulaPresetCategory,
  getPresetCategories,
  mergePresetCategories,
} from '../presets/index.js';

const props = defineProps({
  modelValue: { type: String, default: '' },
  options: { type: Object, default: () => ({}) },
  presets: { type: Array, default: () => [] },
  includeBuiltins: { type: Boolean, default: true },
  height: { type: [Number, String], default: 300 },
  historyMode: {
    type: String,
    default: 'internal',
    validator: (value) => ['internal', 'external'].includes(value),
  },
  showToolbar: { type: Boolean, default: true },
  showSource: { type: Boolean, default: true },
  showMessage: { type: Boolean, default: true },
  disabled: { type: Boolean, default: false },
});
const emit = defineEmits([
  'update:modelValue',
  'sourcechange',
  'draftchange',
  'ready',
  'error',
  'presetselect',
  'statechange',
  'focuschange',
  'destroy',
  'historyrequest',
]);
const editor = shallowRef(null);
const categoryTabs = shallowRef(null);
const presetScroll = shallowRef(null);
const presetPanel = shallowRef(null);
const categoryAnchor = shallowRef(null);
const state = shallowRef({ ready: false, canUndo: false, canRedo: false });
const activeId = ref('presets');
const previewId = ref('');
const previewAnchor = shallowRef(null);
const popoverId = 'kfd-preview-' + getCurrentInstance().uid;
const panelId = 'kfd-presets-' + getCurrentInstance().uid;
const presetFocusId = ref('');
const recentIds = ref([]);
const collapsedGroups = ref(new Set());
const draft = ref(props.modelValue);
const failure = ref('');
const notice = ref('');
const registered = shallowRef(getFormulaPresetCategory(props.options.locale));
const categories = computed(() =>
  mergePresetCategories(
    props.includeBuiltins ? getPresetCategories(props.options.locale) : [],
    registered.value.groups[0].items.length ? [registered.value] : [],
    props.presets,
  ),
);
const allItems = computed(() =>
  categories.value.flatMap((category) =>
    category.groups.flatMap((group) =>
      group.items.map((item) => ({ ...item, group: group.label })),
    ),
  ),
);
const recentItems = computed(() =>
  recentIds.value.map((id) => allItems.value.find((item) => item.id === id)).filter(Boolean),
);
const navigation = computed(() => [{ id: 'recent', label: '最近使用' }, ...categories.value]);
const activeGroups = computed(() => {
  if (activeId.value === 'recent') {
    const key = 'recent:recent-items';
    return recentItems.value.length
      ? [{ id: 'recent-items', key, label: '最近使用', items: recentItems.value }]
      : [];
  }

  return (categories.value.find((category) => category.id === activeId.value)?.groups ?? [])
    .filter((group) => group.items.length)
    .map((group) => ({
      ...group,
      key: activeId.value + ':' + group.id,
      items: group.items.map((item) => ({ ...item, group: group.label })),
    }));
});
const activeItems = computed(() => activeGroups.value.flatMap((group) => group.items));
const previewPreset = computed(
  () => activeItems.value.find((item) => item.id === previewId.value) ?? activeItems.value[0],
);
// Render the enlarged preview from LaTeX instead of enlarging a toolbar sprite.
const detailPreset = computed(() =>
  previewAnchor.value && previewPreset.value
    ? { ...previewPreset.value, preview: undefined }
    : null,
);
const activeLabel = computed(
  () => navigation.value.find((category) => category.id === activeId.value)?.label ?? '公式预设',
);
const sourceDirty = computed(() => draft.value !== props.modelValue);
let applyingHostSource = false;

watch(
  () => props.modelValue,
  (value) => {
    draft.value = value;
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
watch(
  activeItems,
  (items) => {
    hidePreview();
    if (!items.some((item) => item.id === previewId.value)) previewId.value = items[0]?.id ?? '';
    if (!items.some((item) => item.id === presetFocusId.value))
      presetFocusId.value = items[0]?.id ?? '';
  },
  { immediate: true },
);
watch([activeId, navigation], revealActiveCategory, { flush: 'post' });
watch(
  () => props.disabled,
  () => closePresets(),
);

let categoryObserver;
onMounted(() => {
  categoryObserver = new ResizeObserver(revealActiveCategory);
  categoryObserver.observe(categoryTabs.value);
  revealActiveCategory();
});
onBeforeUnmount(() => {
  categoryObserver?.disconnect();
  cancelClose();
});

let closeTimer;
function cancelClose() {
  clearTimeout(closeTimer);
}
function scheduleClose() {
  cancelClose();
  closeTimer = setTimeout(() => {
    // Keep keyboard navigation available while a card owns focus.
    if (!presetPanel.value?.getElement()?.contains(categoryTabs.value.ownerDocument.activeElement))
      closePresets();
  }, 180);
}
function closePresets(restoreFocus = false) {
  cancelClose();
  const anchor = categoryAnchor.value;
  categoryAnchor.value = null;
  hidePreview();
  if (restoreFocus) anchor?.focus({ preventScroll: true });
}
function hoverCategory(category, event) {
  if (event.pointerType !== 'touch') selectCategory(category.id, event.currentTarget);
}

function revealActiveCategory() {
  const container = categoryTabs.value;
  const tab = container?.querySelector('[aria-selected="true"]');
  if (!tab) return;
  const bounds = container.getBoundingClientRect();
  const item = tab.getBoundingClientRect();
  if (item.left < bounds.left) container.scrollLeft += item.left - bounds.left;
  else if (item.right > bounds.right) container.scrollLeft += item.right - bounds.right;
}

function refreshPresets() {
  registered.value = getFormulaPresetCategory(props.options.locale);
}
function toggleGroup(groupKey) {
  const next = new Set(collapsedGroups.value);
  if (next.has(groupKey)) next.delete(groupKey);
  else next.add(groupKey);
  collapsedGroups.value = next;
  hidePreview();
}
function groupContentId(group) {
  return panelId + '-group-' + group.key.replace(/[^\w-]/g, '-');
}
function selectCategory(id, anchor) {
  if (props.disabled) return;
  cancelClose();
  hidePreview();
  const changed = activeId.value !== id;
  activeId.value = id;
  categoryAnchor.value =
    anchor ?? categoryTabs.value?.querySelector('[data-category="' + id + '"]');
  previewId.value = '';
  if (changed && presetScroll.value) presetScroll.value.scrollTop = 0;
}
async function onCategoryKeydown(event, index) {
  if (
    event.key === 'ArrowDown' ||
    event.key === 'ArrowUp' ||
    (event.key === 'Tab' && !event.shiftKey && categoryAnchor.value)
  ) {
    event.preventDefault();
    event.stopPropagation();
    selectCategory(navigation.value[index].id, event.currentTarget);
    await nextTick();
    presetPanel.value?.focusFirst(event.key === 'ArrowUp');
    return;
  }
  let target;
  if (event.key === 'ArrowRight') target = (index + 1) % navigation.value.length;
  else if (event.key === 'ArrowLeft')
    target = (index - 1 + navigation.value.length) % navigation.value.length;
  else if (event.key === 'Home') target = 0;
  else if (event.key === 'End') target = navigation.value.length - 1;
  else return;
  event.preventDefault();
  event.stopPropagation();
  selectCategory(navigation.value[target].id);
  await nextTick();
  const tab = categoryTabs.value?.querySelectorAll('[role="tab"]')[target];
  tab?.focus({ preventScroll: true });
  revealActiveCategory();
}
function onPresetFocus(item, event) {
  presetFocusId.value = item.id;
  const container = presetScroll.value;
  const bounds = container.getBoundingClientRect();
  const card = event.currentTarget.getBoundingClientRect();
  const stickyTitle = [...container.querySelectorAll('.kfd-preset-group-title')].find((title) => {
    const titleBounds = title.getBoundingClientRect();
    return titleBounds.top <= bounds.top + 2 && titleBounds.bottom > bounds.top;
  });
  const topInset = stickyTitle?.getBoundingClientRect().height ?? 0;
  if (card.top < bounds.top + topInset) container.scrollTop += card.top - bounds.top - topInset - 2;
  else if (card.bottom > bounds.bottom) container.scrollTop += card.bottom - bounds.bottom + 4;
  showPreview(item, event);
}
function showPreview(item, event) {
  if (props.disabled || !state.value.ready || event.pointerType === 'touch') return;
  previewId.value = item.id;
  previewAnchor.value = event.currentTarget;
}
function hidePreview() {
  previewAnchor.value = null;
}
function onPreviewEscape(event) {
  if (!previewAnchor.value && !categoryAnchor.value) return;
  event.preventDefault();
  event.stopPropagation();
  if (previewAnchor.value) hidePreview();
  else closePresets(true);
}
function blockInteraction(event) {
  if (!props.disabled) return;
  event.preventDefault();
  event.stopPropagation();
}
function onKeydown(event) {
  if (event.defaultPrevented) return;
  if (props.disabled) {
    // Let keyboard users leave a disabled editor.
    if (event.key !== 'Tab') blockInteraction(event);
    return;
  }
  if (event.key === 'Escape') onPreviewEscape(event);
  if (event.key === 'Tab' && event.target === presetPanel.value?.getElement()) {
    event.preventDefault();
    event.stopPropagation();
    closePresets(event.shiftKey);
    if (!event.shiftKey) editor.value?.focus();
    return;
  }
  if (
    props.historyMode !== 'external' ||
    event.isComposing ||
    event.altKey ||
    (!event.ctrlKey && !event.metaKey)
  )
    return;
  const key = event.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  event.preventDefault();
  event.stopPropagation();
  execute(key === 'y' || event.shiftKey ? 'redo' : 'undo');
}
function execute(command, ...args) {
  if (props.disabled || !state.value.ready) return;
  if (props.historyMode === 'external' && (command === 'undo' || command === 'redo')) {
    emit('historyrequest', command);
    return;
  }
  return editor.value.execute(command, ...args);
}
function onPresetLeave(event) {
  if (event.currentTarget.ownerDocument.activeElement !== event.currentTarget) hidePreview();
}
function onPresetKeydown(event) {
  if (event.key === 'Tab') {
    event.preventDefault();
    event.stopPropagation();
    if (event.shiftKey) closePresets(true);
    else {
      closePresets();
      editor.value?.focus();
    }
    return;
  }
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const cards = [...presetScroll.value.querySelectorAll('.kfd-preset:enabled')].filter(
    (card) => card.getClientRects().length,
  );
  const index = cards.indexOf(event.currentTarget);
  let target = index;
  if (event.key === 'Home') target = 0;
  else if (event.key === 'End') target = cards.length - 1;
  else if (event.key === 'ArrowLeft') target = Math.max(0, index - 1);
  else if (event.key === 'ArrowRight') target = Math.min(cards.length - 1, index + 1);
  else {
    const current = event.currentTarget.getBoundingClientRect();
    const direction = event.key === 'ArrowUp' ? -1 : 1;
    const candidates = cards
      .map((card, position) => ({ position, bounds: card.getBoundingClientRect() }))
      .filter(({ bounds }) => (bounds.top - current.top) * direction > 1)
      .sort(
        (a, b) =>
          Math.abs(a.bounds.top - current.top) - Math.abs(b.bounds.top - current.top) ||
          Math.abs(a.bounds.left + a.bounds.width / 2 - (current.left + current.width / 2)) -
            Math.abs(b.bounds.left + b.bounds.width / 2 - (current.left + current.width / 2)),
      );
    target = candidates[0]?.position ?? index;
  }
  event.preventDefault();
  event.stopPropagation();
  cards[target]?.focus({ preventScroll: true });
}
function onStateChange(value) {
  state.value = value;
  emit('statechange', value);
}
function emitSource(value, detail) {
  if (props.historyMode === 'external' && (detail?.origin === 'render' || applyingHostSource))
    return;
  emit('update:modelValue', value === '\\placeholder' ? '' : value);
}
function onSourceChange(value, detail) {
  failure.value = '';
  if (props.historyMode === 'external' && (detail?.origin === 'render' || applyingHostSource))
    return;
  const source = value === '\\placeholder' ? '' : value;
  draft.value = source;
  emit('sourcechange', source);
}
function onError(error) {
  failure.value = error.message;
  emit('error', error);
}
function insertPreset(item) {
  if (props.disabled || !state.value.ready) return;
  closePresets();
  try {
    editor.value.insert(item.source);
    previewId.value = item.id;
    recentIds.value = [item.id, ...recentIds.value.filter((id) => id !== item.id)].slice(0, 12);
    notice.value = '已插入 ' + item.label;
    failure.value = '';
    emit('presetselect', item);
  } catch (error) {
    onError(error);
  }
}
function applySource() {
  if (props.disabled || !state.value.ready) return false;
  try {
    applyingHostSource = !props.showSource;
    editor.value.render(props.showSource ? draft.value : props.modelValue);
    notice.value = '源码已应用';
    failure.value = '';
    return true;
  } catch (error) {
    onError(error);
    return false;
  } finally {
    applyingHostSource = false;
  }
}
function onDraftInput() {
  emit('draftchange', draft.value);
}
defineExpose({
  applySource,
  getDraft: () => (props.showSource ? draft.value : props.modelValue),
  getEditor: () => editor.value?.getEditor(),
  getState: () => state.value,
  execute,
  focus: () => !props.disabled && editor.value?.focus(),
  insertPreset,
  refreshPresets,
});
</script>

<template>
  <section
    class="kfd"
    :class="{ 'is-disabled': disabled }"
    :aria-disabled="disabled || undefined"
    aria-label="公式编辑器"
    @keydown.capture="onKeydown"
    @pointerdown.capture="blockInteraction"
    @click.capture="blockInteraction"
    @beforeinput.capture="blockInteraction"
    @paste.capture="blockInteraction"
    @cut.capture="blockInteraction"
    @drop.capture="blockInteraction"
  >
    <fieldset class="kfd-controls" :disabled="disabled">
      <div class="kfd-layout">
        <aside class="kfd-library" aria-label="公式预设">
          <div ref="categoryTabs" class="kfd-categories" role="tablist" aria-label="预设分类">
            <button
              v-for="(category, index) in navigation"
              :key="category.id"
              type="button"
              role="tab"
              :aria-selected="activeId === category.id"
              :aria-expanded="!!categoryAnchor && activeId === category.id"
              :aria-controls="categoryAnchor && activeId === category.id ? panelId : undefined"
              :tabindex="activeId === category.id ? 0 : -1"
              :disabled="disabled"
              :class="{ 'is-active': activeId === category.id }"
              :data-category="category.id"
              @mousedown.prevent
              @pointerenter="hoverCategory(category, $event)"
              @pointerleave="scheduleClose"
              @click="selectCategory(category.id, $event.currentTarget)"
              @keydown="onCategoryKeydown($event, index)"
            >
              {{ category.label }}
              <span v-if="category.id === 'recent'" class="kfd-recent-count">{{
                recentItems.length
              }}</span>
            </button>
          </div>
        </aside>

        <section class="kfd-canvas-panel" aria-label="公式预览">
          <div
            v-if="showToolbar"
            class="kfd-toolbar"
            role="toolbar"
            aria-label="公式编辑操作"
            @mousedown.prevent
          >
            <div class="kfd-toolbar-group">
              <span class="kfd-canvas-title">公式画布</span>
              <button
                v-if="historyMode === 'internal'"
                type="button"
                class="kfd-history-button"
                :disabled="disabled || !state.canUndo"
                @click="execute('undo')"
              >
                撤销
              </button>
              <button
                v-if="historyMode === 'internal'"
                type="button"
                class="kfd-history-button"
                :disabled="disabled || !state.canRedo"
                @click="execute('redo')"
              >
                重做
              </button>
            </div>
            <span class="kfd-status" role="status">{{
              state.ready ? '画布就绪' : '正在初始化…'
            }}</span>
          </div>
          <KityFormulaEditor
            ref="editor"
            :model-value="modelValue || '\\placeholder'"
            :options="options"
            :height="height"
            @update:model-value="emitSource"
            @sourcechange="onSourceChange"
            @statechange="onStateChange"
            @ready="emit('ready', $event)"
            @error="onError"
            @focuschange="emit('focuschange', $event)"
            @destroy="emit('destroy')"
          />
        </section>
      </div>

      <section v-if="showSource" class="kfd-source" aria-label="LaTeX 源码">
        <div class="kfd-source-heading">
          <span>LaTeX 源码</span>
          <span>{{ draft.length }} 字符<span v-if="sourceDirty"> · 未应用</span></span>
        </div>
        <div class="kfd-source-row">
          <textarea
            v-model="draft"
            rows="2"
            spellcheck="false"
            :disabled="disabled"
            aria-label="LaTeX 源码"
            placeholder="输入或编辑 LaTeX 源码"
            @input="onDraftInput"
          ></textarea>
          <button
            type="button"
            class="kfd-apply-button"
            :disabled="disabled || !state.ready || !sourceDirty"
            @click="applySource"
          >
            应用
          </button>
        </div>
      </section>
      <p v-if="showMessage" class="kfd-message" :class="{ 'is-error': failure }" role="status">
        {{ failure || notice || '悬停分类展开预设，点击即可插入；分类按 ↓ 进入列表，Esc 收起。' }}
      </p>
    </fieldset>
    <PresetPanel
      v-if="categoryAnchor && !disabled"
      :id="panelId"
      ref="presetPanel"
      :anchor="categoryAnchor"
      :label="activeLabel"
      @close="closePresets()"
      @enter="cancelClose"
      @leave="scheduleClose"
      @keydown="onKeydown"
    >
      <div class="kfd-library-heading">
        <h2>{{ activeLabel }}</h2>
        <span>{{ activeItems.length }} 项 · 点击即插入</span>
      </div>
      <div
        ref="presetScroll"
        class="kfd-preset-scroll"
        role="region"
        :aria-label="activeLabel + '预设'"
      >
        <div v-if="activeItems.length" class="kfd-preset-groups">
          <section
            v-for="group in activeGroups"
            :key="group.id"
            class="kfd-preset-group"
            role="group"
            :aria-label="group.label"
          >
            <h3 class="kfd-preset-group-title">
              <button
                type="button"
                class="kfd-preset-group-toggle"
                :aria-expanded="!collapsedGroups.has(group.key)"
                :aria-controls="groupContentId(group)"
                @mousedown.prevent
                @click="toggleGroup(group.key)"
              >
                <span>{{ group.label }}</span>
                <span class="kfd-preset-group-chevron" aria-hidden="true"></span>
              </button>
            </h3>
            <div
              v-show="!collapsedGroups.has(group.key)"
              :id="groupContentId(group)"
              class="kfd-preset-grid"
            >
              <button
                v-for="item in group.items"
                :key="item.id"
                type="button"
                class="kfd-preset"
                :class="{
                  'is-wide': item.preview?.width > 100,
                  'is-selected': item.id === previewPreset?.id,
                }"
                :disabled="disabled || !state.ready"
                :tabindex="item.id === presetFocusId ? 0 : -1"
                :data-preset="item.id"
                :aria-label="'插入 ' + item.label"
                :aria-describedby="previewAnchor && previewId === item.id ? popoverId : undefined"
                @mousedown.prevent
                @pointerenter="showPreview(item, $event)"
                @pointerleave="onPresetLeave"
                @focus="onPresetFocus(item, $event)"
                @blur="hidePreview"
                @keydown="onPresetKeydown"
                @click="insertPreset(item)"
              >
                <PresetPreview
                  :item="item"
                  :resource="options.resource"
                  :max-width="item.preview?.width > 100 ? 228 : 112"
                  :max-height="46"
                />
                <span class="kfd-preset-label">{{ item.label }}</span>
              </button>
            </div>
          </section>
        </div>
        <div v-else class="kfd-empty">
          <span>{{
            activeId === 'recent' ? '插入过的预设会出现在这里，方便再次使用' : '暂无可用预设'
          }}</span>
        </div>
      </div>
    </PresetPanel>
    <PresetPopover
      v-if="detailPreset"
      :id="popoverId"
      :anchor="previewAnchor"
      :item="detailPreset"
      :resource="options.resource"
      @close="hidePreview"
    />
  </section>
</template>
