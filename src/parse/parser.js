/**
 * 数学公式解析器
 */

import kity from '../kity.js';
import VGROUP_LIST from './vgroup-def.js';
import GROUP_TYPE from '../def/group-type.js';
import kf from '../kf.js';
import { Parser as KFParser } from 'kityformula-parser';
import sysconf from '../sysconf.js';
import extension from '../kf-ext/extension.js';
import { localize } from '../i18n.js';
import { parseLatexSource, serializeLatexSource } from './latex-source.js';
import { installEnvironmentSupport } from '../kf-ext/environment.js';

var CURSOR_CHAR = sysconf.cursorCharacter,
  COMBINATION_NAME = 'combination',
  PID_PREFIX = '_kf_editor_',
  PID = 0;

var Parser = kity.createClass('Parser', {
  constructor: function (kfEditor) {
    this.kfEditor = kfEditor;

    // kityformula 解析器
    this.kfParser = KFParser.use('latex');

    this.initKFormulExtension();

    this.pid = generateId();
    this.groupRecord = 0;

    this.tree = null;

    this.isResetId = true;

    this.initServices();
  },

  parse: function (str, isResetId) {
    var parsedResult = null;

    this.isResetId = !!isResetId;

    if (this.isResetId) {
      this.resetGroupId();
    }

    parsedResult = parseLatexSource(this.kfParser, str, kf.hasLatexSymbol);

    // 对解析出来的结果树做适当的处理，使得编辑器能够更容易地识别当前表达式的语义
    supplementTree(this, parsedResult.tree);

    return parsedResult;
  },

  // 序列化， parse的逆过程
  serialization: function (tree) {
    return serializeLatexSource(this.kfParser, tree);
  },

  initServices: function () {
    this.kfEditor.registerService('parser.parse', this, {
      parse: this.parse,
    });

    this.kfEditor.registerService('parser.latex.serialization', this, {
      serialization: this.serialization,
    });

    this.kfEditor.registerCommand('inspect.latex', this, function (latex) {
      try {
        const { tree, unsupported } = this.parse(latex, true);
        return {
          supported: unsupported.length === 0,
          unsupported,
          source: this.serialization(tree),
        };
      } catch (error) {
        return { supported: false, error: error.message };
      }
    });
  },

  getKFParser: function () {
    return this.kfParser;
  },

  // 初始化KF扩展
  initKFormulExtension: function () {
    extension.ext(this);
    installEnvironmentSupport(this.kfParser);
  },

  resetGroupId: function () {
    this.groupRecord = 0;
  },

  getGroupId: function () {
    return this.pid + '_' + ++this.groupRecord;
  },
});

// 把解析树丰富成公式编辑器的语义树, 该语义化的树同时也是合法的解析树
function supplementTree(parser, tree, parentTree) {
  var currentOperand = null,
    // 只有根节点才没有parentTree
    isRoot = !parentTree;

  tree.attr = tree.attr || {};

  tree.attr.id = parser.getGroupId();
  if (tree.name === 'environment') {
    tree.attr['data-environment'] = 'true';
    tree.operand.forEach((cell) => {
      cell.attr = { ...cell.attr, 'data-environment-cell': 'true' };
    });
  }

  if (isRoot) {
    processRootGroup(parser, tree);
    // 根占位符处理, 附加label
  } else if (
    parentTree.attr['data-root'] &&
    tree.name === 'placeholder' &&
    onlyPlaceholder(parentTree.operand)
  ) {
    tree.attr.label = localize(
      sysconf.rootPlaceholder.content,
      parser.kfEditor.getOptions().locale,
    );
  }

  for (var i = 0, len = tree.operand.length; i < len; i++) {
    currentOperand = tree.operand[i];

    if (isVirtualGroup(tree)) {
      // 虚拟组处理
      processVirtualGroup(parser, i, tree, currentOperand);
    } else {
      processGroup(parser, i, tree, currentOperand);
    }
  }

  return tree;
}

function generateId() {
  return PID_PREFIX + ++PID;
}

function processRootGroup(parser, tree) {
  // 如果isResetId为false， 表示当前生成的是子树
  // 则不做data-root标记， 同时更改该包裹的类型为GROUP_TYPE.VIRTUAL
  if (!parser.isResetId) {
    tree.attr['data-type'] = GROUP_TYPE.VIRTUAL;
  } else {
    tree.attr['data-root'] = 'true';
  }
}

/**
 * 虚拟组处理
 * @param parser 解析器实例
 * @param index 当前处理的子树所在其父节点的索引位置
 * @param tree 需要处理的树父树
 * @param subtree 当前需要处理的树
 */
function processVirtualGroup(parser, index, tree, subtree) {
  // 括号组的前两个元素不用处理
  if (tree.name === 'brackets' && index < 2) {
    return;
    // 函数的第一个参数不处理
  } else if (tree.name === 'function' && index === 0) {
    return;
  }

  tree.attr['data-type'] = GROUP_TYPE.VIRTUAL;

  if (!subtree) {
    tree.operand[index] = subtree;
  } else if (typeof subtree === 'string') {
    tree.operand[index] = createGroup(parser);

    tree.operand[index].operand[0] = subtree;
  } else if (isPlaceholder(subtree)) {
    tree.operand[index] = createGroup(parser);

    tree.operand[index].operand[0] = supplementTree(parser, subtree, tree.operand[index]);
  } else {
    tree.operand[index] = supplementTree(parser, subtree, tree);
  }
}

function processGroup(parser, index, tree, subtree) {
  tree.attr['data-type'] = GROUP_TYPE.GROUP;

  if (!subtree || typeof subtree === 'string') {
    tree.operand[index] = subtree;

    // 特殊文本处理， 比如mathcal、mathrm等
  } else if (subtree.name === 'text') {
    tree.operand[index] = subtree;
  } else {
    tree.operand[index] = supplementTree(parser, subtree, tree);
  }
}

/**
 * 判断给定的操作数列表内是否仅有一个占位符存在, 该判断仅支持对根内部的表达式做判断
 * @param operands 操作数列表
 * @returns {boolean}
 */
function onlyPlaceholder(operands) {
  var result = 1;

  if (operands.length > 3) {
    return false;
  }

  for (var i = 0, len = operands.length; i < len; i++) {
    if (operands[i] === CURSOR_CHAR) {
      continue;
    }

    if (operands[i] && operands[i].name === 'placeholder') {
      result--;
    }
  }

  return !result;
}

// 判断给定的树是否是一个虚拟组
function isVirtualGroup(tree) {
  return !!VGROUP_LIST[tree.name] || tree.isVirtualGroup;
}

// 判断给定的树是否是一个占位符
function isPlaceholder(tree) {
  return tree.name === 'placeholder';
}

// 创建一个新组， 组的内容是空
function createGroup(parser) {
  return {
    name: COMBINATION_NAME,
    attr: {
      'data-type': GROUP_TYPE.GROUP,
      id: parser.getGroupId(),
    },
    operand: [],
  };
}

export default Parser;
