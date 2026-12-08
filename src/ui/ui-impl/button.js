/**
 * Created by hn on 14-3-31.
 */

import $$ from './ui-utils.js';
const PREFIX = 'kf-editor-ui-';
const LIST_OFFSET = 7;
const DEFAULT_OPTIONS = {
  iconSize: {
    w: 32,
    h: 32,
  },
};
class Button {
  constructor(doc, options) {
    this.options = {
      ...DEFAULT_OPTIONS,
      ...options,
    };

    // 事件状态， 是否已经初始化
    this.eventState = false;
    this.toolbar = null;
    this.displayState = false;
    this.fixOffset = options.fixOffset || false;
    this.doc = doc;
    this.element = this.createButton();
    this.disabled = true;

    // 挂载的对象
    this.mountElement = null;
    this.icon = this.createIcon();
    this.label = this.createLabel();
    this.sign = this.createSign();
    this.mountPoint = this.createMountPoint();
    this.mergeElement();
  }

  initEvent() {
    if (this.eventState) {
      return;
    }
    this.eventState = true;
    $$.on(this.element, 'mousedown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.button !== 0) {
        return;
      }
      if (this.disabled) {
        return;
      }
      this.toggleSelect();
      this.toggleMountElement();
    });
  }

  setToolbar(toolbar) {
    this.toolbar = toolbar;
  }

  toggleMountElement() {
    if (this.displayState) {
      this.hideMount();
    } else {
      this.showMount();
    }
  }

  setLabel(labelText) {
    let signText = '';
    if (this.sign) {
      signText = '<div class="' + PREFIX + 'button-sign"></div>';
    }
    this.label.innerHTML = labelText + signText;
  }

  toggleSelect() {
    $$.getClassList(this.element).toggle(PREFIX + 'button-in');
  }

  unselect() {
    $$.getClassList(this.element).remove(PREFIX + 'button-in');
  }

  select() {
    $$.getClassList(this.element).add(PREFIX + 'button-in');
  }

  show() {
    this.select();
    this.showMount();
  }

  hide() {
    this.unselect();
    this.hideMount();
  }

  showMount() {
    this.displayState = true;
    this.mountPoint.style.display = 'block';
    if (this.fixOffset) {
      const elementRect = this.element.getBoundingClientRect();
      this.mountElement.setOffset(elementRect.left + LIST_OFFSET, elementRect.bottom);
    }
    const editorContainer = this.toolbar.getContainer();
    let currentBox = null;
    const containerBox = $$.getRectBox(editorContainer);
    const mountEleBox = this.mountElement.getPositionInfo(); // 修正偏移
    if (mountEleBox.right > containerBox.right) {
      currentBox = $$.getRectBox(this.element);
      // 对齐到按钮的右边界
      this.mountPoint.style.left = currentBox.right - mountEleBox.right - 1 + 'px';
    }
    this.mountElement.updateSize && this.mountElement.updateSize();
  }

  hideMount() {
    this.displayState = false;
    this.mountPoint.style.display = 'none';
  }

  getNode() {
    return this.element;
  }

  mount(element) {
    this.mountElement = element;
    element.mountTo(this.mountPoint);
  }

  createButton() {
    const buttonNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'button',
    });

    // 附加className
    if (this.options.className) {
      buttonNode.className += ' ' + PREFIX + this.options.className;
    }
    return buttonNode;
  }

  createIcon() {
    if (!this.options.icon) {
      return null;
    }
    const iconNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'button-icon',
    });
    if (typeof this.options.icon === 'string') {
      iconNode.style.backgroundImage = 'url(' + this.options.icon + ') no-repeat';
    } else {
      iconNode.style.background = getBackgroundStyle(this.options.icon);
    }
    if (this.options.iconSize.w) {
      iconNode.style.width = this.options.iconSize.w + 'px';
    }
    if (this.options.iconSize.h) {
      iconNode.style.height = this.options.iconSize.h + 'px';
    }
    return iconNode;
  }

  createLabel() {
    const leftNode = $$.ele(this.doc, 'span', {
      className: PREFIX + 'button-span',
      content: this.options.label,
    });
    const labelNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'button-label',
      content: leftNode.outerHTML,
    });
    return labelNode;
  }

  createSign() {
    if (this.options.sign === false) {
      return null;
    }
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'button-sign',
    });
  }

  createMountPoint() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'button-mount-point',
    });
  }

  disable() {
    this.disabled = true;
    $$.getClassList(this.element).remove(PREFIX + 'enabled');
  }

  enable() {
    this.disabled = false;
    $$.getClassList(this.element).add(PREFIX + 'enabled');
  }

  mergeElement() {
    this.icon && this.element.appendChild(this.icon);
    this.element.appendChild(this.label);
    this.sign && this.label.appendChild(this.sign);
    this.element.appendChild(this.mountPoint);
  }
}
function getBackgroundStyle(data) {
  let style = 'url( ' + data.src + ' ) no-repeat ';
  style += -data.x + 'px ';
  style += -data.y + 'px';
  return style;
}
export default Button;
