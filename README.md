# KityFormula Editor

基于 SVG 的 LaTeX 公式编辑器，提供内置工具栏和独立编辑核心，可嵌入网页或接入自定义界面。

## 功能

- 可视化编辑公式，支持光标、选区、剪贴板和撤销重做
- 编辑矩阵、分段函数和多行对齐等公式环境
- 监听源码与编辑状态变化，注册自定义公式
- 支持多实例，以及简体中文、繁体中文和英文界面
- 提供 ESM、普通 IIFE 脚本和压缩 IIFE 脚本三种构建格式

## 快速开始

环境要求：Node.js `^20.19.0 || >=22.12.0`、npm。

在仓库根目录运行：

```sh
npm ci
npm run dev
```

打开终端显示的开发服务地址：

| 路径                  | 示例                               |
| --------------------- | ---------------------------------- |
| `/`                   | 包含工具栏的完整编辑器             |
| `/examples/core.html` | 使用独立核心和自定义工具栏的编辑器 |

构建与预览：

```sh
npm run build
npm run preview
```

构建结果位于 `dist/`。

## 接入方式

### 静态脚本

构建后，将运行资源复制到宿主站点的静态目录：

```sh
node scripts/sync-editor-assets.mjs /path/to/site/static/kity
```

以下示例假设该目录可通过 `/static/kity/` 访问。按 Kity、渲染器、解析器、编辑器的顺序加载脚本：

```html
<link rel="stylesheet" href="/static/kity/kityformula-editor.css" />
<div id="editor" style="width: 100%; height: 320px"></div>

<script src="/static/kity/lib/kity.min.js"></script>
<script src="/static/kity/lib/kity-formula-render.all.min.js"></script>
<script src="/static/kity/lib/kity-formula-parser.all.min.js"></script>
<script src="/static/kity/kityformula-editor.all.min.js"></script>
<script>
  const factory = KityFormulaEditor.EditorFactory.create(document.getElementById('editor'), {
    value: '\\frac{1}{2}',
    locale: 'zh_cn',
    resource: { path: new URL('/static/kity/resource/', document.baseURI).href },
  });

  factory.whenReady.then((editor) => editor.focus()).catch(console.error);
  // 宿主界面卸载时调用 factory.destroy()。
</script>
```

`EditorFactory.create()` 返回工厂包装对象：`factory.editor` 为编辑器实例，`factory.whenReady` 在初始化完成时返回该实例；也可使用 `factory.ready(callback)`。

### ESM

在宿主项目中安装已构建的编辑器目录及仓库附带的三个依赖包。将命令中的 `/path/to/kityformula-editor` 替换为本仓库的实际路径：

```sh
npm install /path/to/kityformula-editor /path/to/kityformula-editor/vendor/kity /path/to/kityformula-editor/vendor/kityformula-render /path/to/kityformula-editor/vendor/kityformula-parser
```

在 Vite 等支持包名解析的构建工具中导入：

```js
import { EditorFactory } from 'kityformula-editor';
import 'kityformula-editor/style.css';

const factory = EditorFactory.create(document.getElementById('editor'), {
  value: '\\frac{1}{2}',
  locale: 'zh_cn',
  render: { fontsize: 40 },
  resource: { path: new URL('/static/kity/resource/', document.baseURI).href },
});

factory.whenReady.then((editor) => editor.focus()).catch(console.error);
// 宿主界面卸载时调用 factory.destroy()。
```

页面需要提供有宽高的 `editor` 容器。ESM 接入同样需要部署 `resource/` 字体目录，并将 `resource.path` 指向其访问地址；工具栏图片由构建工具处理。

### 独立核心与自定义界面

核心入口提供解析、SVG 渲染、输入、光标、选区、剪贴板、历史记录和矩阵编辑能力。宿主管理工具栏、面板及外层布局，核心管理画布容器内的 SVG 和输入框。

```js
import { createEditorCore } from 'kityformula-editor/core';

const editor = createEditorCore(document.getElementById('canvas'), {
  value: '\\frac{a}{b}',
  resource: { path: new URL('/static/kity/resource/', document.baseURI).href },
});

const unsubscribe = editor.on('sourcechange', (source) => {
  console.log(source);
});

editor.whenReady
  .then(() => {
    editor.focus();
    editor.insert('\\sqrt{\\placeholder}');
  })
  .catch(console.error);

// 宿主界面卸载时调用 unsubscribe() 和 editor.destroy()。
```

页面需要提供有宽高的 `canvas` 容器。核心入口无需导入编辑器 CSS。每个容器挂载一个实例，重新挂载前调用 `destroy()`；销毁会移除核心创建的节点和事件监听，保留宿主已有节点。

Vue 界面可在 `onMounted` 中创建核心，以 `shallowRef` 保存实例，通过 `sourcechange` 更新 `modelValue`、通过 `render()` 同步外部值，并在 `onBeforeUnmount` 中销毁。Vue 管理画布外的界面，画布内部交给核心维护。当前提供 JavaScript 核心接口。

## 配置

`EditorFactory.create(container, options)` 与 `createEditorCore(container, options)` 使用相同的基础配置：

| 选项              | 默认值         | 说明                                              |
| ----------------- | -------------- | ------------------------------------------------- |
| `value`           | `\placeholder` | 初始 LaTeX 源码                                   |
| `locale`          | `zh_cn`        | 界面语言，可选 `zh_cn`、`zh_tw`、`en_us`          |
| `render.fontsize` | `50`           | 公式字号                                          |
| `resource.path`   | `resource/`    | 相对页面的字体目录，建议显式设置 URL，以 `/` 结尾 |

容器的 `id` 由宿主自行指定，创建编辑器时传入对应 DOM 元素即可。

## API

以下接口适用于独立核心实例和 `factory.editor`。编辑操作须等待 `whenReady` 完成。

| 接口                        | 说明                                                               |
| --------------------------- | ------------------------------------------------------------------ |
| `whenReady`                 | 初始化 Promise；加载失败时拒绝，初始化期间销毁以 `AbortError` 拒绝 |
| `isReady()`                 | 判断实例是否可用                                                   |
| `render(source)`            | 设置源码并重置历史；与当前源码相同时跳过更新                       |
| `getSource()`               | 获取当前 LaTeX 源码                                                |
| `insert(source)`            | 在当前选区插入公式，进入撤销记录                                   |
| `focus()`                   | 聚焦公式输入                                                       |
| `execute(command, ...args)` | 执行编辑命令                                                       |
| `getState()`                | 获取编辑状态快照                                                   |
| `on(event, handler)`        | 订阅事件，返回取消订阅函数                                         |
| `off(event, handler)`       | 取消指定订阅                                                       |
| `resize()`                  | 宿主布局变化后更新视图；支持时也会自动观察容器尺寸                 |
| `destroy()`                 | 销毁实例，可重复调用                                               |

常用命令：

```js
editor.execute('undo');
editor.execute('redo');
editor.execute('selectAll');
```

已有的 `execCommand()` 接口继续可用，例如 `editor.execCommand('render', source)`。

`getState()` 返回 `ready`、`destroyed`、`focused`、`canUndo`、`canRedo` 和 `source`。`render()` 会跳过相同源码，可用于受控界面的值回填。空字符串会转换为根占位符，`getSource()` 使用 `\placeholder` 表示空公式。

自定义工具栏可阻止 `mousedown` 默认行为，保留公式焦点与选区：

```js
toolbar.addEventListener('mousedown', (event) => event.preventDefault());
```

### 事件

| 事件           | 回调参数     | 触发时机                             |
| -------------- | ------------ | ------------------------------------ |
| `sourcechange` | LaTeX 字符串 | 初始化、源码更新或编辑产生不同源码时 |
| `statechange`  | 编辑状态快照 | 编辑状态变化时                       |
| `focuschange`  | 布尔值       | 焦点变化时                           |
| `ready`        | 编辑器实例   | 初始化完成时                         |
| `error`        | 错误对象     | 初始化失败时                         |
| `destroy`      | 无           | 实例销毁时                           |

创建实例后即可订阅事件。首次 `sourcechange` 在初始化过程中触发，回调直接使用传入的源码；调用编辑接口仍须等待 `whenReady`。宿主容器也会派发 DOM `sourcechange` 事件，源码位于 `event.detail`。

### 公式扩展

主入口导出 `registerFormula()` 和内置的 `vectorFormula`。在创建编辑器前注册扩展，即可使用对应命令和工具栏项：

```js
import { registerFormula, vectorFormula } from 'kityformula-editor';

registerFormula(vectorFormula);
// 初始化完成后可调用 editor.render('\\vector{x}')。
```

自定义定义包含 `command`、`operandCount`、`layout(operands, context)` 和可选的 `toolbar`；`command` 为不带反斜杠的 ASCII 字母名称，`operandCount` 为正整数。每个命令在同一模块实例中注册一次，重复注册会抛出错误。核心入口也导出 `registerFormula()`。

## 构建与部署

### 构建产物

`npm run build` 同时生成演示页面、完整编辑器及独立核心：

| 格式      | 完整编辑器                      | 独立核心                             |
| --------- | ------------------------------- | ------------------------------------ |
| ESM       | `kityformula-editor.js`         | `kityformula-editor.core.js`         |
| IIFE      | `kityformula-editor.all.js`     | `kityformula-editor.core.all.js`     |
| 压缩 IIFE | `kityformula-editor.all.min.js` | `kityformula-editor.core.all.min.js` |

IIFE 完整产物提供 `KityFormulaEditor.EditorFactory` 和 `KityFormulaEditor.createEditorCore`；核心产物提供 `KityFormulaEditorCore.createEditorCore`。同一页面同时使用两种界面时，从同一个完整 IIFE 产物获取接口，以共享核心与扩展注册表。

三种库格式均将 Kity、渲染器和解析器作为外部依赖。ESM 由宿主构建工具解析依赖，IIFE 使用按顺序加载的依赖脚本。

### 运行资源

| 路径                     | 用途                                      |
| ------------------------ | ----------------------------------------- |
| `kityformula-editor.css` | 完整编辑器的样式                          |
| `assets/`                | 工具栏图片                                |
| `chunks/`                | ESM 入口共享的模块，直接部署 ESM 时须保留 |
| `lib/`                   | IIFE 使用的三个压缩依赖脚本               |
| `resource/`              | 渲染器字体，完整编辑器和核心均需要        |

使用完整界面时部署编辑器 CSS 与工具栏图片；仅使用核心时部署所选核心产物、对应依赖和字体。ESM 库经宿主构建工具处理时，由该工具输出模块和图片。

`sync-editor-assets.mjs` 会复制两套入口的全部格式、CSS、图片、共享模块、依赖脚本和字体。通过 HTTP(S) 提供页面和资源，并确保 `resource.path` 与部署目录一致。

### 兼容性

生产构建目标为 Chromium 86。ESM 入口使用包名导入依赖，在 Chromium 86 中使用时需经宿主构建工具处理；直接嵌入页面可使用 IIFE 产物。

## 开发与验证

| 命令                   | 说明                               |
| ---------------------- | ---------------------------------- |
| `npm run dev`          | 启动开发服务                       |
| `npm run build`        | 构建演示页面和库产物               |
| `npm run preview`      | 预览构建后的演示页面               |
| `npm test`             | 运行单元测试及构建、资源测试       |
| `npm run test:browser` | 对构建产物运行浏览器回归，须先构建 |
| `npm run lint`         | 检查 JavaScript 和 CSS             |
| `npm run format:check` | 检查格式                           |
| `npm run format`       | 格式化文件                         |

浏览器回归覆盖编辑、历史记录、矩阵、工具栏、扩展、多实例和生命周期。脚本优先使用配置的 `BROWSER_EXECUTABLE`，其次使用本机默认安装位置的 Edge，否则使用 Playwright 的 Chromium。需要安装该浏览器时运行 `npx playwright install chromium`。

源码使用 ESM 和原生类。Lint 禁止 `var`，要求未重新赋值的变量使用 `const`。

### 依赖产物维护

三个库的本地产物位于 `vendor/kity/`、`vendor/kityformula-render/` 和 `vendor/kityformula-parser/`，开发与构建均使用这些包。升级时：

1. 替换对应包内的 ESM、压缩脚本和包信息，保留实际产物名称。
2. 升级渲染器时，同时更新 `vendor/kityformula-render/resource/` 字体。
3. 执行 `npm install` 更新本地包与锁文件，再运行检查、构建和浏览器回归。

Vite 从 `vendor/` 提供开发环境的依赖脚本和字体，并在构建时将它们输出到 `dist/lib/` 与 `dist/resource/`。

## 许可证

MIT。第三方依赖的许可证见各 `vendor/` 包的 `package.json` 及附带的许可证文件。
