<script setup>
import { computed, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import { Assembly } from 'kityformula-parser';
import renderer, { expressionRegistry } from '../kf.js';
import EditorParser from '../parse/parser.js';

const previewObservers = new WeakMap();
let viewportPreviewObserver;

function getPreviewObserver(root) {
  let store = root ? previewObservers.get(root) : viewportPreviewObserver;
  if (store) return store;

  store = { callbacks: new Map(), observer: null };
  store.observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const callback = store.callbacks.get(entry.target);
        store.callbacks.delete(entry.target);
        store.observer.unobserve(entry.target);
        callback?.();
      }
      if (store.callbacks.size) return;
      store.observer.disconnect();
      if (root) previewObservers.delete(root);
      else if (viewportPreviewObserver === store) viewportPreviewObserver = null;
    },
    { root, rootMargin: '120px 0px' },
  );
  if (root) previewObservers.set(root, store);
  else viewportPreviewObserver = store;
  return store;
}

function observePreview(element, root, callback) {
  const store = getPreviewObserver(root);
  store.callbacks.set(element, callback);
  store.observer.observe(element);
  return () => {
    if (!store.callbacks.delete(element)) return;
    store.observer.unobserve(element);
    if (store.callbacks.size) return;
    store.observer.disconnect();
    if (root) previewObservers.delete(root);
    else if (viewportPreviewObserver === store) viewportPreviewObserver = null;
  };
}

const props = defineProps({
  item: { type: Object, required: true },
  resource: { type: Object, default: () => ({}) },
  maxWidth: { type: Number, default: 228 },
  maxHeight: { type: Number, default: 48 },
});
const host = shallowRef(null);
const failed = shallowRef(false);
const shouldRender = shallowRef(false);
let paper;
let revision = 0;
let stopObserving;
const spriteStyle = computed(() => {
  const preview = props.item.preview;
  if (!preview) return {};
  const scale = Math.min(1, props.maxWidth / preview.width, props.maxHeight / preview.height);
  return {
    width: preview.width + 'px',
    height: preview.height + 'px',
    backgroundImage: 'url(' + JSON.stringify(preview.src) + ')',
    backgroundPosition: -preview.x + 'px ' + -preview.y + 'px',
    transform: 'scale(' + scale + ')',
  };
});

watch(
  [
    host,
    () => props.item,
    () => props.resource,
    () => props.maxWidth,
    () => props.maxHeight,
    shouldRender,
  ],
  async () => {
    const current = ++revision;
    paper?.node.remove();
    paper = null;
    failed.value = false;
    if (!host.value || props.item.preview || !shouldRender.value) return;
    try {
      const Formula = await renderer.ResourceManager.ready(undefined, props.resource);
      if (current !== revision || !host.value) return;
      paper = new Formula(host.value, { fontsize: 28, autoresize: true, padding: [2] });
      const parser = new EditorParser({ registerService() {}, registerCommand() {} });
      new Assembly(paper, expressionRegistry).regenerateBy(parser.parse(props.item.source, true));
      const box = paper.getContentContainer().getRenderBox('paper');
      paper.setViewBox(box.x - 3, box.y - 3, box.width + 6, box.height + 6);
      const scale = Math.min(
        1,
        props.maxWidth / (box.width + 6),
        props.maxHeight / (box.height + 6),
      );
      paper.node.setAttribute('width', (box.width + 6) * scale);
      paper.node.setAttribute('height', (box.height + 6) * scale);
    } catch {
      if (current === revision) {
        paper?.node.remove();
        paper = null;
        failed.value = true;
      }
    }
  },
  { flush: 'post' },
);

onMounted(() => {
  if (props.item.preview || !host.value) return;
  if (typeof IntersectionObserver === 'undefined') {
    shouldRender.value = true;
    return;
  }
  stopObserving = observePreview(host.value, host.value.closest('.kfd-preset-scroll'), () => {
    shouldRender.value = true;
    stopObserving?.();
    stopObserving = undefined;
  });
});

onBeforeUnmount(() => {
  stopObserving?.();
  revision++;
  paper?.node.remove();
});
</script>

<template>
  <span class="kfw-preview" aria-hidden="true">
    <span v-if="item.preview" class="kfw-sprite" :style="spriteStyle"></span>
    <span v-else ref="host" class="kfw-live-preview"></span>
    <span v-if="failed" class="kfw-preview-fallback">{{ item.label }}</span>
  </span>
</template>
