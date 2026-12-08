/**
 * 占位符操作符
 */

import kity from '../../kity.js';
import sysconf from '../../sysconf.js';
import extensionConfig from '../def.js';
import kf from '../../kf.js';
const FILL_COLOR = sysconf.rootPlaceholder.color;
const SELECT_COLOR = extensionConfig.selectColor;
const ALL_SELECT_COLOR = extensionConfig.allSelectColor;
export default class PlaceholderOperator extends kf.Operator {
  constructor() {
    super('Placeholder');
    this.__KityClassName = 'PlaceholderOperator';
    this.opShape = null;
  }

  applyOperand() {
    this.opShape = generateOpShape(this, this.parentExpression.getLabel());
    this.parentExpression.expand(20, 20);
    this.parentExpression.translateElement(10, 10);
  }

  select() {
    this.opShape.fill(SELECT_COLOR);
  }

  selectAll() {
    this.opShape.fill(ALL_SELECT_COLOR);
  }

  unselect() {
    this.opShape.fill('transparent');
  }
}
function generateOpShape(operator, label) {
  if (label !== null) {
    return createRootPlaceholder(operator, label);
  } else {
    return createCommonShape(operator);
  }
}

// 创建通用图形
function createCommonShape(operator) {
  const w = 35;
  const h = 50;
  let shape = null;
  shape = new kity.Rect(w, h, 0, 0).stroke('black').fill('transparent');
  shape.setAttr('stroke-dasharray', '5, 5');
  operator.addOperatorShape(shape);
  return shape;
}

// 创建根占位符图形
function createRootPlaceholder(operator, label) {
  const textShape = new kity.Text(label).fill(FILL_COLOR);
  const shapeGroup = new kity.Group();
  const padding = 20;
  const radius = 7;
  const borderBoxShape = new kity.Rect(0, 0, 0, 0, radius).stroke(FILL_COLOR).fill('transparent');
  let textBox = null;
  textShape.setFontSize(40);
  shapeGroup.addShape(borderBoxShape);
  shapeGroup.addShape(textShape);
  operator.addOperatorShape(shapeGroup);
  textBox = textShape.getFixRenderBox();

  // 宽度要加上padding
  borderBoxShape.stroke(FILL_COLOR).fill('transparent');
  borderBoxShape.setSize(textBox.width + padding * 2, textBox.height + padding * 2);
  borderBoxShape.setRadius(radius);
  borderBoxShape.setAttr('stroke-dasharray', '5, 5');
  textShape.setAttr({
    dx: 0 - textBox.x,
    dy: 0 - textBox.y,
  });
  textShape.translate(padding, padding);

  // 对于根占位符， 返回的不是组， 而是组容器内部的虚线框。 以方便选中变色
  return borderBoxShape;
}
