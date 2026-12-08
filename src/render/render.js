/**
 * Created by hn on 14-3-17.
 */

import { Assembly } from 'kityformula-parser';
import { expressionRegistry } from '../kf.js';
const DEFAULT_OPTIONS = {
  autoresize: false,
  fontsize: 50,
  padding: [0],
};
class RenderComponent {
  constructor(kfEditor, options) {
    this.options = {
      ...DEFAULT_OPTIONS,
      ...options,
    };
    this.kfEditor = kfEditor;
    this.assembly = null;
    this.formula = null;

    // 是否禁用重定位
    this.relDisabled = false;
    this.canvasZoom = 1;
    this.record = {
      select: {},
      cursor: {},
      // 画布信息
      canvas: {},
    };
    this.initCanvas();
    this.initServices();
    this.initCommands();
  }

  initCanvas() {
    const canvasContainer = this.kfEditor.getCanvasContainer();
    const Formula = this.kfEditor.getFormulaClass();
    const formula = new Formula(canvasContainer, this.options);
    this.kfEditor.addCleanup(() => formula.node.remove());
    this.assembly = new Assembly(formula, expressionRegistry);
    this.formula = this.assembly.formula;
    this.setCanvasToCenter();
  }

  setCanvasOffset(offsetX, offsetY) {
    const viewBox = this.formula.getViewBox();
    offsetY = offsetY !== undefined ? offsetY : -viewBox.height / 2;
    this.formula.setViewBox(offsetX, offsetY, viewBox.width, viewBox.height);
  }

  setCanvasToCenter() {
    const viewBox = this.formula.getViewBox();
    this.formula.setViewBox(-viewBox.width / 2, -viewBox.height / 2, viewBox.width, viewBox.height);
  }

  initServices() {
    this.kfEditor.registerService('render.get.canvas', this, {
      getCanvas: this.getCanvas,
    });
    this.kfEditor.registerService('render.get.content.size', this, {
      getContentSize: this.getContentSize,
    });
    this.kfEditor.registerService('render.clear.canvas.transform', this, {
      clearCanvasOffset: this.clearCanvasTransform,
    });
    this.kfEditor.registerService('render.set.canvas.offset', this, {
      setCanvasOffset: this.setCanvasOffset,
    });
    this.kfEditor.registerService('render.set.canvas.to.center', this, {
      setCanvasToCenter: this.setCanvasToCenter,
    });
    this.kfEditor.registerService('render.revert.canvas.transform', this, {
      revertCanvasTransform: this.revertCanvasTransform,
    });
    this.kfEditor.registerService('render.relocation', this, {
      relocation: this.relocation,
    });
    this.kfEditor.registerService('render.disable.relocation', this, {
      disableRelocation: this.disableRelocation,
    });
    this.kfEditor.registerService('render.enable.relocation', this, {
      enableRelocation: this.enableRelocation,
    });
    this.kfEditor.registerService('render.select.group.content', this, {
      selectGroupContent: this.selectGroupContent,
    });
    this.kfEditor.registerService('render.select.group', this, {
      selectGroup: this.selectGroup,
    });
    this.kfEditor.registerService('render.select.group.all', this, {
      selectAllGroup: this.selectAllGroup,
    });
    this.kfEditor.registerService('render.tint.current.cursor', this, {
      tintCurrentGroup: this.tintCurrentGroup,
    });
    this.kfEditor.registerService('render.select.current.cursor', this, {
      selectCurrentCursor: this.selectCurrentCursor,
    });
    this.kfEditor.registerService('render.reselect', this, {
      reselect: this.reselect,
    });
    this.kfEditor.registerService('render.clear.select', this, {
      clearSelect: this.clearSelect,
    });
    this.kfEditor.registerService('render.set.canvas.zoom', this, {
      setCanvasZoom: this.setCanvasZoom,
    });
    this.kfEditor.registerService('render.get.canvas.zoom', this, {
      getCanvasZoom: this.getCanvasZoom,
    });
    this.kfEditor.registerService('render.get.paper.offset', this, {
      getPaperOffset: this.getPaperOffset,
    });
    this.kfEditor.registerService('render.draw', this, {
      render: this.render,
    });
    this.kfEditor.registerService('render.insert.string', this, {
      insertString: this.insertString,
    });
    this.kfEditor.registerService('render.insert.group', this, {
      insertGroup: this.insertGroup,
    });
    this.kfEditor.registerService('render.get.paper', this, {
      getPaper: this.getPaper,
    });
  }

  initCommands() {
    this.kfEditor.registerCommand('render', this, (str) => {
      this.render(str);
      this.kfEditor.requestService('control.reset.history');
      if (this.kfEditor.focused) this.kfEditor.execCommand('focus');
      this.kfEditor.updateView();
      this.kfEditor.notifySourceChange();
    });
    this.kfEditor.registerCommand('getPaper', this, this.getPaper);
  }

  relocation() {
    if (!this.relDisabled) {
      this.relocationToCenter();
    } else {
      this.relocationToLeft();
    }
  }

  relocationToCenter() {
    const formulaSpace = this.formula.container.getRenderBox();
    this.formula.container.setTranslate(-formulaSpace.width / 2, -formulaSpace.height / 2);
    this.setCanvasToCenter();
  }

  relocationToLeft() {
    const formulaSpace = this.formula.container.getRenderBox();
    this.formula.container.setTranslate(0, -formulaSpace.height / 2);
    this.setCanvasOffset(0);
  }

  selectGroup(groupId) {
    const groupObject = this.kfEditor.requestService('syntax.get.group.object', groupId);
    this.clearSelect();
    if (groupObject.node.getAttribute('data-root')) {
      // 根节点不着色
      return;
    }
    this.record.select.lastSelect = groupObject;
    groupObject.select();
  }

  selectGroupContent(group) {
    // 处理占位符
    if (group.groupObj.getAttribute('data-placeholder') !== null) {
      group = {
        id: group.content[0].id,
      };
    }
    const groupObject = this.kfEditor.requestService('syntax.get.group.object', group.id);
    this.clearSelect();
    this.record.select.lastSelect = groupObject;
    if (groupObject.node.getAttribute('data-root')) {
      // 根节点不着色
      return;
    }
    groupObject.select();
  }

  selectAllGroup(group) {
    // 处理占位符
    if (group.groupObj.getAttribute('data-placeholder') !== null) {
      group = {
        id: group.content[0].id,
      };
    }
    const groupObject = this.kfEditor.requestService('syntax.get.group.object', group.id);
    this.clearSelect();
    this.record.select.lastSelect = groupObject;
    groupObject.selectAll();
  }

  /**
   * 根据当前光标信息绘制选区
   */
  selectCurrentCursor() {
    const cursorInfo = this.kfEditor.requestService('syntax.get.record.cursor');
    const group = this.kfEditor.requestService('syntax.get.group.object', cursorInfo.groupId);
    let box = null;
    let offset = -1;
    let width = 0;
    const startIndex = Math.min(cursorInfo.startOffset, cursorInfo.endOffset);
    const endIndex = Math.max(cursorInfo.startOffset, cursorInfo.endOffset);
    this.clearSelect();

    // 更新记录
    this.record.select.lastSelect = group;
    for (let i = startIndex, len = endIndex; i < len; i++) {
      box = group.getOperand(i).getRenderBox(group);
      if (offset == -1) {
        offset = box.x;
      }
      width += box.width;
    }
    group.setBoxWidth(width);
    group.selectAll();
    group.getBox().setTranslate(offset, 0);
  }

  /**
   * 根据当前的光标信息，对当前光标所在的容器进行着色
   */
  tintCurrentGroup() {
    const groupId = this.kfEditor.requestService('syntax.get.record.cursor').groupId;
    let groupObject = this.kfEditor.requestService('syntax.get.group.object', groupId);
    const isPlaceholder = this.kfEditor.requestService('syntax.is.placeholder.node', groupId);
    this.clearSelect();
    if (groupObject.node.getAttribute('data-root')) {
      // 根节点不着色
      return;
    }

    // 占位符着色
    if (isPlaceholder) {
      // 替换占位符包裹组为占位符本身
      groupObject = this.kfEditor.requestService(
        'syntax.get.group.object',
        groupObject.operands[0].node.id,
      );
    }
    this.record.select.lastSelect = groupObject;
    groupObject.select();
  }

  reselect() {
    const cursorInfo = this.kfEditor.requestService('syntax.get.record.cursor');
    let groupObject = null;
    groupObject = this.kfEditor.requestService('syntax.get.group.object', cursorInfo.groupId);
    this.clearSelect();
    this.record.select.lastSelect = groupObject;
    if (groupObject.node.getAttribute('data-root')) {
      // 根节点不着色
      return;
    }
    groupObject.select();
  }

  clearSelect() {
    let box = null;
    const currentSelect = this.record.select.lastSelect;
    if (!currentSelect || !currentSelect.node.ownerSVGElement) {
      return;
    }
    currentSelect.unselect();
    box = currentSelect.getRenderBox(currentSelect);
    currentSelect.setBoxWidth(box.width);
    currentSelect.getBox().setTranslate(0, 0);
  }

  getPaper() {
    return this.formula;
  }

  render(latexStr) {
    if (!latexStr.trim()) latexStr = '\\placeholder';
    const parsedTree = this.kfEditor.requestService('parser.parse', latexStr, true);
    const objTree = this.assembly.regenerateBy(parsedTree); // 更新语法模块所维护的树
    this.kfEditor.requestService('syntax.update.objtree', objTree);
  }

  enableRelocation() {
    this.relDisabled = false;
  }

  disableRelocation() {
    this.relDisabled = true;
  }

  setCanvasZoom(zoom) {
    const viewPort = this.formula.getViewPort();
    this.canvasZoom = zoom;
    viewPort.zoom = zoom;
    this.formula.setViewPort(viewPort);
  }

  getCanvas() {
    return this.formula;
  }

  getContentSize() {
    return this.formula.container.getRenderBox();
  }

  /**
   * 清除编辑器里内容的偏移
   */
  clearCanvasTransform() {
    const canvasInfo = this.record.canvas;
    canvasInfo.viewBox = this.formula.getViewBox();
    canvasInfo.contentOffset = this.formula.container.getTranslate();
    this.setCanvasToCenter();
    this.formula.node.removeAttribute('viewBox');
    this.formula.container.setTranslate(0, 0);
  }

  /**
   * 恢复被clearCanvasTransform清除的偏移， 该方法仅针对上一次清除有效，
   * 且该方法应该只有在调用clearCanvasTransform后才可以调用该方法，并且两者之间应该配对出现
   * @returns {boolean}
   */
  revertCanvasTransform() {
    const canvasInfo = this.record.canvas;
    const viewBox = canvasInfo.viewBox;
    if (!viewBox) {
      return false;
    }
    this.formula.setViewBox(viewBox.x, viewBox.y, viewBox.width, viewBox.height);
    this.formula.container.setTranslate(canvasInfo.contentOffset);
    canvasInfo.viewBox = null;
    canvasInfo.contentOffset = null;
  }

  getCanvasZoom() {
    return this.canvasZoom;
  }
}
export default RenderComponent;
