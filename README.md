# KityFormula Editor

基于 SVG 的公式编辑器，由百度前端富应用小组开发。编辑器支持 LaTeX 输入、可视化工具栏和公式渲染。

## 开发与构建

使用 Node.js 20.19+（20.x）或 22.12+。

```sh
npm ci
npm run dev
npm run build
npm run preview
```

`dev` 启动 Vite 开发服务器，`build` 生成 `dist/`，`preview` 在本地预览构建结果。可把完整的 `dist/` 部署到站点根目录或子目录。演示页默认使用简体中文，支持通过 `?locale=zh_tw` 或 `?locale=en_us` 切换语言。

## 代码检查与格式化

- `npm run lint` 运行 Oxlint 的 JavaScript 正确性规则和 Stylelint 的标准 CSS 规则，也可以通过 `npm run lint:js` 或 `npm run lint:css` 单独检查。
- `npm run format` 使用 Prettier 统一项目的 JavaScript、CSS、HTML、JSON 和 Markdown，采用 2 个空格缩进、LF 换行和 JavaScript 单引号。
- `npm run format:check` 检查格式，适合在 CI 中和 `npm run lint` 一起运行。

格式化范围由 [.prettierignore](.prettierignore) 定义，排除第三方库、压缩文件和构建产物。

## 嵌入编辑器

在宿主页面中加载 `dist/kityformula-editor.css`，并依次加载以下浏览器脚本。

1. `dist/lib/kitygraph.all.js`
2. `dist/lib/kity-formula-render.all.js`
3. `dist/lib/kity-formula-parser.all.min.js`

在这些脚本之后导入 `dist/kityformula-editor.js`，并把 `resource.path` 指向部署后的 `dist/resource/` 字体目录。部署时保留 `dist/assets/` 与编辑器脚本的相对位置，以便加载工具栏图片。编辑器容器需设置宽高。

```js
import { EditorFactory } from './dist/kityformula-editor.js';

const factory = EditorFactory.create(document.getElementById('editor'), {
  locale: 'zh_cn',
  resource: { path: new URL('./dist/resource/', document.baseURI).href },
});

factory.ready((editor) => {
  editor.execCommand('render', '\\frac{1}{2}');
  editor.execCommand('focus');
});
```

经典 `<script>` 接入可加载 `dist/kityformula-editor.all.js` 或 `dist/kityformula-editor.all.min.js`，并通过 `window.kf.EditorFactory` 创建实例。已有的 `window.i18n.localize()` 会在省略 `locale` 时继续用于翻译。

## 扩展公式

在创建编辑器前调用 `registerFormula`。ES 模块可直接导入，经典脚本可调用 `kf.EditorFactory.registerFormula`。注册的命令由同一页面的编辑器共享，工具栏入口会添加到随后初始化的编辑器。

```js
import { registerFormula } from './dist/kityformula-editor.js';

registerFormula({
  command: 'overline',
  operandCount: 1,
  layout([operand], { kity, expression, addShape }) {
    addShape(new kity.Rect(Math.max(1, operand.getWidth()), 1).fill('black'));
    operand.translate(0, 4);
    expression.expand(0, 4);
  },
  toolbar: { label: '上划线' },
});
```

上例增加了 `\overline{x}`。每个参数都是独立的可编辑组，解析和 LaTeX 序列化由注册入口处理。`toolbar` 可省略。提供 `toolbar.label` 后会自动生成含占位符的插入模板，也可用 `toolbar.template` 自定义。需要图标或图片预览时，可参考 [向量定义](src/kf-ext/vector.js)。

目前适用的语法是 `\命令{参数一}{参数二}` 这类固定参数个数的前缀命令。命令名使用英文字母。可选参数和矩阵环境需要扩展解析规则。
