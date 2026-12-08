/**
 * 公式扩展接口
 */

import kf, { expressionRegistry } from '../kf.js';
import extensionConfig from './def.js';
import PlaceholderExpression from './expression/placeholder.js';
const SELECT_COLOR = extensionConfig.selectColor;
const ALL_SELECT_COLOR = extensionConfig.allSelectColor;
function ext(parser) {
  expressionRegistry.register('PlaceholderExpression', PlaceholderExpression);
  Object.assign(kf.Expression.prototype, {
    select() {
      this.box.fill(SELECT_COLOR);
    },
    selectAll() {
      this.box.fill(ALL_SELECT_COLOR);
    },
    unselect() {
      this.box.fill('transparent');
    },
  });

  // 扩展解析和逆解析
  parser.getKFParser().expand({
    parse: {
      placeholder: {
        name: 'placeholder',
        handler(info) {
          delete info.handler;
          info.operand = [];
          return info;
        },
        sign: false,
      },
    },
    reverse: {
      placeholder() {
        return '\\placeholder ';
      },
    },
  });
}
export default {
  ext,
};
