/*!
 * 工具条组件
 */

import UiImpl from '../ui-impl/ui.js';
import UI_ELE_TYPE from '../ui-impl/def/ele-type.js';
class Toolbar {
  constructor(uiComponent, kfEditor, elementList) {
    this.kfEditor = kfEditor;
    this.uiComponent = uiComponent;

    // 工具栏元素定义列表
    this.elementList = elementList;
    this.elements = [];
    this.initToolbarElements();
    this.initServices();
    this.initEvent();
  }

  initServices() {
    this.kfEditor.registerService('ui.toolbar.disable', this, {
      disableToolbar: this.disableToolbar,
    });
    this.kfEditor.registerService('ui.toolbar.enable', this, {
      enableToolbar: this.enableToolbar,
    });
    this.kfEditor.registerService('ui.toolbar.close', this, {
      closeToolbar: this.closeToolbar,
    });
    this.kfEditor.registerService('ui.toolbar.append', this, {
      appendElement(elementList) {
        if (!Array.isArray(elementList)) {
          elementList = [elementList];
        }
        this.createToolbarElements(elementList);
      },
    });
  }

  initEvent() {
    this.kfEditor.listen(this.uiComponent.toolbarContainer, 'mousedown', (e) => {
      e.preventDefault();
    });
    this.kfEditor.listen(this.uiComponent.toolbarContainer, 'wheel', (e) => {
      e.preventDefault();
    });

    // 通知所有组件关闭
    this.kfEditor.listen(this.kfEditor.getContainer(), 'mousedown', () => {
      this.notify('closeAll');
    });
  }

  insertSource(val) {
    this.kfEditor.requestService('control.insert.string', val);
  }

  disableToolbar() {
    this.elements.forEach((ele) => {
      ele.disable && ele.disable();
    });
  }

  enableToolbar() {
    this.elements.forEach((ele) => {
      ele.enable && ele.enable();
    });
  }

  getContainer() {
    return this.kfEditor.requestService('ui.get.canvas.container');
  }

  closeToolbar() {
    this.closeElement();
  }

  // 接受到关闭通知
  notify(type, exception) {
    switch (type) {
      // 关闭所有组件
      case 'closeAll':
      // 关闭其他组件
      case 'closeOther':
        this.closeElement(exception);
        return;
    }
  }

  closeElement(exception) {
    this.elements.forEach((ele) => {
      if (ele != exception) {
        ele.hide && ele.hide();
      }
    });
  }

  initToolbarElements() {
    this.createToolbarElements(this.elementList);
  }

  createToolbarElements(elementList) {
    const elements = this.elements;
    const doc = this.uiComponent.toolbarContainer.ownerDocument;
    elementList.forEach((eleInfo) => {
      const ele = createElement(eleInfo.type, doc, eleInfo.options);
      elements.push(ele);
      this.appendElement(ele);
    });
  }

  appendElement(uiElement) {
    uiElement.setToolbar(this);
    uiElement.attachTo(this.uiComponent.toolbarContainer);
  }
}
function createElement(type, doc, options) {
  switch (type) {
    case UI_ELE_TYPE.DRAPDOWN_BOX:
      return createDrapdownBox(doc, options);
    case UI_ELE_TYPE.DELIMITER:
      return createDelimiter(doc);
    case UI_ELE_TYPE.AREA:
      return createArea(doc, options);
  }
}
function createDrapdownBox(doc, options) {
  return new UiImpl.DrapdownBox(doc, options);
}
function createDelimiter(doc) {
  return new UiImpl.Delimiter(doc);
}
function createArea(doc, options) {
  return new UiImpl.Area(doc, options);
}
export default Toolbar;
