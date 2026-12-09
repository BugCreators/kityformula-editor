/*!
 * 输入控制组件
 */

import InputFilter from './input-filter.js';
const KEY_CODE = {
  LEFT: 37,
  RIGHT: 39,
  DELETE: 8,
  // 输入法特殊处理
  INPUT: 229,
};
export default class InputComponent {
  constructor(parentComponent, kfEditor) {
    this.parentComponent = parentComponent;
    this.kfEditor = kfEditor;
    this.currentChar = '';
    this.inputBox = this.createInputBox();
    this.undoStack = [];
    this.redoStack = [];
    this.initServices();
    this.initCommands();
    this.initEvent();
  }

  initServices() {
    this.kfEditor.registerService('control.update.input', this, {
      updateInput: this.updateInput,
    });
    this.kfEditor.registerService('control.insert.string', this, {
      insertStr: this.insertStr,
    });
    this.kfEditor.registerService('control.reset.history', this, {
      resetHistory: () => {
        this.undoStack.length = 0;
        this.redoStack.length = 0;
      },
    });
  }

  initCommands() {
    this.kfEditor.registerCommand('focus', this, this.focus);
    this.kfEditor.registerCommand('grid.edit', this, this.editGrid);
    this.kfEditor.registerCommand('undo', this, () => this.restoreHistory(false));
    this.kfEditor.registerCommand('redo', this, () => this.restoreHistory(true));
    this.kfEditor.registerCommand('selectAll', this, () =>
      this.kfEditor.requestService('control.select.all'),
    );
  }

  createInputBox() {
    const editorContainer = this.kfEditor.getContainer();
    const box = this.kfEditor.getDocument().createElement('input');
    box.className = 'kf-editor-input-box';
    box.type = 'text';
    Object.assign(box.style, {
      position: 'fixed',
      top: '0',
      left: '-99999999px',
    });
    box.setAttribute('aria-label', 'Formula input');
    this.kfEditor.addCleanup(() => box.remove());

    // focus是否可信
    box.isTrusted = false;
    editorContainer.appendChild(box);
    return box;
  }

  focus() {
    let rootInfo = null;

    // 如果当前不包含光标信息， 则手动设置光标信息， 以使得当前根节点被全选中
    if (!this.kfEditor.requestService('syntax.has.cursor.info')) {
      rootInfo = this.kfEditor.requestService('syntax.get.root.group.info');
      this.kfEditor.requestService('syntax.update.record.cursor', {
        groupId: rootInfo.id,
        startOffset: 0,
        endOffset: rootInfo.content.length,
      });
      this.kfEditor.requestService('control.update.input');
    } else {
      this.inputBox.focus();
    }
    this.kfEditor.requestService('control.reselect');
    this.kfEditor.notifyStateChange();
  }

  setUntrusted() {
    this.inputBox.isTrusted = false;
  }

  setTrusted() {
    this.inputBox.isTrusted = true;
  }

  updateInput() {
    const latexInfo = this.kfEditor.requestService('syntax.serialization');
    this.setUntrusted();
    this.inputBox.value = latexInfo.str;
    this.inputBox.selectionStart = latexInfo.startOffset;
    this.inputBox.selectionEnd = latexInfo.endOffset;
    this.inputBox.focus();
    this.setTrusted();
  }

  insertStr(str) {
    const gridSource = this.kfEditor.requestService('syntax.grid.replace', str);
    if (gridSource !== null) {
      this.restruct(gridSource);
      this.update();
      this.kfEditor.updateView();
      return;
    }
    const latexInfo = this.kfEditor.requestService('syntax.serialization');
    let originString = latexInfo.str; // 拼接latex字符串
    originString =
      originString.substring(0, latexInfo.startOffset) +
      ' ' +
      str +
      ' ' +
      originString.substring(latexInfo.endOffset);
    this.restruct(originString);
    this.updateInput();
    this.kfEditor.updateView();
  }

  initEvent() {
    this.kfEditor.listen(this.inputBox, 'keydown', (e) => {
      let isControl = false;
      if (e.isComposing) return;
      if ((e.ctrlKey || e.metaKey) && e.altKey) {
        const action = {
          ArrowUp: 'row.delete',
          ArrowDown: 'row.insert',
          ArrowLeft: 'column.delete',
          ArrowRight: 'column.insert',
        }[e.key];
        if (action && this.editGrid(action)) e.preventDefault();
        return;
      }
      if (
        ['Tab', 'ArrowUp', 'ArrowDown'].includes(e.key) &&
        this.kfEditor.requestService('syntax.cursor.move.cell', e.key, e.shiftKey)
      ) {
        e.preventDefault();
        this.update();
        return;
      }
      if (e.ctrlKey || e.metaKey) {
        // 处理用户控制行为
        this.processUserCtrl(e);
        return;
      }
      switch (e.keyCode) {
        case KEY_CODE.INPUT:
          return;
        case KEY_CODE.LEFT:
          e.preventDefault();
          this.leftMove();
          isControl = true;
          break;
        case KEY_CODE.RIGHT:
          e.preventDefault();
          this.rightMove();
          isControl = true;
          break;
        case KEY_CODE.DELETE:
          e.preventDefault();
          this.delete();
          isControl = true;
          break;
      }
      if (isControl) {
        this.kfEditor.updateView();
      }
      if (!this.pretreatmentInput(e)) {
        e.preventDefault();
      }
      this.currentChar = e.char;
    });

    // 用户输入
    this.kfEditor.listen(this.inputBox, 'input', (event) => {
      this.processingInput(undefined, event.data);
    });

    // 光标显隐控制
    this.kfEditor.listen(this.inputBox, 'blur', () => {
      this.kfEditor.setFocused(false);
      this.kfEditor.requestService('control.cursor.hide');
      this.kfEditor.requestService('render.clear.select');
    });
    this.kfEditor.listen(this.inputBox, 'focus', () => {
      this.kfEditor.setFocused(true);
      // A host render replaces the tree and clears the previous cursor.
      if (!this.kfEditor.requestService('syntax.has.cursor.info')) {
        this.focus();
      } else if (this.inputBox.isTrusted) {
        this.kfEditor.requestService('control.reselect');
      }
    });
    this.kfEditor.listen(this.inputBox, 'copy', (event) => {
      const source = this.getClipboardSource();
      if (source === null) return;
      event.preventDefault();
      event.clipboardData.setData('text/plain', source);
    });
    this.kfEditor.listen(this.inputBox, 'cut', (event) => {
      const source = this.getClipboardSource();
      if (source === null) return;
      event.preventDefault();
      event.clipboardData.setData('text/plain', source);
      this.delete();
    });
    this.kfEditor.listen(this.inputBox, 'paste', (e) => {
      e.preventDefault();
      const source = e.clipboardData?.getData('text/plain');
      if (source) {
        try {
          this.insertStr(source);
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error;
        }
      }
    });
  }

  getClipboardSource() {
    const gridSource = this.kfEditor.requestService('syntax.grid.copy');
    if (gridSource !== null) return gridSource;
    const source = this.inputBox.value
      .slice(this.inputBox.selectionStart, this.inputBox.selectionEnd)
      .replace(/\uf155/g, '');
    return source || null;
  }

  hasRootplaceholder() {
    return this.kfEditor.requestService('syntax.has.root.placeholder');
  }

  leftMove() {
    // 当前处于"根占位符"上， 则不允许move
    if (this.hasRootplaceholder()) {
      return;
    }
    this.kfEditor.requestService('syntax.cursor.move.left');
    this.update();
  }

  rightMove() {
    if (this.hasRootplaceholder()) {
      return;
    }
    this.kfEditor.requestService('syntax.cursor.move.right');
    this.update();
  }

  delete() {
    let isNeedRedraw = null;
    const before = this.snapshot();
    const gridSource = this.kfEditor.requestService('syntax.grid.replace', '');
    if (gridSource !== null) {
      this.restruct(gridSource, before);
      this.update();
      return;
    }
    const cell = this.kfEditor.requestService('syntax.grid.current');
    const cursor = this.kfEditor.requestService('syntax.get.record.cursor');
    if (
      cell &&
      (this.kfEditor.requestService('syntax.is.select.placeholder') ||
        (cursor.groupId === cell.grid.operand[cell.index].attr.id && cursor.endOffset === 0))
    )
      return;

    // 当前处于"根占位符"上，不允许删除操作
    if (this.hasRootplaceholder()) {
      return;
    }

    // 返回是否修要重绘
    isNeedRedraw = this.kfEditor.requestService('syntax.delete.group');
    if (isNeedRedraw) {
      this.updateInput();
      this.processingInput(before);
    } else {
      this.updateInput();
      this.kfEditor.requestService('control.reselect');
    }
  }

  processUserCtrl(e) {
    const key = e.key.toLowerCase();
    if (key === 'z' || key === 'y') {
      e.preventDefault();
      this.restoreHistory(key === 'y' || e.shiftKey);
    } else if (key === 'a') {
      e.preventDefault();
      this.kfEditor.requestService('control.select.all');
    } else if (key === 's') {
      e.preventDefault();
      this.kfEditor.requestService('print.image');
    }
  }

  editGrid(action) {
    const source = this.kfEditor.requestService('syntax.grid.edit', action);
    if (source === null) return false;
    this.restruct(source);
    this.update();
    this.kfEditor.updateView();
    return true;
  }

  snapshot() {
    const source = this.kfEditor.execCommand('get.source');
    const selection = this.kfEditor.requestService('syntax.has.cursor.info')
      ? this.kfEditor.requestService('syntax.serialization').str
      : source;
    return {
      source,
      selection,
    };
  }

  restoreHistory(redo) {
    const sourceStack = redo ? this.redoStack : this.undoStack;
    const targetStack = redo ? this.undoStack : this.redoStack;
    const next = sourceStack.pop();
    if (!next) return;
    targetStack.push(this.snapshot());
    this.kfEditor.requestService('render.draw', next.selection);
    this.focus();
    this.update();
    this.kfEditor.updateView();
    this.notifySourceChange(next.source);
  }

  // 输入前的预处理， 执行输入过滤
  pretreatmentInput(evt) {
    const keyCode = this.getKeyCode(evt);
    const replaceStr = InputFilter.getReplaceString(keyCode);
    if (replaceStr === null) {
      return true;
    }
    this.insertStr(replaceStr);
    return false;
  }

  getKeyCode(e) {
    return (e.shiftKey ? 's+' : '') + e.keyCode;
  }

  processingInput(before, inserted) {
    let value = this.inputBox.value;
    let flag = false;
    if (this.currentChar && !value.replace('', '').trim()) {
      value = this.currentChar + ' ';
      this.inputBox.value = value;
      flag = true;
    }
    try {
      const gridSource =
        inserted == null ? null : this.kfEditor.requestService('syntax.grid.replace', inserted);
      this.restruct(gridSource ?? this.inputBox.value, before);
      flag ||= gridSource !== null;
      flag && this.updateInput();
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      this.updateInput();
    }
    this.kfEditor.updateView();
  }

  // 根据给定的字符串重新进行构造公式
  restruct(latexStr, before = this.snapshot()) {
    this.kfEditor.requestService('render.draw', latexStr);
    this.kfEditor.requestService('control.reselect');
    const source = this.kfEditor.execCommand('get.source');
    if (before.source !== source) {
      this.undoStack.push(before);
      if (this.undoStack.length > 100) this.undoStack.shift();
      this.redoStack.length = 0;
      this.notifySourceChange(source);
    }
  }

  notifySourceChange(source) {
    this.kfEditor.notifySourceChange(source);
  }

  update() {
    // 更新输入框
    this.updateInput();
    this.kfEditor.requestService('control.reselect');
  }
}
