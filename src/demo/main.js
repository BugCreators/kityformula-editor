import { localize, resolveLocale } from '../i18n.js';
import { appendVectorTool, registerVector } from './vector.js';

const base = import.meta.env.BASE_URL;
const locale = resolveLocale(new URLSearchParams(window.location.search).get('locale'));
const container = document.getElementById('kfEditorContainer');
const status = container.querySelector('.demo-loading');

document.documentElement.lang = locale.replace('_', '-');
status.querySelector('p').textContent = localize('正在加载，请耐心等待', locale);

async function start() {
  for (const file of [
    'kitygraph.all.js',
    'kity-formula-render.all.js',
    'kity-formula-parser.all.min.js',
  ]) {
    await loadScript(base + 'lib/' + file);
  }

  const { EditorFactory } = await import('../index.js');
  registerVector(window.kity, window.kf);

  const factory = EditorFactory.create(container, {
    locale,
    render: { fontsize: 40 },
    resource: { path: new URL(base + 'resource/', document.baseURI).href },
  });

  const editor = await new Promise((resolve) => factory.ready(resolve));
  editor.execCommand('render', '\\placeholder');
  appendVectorTool(editor, locale);
  editor.execCommand('focus');
  window.kfe = editor;
  status.remove();
}

function loadScript(url) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Failed to load ' + url));
    document.head.appendChild(script);
  });
}

start().catch((error) => {
  status.textContent =
    locale === 'en_us' ? 'The formula editor failed to load.' : '公式编辑器加载失败。';
  console.error(error);
});
