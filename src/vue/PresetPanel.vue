<script setup>
import { onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';

const props = defineProps({
  id: { type: String, required: true },
  anchor: { type: Object, required: true },
  label: { type: String, required: true },
});
const emit = defineEmits(['close', 'enter', 'leave', 'keydown']);
const panel = shallowRef(null);
const position = shallowRef({ visibility: 'hidden' });
const theme = shallowRef({});
const target = props.anchor.closest('dialog') ?? props.anchor.ownerDocument.body;
const document = props.anchor.ownerDocument;
const viewport = document.defaultView;
let observer;

function updatePosition() {
  if (!panel.value || !props.anchor.isConnected) return;
  const library = props.anchor.closest('.kfd-library');
  const bounds = library.getBoundingClientRect();
  const anchor = props.anchor.getBoundingClientRect();
  const margin = 12;
  const gap = 4;
  const width = Math.min(560, bounds.width, document.documentElement.clientWidth - 24);
  const below = viewport.innerHeight - anchor.bottom - margin - gap;
  const above = anchor.top - margin - gap;
  const opensAbove = below < 180 && above > below;
  const maxHeight = Math.max(80, Math.min(340, opensAbove ? above : below));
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
  position.value = {
    width: width + 'px',
    maxHeight: maxHeight + 'px',
    left:
      Math.max(
        margin,
        Math.min(anchor.left, document.documentElement.clientWidth - width - margin),
      ) + 'px',
    ...(opensAbove
      ? { bottom: viewport.innerHeight - anchor.top + gap + 'px' }
      : { top: anchor.bottom + gap + 'px' }),
    zIndex: zIndex + 1,
  };
}
function contains(target) {
  return panel.value?.contains(target) || props.anchor.closest('.kfd-categories').contains(target);
}
function onOutside(event) {
  if (!contains(event.target)) emit('close');
}
function onDocumentKeydown(event) {
  // Hover menus also dismiss when focus remains in the host's source field.
  if (event.key === 'Escape' && !event.defaultPrevented) emit('keydown', event);
}
function onScroll(event) {
  if (event.target === props.anchor.closest('.kfd-categories')) {
    updatePosition();
    return;
  }
  if (!panel.value?.contains(event.target)) emit('close');
}
function focusFirst(last = false) {
  const cards = [...(panel.value?.querySelectorAll('.kfd-preset:enabled') ?? [])].filter(
    (card) => card.getClientRects().length,
  );
  const groupToggles = panel.value?.querySelectorAll('.kfd-preset-group-toggle');
  const target = last
    ? (cards?.[cards.length - 1] ?? groupToggles?.[groupToggles.length - 1])
    : (cards?.[0] ?? groupToggles?.[0]);
  (target ?? panel.value)?.focus({ preventScroll: true });
}
defineExpose({ focusFirst, getElement: () => panel.value });
watch(() => props.anchor, updatePosition, { flush: 'post' });
onMounted(() => {
  updatePosition();
  observer = new ResizeObserver(updatePosition);
  observer.observe(props.anchor.closest('.kfd-library'));
  document.addEventListener('pointerdown', onOutside, true);
  document.addEventListener('focusin', onOutside);
  document.addEventListener('keydown', onDocumentKeydown, true);
  viewport.addEventListener('scroll', onScroll, true);
  viewport.addEventListener('resize', onResize);
});
function onResize() {
  emit('close');
}
onBeforeUnmount(() => {
  observer?.disconnect();
  document.removeEventListener('pointerdown', onOutside, true);
  document.removeEventListener('focusin', onOutside);
  document.removeEventListener('keydown', onDocumentKeydown, true);
  viewport.removeEventListener('scroll', onScroll, true);
  viewport.removeEventListener('resize', onResize);
});
</script>

<template>
  <Teleport :to="target">
    <section
      :id="id"
      ref="panel"
      class="kfd-preset-panel"
      :style="[theme, position]"
      role="region"
      :aria-label="label + '预设'"
      tabindex="-1"
      @pointerenter="emit('enter')"
      @pointerleave="emit('leave')"
      @keydown.capture="emit('keydown', $event)"
    >
      <slot />
    </section>
  </Teleport>
</template>
