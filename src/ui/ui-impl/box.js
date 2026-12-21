/**
 * Created by hn on 14-3-31.
 */

import $$ from './ui-utils.js';
import BOX_TYPE from './def/box-type.js';
import ITEM_TYPE from './def/item-type.js';
import Button from './button.js';
import List from './list.js';
const PREFIX = 'kf-editor-ui-';
const SCROLL_STEP = 20;
class Box {
  constructor(doc, options) {
    this.options = options;
    this.toolbar = null;
    this.options.type = this.options.type || BOX_TYPE.DETACHED;
    this.doc = doc;
    this.itemPanels = null;
    this.overlapButtonObject = null;
    this.overlapIndex = -1;
    this.element = this.createBox();
    this.groupContainer = this.createGroupContainer();
    this.itemGroups = this.createItemGroup();
    this.mergeElement();
  }

  createBox() {
    const boxNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'box',
    });
    if ('width' in this.options) {
      boxNode.style.width = this.options.width + 'px';
    }
    return boxNode;
  }

  setToolbar(toolbar) {
    this.toolbar = toolbar;
    if (this.overlapButtonObject) {
      this.overlapButtonObject.setToolbar(toolbar);
    }
  }

  updateSize() {
    const containerBox = $$.getRectBox(this.toolbar.getContainer());
    const diff = 30;
    const curBox = $$.getRectBox(this.element);
    if (this.options.type === BOX_TYPE.DETACHED) {
      if (curBox.bottom <= containerBox.bottom) {
        this.element.scrollTop = 0;
        return;
      }
      this.element.style.height =
        curBox.height - (curBox.bottom - containerBox.bottom + diff) + 'px';
    } else {
      const panel = this.getCurrentItemPanel();
      let panelRect = null;
      panel.scrollTop = 0;
      if (curBox.bottom <= containerBox.bottom) {
        return;
      }
      panelRect = getRectBox(panel);
      panel.style.height = containerBox.bottom - panelRect.top - diff + 'px';
    }
  }

  initEvent() {
    const className = '.' + PREFIX + 'box-item';
    $$.delegate(this.groupContainer, className, 'mousedown', (e, item) => {
      e.preventDefault();
      if (e.button !== 0) {
        return;
      }
      this.onselectHandler?.(item.getAttribute('data-value'));
    });
    $$.on(this.element, 'mousedown', (e) => {
      e.stopPropagation();
      e.preventDefault();
    });
    $$.on(this.element, 'wheel', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (e.deltaY !== 0) {
        this.scroll(-e.deltaY);
      }
    });
  }

  getNode() {
    return this.element;
  }

  setSelectHandler(onselectHandler) {
    this.onselectHandler = onselectHandler;
  }

  scroll(delta) {
    // down
    if (delta < 0) {
      this.scrollDown();
    } else {
      this.scrollUp();
      this.element.scrollTop -= 20;
    }
  }

  scrollDown() {
    if (this.options.type === BOX_TYPE.DETACHED) {
      this.element.scrollTop += SCROLL_STEP;
    } else {
      this.getCurrentItemPanel().scrollTop += SCROLL_STEP;
    }
  }

  scrollUp() {
    if (this.options.type === BOX_TYPE.DETACHED) {
      this.element.scrollTop -= SCROLL_STEP;
    } else {
      this.getCurrentItemPanel().scrollTop -= SCROLL_STEP;
    }
  }

  setChangeHandler(changeHandler) {
    this.onchangeHandler = changeHandler;
  }

  onchangeHandler() {}

  createGroupContainer() {
    return $$.ele(this.doc, 'div', {
      className: PREFIX + 'box-container',
    });
  }

  getPositionInfo() {
    return $$.getRectBox(this.element);
  }

  createItemGroup() {
    const itemGroup = this.createGroup();
    switch (this.options.type) {
      case BOX_TYPE.DETACHED:
        return itemGroup.items[0];
      case BOX_TYPE.OVERLAP:
        return this.createOverlapGroup(itemGroup);
    }
    return null;
  }

  enable() {
    if (this.overlapButtonObject) {
      this.overlapButtonObject.enable();
    }
  }

  disable() {
    if (this.overlapButtonObject) {
      this.overlapButtonObject.disable();
    }
  }

  hide() {
    this.overlapButtonObject && this.overlapButtonObject.hideMount();
  }

  getOverlapContent() {
    // 只有重叠式才可以获取重叠内容
    if (this.options.type !== BOX_TYPE.OVERLAP) {
      return null;
    }
    return this.options.group[this.overlapIndex].items;
  }

  createOverlapGroup(itemGroup) {
    const classifyList = itemGroup.title;
    const overlapContainer = createOverlapContainer(this.doc);
    const overlapButtonObject = createOverlapButton(this.doc, {
      fixOffset: this.options.fixOffset,
    });
    const overlapListObject = createOverlapList(this.doc, {
      // width: 150,
      items: classifyList,
    });
    const wrapNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'wrap-group',
    });
    this.overlapButtonObject = overlapButtonObject;

    // 组合选择组件
    overlapButtonObject.mount(overlapListObject);
    overlapButtonObject.initEvent();
    overlapListObject.initEvent();

    // 合并box的内容
    itemGroup.items.forEach((itemArr, index) => {
      const itemWrapNode = wrapNode.cloneNode(false);
      itemArr.forEach((item) => {
        itemWrapNode.appendChild(item);
      });
      itemGroup.items[index] = itemWrapNode;
    });
    this.itemPanels = itemGroup.items;

    // 切换面板处理器
    overlapListObject.setSelectHandler((index, oldIndex) => {
      this.overlapIndex = index;
      overlapButtonObject.setLabel(classifyList[index]);
      overlapButtonObject.hideMount();

      // 切换内容
      itemGroup.items[oldIndex].style.display = 'none';
      itemGroup.items[index].style.display = 'block';
      if (index !== oldIndex) {
        this.updateSize();
      }
      this.onchangeHandler(index);
    });
    overlapContainer.appendChild(overlapButtonObject.getNode());
    itemGroup.items.forEach((group, index) => {
      if (index > 0) {
        group.style.display = 'none';
      }
      overlapContainer.appendChild(group);
    });
    overlapListObject.select(0);
    return [overlapContainer];
  }

  getCurrentItemPanel() {
    return this.itemPanels[this.overlapIndex];
  }

  // 获取group的list列表, 该类表满足box的group参数格式
  getGroupList() {
    const lists = [];
    this.options.group.forEach((group) => {
      lists.push(group.title);
    });
    return {
      width: 150,
      items: lists,
    };
  }

  createGroup() {
    const doc = this.doc;
    let itemGroup = [];
    const result = {
      title: [],
      items: [],
    };
    let groupNode = null;
    let groupTitle = null;
    const itemType = BOX_TYPE.DETACHED === this.options.type ? ITEM_TYPE.BIG : ITEM_TYPE.SMALL;
    let itemContainer = null;
    groupNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'box-group',
    });
    itemContainer = groupNode.cloneNode(false);
    itemContainer.className = PREFIX + 'box-group-item-container';
    this.options.group.forEach((group) => {
      result.title.push(group.title || '');
      itemGroup = [];
      group.items.forEach((item) => {
        groupNode = groupNode.cloneNode(false);
        itemContainer = itemContainer.cloneNode(false);
        groupTitle = $$.ele(doc, 'div', {
          className: PREFIX + 'box-group-title',
        });
        groupTitle.textContent = String(item.title ?? '');
        groupNode.appendChild(groupTitle);
        groupNode.appendChild(itemContainer);
        createItems(doc, item.content, itemType).forEach((boxItem) => {
          boxItem.appendTo(itemContainer);
        });
        itemGroup.push(groupNode);
      });
      result.items.push(itemGroup);
    });
    return result;
  }

  mergeElement() {
    const groupContainer = this.groupContainer;
    this.element.appendChild(groupContainer);
    this.itemGroups.forEach((group) => {
      groupContainer.appendChild(group);
    });
  }

  mountTo(container) {
    container.appendChild(this.element);
  }

  appendTo(container) {
    container.appendChild(this.element);
  }
}
class BoxItem {
  constructor(type, doc, options) {
    this.type = type;
    this.doc = doc;
    this.options = options;
    this.element = this.createItem();

    // 项的label是可选的
    this.labelNode = this.createLabel();
    this.contentNode = this.createContent();
    this.mergeElement();
  }

  getNode() {
    return this.element;
  }

  createItem() {
    const itemNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'box-item',
    });
    return itemNode;
  }

  createLabel() {
    let labelNode = null;
    if (!('label' in this.options)) {
      return;
    }
    labelNode = $$.ele(this.doc, 'div', {
      className: PREFIX + 'box-item-label',
    });
    labelNode.textContent = String(this.options.label ?? '');
    return labelNode;
  }

  getContent() {}

  createContent() {
    switch (this.type) {
      case ITEM_TYPE.BIG:
        return this.createBigContent();
      case ITEM_TYPE.SMALL:
        return this.createSmallContent();
    }
  }

  createBigContent() {
    const doc = this.doc;
    const contentNode = $$.ele(doc, 'div', {
      className: PREFIX + 'box-item-content',
    });
    const cls = PREFIX + 'box-item-val';
    const tmpContent = this.options.item;
    let tmpNode = null;
    tmpNode = $$.ele(doc, 'div', {
      className: cls,
    });
    if (tmpContent.img) {
      const styleStr = getStyleByData(tmpContent);
      tmpNode.innerHTML = '<div class="' + PREFIX + 'item-image" style="' + styleStr + '"></div>';
    } else {
      tmpNode.classList.add(PREFIX + 'box-item-text');
      tmpNode.textContent = tmpContent.text ?? tmpContent.val;
    }
    // 附加属性到项的根节点上
    this.element.setAttribute('data-value', tmpContent.val);
    contentNode.appendChild(tmpNode);
    return contentNode;
  }

  createSmallContent() {
    const doc = this.doc;
    const contentNode = $$.ele(doc, 'div', {
      className: PREFIX + 'box-item-content',
    });
    const cls = PREFIX + 'box-item-val';
    const tmpContent = this.options;
    let tmpNode = null;
    tmpNode = $$.ele(doc, 'div', {
      className: cls,
    });
    tmpNode.style.background = 'url( ' + tmpContent.img + ' )';
    tmpNode.style.backgroundPosition = -tmpContent.pos.x + 'px ' + -tmpContent.pos.y + 'px';
    // 附加属性到项的根节点上
    this.element.setAttribute('data-value', tmpContent.key);
    contentNode.appendChild(tmpNode);
    return contentNode;
  }

  mergeElement() {
    if (this.labelNode) {
      this.element.appendChild(this.labelNode);
    }
    this.element.appendChild(this.contentNode);
  }

  appendTo(container) {
    container.appendChild(this.element);
  }
}
function createItems(doc, group, type) {
  const items = [];
  group.forEach((itemVal) => {
    items.push(new BoxItem(type, doc, itemVal));
  });
  return items;
}

// 为重叠式box创建容器
function createOverlapContainer(doc) {
  return $$.ele(doc, 'div', {
    className: PREFIX + 'overlap-container',
  });
}
function createOverlapButton(doc, options) {
  return new Button(doc, {
    className: 'overlap-button',
    label: '',
    fixOffset: options.fixOffset,
  });
}
function createOverlapList(doc, list) {
  return new List(doc, list);
}
function getRectBox(node) {
  return node.getBoundingClientRect();
}
function getStyleByData(data) {
  // background
  let style = 'background: url( ' + data.img + ' ) no-repeat ';
  style += -data.pos.x + 'px ';
  style += -data.pos.y + 'px;';

  // width height
  style += ' width: ' + data.size.width + 'px;';
  style += ' height: ' + data.size.height + 'px;';
  return style;
}
export default Box;
