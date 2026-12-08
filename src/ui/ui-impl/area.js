/*!
 * 特殊字符区域
 */

import $$ from './ui-utils.js';
import Box from './box.js';
const PREFIX = 'kf-editor-ui-';
const PANEL_HEIGHT = 66;
class Area {
  constructor(doc, options) {
    this.options = options;
    this.doc = doc;
    this.toolbar = null;
    this.disabled = true;
    this.panelIndex = 0;
    this.maxPanelIndex = 0;
    this.currentItemCount = 0;
    this.lineMaxCount = 9;
    this.element = this.createArea();
    this.container = this.createContainer();
    this.panel = this.createPanel();
    this.buttonContainer = this.createButtonContainer();
    this.button = this.createButton();
    this.mountPoint = this.createMountPoint();
    this.moveDownButton = this.createMoveDownButton();
    this.moveUpButton = this.createMoveUpButton();
    this.boxObject = this.createBox();
    this.mergeElement();
    this.mount();
    this.setListener();
    this.initEvent();
  }

  initEvent() {
    $$.on(this.button, 'mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.button !== 0 || this.disabled) {
        return;
      }
      this.showMount();
      this.toolbar.notify('closeOther', this);
    });
    $$.on(this.moveDownButton, 'mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.button !== 0 || this.disabled) {
        return;
      }
      this.nextPanel();
      this.toolbar.notify('closeOther', this);
    });
    $$.on(this.moveUpButton, 'mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.button !== 0 || this.disabled) {
        return;
      }
      this.prevPanel();
      this.toolbar.notify('closeOther', this);
    });
    $$.delegate(this.container, '.kf-editor-ui-area-item', 'mousedown', (e, item) => {
      e.preventDefault();
      if (e.button !== 0 || this.disabled) {
        return;
      }
      this.toolbar.insertSource(item.getAttribute('data-value'));
    });
    this.boxObject.initEvent();
  }

  disable() {
    this.disabled = true;
    this.boxObject.disable();
    $$.getClassList(this.element).remove(PREFIX + 'enabled');
  }

  enable() {
    this.disabled = false;
    this.boxObject.enable();
    $$.getClassList(this.element).add(PREFIX + 'enabled');
  }

  setListener() {
    this.boxObject.setSelectHandler((val) => {
      this.toolbar.insertSource(val);
      this.hide();
    });

    // 内容面板切换
    this.boxObject.setChangeHandler(() => {
      this.updateContent();
    });
  }

  createArea() {
    const areaNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'area',
    });
    if ('width' in this.options) {
      areaNode.style.width = this.options.width + 'px';
    }
    return areaNode;
  }

  checkMaxPanelIndex() {
    this.maxPanelIndex = Math.ceil(this.currentItemCount / this.lineMaxCount / 2);
  }

  updateContent() {
    const items = this.boxObject.getOverlapContent();
    let count = 0;
    let style = null;
    let lineno = 0;
    let colno = 0;
    const lineMaxCount = this.lineMaxCount;
    const newContent = []; // 清空原有内容
    this.panel.innerHTML = '';
    items.forEach((item) => {
      const contents = item.content;
      contents.forEach((currentContent) => {
        lineno = Math.floor(count / lineMaxCount);
        colno = count % lineMaxCount;
        count++;
        style = 'top: ' + (lineno * 33 + 5) + 'px; left: ' + (colno * 32 + 5) + 'px;';
        newContent.push(
          '<div class="' +
            PREFIX +
            'area-item" data-value="' +
            currentContent.key +
            '" style="' +
            style +
            '"><div class="' +
            PREFIX +
            'area-item-inner"><div class="' +
            PREFIX +
            'area-item-img" style="background: url(' +
            currentContent.img +
            ') no-repeat ' +
            -currentContent.pos.x +
            'px ' +
            -currentContent.pos.y +
            'px;"></div></div></div>',
        );
      });
    });
    this.currentItemCount = count;
    this.panelIndex = 0;
    this.panel.style.top = 0;
    this.panel.innerHTML = newContent.join('');
    this.checkMaxPanelIndex();
    this.updatePanelButtonState();
  }

  // 挂载
  mount() {
    this.boxObject.mountTo(this.mountPoint);
  }

  showMount() {
    this.mountPoint.style.display = 'block';
    this.boxObject.updateSize();
  }

  hideMount() {
    this.mountPoint.style.display = 'none';
  }

  hide() {
    this.hideMount();
    this.boxObject.hide();
  }

  createButton() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'area-button',
    });
  }

  createMoveDownButton() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'movedown-button',
      content: '',
    });
  }

  createMoveUpButton() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'moveup-button',
      content: '',
    });
  }

  createMountPoint() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'area-mount',
    });
  }

  createBox() {
    return new Box(this.doc, this.options.box);
  }

  createContainer() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'area-container',
    });
  }

  createPanel() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'area-panel',
    });
  }

  createButtonContainer() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'area-button-container',
    });
  }

  mergeElement() {
    this.buttonContainer.appendChild(this.moveUpButton);
    this.buttonContainer.appendChild(this.moveDownButton);
    this.buttonContainer.appendChild(this.button);
    this.container.appendChild(this.panel);
    this.element.appendChild(this.container);
    this.element.appendChild(this.buttonContainer);
    this.element.appendChild(this.mountPoint);
  }

  disablePanelUp() {
    this.disabledUp = true;
    $$.getClassList(this.moveUpButton).add('kf-editor-ui-disabled');
  }

  enablePanelUp() {
    this.disabledUp = false;
    $$.getClassList(this.moveUpButton).remove('kf-editor-ui-disabled');
  }

  disablePanelDown() {
    this.disabledDown = true;
    $$.getClassList(this.moveDownButton).add('kf-editor-ui-disabled');
  }

  enablePanelDown() {
    this.disabledDown = false;
    $$.getClassList(this.moveDownButton).remove('kf-editor-ui-disabled');
  }

  updatePanelButtonState() {
    if (this.panelIndex === 0) {
      this.disablePanelUp();
    } else {
      this.enablePanelUp();
    }
    if (this.panelIndex + 1 >= this.maxPanelIndex) {
      this.disablePanelDown();
    } else {
      this.enablePanelDown();
    }
  }

  nextPanel() {
    if (this.disabledDown) {
      return;
    }
    if (this.panelIndex + 1 >= this.maxPanelIndex) {
      return;
    }
    this.panelIndex++;
    this.panel.style.top = -this.panelIndex * PANEL_HEIGHT + 'px';
    this.updatePanelButtonState();
  }

  prevPanel() {
    if (this.disabledUp) {
      return;
    }
    if (this.panelIndex === 0) {
      return;
    }
    this.panelIndex--;
    this.panel.style.top = -this.panelIndex * PANEL_HEIGHT + 'px';
    this.updatePanelButtonState();
  }

  setToolbar(toolbar) {
    this.toolbar = toolbar;
    this.boxObject.setToolbar(toolbar);
  }

  attachTo(container) {
    container.appendChild(this.element);
    this.updateContent();
    this.updatePanelButtonState();
  }
}
export default Area;
