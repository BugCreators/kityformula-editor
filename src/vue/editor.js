import { defineComponent, h, onBeforeUnmount, onMounted, shallowRef, watch } from 'vue';
import { createEditorCore } from '../core.js';

export const KityFormulaEditor = defineComponent({
  name: 'KityFormulaEditor',
  props: {
    modelValue: { type: String, default: '\\placeholder' },
    options: { type: Object, default: () => ({}) },
    height: { type: [Number, String], default: 240 },
  },
  emits: [
    'update:modelValue',
    'sourcechange',
    'statechange',
    'focuschange',
    'ready',
    'error',
    'destroy',
  ],
  setup(props, { emit, expose, slots }) {
    const canvas = shallowRef(null);
    const editor = shallowRef(null);
    const state = shallowRef({
      ready: false,
      destroyed: false,
      focused: false,
      canUndo: false,
      canRedo: false,
      source: props.modelValue,
    });
    const error = shallowRef(null);
    const subscriptions = [];
    let reportedSource;
    let syncingValue = false;

    const reportError = (cause) => {
      error.value = cause;
      emit('error', cause);
    };
    const reportSource = (source, origin = 'input') => {
      const detail = { origin };
      const changed = source !== reportedSource;
      // A parent prop can lag behind multiple synchronous edits in the same Vue tick.
      if (changed || source !== props.modelValue) emit('update:modelValue', source, detail);
      if (!changed) return;
      reportedSource = source;
      emit('sourcechange', source, detail);
    };
    const syncValue = (value) => {
      if (!editor.value?.isReady()) return;
      syncingValue = true;
      try {
        editor.value.render(value);
        error.value = null;
        reportSource(editor.value.getSource(), 'render');
      } catch (cause) {
        reportError(cause);
      } finally {
        syncingValue = false;
      }
    };
    const invoke = (method, ...args) => {
      if (!editor.value?.isReady())
        throw new Error('Wait for the editor ready event before editing.');
      return editor.value[method](...args);
    };
    const actions = {
      focus: () => invoke('focus'),
      insert: (source) => invoke('insert', source),
      execute: (command, ...args) => invoke('execute', command, ...args),
      render: (source) => invoke('render', source),
      resize: () => invoke('resize'),
      getSource: () => invoke('getSource'),
      getState: () => editor.value?.getState() ?? state.value,
      getEditor: () => editor.value,
    };
    expose(actions);

    watch(() => props.modelValue, syncValue, { flush: 'post' });

    onMounted(() => {
      try {
        const instance = createEditorCore(canvas.value, {
          ...props.options,
          value: props.modelValue,
        });
        editor.value = instance;
        subscriptions.push(
          instance.on('sourcechange', (source) => {
            // Initialization can finish after the parent has supplied a newer value.
            if (instance.isReady() && !syncingValue) reportSource(source);
          }),
          instance.on('statechange', (next) => {
            state.value = next;
            emit('statechange', next);
          }),
          instance.on('focuschange', (focused) => emit('focuschange', focused)),
          instance.on('error', reportError),
          instance.on('ready', () => {
            syncValue(props.modelValue);
            emit('ready', instance);
          }),
        );
      } catch (cause) {
        reportError(cause);
      }
    });

    onBeforeUnmount(() => {
      for (const unsubscribe of subscriptions) unsubscribe();
      const instance = editor.value;
      editor.value = null;
      if (instance) {
        instance.destroy();
        state.value = instance.getState();
        emit('destroy');
      }
    });

    return () => {
      const scope = { state: state.value, error: error.value, ...actions };
      return h('div', { class: 'kf-vue-editor', 'aria-busy': !state.value.ready && !error.value }, [
        slots.toolbar?.(scope),
        h('div', {
          ref: canvas,
          class: 'kf-vue-editor-canvas',
          style: {
            width: '100%',
            height: typeof props.height === 'number' ? props.height + 'px' : props.height,
            position: 'relative',
            overflow: 'hidden',
          },
        }),
        slots.footer?.(scope),
      ]);
    };
  },
});

export { registerFormula } from '../core.js';
