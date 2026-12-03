/**
 * 占位符表达式， 扩展KF自有的Empty表达式
 */

import kf from '../../kf.js';
import PlaceholderOperator from '../operator/placeholder.js';

// The Kity parser invokes expression constructors with Function.prototype.apply.
export default function PlaceholderExpression() {
  kf.CompoundExpression.call(this);
  this.setFlag('Placeholder');
  this.label = null;
  this.box.setAttr('data-type', null);
  this.setOperator(new PlaceholderOperator());
  this.__KityClassName = 'PlaceholderExpression';
}

Object.setPrototypeOf(PlaceholderExpression.prototype, kf.CompoundExpression.prototype);

Object.assign(PlaceholderExpression.prototype, {
  setLabel(label) {
    this.label = label;
  },

  getLabel() {
    return this.label;
  },

  // 重载占位符的setAttr， 以处理根占位符节点
  setAttr(key, val) {
    if (key === 'label') {
      this.setLabel(val);
    } else {
      if (key.label) {
        this.setLabel(key.label);
        // 删除label
        delete key.label;
      }
      // 继续设置其他属性
      kf.CompoundExpression.prototype.setAttr.call(this, key, val);
    }
  },

  select() {
    this.getOperator().select();
  },

  selectAll() {
    this.getOperator().selectAll();
  },

  unselect() {
    this.getOperator().unselect();
  },
});
