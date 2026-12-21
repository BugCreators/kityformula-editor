/**
 * Created by hn on 14-3-31.
 */

import $$ from './ui-utils.js';
const PREFIX = 'kf-editor-ui-';
const LIST_OFFSET = 7;
let buttonId = 0;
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
    this.element.setAttribute('aria-disabled', 'true');

    // 挂载的对象
    this.mountElement = null;
    this.icon = this.createIcon();
    this.label = this.createLabel();
    this.sign = this.createSign();
    this.mountPoint = this.createMountPoint();
    this.mergeElement();
    this.element.setAttribute('aria-controls', this.mountPoint.id);
    this.setExpanded(false);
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
      this.toggle();
    });
    $$.on(this.element, 'keydown', (event) => {
      if (event.key === 'Escape' && this.displayState) {
        event.preventDefault();
        event.stopPropagation();
        this.hide();
        this.element.focus();
        return;
      }
      if (
        event.target !== this.element ||
        this.disabled ||
        !['Enter', ' ', 'ArrowDown'].includes(event.key)
      ) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'ArrowDown' && !this.displayState) {
        this.show();
      } else {
        this.toggle();
      }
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
    const text = String(labelText ?? '');
    this.label.querySelector('.' + PREFIX + 'button-span').textContent = text;
    this.element.setAttribute('aria-label', text);
  }

  setExpanded(expanded) {
    this.element.setAttribute('aria-expanded', String(expanded));
  }

  toggle() {
    this.toggleSelect();
    this.toggleMountElement();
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
    this.setExpanded(true);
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
    this.setExpanded(false);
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
    buttonNode.setAttribute('role', 'button');
    buttonNode.setAttribute('tabindex', '0');
    buttonNode.setAttribute('aria-haspopup', 'true');
    buttonNode.setAttribute('aria-expanded', 'false');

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
    const labelNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'button-label',
    });
    const textNode = $$.ele(this.doc, 'span', {
      className: PREFIX + 'button-span',
    });
    textNode.textContent = this.options.label ?? '';
    labelNode.appendChild(textNode);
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
    const mountPoint = $$.ele(this.doc, 'div', {
      className: PREFIX + 'button-mount-point',
    });
    mountPoint.id = PREFIX + 'mount-' + ++buttonId;
    return mountPoint;
  }

  disable() {
    this.disabled = true;
    $$.getClassList(this.element).remove(PREFIX + 'enabled');
    this.element.setAttribute('aria-disabled', 'true');
  }

  enable() {
    this.disabled = false;
    $$.getClassList(this.element).add(PREFIX + 'enabled');
    this.element.setAttribute('aria-disabled', 'false');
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
