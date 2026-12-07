/*!
 * 输入控制组件
 */

import kity from '../kity.js';
import kfUtils from '../base/utils.js';
import InputFilter from './input-filter.js';

var KEY_CODE = {
  LEFT: 37,
  RIGHT: 39,
  DELETE: 8,
  // 输入法特殊处理
  INPUT: 229,
};

export default kity.createClass('InputComponent', {
  constructor: function (parentComponent, kfEditor) {
    this.parentComponent = parentComponent;
    this.kfEditor = kfEditor;

    this.currentChar = '';
    this.inputBox = this.createInputBox();
    this.undoStack = [];
    this.redoStack = [];

    this.initServices();
    this.initCommands();

    this.initEvent();
  },

  initServices: function () {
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
  },

  initCommands: function () {
    this.kfEditor.registerCommand('focus', this, this.focus);
    this.kfEditor.registerCommand('grid.edit', this, this.editGrid);
  },

  createInputBox: function () {
    var editorContainer = this.kfEditor.getContainer(),
      box = this.kfEditor.getDocument().createElement('input');

    box.className = 'kf-editor-input-box';
    box.type = 'text';

    // focus是否可信
    box.isTrusted = false;

    editorContainer.appendChild(box);

    return box;
  },

  focus: function () {
    var rootInfo = null;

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
  },

  setUntrusted: function () {
    this.inputBox.isTrusted = false;
  },

  setTrusted: function () {
    this.inputBox.isTrusted = true;
  },

  updateInput: function () {
    var latexInfo = this.kfEditor.requestService('syntax.serialization');

    this.setUntrusted();
    this.inputBox.value = latexInfo.str;
    this.inputBox.selectionStart = latexInfo.startOffset;
    this.inputBox.selectionEnd = latexInfo.endOffset;
    this.inputBox.focus();
    this.setTrusted();
  },

  insertStr: function (str) {
    const gridSource = this.kfEditor.requestService('syntax.grid.replace', str);
    if (gridSource !== null) {
      this.restruct(gridSource);
      this.update();
      this.kfEditor.requestService('ui.update.canvas.view');
      return;
    }
    var latexInfo = this.kfEditor.requestService('syntax.serialization'),
      originString = latexInfo.str;

    // 拼接latex字符串
    originString =
      originString.substring(0, latexInfo.startOffset) +
      ' ' +
      str +
      ' ' +
      originString.substring(latexInfo.endOffset);

    this.restruct(originString);
    this.updateInput();

    this.kfEditor.requestService('ui.update.canvas.view');
  },

  initEvent: function () {
    var _self = this;

    kfUtils.addEvent(this.inputBox, 'keydown', function (e) {
      var isControl = false;

      if (e.isComposing) return;
      if ((e.ctrlKey || e.metaKey) && e.altKey) {
        const action = {
          ArrowUp: 'row.delete',
          ArrowDown: 'row.insert',
          ArrowLeft: 'column.delete',
          ArrowRight: 'column.insert',
        }[e.key];
        if (action && _self.editGrid(action)) e.preventDefault();
        return;
      }
      if (
        ['Tab', 'ArrowUp', 'ArrowDown'].includes(e.key) &&
        _self.kfEditor.requestService('syntax.cursor.move.cell', e.key, e.shiftKey)
      ) {
        e.preventDefault();
        _self.update();
        return;
      }

      if (e.ctrlKey || e.metaKey) {
        // 处理用户控制行为
        _self.processUserCtrl(e);
        return;
      }

      switch (e.keyCode) {
        case KEY_CODE.INPUT:
          return;

        case KEY_CODE.LEFT:
          e.preventDefault();
          _self.leftMove();
          isControl = true;
          break;

        case KEY_CODE.RIGHT:
          e.preventDefault();
          _self.rightMove();
          isControl = true;
          break;

        case KEY_CODE.DELETE:
          e.preventDefault();
          _self.delete();
          isControl = true;
          break;
      }

      if (isControl) {
        _self.kfEditor.requestService('ui.update.canvas.view');
      }

      if (!_self.pretreatmentInput(e)) {
        e.preventDefault();
      }

      _self.currentChar = e.char;
    });

    // 用户输入
    kfUtils.addEvent(this.inputBox, 'input', function (event) {
      _self.processingInput(undefined, event.data);
    });

    // 光标显隐控制
    kfUtils.addEvent(this.inputBox, 'blur', function () {
      _self.kfEditor.requestService('ui.toolbar.disable');
      _self.kfEditor.requestService('ui.toolbar.close');

      _self.kfEditor.requestService('control.cursor.hide');
      _self.kfEditor.requestService('render.clear.select');
    });

    kfUtils.addEvent(this.inputBox, 'focus', function () {
      _self.kfEditor.requestService('ui.toolbar.enable');

      if (this.isTrusted) {
        _self.kfEditor.requestService('control.reselect');
      }
    });

    this.inputBox.addEventListener('copy', (event) => {
      const source = this.getClipboardSource();
      if (source === null) return;
      event.preventDefault();
      event.clipboardData.setData('text/plain', source);
    });

    this.inputBox.addEventListener('cut', (event) => {
      const source = this.getClipboardSource();
      if (source === null) return;
      event.preventDefault();
      event.clipboardData.setData('text/plain', source);
      this.delete();
    });

    kfUtils.addEvent(this.inputBox, 'paste', function (e) {
      e.preventDefault();
      const source = e.clipboardData?.getData('text/plain');
      if (source) {
        try {
          _self.insertStr(source);
        } catch (error) {
          if (!(error instanceof SyntaxError)) throw error;
        }
      }
    });
  },

  getClipboardSource: function () {
    const gridSource = this.kfEditor.requestService('syntax.grid.copy');
    if (gridSource !== null) return gridSource;

    const source = this.inputBox.value
      .slice(this.inputBox.selectionStart, this.inputBox.selectionEnd)
      .replace(/\uf155/g, '');
    return source || null;
  },

  hasRootplaceholder: function () {
    return this.kfEditor.requestService('syntax.has.root.placeholder');
  },

  leftMove: function () {
    // 当前处于"根占位符"上， 则不允许move
    if (this.hasRootplaceholder()) {
      return;
    }

    this.kfEditor.requestService('syntax.cursor.move.left');
    this.update();
  },

  rightMove: function () {
    if (this.hasRootplaceholder()) {
      return;
    }

    this.kfEditor.requestService('syntax.cursor.move.right');
    this.update();
  },

  delete: function () {
    var isNeedRedraw = null;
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
  },

  processUserCtrl: function (e) {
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
  },

  editGrid: function (action) {
    const source = this.kfEditor.requestService('syntax.grid.edit', action);
    if (source === null) return false;
    this.restruct(source);
    this.update();
    this.kfEditor.requestService('ui.update.canvas.view');
    return true;
  },

  snapshot: function () {
    const source = this.kfEditor.execCommand('get.source');
    const selection = this.kfEditor.requestService('syntax.has.cursor.info')
      ? this.kfEditor.requestService('syntax.serialization').str
      : source;
    return { source, selection };
  },

  restoreHistory: function (redo) {
    const sourceStack = redo ? this.redoStack : this.undoStack;
    const targetStack = redo ? this.undoStack : this.redoStack;
    const next = sourceStack.pop();
    if (!next) return;
    targetStack.push(this.snapshot());
    this.kfEditor.requestService('render.draw', next.selection);
    this.focus();
    this.update();
    this.kfEditor.requestService('ui.update.canvas.view');
    this.notifySourceChange(next.source);
  },

  // 输入前的预处理， 执行输入过滤
  pretreatmentInput: function (evt) {
    var keyCode = this.getKeyCode(evt),
      replaceStr = InputFilter.getReplaceString(keyCode);

    if (replaceStr === null) {
      return true;
    }

    this.insertStr(replaceStr);
    return false;
  },

  getKeyCode: function (e) {
    return (e.shiftKey ? 's+' : '') + e.keyCode;
  },

  processingInput: function (before, inserted) {
    var value = this.inputBox.value;
    var flag = false;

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
    this.kfEditor.requestService('ui.update.canvas.view');
  },

  // 根据给定的字符串重新进行构造公式
  restruct: function (latexStr, before = this.snapshot()) {
    this.kfEditor.requestService('render.draw', latexStr);
    this.kfEditor.requestService('control.reselect');
    const source = this.kfEditor.execCommand('get.source');
    if (before.source !== source) {
      this.undoStack.push(before);
      if (this.undoStack.length > 100) this.undoStack.shift();
      this.redoStack.length = 0;
      this.notifySourceChange(source);
    }
  },

  notifySourceChange: function (source) {
    this.kfEditor.getContainer().dispatchEvent(new CustomEvent('sourcechange', { detail: source }));
  },

  update: function () {
    // 更新输入框
    this.updateInput();
    this.kfEditor.requestService('control.reselect');
  },
});
