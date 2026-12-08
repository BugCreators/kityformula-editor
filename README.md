# KityFormula Editor

KityFormula Editor 是一个基于 SVG 的 LaTeX 公式编辑器，提供可视化编辑、公式渲染和键盘操作。

## 功能

- 编辑和渲染 LaTeX 公式
- 可视化编辑矩阵、分段函数等公式环境
- 监听公式源码变化，并注册自定义公式
- 支持简体中文、繁体中文和英文

## 开发

需要 Node.js 20.19+ 或 22.12+。

```sh
npm ci
npm run dev
```

运行 `npm run build` 构建演示页面和可嵌入库，产物位于 `dist/`。使用 `npm run preview` 本地预览构建结果。生产构建目标为 Chromium 86。

运行 `npm test` 和 `npm run lint` 可执行测试与代码检查。

Kity、渲染器和解析器的构建产物统一保存在仓库内的 `vendor/`，通过本地包安装，源码使用包名导入。开发和构建无需同级源码仓库。升级依赖时，替换对应包内的 ESM、压缩脚本和包信息；渲染器的字体同时放入 `vendor/kityformula-render/resource/`，再执行 `npm install` 和 `npm run build`。

项目不再维护 `public/` 副本。Vite 从 `vendor/` 提供开发环境的脚本和字体访问，并在构建时输出压缩依赖到 `dist/lib/`、字体到 `dist/resource/`。ESM 演示页只加载打包后的模块和运行时字体；`lib/` 中的脚本供经典脚本嵌入使用。

## 嵌入使用

构建后，将以下资源按原有目录结构部署到站点：

- `kityformula-editor.js` 和 `kityformula-editor.css`
- `lib/kity.min.js`、`lib/kity-formula-render.all.min.js`、`lib/kity-formula-parser.all.min.js`
- `assets/` 和 `resource/`

也可以使用脚本将运行资源复制到指定目录：

```sh
node scripts/sync-editor-assets.mjs /path/to/static/kity
```

在 Vite 等支持 npm 包解析的构建工具中安装编辑器及其依赖，并通过包名导入：

```html
<div id="editor" style="width: 100%; height: 320px"></div>
<script type="module" src="/src/main.js"></script>
```

在应用入口（例如 `src/main.js`）中：

```js
import { EditorFactory } from 'kityformula-editor';
import 'kityformula-editor/style.css';

const factory = EditorFactory.create(document.getElementById('editor'), {
  locale: 'zh_cn',
  resource: { path: new URL('resource/', document.baseURI).href },
});

factory.ready((editor) => {
  editor.execCommand('render', '\\frac{1}{2}');
});
```

编辑器容器需要设置宽高。`locale` 可设为 `zh_cn`、`zh_tw` 或 `en_us`。可视化编辑产生的源码变化通过容器的 `sourcechange` 事件通知宿主。

浏览器原生模块不会解析 npm 包名；Chromium 86 部署请使用构建工具，或使用下面的经典脚本产物。

库构建也会生成 `kityformula-editor.all.js` 和 `kityformula-editor.all.min.js`。直接用 HTML 嵌入时，按顺序加载 Kity、渲染器、解析器和编辑器的经典脚本，再通过构建器生成的全局对象 `KityFormulaEditor.EditorFactory` 访问编辑器工厂；源码不会手动向 `window` 挂载 API。
