/**
 * 公式扩展接口
 */

import kf, { expressionRegistry } from '../kf.js';
import extensionConfig from './def.js';
import PlaceholderExpression from './expression/placeholder.js';

var SELECT_COLOR = extensionConfig.selectColor,
  ALL_SELECT_COLOR = extensionConfig.allSelectColor;

function ext(parser) {
  expressionRegistry.register('PlaceholderExpression', PlaceholderExpression);

  kf.Expression.prototype.select = function () {
    this.box.fill(SELECT_COLOR);
  };

  kf.Expression.prototype.selectAll = function () {
    this.box.fill(ALL_SELECT_COLOR);
  };

  kf.Expression.prototype.unselect = function () {
    this.box.fill('transparent');
  };

  // 扩展解析和逆解析
  parser.getKFParser().expand({
    parse: {
      placeholder: {
        name: 'placeholder',
        handler: function (info) {
          delete info.handler;
          info.operand = [];

          return info;
        },
        sign: false,
      },
    },

    reverse: {
      placeholder: function () {
        return '\\placeholder ';
      },
    },
  });
}

export default {
  ext: ext,
};
