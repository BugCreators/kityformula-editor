/*!
 * 语法控制单元
 */

import MoveComponent from './move.js';
import DeleteComponent from './delete.js';
import GROUP_TYPE from '../def/group-type.js';
import sysconf from '../sysconf.js';
import {
  clearGridSelection,
  editGridSource,
  gridSelectionSource,
  locateGrid,
  replaceGridSelection,
  selectGridCells,
} from './grid.js';
const CURSOR_CHAR = sysconf.cursorCharacter;
class SyntaxComponent {
  constructor(kfEditor) {
    this.kfEditor = kfEditor;

    // 数据记录表
    this.record = {
      // 光标位置
      cursor: {
        groupId: null,
        startOffset: -1,
        endOffset: -1,
      },
    };

    // 子组件结构
    this.components = {};

    // 对象树
    this.objTree = null;
    this.gridSelection = null;
    this.initComponents();
    this.initServices();
    this.initCommands();
  }

  initComponents() {
    this.components.move = new MoveComponent(this, this.kfEditor);
    this.components.delete = new DeleteComponent(this, this.kfEditor);
  }

  initServices() {
    this.kfEditor.registerService('syntax.update.objtree', this, {
      updateObjTree: this.updateObjTree,
    });
    this.kfEditor.registerService('syntax.get.objtree', this, {
      getObjectTree: this.getObjectTree,
    });
    this.kfEditor.registerService('syntax.get.group.object', this, {
      getGroupObject: this.getGroupObject,
    });
    this.kfEditor.registerService('syntax.is.root.node', this, {
      isRootNode: this.isRootNode,
    });
    this.kfEditor.registerService('syntax.is.group.node', this, {
      isGroupNode: this.isGroupNode,
    });
    this.kfEditor.registerService('syntax.is.virtual.node', this, {
      isVirtualNode: this.isVirtualNode,
    });
    this.kfEditor.registerService('syntax.is.placeholder.node', this, {
      isPlaceholder: this.isPlaceholder,
    });
    this.kfEditor.registerService('syntax.is.select.placeholder', this, {
      isSelectPlaceholder: this.isSelectPlaceholder,
    });
    this.kfEditor.registerService('syntax.has.root.placeholder', this, {
      hasRootplaceholder: this.hasRootplaceholder,
    });
    this.kfEditor.registerService('syntax.valid.brackets', this, {
      isBrackets: this.isBrackets,
    });
    this.kfEditor.registerService('syntax.get.group.content', this, {
      getGroupContent: this.getGroupContent,
    });
    this.kfEditor.registerService('syntax.get.root.group.info', this, {
      getRootGroupInfo: this.getRootGroupInfo,
    });
    this.kfEditor.registerService('syntax.get.root', this, {
      getRootObject: this.getRootObject,
    });
    this.kfEditor.registerService('syntax.update.record.cursor', this, {
      updateCursor: this.updateCursor,
    });
    this.kfEditor.registerService('syntax.update.selection', this, {
      updateSelection: this.updateSelection,
    });
    this.kfEditor.registerService('syntax.get.record.cursor', this, {
      getCursorRecord: this.getCursorRecord,
    });
    this.kfEditor.registerService('syntax.has.cursor.info', this, {
      hasCursorInfo: this.hasCursorInfo,
    });
    this.kfEditor.registerService('syntax.serialization', this, {
      serialization: this.serialization,
    });
    this.kfEditor.registerService('syntax.cursor.move.left', this, {
      leftMove: this.leftMove,
    });
    this.kfEditor.registerService('syntax.cursor.move.right', this, {
      rightMove: this.rightMove,
    });
    this.kfEditor.registerService('syntax.cursor.move.cell', this, {
      moveCell: (key, backward) => this.components.move.moveBetweenCells(key, backward),
    });
    this.kfEditor.registerService('syntax.grid.select', this, {
      selectCells: (first, last) => selectGridCells(this, first, last),
    });
    this.kfEditor.registerService('syntax.grid.copy', this, {
      selectedSource: () => gridSelectionSource(this),
    });
    this.kfEditor.registerService('syntax.grid.replace', this, {
      replaceCells: (latex) => replaceGridSelection(this, latex),
    });
    this.kfEditor.registerService('syntax.grid.edit', this, {
      editGrid: (action) => editGridSource(this, action),
    });
    this.kfEditor.registerService('syntax.grid.current', this, {
      currentCell: () => locateGrid(this, this.record.cursor.groupId),
    });
    this.kfEditor.registerService('syntax.delete.group', this, {
      deleteGroup: this.deleteGroup,
    });
  }

  initCommands() {
    this.kfEditor.registerCommand('get.source', this, this.getSource);
    this.kfEditor.registerCommand('content.is.empty', this, this.isEmpty);
  }

  updateObjTree(objTree) {
    const selectInfo = objTree.select;
    if (selectInfo && selectInfo.groupId) {
      this.updateCursor(selectInfo.groupId, selectInfo.startOffset, selectInfo.endOffset);
    } else {
      this.updateCursor(null, -1);
    }
    this.objTree = objTree;
  }

  hasCursorInfo() {
    return this.record.cursor.groupId !== null;
  }

  // 验证给定ID的组是否是根节点
  isRootNode(groupId) {
    return this.objTree.mapping.root.strGroup.attr.id === groupId;
  }

  // 验证给定ID的组是否是组节点
  isGroupNode(groupId) {
    const type = this.objTree.mapping[groupId].strGroup.attr['data-type'];
    return type === GROUP_TYPE.GROUP || type === GROUP_TYPE.VIRTUAL;
  }

  isVirtualNode(groupId) {
    return this.objTree.mapping[groupId].strGroup.attr['data-type'] === GROUP_TYPE.VIRTUAL;
  }

  // 验证给定ID的组是否是占位符
  isPlaceholder(groupId) {
    let currentNode = this.objTree.mapping[groupId];
    if (!currentNode) {
      return false;
    }
    currentNode = currentNode.objGroup.node;
    return currentNode.getAttribute('data-flag') === 'Placeholder';
  }

  isBrackets(groupId) {
    return !!this.objTree.mapping[groupId].objGroup.node.getAttribute('data-brackets');
  }

  // 当前是否存在“根占位符”
  hasRootplaceholder() {
    return this.objTree.mapping.root.strGroup.operand[0].name === 'placeholder';
  }

  // 当前光标选中的是否是占位符
  isSelectPlaceholder() {
    const cursorInfo = this.record.cursor;
    let groupInfo = null;
    if (cursorInfo.endOffset - cursorInfo.startOffset !== 1) {
      return false;
    }
    groupInfo = this.getGroupContent(cursorInfo.groupId);
    if (!this.isPlaceholder(groupInfo.content[cursorInfo.startOffset].id)) {
      return false;
    }
    return true;
  }

  // 给定的子树是否是一个叶子节点
  isLeafTree(tree) {
    return typeof tree === 'string';
  }

  // 给定的子树是否是根节点
  isRootTree(tree) {
    return tree.attr && tree.attr['data-root'];
  }

  getObjectTree() {
    return this.objTree;
  }

  getGroupObject(id) {
    return this.objTree.mapping[id].objGroup || null;
  }

  getCursorRecord() {
    return { ...this.record.cursor };
  }

  getGroupContent(groupId) {
    const groupInfo = this.objTree.mapping[groupId];
    const content = [];
    const operands = groupInfo.objGroup.operands;
    const offset = operands.length - 1;
    const isLtr = groupInfo.strGroup.traversal !== 'rtl';
    operands.forEach((operand, i) => {
      if (isLtr) {
        content.push(operand.node);
      } else {
        content[offset - i] = operand.node;
      }
    });
    return {
      id: groupId,
      traversal: groupInfo.strGroup.traversal || 'ltr',
      groupObj: groupInfo.objGroup.node,
      content,
    };
  }

  getRootObject() {
    return this.objTree.mapping.root.objGroup;
  }

  getRootGroupInfo() {
    const rootGroupId = this.objTree.mapping.root.strGroup.attr.id;
    return this.getGroupContent(rootGroupId);
  }

  updateSelection(group) {
    let groupObj = this.objTree.mapping[group.id];
    const curStrGroup = groupObj.strGroup;
    let parentGroup = null;
    let parentGroupObj = null;
    let resultStr = null;
    let startOffset = -1;
    let endOffset = -1;
    parentGroup = group;
    parentGroupObj = groupObj;
    if (curStrGroup.name === 'combination') {
      this.record.cursor = {
        groupId: parentGroup.id,
        startOffset: 0,
        endOffset: curStrGroup.operand.length,
      };

      // 字符内容处理
      curStrGroup.operand.unshift(CURSOR_CHAR);
      curStrGroup.operand.push(CURSOR_CHAR);
    } else {
      // 函数处理， 找到函数所处的最大范围
      while (parentGroupObj.strGroup.name !== 'combination' || parentGroup.content === 1) {
        group = parentGroup;
        groupObj = parentGroupObj;
        parentGroup = this.kfEditor.requestService(
          'position.get.parent.group',
          groupObj.objGroup.node,
        );
        parentGroupObj = this.objTree.mapping[parentGroup.id];
      }
      const parentIndex = [].indexOf.call(parentGroup.content, group.groupObj);
      this.record.cursor = {
        groupId: parentGroup.id,
        startOffset: parentIndex,
        endOffset: parentIndex + 1,
      };

      // 在当前函数所在的位置作标记
      parentGroupObj.strGroup.operand.splice(parentIndex + 1, 0, CURSOR_CHAR);
      parentGroupObj.strGroup.operand.splice(parentIndex, 0, CURSOR_CHAR);
    }

    // 返回结构树进过序列化后所对应的latex表达式， 同时包含有当前光标定位点信息
    resultStr = this.kfEditor.requestService('parser.latex.serialization', this.objTree.parsedTree);
    startOffset = resultStr.indexOf(CURSOR_CHAR);
    resultStr = resultStr.replace(CURSOR_CHAR, '');
    endOffset = resultStr.indexOf(CURSOR_CHAR);
    parentGroupObj.strGroup.operand.splice(this.record.cursor.startOffset, 1);
    parentGroupObj.strGroup.operand.splice(this.record.cursor.endOffset, 1);
    return {
      str: resultStr,
      startOffset,
      endOffset,
    };
  }

  getSource() {
    return this.kfEditor.requestService('parser.latex.serialization', this.objTree.parsedTree);
  }

  isEmpty() {
    return this.hasRootplaceholder();
  }

  serialization() {
    const cursor = this.record.cursor;
    const objGroup = this.objTree.mapping[cursor.groupId];
    const curStrGroup = objGroup.strGroup;
    let resultStr = null;
    let strStartIndex = -1;
    let strEndIndex = -1; // 格式化偏移值， 保证在处理操作数时， 标记位置不会出错
    strStartIndex = Math.min(cursor.endOffset, cursor.startOffset);
    strEndIndex = Math.max(cursor.endOffset, cursor.startOffset);
    curStrGroup.operand.splice(strEndIndex, 0, CURSOR_CHAR);
    curStrGroup.operand.splice(strStartIndex, 0, CURSOR_CHAR);
    strEndIndex += 1;

    // 返回结构树进过序列化后所对应的latex表达式， 同时包含有当前光标定位点信息
    resultStr = this.kfEditor.requestService('parser.latex.serialization', this.objTree.parsedTree);
    curStrGroup.operand.splice(strEndIndex, 1);
    curStrGroup.operand.splice(strStartIndex, 1);
    strStartIndex = resultStr.indexOf(CURSOR_CHAR);

    // 选区长度为0, 则只使用一个标记位
    if (cursor.startOffset === cursor.endOffset) {
      resultStr = resultStr.replace(CURSOR_CHAR, '');
    }
    strEndIndex = resultStr.lastIndexOf(CURSOR_CHAR);
    return {
      str: resultStr,
      startOffset: strStartIndex,
      endOffset: strEndIndex,
    };
  }

  // 更新光标记录， 同时更新数据
  updateCursor(groupId, ...offsets) {
    clearGridSelection(this);
    let [startOffset, endOffset] = offsets;

    // 支持一个cursorinfo对象
    if (offsets.length === 0) {
      ({ groupId, startOffset, endOffset } = groupId);
    }
    if (endOffset === undefined) {
      endOffset = startOffset;
    }
    if (startOffset > endOffset) {
      [startOffset, endOffset] = [endOffset, startOffset];
    }
    this.record.cursor = {
      groupId,
      startOffset,
      endOffset,
    };
  }

  leftMove() {
    this.components.move.leftMove();
  }

  rightMove() {
    this.components.move.rightMove();
  }

  // 根据当前光标的信息，删除组
  deleteGroup() {
    return this.components.delete.deleteGroup();
  }

  insertSubtree(subtree) {
    const cursorInfo = this.record.cursor;
    // 当前光标信息所在的子树
    let startOffset = 0;
    let endOffset = 0;
    let currentTree = null;
    let diff = 0;
    if (this.isPlaceholder(cursorInfo.groupId)) {
      // 当前在占位符内，所以用子树替换占位符
      this.replaceTree(subtree);
    } else {
      startOffset = Math.min(cursorInfo.startOffset, cursorInfo.endOffset);
      endOffset = Math.max(cursorInfo.startOffset, cursorInfo.endOffset);
      diff = endOffset - startOffset;
      currentTree = this.objTree.mapping[cursorInfo.groupId].strGroup;

      // 插入子树
      currentTree.operand.splice(startOffset, diff, subtree);

      // 更新光标记录
      cursorInfo.startOffset += 1;
      cursorInfo.endOffset = cursorInfo.startOffset;
    }
  }

  replaceTree(subtree) {
    const cursorInfo = this.record.cursor;
    const groupNode = this.objTree.mapping[cursorInfo.groupId].objGroup.node;
    const parentInfo = this.kfEditor.requestService('position.get.parent.info', groupNode);
    const currentTree = this.objTree.mapping[parentInfo.group.id].strGroup; // 替换占位符为子树
    currentTree.operand[parentInfo.index] = subtree;

    // 更新光标
    cursorInfo.groupId = parentInfo.group.id;
    cursorInfo.startOffset = parentInfo.index + 1;
    cursorInfo.endOffset = parentInfo.index + 1;
  }
}
export default SyntaxComponent;
