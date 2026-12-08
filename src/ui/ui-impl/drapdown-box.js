/**
 * Created by hn on 14-3-31.
 */

import $$ from './ui-utils.js';
import Button from './button.js';
import Box from './box.js';
class DrapdownBox {
  constructor(doc, options) {
    this.options = options;
    this.toolbar = null;
    this.doc = doc;
    this.buttonElement = this.createButton();
    this.element = this.buttonElement.getNode();
    this.boxElement = this.createBox();
    this.buttonElement.mount(this.boxElement);
    this.initEvent();
  }

  initEvent() {
    // 通知工具栏互斥
    $$.on(this.element, 'mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.toolbar.notify('closeOther', this);
    });
    this.buttonElement.initEvent();
    this.boxElement.initEvent();
    this.boxElement.setSelectHandler((val) => {
      this.toolbar.insertSource(val);
      this.buttonElement.hide();
    });
  }

  disable() {
    this.buttonElement.disable();
  }

  enable() {
    this.buttonElement.enable();
  }

  setToolbar(toolbar) {
    this.toolbar = toolbar;
    this.buttonElement.setToolbar(toolbar);
    this.boxElement.setToolbar(toolbar);
  }

  createButton() {
    return new Button(this.doc, this.options.button);
  }

  show() {
    this.buttonElement.show();
  }

  hide() {
    this.buttonElement.hide();
  }

  createBox() {
    return new Box(this.doc, this.options.box);
  }

  attachTo(container) {
    container.appendChild(this.element);
  }
}
export default DrapdownBox;
