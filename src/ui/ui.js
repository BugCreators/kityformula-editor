/**
 * Created by hn on 14-3-17.
 */

import $$ from './ui-impl/ui-utils.js';
import Utils from '../base/utils.js';
import Scrollbar from './ui-impl/scrollbar/scrollbar.js';
import Toolbar from './toolbar/toolbar.js';
import createToolbarElements from './toolbar-ele-list.js';
import uiConfig from './def.js';
import { getFormulaToolbarElements } from './formula-elements.js';
const VIEW_STATE = uiConfig.VIEW_STATE;
class UIComponent {
  constructor(kfEditor, options) {
    let currentDocument = null;
    this.options = options;
    this.container = kfEditor.getContainer();
    currentDocument = this.container.ownerDocument;

    // ui组件实例集合
    this.components = {};
    this.canvasRect = null;
    this.viewState = VIEW_STATE.NO_OVERFLOW;
    this.kfEditor = kfEditor;
    this.toolbarWrap = createToolbarWrap(currentDocument);
    this.toolbarContainer = createToolbarContainer(currentDocument);
    this.editArea = createEditArea(currentDocument);
    this.canvasContainer = createCanvasContainer(currentDocument);
    this.scrollbarContainer = createScrollbarContainer(currentDocument);
    for (const node of [this.toolbarWrap, this.editArea, this.scrollbarContainer]) {
      kfEditor.addCleanup(() => node.remove());
    }
    kfEditor.setViewport(this);
    kfEditor.on('focuschange', (focused) => {
      const toolbar = this.components.toolbar;
      if (focused) toolbar.enableToolbar();
      else {
        toolbar.disableToolbar();
        toolbar.closeToolbar();
      }
    });
    this.toolbarWrap.appendChild(this.toolbarContainer);
    this.container.appendChild(this.toolbarWrap);
    this.editArea.appendChild(this.canvasContainer);
    this.container.appendChild(this.editArea);
    this.container.appendChild(this.scrollbarContainer);
    this.initComponents();
    this.initServices();
    this.updateContainerSize(this.container, this.toolbarWrap, this.editArea, this.canvasContainer);
    this.initScrollEvent();
  }

  // 组件实例化
  initComponents() {
    // 工具栏组件
    const { locale } = this.kfEditor.getOptions();
    const elements = [...createToolbarElements(locale), ...getFormulaToolbarElements(locale)];
    this.components.toolbar = new Toolbar(this, this.kfEditor, elements);

    this.components.scrollbar = new Scrollbar(this, this.kfEditor);
  }

  updateContainerSize(container, toolbar, editArea) {
    const containerBox = container.getBoundingClientRect();
    const toolbarBox = toolbar.getBoundingClientRect();
    editArea.style.width = containerBox.width + 'px';
    editArea.style.height = containerBox.bottom - toolbarBox.bottom + 'px';
  }

  // 初始化服务
  initServices() {
    this.kfEditor.registerService('ui.get.canvas.container', this, {
      getCanvasContainer: this.getCanvasContainer,
    });
    this.kfEditor.registerService('ui.update.canvas.view', this, {
      updateCanvasView: this.updateCanvasView,
    });
    this.kfEditor.registerService('ui.canvas.container.event', this, {
      on: this.addEvent,
      off: this.removeEvent,
      trigger: this.trigger,
      fire: this.trigger,
    });
  }

  initScrollEvent() {
    this.kfEditor.requestService(
      'ui.set.scrollbar.update.handler',
      (proportion, offset, values) => {
        offset = Math.floor(proportion * (values.contentWidth - values.viewWidth));
        this.kfEditor.requestService('render.set.canvas.offset', offset);
      },
    );
  }

  getCanvasContainer() {
    return this.canvasContainer;
  }

  addEvent(type, handler) {
    return this.kfEditor.listenCanvas(type, handler);
  }

  removeEvent(type, handler) {
    Utils.removeEvent(this.canvasContainer, type, handler);
  }

  resize() {
    this.updateContainerSize(this.container, this.toolbarWrap, this.editArea);
    this.components.scrollbar.initSize();
  }

  trigger(type) {
    Utils.trigger(this.canvasContainer, type);
  }

  // 更新画布视窗， 决定是否出现滚动条
  updateCanvasView() {
    const canvas = this.kfEditor.requestService('render.get.canvas');
    const contentContainer = canvas.getContentContainer();
    let contentRect = null;
    this.canvasRect = this.canvasContainer.getBoundingClientRect();
    contentRect = contentContainer.getRenderBox('paper');
    if (contentRect.width > this.canvasRect.width) {
      if (this.viewState === VIEW_STATE.NO_OVERFLOW) {
        this.toggleViewState();
        this.kfEditor.requestService('ui.show.scrollbar');
        this.kfEditor.requestService('render.disable.relocation');
      }
      this.kfEditor.requestService('render.relocation');

      // 更新滚动条， 参数是：滚动条所控制的内容长度
      this.kfEditor.requestService('ui.update.scrollbar', contentRect.width);
      this.kfEditor.requestService('ui.relocation.scrollbar');
    } else {
      if (this.viewState === VIEW_STATE.OVERFLOW) {
        this.toggleViewState();
        this.kfEditor.requestService('ui.hide.scrollbar');
        this.kfEditor.requestService('render.enable.relocation');
      }
      this.kfEditor.requestService('render.relocation');
    }
  }

  toggleViewState() {
    this.viewState =
      this.viewState === VIEW_STATE.NO_OVERFLOW ? VIEW_STATE.OVERFLOW : VIEW_STATE.NO_OVERFLOW;
  }
}
function createToolbarWrap(doc) {
  return $$.ele(doc, 'div', {
    className: 'kf-editor-toolbar',
  });
}
function createToolbarContainer(doc) {
  return $$.ele(doc, 'div', {
    className: 'kf-editor-inner-toolbar',
  });
}
function createEditArea(doc) {
  const container = doc.createElement('div');
  container.className = 'kf-editor-edit-area';
  container.style.width = '80%';
  container.style.height = '800px';
  return container;
}
function createCanvasContainer(doc) {
  const container = doc.createElement('div');
  container.className = 'kf-editor-canvas-container';
  return container;
}
function createScrollbarContainer(doc) {
  const container = doc.createElement('div');
  container.className = 'kf-editor-edit-scrollbar';
  return container;
}
export default UIComponent;
