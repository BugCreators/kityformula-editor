import { createEditorCore } from '../core.js';
import '../../assets/styles/core-demo.css';

const canvas = document.getElementById('canvas');
const source = document.getElementById('source');
const status = document.getElementById('status');
const apply = document.getElementById('apply');
const lifecycle = document.getElementById('lifecycle');
const actions = document.getElementById('actions');
const exampleSelect = document.getElementById('formula-example');
const loadExample = document.getElementById('load-example');
const examples = {
  fraction: {
    label: '分式与根式',
    source: '\\frac{a+b}{\\sqrt{x^2+1}}',
  },
  'sum-integral': {
    label: '求和与积分',
    source: '\\sum_{i=1}^{n}x_i^2+\\int_0^1{f(x)}\\,dx',
  },
  'binomial-product': {
    label: '组合数与乘积',
    source: '\\binom{n}{k}+\\prod_{i=1}^{n}i',
  },
  accents: {
    label: '重音与粗体',
    source: '\\overline{x}+\\widehat{AB}+\\boldsymbol{v}',
  },
  reaction: {
    label: '化学反应式',
    source: '\\ce{CH3CH2CH2Br + NaOH -> CH3CH2CH2OH + NaBr}',
  },
  'reaction-arrow': {
    label: '带条件的反应箭头',
    source: '\\ce{A + B \\xrightarrow[\\Delta]{H2O} C}',
  },
  equilibrium: {
    label: '可逆反应',
    source:
      '\\ce{CH3COOH \\underset{\\lower{7mu}{\\Delta}}{\\overset{\\text{heat}}{\\longrightleftharpoons}} CH3COOCH3}',
  },
  quantity: {
    label: '科学计数与单位',
    source: '\\pu{6.022e23 mol^{-1}}',
  },
  aligned: {
    label: '多行等式对齐（aligned）',
    source: '\\begin{aligned}f(x)&=x^2+1\\\\g(x)&=\\frac{1}{x}\\end{aligned}',
  },
  align: {
    label: '多行等式对齐（align）',
    source: '\\begin{align}a+b&=c\\\\d+e&=f\\end{align}',
  },
  gather: {
    label: '多行公式居中（gather）',
    source: '\\begin{gather}x^2+y^2=1\\\\x-y=0\\end{gather}',
  },
  array: {
    label: '增广矩阵（array）',
    source: '\\begin{array}{cc|c}a&b&c\\\\d&e&f\\end{array}',
  },
  cases: {
    label: '分段函数（cases）',
    source: '\\begin{cases}x^2,&x>0\\\\-x,&x<0\\end{cases}',
  },
};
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
  exampleSelect.disabled = loadExample.disabled = !state.ready;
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
loadExample.addEventListener('click', () => {
  const example = examples[exampleSelect.value];
  if (!example) return;
  try {
    editor.render(example.source);
    status.textContent = '已载入示例：' + example.label + '。';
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
