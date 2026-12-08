/**
 * Created by hn on 14-3-31.
 */

import $$ from './ui-utils.js';
const PREFIX = 'kf-editor-ui-';
class List {
  constructor(doc, options) {
    this.options = options;
    this.doc = doc;
    this.onselectHandler = null;
    this.currentSelect = -1;
    this.element = this.createBox();
    this.itemGroups = this.createItems();
    this.mergeElement();
  }

  // 预定义的方法留空
  onselectHandler() {}

  setSelectHandler(selectHandler) {
    this.onselectHandler = selectHandler;
  }

  createBox() {
    const boxNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'list',
    });
    // 创建背景
    const bgNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'list-bg',
    });
    if ('width' in this.options) {
      boxNode.style.width = this.options.width + 'px';
    }
    boxNode.appendChild(bgNode);
    return boxNode;
  }

  select(index) {
    let oldSelect = this.currentSelect;
    if (oldSelect === -1) {
      oldSelect = index;
    }
    this.unselect(oldSelect);
    this.currentSelect = index;
    $$.getClassList(this.itemGroups.items[index]).add(PREFIX + 'list-item-select');
    this.onselectHandler(index, oldSelect);
  }

  unselect(index) {
    $$.getClassList(this.itemGroups.items[index]).remove(PREFIX + 'list-item-select');
  }

  setOffset(x, y) {
    this.element.style.left = x + 'px';
    this.element.style.top = y + 'px';
  }

  initEvent() {
    const className = '.' + PREFIX + 'list-item';
    $$.delegate(this.itemGroups.container, className, 'mousedown', (e, item) => {
      e.preventDefault();
      if (e.button !== 0) {
        return;
      }
      this.select(item.getAttribute('data-index'));
    });
    $$.on(this.element, 'mousedown', (e) => {
      e.stopPropagation();
      e.preventDefault();
    });
  }

  getPositionInfo() {
    return $$.getRectBox(this.element);
  }

  createItems() {
    const doc = this.doc;
    let groupNode = null;
    let itemNode = null;
    let iconNode = null;
    const items = [];
    let itemContainer = null;
    groupNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'list-item',
    });
    itemContainer = groupNode.cloneNode(false);
    itemContainer.className = PREFIX + 'list-item-container';
    this.options.items.forEach((itemText, i) => {
      itemNode = groupNode.cloneNode(false);
      iconNode = groupNode.cloneNode(false);
      iconNode.className = PREFIX + 'list-item-icon';
      itemNode.appendChild(iconNode);
      itemNode.appendChild($$.ele(doc, 'text', itemText));
      itemNode.setAttribute('data-index', i);
      items.push(itemNode);
      itemContainer.appendChild(itemNode);
    });
    return {
      container: itemContainer,
      items,
    };
  }

  mergeElement() {
    this.element.appendChild(this.itemGroups.container);
  }

  mountTo(container) {
    container.appendChild(this.element);
  }
}
export default List;
