# KityFormula Editor

基于 SVG 的 LaTeX 公式编辑器，提供内置工具栏和独立编辑核心，可嵌入网页或接入自定义界面。

## 功能

- 可视化编辑公式，支持光标、选区、剪贴板和撤销重做
- 编辑矩阵、分段函数和多行对齐等公式环境
- 监听源码与编辑状态变化，注册自定义公式
- 提供可选的 Vue 3 组件，支持双向绑定和自定义工具栏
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

| 路径                        | 示例                                 |
| --------------------------- | ------------------------------------ |
| `/`                         | 包含工具栏的完整编辑器               |
| `/examples/core.html`       | 独立核心、支持的公式和分组对齐示例   |
| `/examples/vue.html`        | Vue 工作台、支持的公式和分组对齐预设 |
| `/examples/vue-dialog.html` | 弹窗编辑面板、支持公式和分组对齐预设 |

构建与预览：

```sh
npm run build
npm run preview
```

构建结果位于 `dist/`。

`/examples/core.html` 中的公式示例选择器覆盖分式、根式、积分、求和、组合数、乘积、重音、粗体，以及化学式和单位等常用语法。预设按 `ql-vue` 的矩阵与方程组分组逻辑组织，包含 `matrix`、`pmatrix`、`bmatrix`、`vmatrix`、`cases`、`aligned`、`array`、`align` 和 `gather`。在对齐环境中使用 `&` 标记列对齐位置，使用 `\\` 换行。化学式与单位命令支持常用语法子集。

## 接入方式

### 静态脚本

构建后，将运行资源复制到宿主站点的静态目录：

```sh
node scripts/sync-editor-assets.mjs /path/to/site/static/kity
```

以下示例假设该目录可通过 `/static/kity/` 访问。按公式专用 Kity、渲染器、解析器、编辑器的顺序加载脚本：

```html
<link rel="stylesheet" href="/static/kity/kityformula-editor.css" />
<div id="editor" style="width: 100%; height: 320px"></div>

<script src="/static/kity/lib/kity.formula.min.js"></script>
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

公式专用脚本通过全局对象 `KityFormula` 提供图形能力。编辑器和渲染器须共享同一个 `KityFormula` 实例，依赖脚本只加载一次。

`EditorFactory.create()` 返回工厂包装对象：`factory.editor` 为编辑器实例，`factory.whenReady` 在初始化完成时返回该实例；也可使用 `factory.ready(callback)`。

### ESM

在宿主项目中安装已构建的编辑器目录及仓库附带的三个依赖包。将命令中的 `/path/to/kityformula-editor` 替换为本仓库的实际路径：

```sh
npm install /path/to/kityformula-editor /path/to/kityformula-editor/vendor/kity /path/to/kityformula-editor/vendor/kityformula-render /path/to/kityformula-editor/vendor/kityformula-parser
```

编辑器和渲染器均依赖 `kity/formula`。所安装的 Kity 包须提供 `./formula` 导出，并确保宿主构建将所有 `kity/formula` 引用解析到同一个模块实例。仓库附带的 `vendor/kity` 已包含该入口。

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

### Vue 3

Vue 接入使用独立的 `kityformula-editor/vue` 入口。宿主需要安装 Vue 3；完整编辑器与核心入口不依赖 Vue。

```sh
npm install vue@^3.2.25
```

在 Vue 单文件组件中使用：

```vue
<script setup>
import { ref } from 'vue';
import { KityFormulaEditor } from 'kityformula-editor/vue';

const source = ref('\\frac{a}{b}');
const options = {
  resource: { path: new URL('/static/kity/resource/', document.baseURI).href },
};
</script>

<template>
  <KityFormulaEditor v-model="source" :options="options" :height="280">
    <template #toolbar="{ state, insert, execute }">
      <div role="toolbar" aria-label="公式工具栏" @mousedown.prevent>
        <button :disabled="!state.ready" @click="insert('\\sqrt{\\placeholder}')">根号</button>
        <button :disabled="!state.canUndo" @click="execute('undo')">撤销</button>
        <button :disabled="!state.canRedo" @click="execute('redo')">重做</button>
      </div>
    </template>
    <template #footer="{ state }">
      <span>{{ state.focused ? '正在编辑' : '公式编辑器' }}</span>
    </template>
  </KityFormulaEditor>
  <pre>{{ source }}</pre>
</template>
```

组件仅创建画布，无需导入完整编辑器 CSS；工具栏和外层样式由宿主提供。`v-model` 同步 LaTeX 源码，相同值的回填保留光标和撤销记录，外部设置不同源码会重置历史。空值会规范化为 `\placeholder`。字体加载期间设置的新值在就绪时应用；卸载组件会销毁核心，再次挂载会创建新实例。

| 属性         | 默认值         | 说明                                              |
| ------------ | -------------- | ------------------------------------------------- |
| `modelValue` | `\placeholder` | 通过 `v-model` 绑定的源码，优先于 `options.value` |
| `options`    | `{}`           | 核心初始化配置；修改配置时通过 `key` 重新挂载     |
| `height`     | `240`          | 画布高度，数字按像素处理，也支持 CSS 长度字符串   |

`toolbar` 与 `footer` 作用域插槽提供 `state`、`error` 以及 `focus`、`insert`、`execute`、`render`、`resize`、`getSource`、`getState`、`getEditor` 方法；同样的方法通过组件模板引用公开。编辑操作须等待 `@ready` 或 `state.ready`。

组件转发 `sourcechange`、`statechange`、`focuschange`、`ready`、`error` 和 `destroy` 事件。`@ready` 接收原始核心实例；`@error` 接收初始化或外部源码更新的错误，初始化失败后可重新挂载以重试。直接调用编辑方法产生的异常由调用者处理。

当前入口用于浏览器环境。在 SSR 应用中，通过框架支持的客户端组件或仅在客户端执行的动态导入接入。

### Vue 完整工作台

`FormulaWorkspace` 提供完整 Vue 界面：分类导航、可视化画布、LaTeX 源码区和可搜索的预设库。包含原有 UI 的 14 类、410 个预设，另提供矩阵、方程组和重音模板；支持最近使用、复制、缩放、历史记录及矩阵行列操作。窄屏下分类导航横向滚动，预设库调整为紧凑面板。

```vue
<script setup>
import { ref } from 'vue';
import { FormulaWorkspace } from 'kityformula-editor/vue';
import 'kityformula-editor/vue/style.css';

const source = ref('E=mc^2');
const options = {
  resource: { path: new URL('/static/kity/resource/', document.baseURI).href },
};
const presets = [
  {
    id: 'physics',
    label: '物理公式',
    glyph: '✧',
    groups: [
      {
        id: 'energy',
        label: '能量',
        items: [{ id: 'mass-energy', label: '质能方程', source: 'E=mc^2', keywords: ['energy'] }],
      },
    ],
  },
];
</script>

<template>
  <FormulaWorkspace v-model="source" :options="options" :presets="presets" />
</template>
```

模板扩展通过 `presets` 传入，无需修改界面组件或注册已有 LaTeX 语法。分类、分组与项都使用稳定 `id`；分类 ID 相同时合并分组，分组 ID 相同时追加模板，模板 ID 在整个目录中必须唯一。`label` 为显示名称，`source` 为插入的 LaTeX，`keywords` 为可选搜索词。分类的 `section` 可设为 `structures`、`symbols` 或 `extensions`，自定义分类默认进入扩展区。

未提供图片的模板自动使用公式引擎生成预览。也可设置 `preview: { src, x, y, width, height }` 使用图片或精灵图，或通过 `preset` 作用域插槽完全自定义卡片内容。预设内容不作为 HTML 执行。

新增公式语法时，在挂载工作台前调用 `registerFormula()`；带 `toolbar` 配置的定义会出现在“扩展”分类，预览由公式源码自动生成。运行时注册后，调用工作台模板引用的 `refreshPresets()` 刷新目录。已有语法只需通过 `presets` 增加模板，无需重复注册命令，完整示例见 `src/demo/VueDemo.vue`。

工作台使用与基础组件相同的 `modelValue`、`options` 和 `height` 属性，其中画布默认高度为 360 像素；额外提供 `presets`、`includeBuiltins`（默认 `true`）和 `title`。`actions`、`navigation-footer`、`footer` 插槽接收 `state`、`editor`、`categories`、`refreshPresets`、`insertPreset`；`preset` 插槽接收 `item`、`category`。工作台转发基础组件事件，并提供 `presetselect` 与 `copy` 事件。组件模板引用公开 `getEditor()`（原始核心实例）、`refreshPresets()`、`insertPreset(item)` 和 `focus()`。

主题可以在 `.kfw` 上覆盖 `--kfw-ink`、`--kfw-muted`、`--kfw-green`、`--kfw-line` 和 `--kfw-tint` CSS 变量。仅需自定义布局时可继续使用基础 `KityFormulaEditor`，并通过 Vue 入口导出的 `getPresetCategories()`、`getFormulaPresetCategory()`、`mergePresetCategories()` 复用和组合预设目录。

### Vue 弹窗简版

`FormulaDialogEditor` 是可嵌入现有弹窗的内容组件，默认画布高度 300px，可通过 `height` 调整。采用上下布局：分类栏、画布、可选源码区；主要控件和源码文字为 14px，卡片名称为 13px。桌面端悬停分类即在当前按钮右下方展开预设列表悬浮窗，间距 4px；超出屏幕时自动避让，切换分类可立即浏览，列表独立滚动，不占用画布高度，也不受弹窗内容区裁切。鼠标从分类移到列表时保留短暂缓冲，离开后自动收起；点击外部或插入预设后也会收起。触屏点击分类即可展开。

分类标签桌面端换行、窄屏横向滚动，切换或缩放后当前分类自动保持可见。标签聚焦时可用左右方向键、Home、End 切换，按 ↓ 或展开后按 Tab 进入列表；卡片支持四方向键、Home/End，Tab 返回画布，Shift+Tab 返回分类。悬停或聚焦卡片时，通过另一层悬浮窗查看放大公式和 LaTeX，自动避让屏幕边缘；Esc 先收起公式预览，再按一次收起预设列表并返回分类，避免直接关闭宿主弹窗。点击卡片或按 Enter、空格直接插入光标位置，并返回画布继续编辑。最近使用保留本次挂载期间最近插入的 12 项并去重。简版包含全部预设和撤销重做，不包含搜索框，也不创建弹窗或接管业务保存逻辑。

实际宿主 `FormulaDialog.vue` 已管理撤销重做、源码输入、加载错误和图片保存，建议使用 `history-mode="external"`，并关闭组件工具栏、源码区和消息区。组件只负责预设和画布，宿主统一维护草稿历史。以下使用 `ql-dialog` 演示，确认后保存；取消时丢弃本次草稿。

```vue
<script setup>
import { ref, shallowRef } from 'vue';
import { FormulaDialogEditor } from 'kityformula-editor/vue';
import 'kityformula-editor/vue/style.css';

const visible = ref(false);
const source = ref('');
const history = ref(['']);
const historyIndex = ref(0);
const editor = shallowRef(null);
const saving = ref(false);
const visualError = ref('');
const options = {
  resource: { path: new URL('/static/kity/resource/', document.baseURI).href },
};

function open() {
  history.value = [source.value];
  historyIndex.value = 0;
  visualError.value = '';
  visible.value = true;
}
function recordDraft(value) {
  if (saving.value || value === history.value[historyIndex.value]) return;
  history.value.splice(historyIndex.value + 1, history.value.length, value);
  if (history.value.length > 101) history.value.shift();
  historyIndex.value = history.value.length - 1;
  visualError.value = '';
}
function restoreHistory(command) {
  if (saving.value) return;
  const next = historyIndex.value + (command === 'undo' ? -1 : 1);
  if (next < 0 || next >= history.value.length) return;
  historyIndex.value = next;
  visualError.value = '';
}
function onHistoryKeydown(event) {
  if (event.isComposing || event.altKey || (!event.ctrlKey && !event.metaKey)) return;
  const key = event.key.toLowerCase();
  if (key !== 'z' && key !== 'y') return;
  event.preventDefault();
  event.stopPropagation();
  restoreHistory(key === 'y' || event.shiftKey ? 'redo' : 'undo');
}
function confirm() {
  const draft = history.value[historyIndex.value].trim();
  if (!draft) return;
  source.value = draft;
  visible.value = false;
}
</script>

<template>
  <button type="button" @click="open">编辑公式</button>
  <ql-dialog
    v-model="visible"
    title="编辑公式"
    width="min(921px, calc(100vw - 24px))"
    @confirm="confirm"
  >
    <template #header>
      <div @keydown="onHistoryKeydown">
        编辑公式
        <button :disabled="saving || historyIndex === 0" @click="restoreHistory('undo')">
          撤销
        </button>
        <button
          :disabled="saving || historyIndex === history.length - 1"
          @click="restoreHistory('redo')"
        >
          重做
        </button>
      </div>
    </template>
    <FormulaDialogEditor
      v-if="visible"
      ref="editor"
      :model-value="history[historyIndex]"
      :options="options"
      :height="300"
      history-mode="external"
      :show-toolbar="false"
      :show-source="false"
      :show-message="false"
      :disabled="saving || !!visualError"
      @update:model-value="recordDraft"
      @historyrequest="restoreHistory"
      @error="visualError = $event.message"
    />
    <textarea
      :value="history[historyIndex]"
      :disabled="saving"
      aria-label="LaTeX 源码"
      @input="recordDraft($event.target.value)"
      @keydown="onHistoryKeydown"
    ></textarea>
    <p v-if="visualError" role="status">{{ visualError }}</p>
  </ql-dialog>
</template>
```

外部历史模式下，`modelValue` 接收宿主草稿，只有画布编辑才触发 `update:modelValue` 和 `sourcechange`；初始化、回填、源码规范化和撤销恢复不会反向创建历史记录。画布内的 Ctrl/Cmd+Z、Ctrl/Cmd+Y、Ctrl/Cmd+Shift+Z 转为 `historyrequest('undo' | 'redo')`，组件不执行内部撤销。宿主自己的源码框和标题按钮继续使用宿主快捷键处理；`statechange` 中的 `canUndo/canRedo` 是引擎历史状态，外部模式请使用宿主自己的历史索引。

默认仍使用内部历史并显示全部区域。此时 `v-model` 对应已应用到画布的源码；组件源码区的文本保存在草稿中，点击“应用”后更新画布。`getDraft()` 返回最新草稿。无效源码应用失败时保留原画布与草稿，并触发 `error`。空画布向宿主回传空字符串。关闭源码区后，宿主应直接保存自己的草稿。

| 参数          | 默认值       | 用途                                                                   |
| ------------- | ------------ | ---------------------------------------------------------------------- |
| `historyMode` | `'internal'` | 设为 `'external'` 后，撤销重做交给宿主并隐藏内置历史按钮               |
| `showToolbar` | `true`       | 是否显示画布标题、编辑操作和就绪状态                                   |
| `showSource`  | `true`       | 是否显示内置源码区；关闭后 `applySource()` 校验并应用宿主 `modelValue` |
| `showMessage` | `true`       | 是否显示内置提示与错误；关闭后由宿主监听 `error` 展示                  |
| `disabled`    | `false`      | 保存或不可编辑时禁用画布、预设、源码和组件编辑方法                     |

需要保存公式图片时，在导出前调用 `editor.value.applySource()`；返回 `false` 时终止保存，返回 `true` 后从 `editor.value.getEditor()` 取得核心实例并导出图片，确保图片与草稿一致。核心编辑操作须等待 `ready` 事件。

简版同样支持 `options`、`height`、`presets`、`includeBuiltins`，预设扩展格式与完整工作台相同。它公开 `getDraft()`、`applySource()`、`getEditor()`、`getState()`、`execute(command, ...args)`、`focus()`、`insertPreset(item)`、`refreshPresets()`，并提供 `draftchange`、`sourcechange`、`statechange`、`focuschange`、`ready`、`error`、`destroy`、`presetselect`、`historyrequest` 事件。原始核心实例由 `getEditor()` 返回，其方法由宿主自行管理禁用状态。可覆盖 `.kfd` 上的 `--kfd-ink`、`--kfd-muted`、`--kfd-green`、`--kfd-line` 调整主题。

演示的弹窗外壳位于 `src/demo/VueDialogDemo.vue`；实际项目继续使用自己的弹窗组件来管理焦点、关闭动画和保存状态。演示支持取消不回写、草稿直接确认与关闭重开。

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

向量直接使用 `\overrightarrow{AB}`（箭头随内容宽度伸展）或 `\vec{x}`（固定短箭头），无需额外注册。Vue 界面的“重音与向量”分类已提供对应预设，核心实例也可直接渲染：

```js
// 等待 editor.whenReady 后调用。
editor.render('\\overrightarrow{AB}');
editor.render('\\vec{x}');
```

旧 `\vector{...}` 命令已移除，已有源码请改为最接近的 `\overrightarrow{...}`。替换后保留随内容伸展的箭头，内容按正常字号显示。

主入口、核心入口与 Vue 入口均导出 `registerFormula()`。需要新增语法时，在创建编辑器前调用它注册定义；带 `toolbar` 配置的定义会同时提供工具栏项和 Vue 扩展预设。

自定义定义包含 `command`、`operandCount`、`layout(operands, context)` 和可选的 `toolbar`；`command` 为不带反斜杠的 ASCII 字母名称，`operandCount` 为正整数。每个命令在同一模块实例中注册一次，重复注册会抛出错误。核心入口也导出 `registerFormula()`。

## 构建与部署

### 构建产物

`npm run build` 同时生成演示页面、完整编辑器、独立核心和 Vue 组件：

| 格式      | 完整编辑器                      | 独立核心                             | Vue 组件                            |
| --------- | ------------------------------- | ------------------------------------ | ----------------------------------- |
| ESM       | `kityformula-editor.js`         | `kityformula-editor.core.js`         | `kityformula-editor.vue.js`         |
| IIFE      | `kityformula-editor.all.js`     | `kityformula-editor.core.all.js`     | `kityformula-editor.vue.all.js`     |
| 压缩 IIFE | `kityformula-editor.all.min.js` | `kityformula-editor.core.all.min.js` | `kityformula-editor.vue.all.min.js` |

IIFE 完整产物提供 `KityFormulaEditor.EditorFactory` 和 `KityFormulaEditor.createEditorCore`；核心产物提供 `KityFormulaEditorCore.createEditorCore`。同一页面同时使用两种界面时，从同一个完整 IIFE 产物获取接口，以共享核心与扩展注册表。

三种库格式均将公式专用 Kity、渲染器和解析器作为外部依赖。ESM 由宿主构建工具解析 `kity/formula`，IIFE 通过按顺序加载的 `kity.formula.min.js` 使用全局对象 `KityFormula`。编辑器、渲染器及自定义扩展须共享同一个公式专用 Kity 实例。

Vue 入口额外将 Vue 作为外部依赖。其 IIFE 产物需要提前加载 Vue 3 全局运行时以及上述三个依赖脚本，通过 `KityFormulaEditorVue.KityFormulaEditor` 获取基础组件、`KityFormulaEditorVue.FormulaWorkspace` 获取完整工作台、`KityFormulaEditorVue.registerFormula` 注册公式；完整工作台还需加载 `kityformula-editor.vue.css`。Vue 运行时由宿主提供，组件无需宿主加载模板编译器。

三个 ESM 入口共享核心与扩展注册表，可在同一宿主中组合使用。各 IIFE 产物包含独立核心；同一页面混用 Vue 和原有完整界面时，使用 ESM 入口以共享注册状态。

### 运行资源

| 路径                         | 用途                                      |
| ---------------------------- | ----------------------------------------- |
| `kityformula-editor.css`     | 完整编辑器的样式                          |
| `kityformula-editor.vue.css` | Vue 完整工作台的样式                      |
| `assets/`                    | 工具栏图片                                |
| `chunks/`                    | ESM 入口共享的模块，直接部署 ESM 时须保留 |
| `lib/`                       | IIFE 使用的三个压缩依赖脚本               |
| `resource/`                  | 渲染器字体，完整编辑器和核心均需要        |

使用完整界面时部署编辑器 CSS 与工具栏图片；仅使用核心时部署所选核心产物、对应依赖和字体。ESM 库经宿主构建工具处理时，由该工具输出模块和图片。

`sync-editor-assets.mjs` 会复制三套入口的全部格式、CSS、图片、共享模块、依赖脚本和字体。通过 HTTP(S) 提供页面和资源，并确保 `resource.path` 与部署目录一致。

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

浏览器回归覆盖编辑、历史记录、矩阵、工具栏、扩展、多实例、生命周期，以及 Vue 组件的双向绑定、插槽和初始化期间的更新与卸载。脚本优先使用配置的 `BROWSER_EXECUTABLE`，其次使用本机默认安装位置的 Edge，否则使用 Playwright 的 Chromium。需要安装该浏览器时运行 `npx playwright install chromium`。

源码使用 ESM 和原生类。Lint 禁止 `var`，要求未重新赋值的变量使用 `const`。

### 依赖产物维护

三个库的本地产物位于 `vendor/kity/`、`vendor/kityformula-render/` 和 `vendor/kityformula-parser/`，开发与构建均使用这些包。升级时：

1. 替换对应包内的 ESM、压缩脚本和包信息，保留实际产物名称。Kity 需包含 `kity.formula.esm.js`、`kity.formula.min.js` 和 `./formula` 导出。
2. 升级渲染器时，同时更新 `vendor/kityformula-render/resource/` 字体。
3. 执行 `npm install` 更新本地包与锁文件，再运行检查、构建和浏览器回归。

Vite 从 `vendor/` 提供开发环境的依赖脚本和字体，并在构建时将它们输出到 `dist/lib/` 与 `dist/resource/`。

## 许可证

MIT。第三方依赖的许可证见各 `vendor/` 包的 `package.json` 及附带的许可证文件。
