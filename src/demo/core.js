import { createEditorCore } from '../core.js';
import '../../assets/styles/core-demo.css';

const canvas = document.getElementById('canvas');
const source = document.getElementById('source');
const status = document.getElementById('status');
const apply = document.getElementById('apply');
const lifecycle = document.getElementById('lifecycle');
const actions = document.getElementById('actions');
const templates = {
  fraction: '\\frac{\\placeholder}{\\placeholder}',
  sqrt: '\\sqrt{\\placeholder}',
};
let editor;

function updateState(state) {
  for (const button of actions.querySelectorAll('button')) {
    const command = button.dataset.command;
    button.disabled =
      !state.ready ||
      (command === 'undo' && !state.canUndo) ||
      (command === 'redo' && !state.canRedo);
  }
  source.disabled = apply.disabled = !state.ready;
}

async function mount() {
  editor = createEditorCore(canvas, {
    value: source.value || '\\frac{a}{b}',
    resource: { path: new URL('../resource/', document.baseURI).href },
  });
  editor.on('sourcechange', (value) => {
    source.value = value;
  });
  editor.on('statechange', updateState);
  editor.on('error', (error) => {
    status.textContent = error.message;
  });
  try {
    await editor.whenReady;
    status.textContent = '可以编辑公式，也可以通过源码更新。';
    lifecycle.disabled = false;
    lifecycle.textContent = '销毁编辑器';
  } catch (error) {
    if (error.name !== 'AbortError') status.textContent = error.message;
  }
}

actions.addEventListener('mousedown', (event) => event.preventDefault());
actions.addEventListener('click', (event) => {
  const { insert, command } = event.target.dataset;
  if (insert) editor.insert(templates[insert]);
  else if (command) editor.execute(command);
});
apply.addEventListener('click', () => {
  try {
    editor.render(source.value);
    status.textContent = '源码已应用。';
  } catch (error) {
    status.textContent = error.message;
  }
});
lifecycle.addEventListener('click', () => {
  if (editor.destroyed) {
    lifecycle.disabled = true;
    mount();
  } else {
    editor.destroy();
    lifecycle.textContent = '重新创建编辑器';
    status.textContent = '编辑器已销毁，容器可以重新使用。';
  }
});
window.addEventListener('pagehide', () => editor.destroy());
mount();
