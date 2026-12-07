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

## 嵌入使用

构建后，将以下资源按原有目录结构部署到站点：

- `kityformula-editor.js` 和 `kityformula-editor.css`
- `lib/kitygraph.all.min.js`、`lib/kity-formula-render.all.min.js`、`lib/kity-formula-parser.all.min.js`
- `assets/` 和 `resource/`

也可以使用脚本将运行资源复制到指定目录：

```sh
node scripts/sync-editor-assets.mjs /path/to/static/kity
```

宿主页面按顺序加载依赖脚本和样式，再导入编辑器模块：

```html
<link rel="stylesheet" href="./kityformula-editor.css" />
<script src="./lib/kitygraph.all.min.js"></script>
<script src="./lib/kity-formula-render.all.min.js"></script>
<script src="./lib/kity-formula-parser.all.min.js"></script>
<script type="module">
  import { EditorFactory } from './kityformula-editor.js';

  const factory = EditorFactory.create(document.getElementById('editor'), {
    locale: 'zh_cn',
    resource: { path: new URL('./resource/', document.baseURI).href },
  });

  factory.ready((editor) => {
    editor.execCommand('render', '\\frac{1}{2}');
  });
</script>
```

编辑器容器需要设置宽高。`locale` 可设为 `zh_cn`、`zh_tw` 或 `en_us`。可视化编辑产生的源码变化通过容器的 `sourcechange` 事件通知宿主。

库构建也会生成 `kityformula-editor.all.js` 和 `kityformula-editor.all.min.js`，可通过经典脚本在 `window.kf.EditorFactory` 上访问编辑器工厂。
