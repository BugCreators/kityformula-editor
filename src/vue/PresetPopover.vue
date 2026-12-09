<script setup>
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import PresetPreview from './PresetPreview.vue';

const props = defineProps({
  id: { type: String, required: true },
  anchor: { type: Object, required: true },
  item: { type: Object, required: true },
  resource: { type: Object, default: () => ({}) },
});
const emit = defineEmits(['close']);
const popover = shallowRef(null);
const position = shallowRef({ visibility: 'hidden' });
const theme = shallowRef({});
const target = props.anchor.closest('dialog') ?? props.anchor.ownerDocument.body;
const viewport = props.anchor.ownerDocument.defaultView;
let observer;

function close() {
  emit('close');
}
function onScroll() {
  if (props.anchor.ownerDocument.activeElement === props.anchor) updatePosition();
  else close();
}
function updatePosition() {
  if (!popover.value || !props.anchor.isConnected) return;
  const anchor = props.anchor.getBoundingClientRect();
  const bounds = popover.value.getBoundingClientRect();
  const width = props.anchor.ownerDocument.documentElement.clientWidth;
  const height = viewport.innerHeight;
  const region = props.anchor.closest('.kfd-preset-scroll').getBoundingClientRect();
  if (anchor.bottom <= Math.max(0, region.top) || anchor.top >= Math.min(height, region.bottom)) {
    close();
    return;
  }
  const margin = 12;
  const gap = 10;
  let left = Math.min(
    Math.max(margin, anchor.left + (anchor.width - bounds.width) / 2),
    Math.max(margin, width - bounds.width - margin),
  );
  const above = anchor.top - bounds.height - gap;
  let top = Math.min(
    Math.max(margin, above >= margin ? above : anchor.bottom + gap),
    Math.max(margin, height - bounds.height - margin),
  );
  const panel = props.anchor.closest('.kfd-preset-panel')?.getBoundingClientRect();
  if (panel) {
    // Prefer the outside of the list so the enlarged formula leaves other cards visible.
    if (panel.right + gap + bounds.width <= width - margin) {
      left = panel.right + gap;
      top = Math.max(margin, Math.min(anchor.top, height - bounds.height - margin));
    } else if (panel.left - gap - bounds.width >= margin) {
      left = panel.left - gap - bounds.width;
      top = Math.max(margin, Math.min(anchor.top, height - bounds.height - margin));
    } else if (panel.top - gap - bounds.height >= margin) top = panel.top - gap - bounds.height;
    else if (panel.bottom + gap + bounds.height <= height - margin) top = panel.bottom + gap;
  }
  let zIndex = 1000;
  for (let element = props.anchor; element; element = element.parentElement) {
    zIndex = Math.max(zIndex, Number.parseInt(viewport.getComputedStyle(element).zIndex, 10) || 0);
  }
  const styles = viewport.getComputedStyle(props.anchor);
  theme.value = Object.fromEntries(
    ['--kfd-ink', '--kfd-muted', '--kfd-green', '--kfd-line'].map((name) => [
      name,
      styles.getPropertyValue(name),
    ]),
  );
  position.value = { left: left + 'px', top: top + 'px', zIndex: zIndex + 1 };
}

watch(() => props.anchor, updatePosition, { flush: 'post' });
onMounted(() => {
  updatePosition();
  observer = new ResizeObserver(updatePosition);
  observer.observe(popover.value);
  viewport.addEventListener('scroll', onScroll, true);
  viewport.addEventListener('resize', close);
});
onBeforeUnmount(() => {
  observer?.disconnect();
  viewport.removeEventListener('scroll', onScroll, true);
  viewport.removeEventListener('resize', close);
});
</script>

<template>
  <Teleport :to="target">
    <div
      :id="id"
      ref="popover"
      class="kfd-preset-popover"
      :style="[theme, position]"
      role="tooltip"
      aria-label="预设预览"
    >
      <strong>{{ item.label }}</strong>
      <div class="kfd-popover-formula">
        <PresetPreview :item="item" :resource="resource" :max-width="288" :max-height="90" />
      </div>
      <code>{{ item.source }}</code>
      <span class="kfd-popover-hint">点击或按 Enter 插入 · Esc 收起预览</span>
    </div>
  </Teleport>
</template>
