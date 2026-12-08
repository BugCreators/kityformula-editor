import { EditorFactory, registerFormula, vectorFormula } from '../index.js';
import { localize, resolveLocale } from '../i18n.js';

const base = import.meta.env.BASE_URL;
const locale = resolveLocale(new URLSearchParams(window.location.search).get('locale'));
const container = document.getElementById('kfEditorContainer');
const status = container.querySelector('.demo-loading');

document.documentElement.lang = locale.replace('_', '-');
status.querySelector('p').textContent = localize('正在加载，请耐心等待', locale);

async function start() {
  registerFormula(vectorFormula);

  const factory = EditorFactory.create(container, {
    locale,
    render: { fontsize: 40 },
    resource: { path: new URL(base + 'resource/', document.baseURI).href },
  });

  const editor = await new Promise((resolve) => factory.ready(resolve));
  editor.execCommand('render', '\\placeholder');
  editor.execCommand('focus');
  container.editor = editor;
  status.remove();
}

start().catch((error) => {
  status.textContent =
    locale === 'en_us' ? 'The formula editor failed to load.' : '公式编辑器加载失败。';
  console.error(error);
});
