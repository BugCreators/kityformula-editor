<script setup>
import { computed, shallowRef, watch, onBeforeUnmount } from 'vue';
import { Assembly } from 'kityformula-parser';
import renderer, { expressionRegistry } from '../kf.js';
import EditorParser from '../parse/parser.js';

const props = defineProps({
  item: { type: Object, required: true },
  resource: { type: Object, default: () => ({}) },
  maxWidth: { type: Number, default: 228 },
  maxHeight: { type: Number, default: 48 },
});
const host = shallowRef(null);
const failed = shallowRef(false);
let paper;
let revision = 0;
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
  [host, () => props.item, () => props.resource, () => props.maxWidth, () => props.maxHeight],
  async () => {
    const current = ++revision;
    paper?.node.remove();
    paper = null;
    failed.value = false;
    if (!host.value || props.item.preview) return;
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

onBeforeUnmount(() => {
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
