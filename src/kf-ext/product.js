import kf, { expressionRegistry } from '../kf.js';
import kity from '../kity.js';
import { Parser } from 'kityformula-parser';

const parser = Parser.use('latex');
const installed = Symbol.for('kityformula-editor.product-syntax');

if (!parser[installed]) {
  parser.expand({
    parse: {
      prod: {
        name: 'product',
        type: 2,
        traversal: 'rtl',
        isVirtualGroup: true,
        handler(info, _processed, remaining) {
          const scripts = { superscript: null, subscript: null };
          for (let count = 0; count < 2; count += 1) {
            const script = remaining[0];
            if (script?.name !== 'superscript' && script?.name !== 'subscript') break;
            remaining.shift();
            if (scripts[script.name]) throw new Error('Script: syntax error!');
            scripts[script.name] = remaining.shift() || null;
          }
          const expression = remaining.shift();
          if (expression?.name?.includes('script')) throw new Error('Script: syntax error!');
          info.operand = [expression || null, scripts.superscript, scripts.subscript];
          delete info.handler;
          return info;
        },
      },
    },
    reverse: {
      product(operands) {
        const [expression, superscript, subscript] = operands;
        return (
          '\\prod ' +
          (superscript ? '^' + superscript : '') +
          (subscript ? '_' + subscript : '') +
          (expression ? ' ' + expression : '')
        );
      },
    },
  });
  Object.defineProperty(parser, installed, { value: true });
}

if (!expressionRegistry.has('ProductExpression')) {
  class ProductOperator extends kf.Operator {
    constructor() {
      super('Product');
      this.__KityClassName = 'ProductOperator';
    }

    applyOperand(expression, superscript, subscript) {
      const symbol = this.getOperatorShape();
      const barWidth = 36;
      const barHeight = 36;
      const stroke = 3;
      symbol.addShape(new kity.Rect(barWidth, stroke, 0, 0).fill('black'));
      symbol.addShape(new kity.Rect(stroke, barHeight, 0, 0).fill('black'));
      symbol.addShape(new kity.Rect(stroke, barHeight, barWidth - stroke, 0).fill('black'));

      const hasSuperscript = !kf.EmptyExpression.isEmpty(superscript);
      const hasSubscript = !kf.EmptyExpression.isEmpty(subscript);
      if (hasSuperscript) superscript.scale(0.66);
      if (hasSubscript) subscript.scale(0.66);

      const supBox = superscript.getFixRenderBox();
      const subBox = subscript.getFixRenderBox();
      const width = Math.max(
        barWidth,
        hasSuperscript ? supBox.width : 0,
        hasSubscript ? subBox.width : 0,
      );
      const operatorX = (width - barWidth) / 2;
      const supX = (width - supBox.width) / 2;
      const subX = (width - subBox.width) / 2;
      let operatorY = 0;
      let height = barHeight;
      let top = 0;
      let bottom = 0;

      if (hasSuperscript && hasSubscript) {
        operatorY = supBox.height;
        height += supBox.height + subBox.height;
        subscript.translate(subX, supBox.height + barHeight);
      } else if (hasSuperscript) {
        operatorY = supBox.height;
        height += supBox.height;
        bottom = supBox.height;
      } else if (hasSubscript) {
        height += subBox.height;
        top = subBox.height;
        subscript.translate(subX, barHeight);
      }

      if (hasSuperscript) superscript.translate(supX, 0);
      symbol.translate(operatorX, operatorY);

      const space = { width, height, top, bottom };
      const expressionBox = expression.getFixRenderBox();
      let difference = (space.height - space.top - space.bottom - expressionBox.height) / 2;
      if (difference >= 0) {
        expression.translate(space.width, difference + space.bottom);
      } else {
        difference = -difference;
        symbol.translate(0, difference);
        if (hasSuperscript) superscript.translate(0, difference);
        if (hasSubscript) subscript.translate(0, difference);
        expression.translate(space.width, space.bottom);
      }

      this.parentExpression.setOffset(space.top, space.bottom);
      this.parentExpression.expand(4, 2);
      this.parentExpression.translateElement(2, 1);
    }
  }

  class ProductExpression extends kf.CompoundExpression {
    constructor(expression, superscript, subscript) {
      super();
      this.setOperand(expression, 0);
      this.setOperand(superscript, 1);
      this.setOperand(subscript, 2);
      this.setFlag('Product');
      this.setOperator(new ProductOperator());
      this.__KityClassName = 'ProductExpression';
    }
  }

  expressionRegistry.register('ProductExpression', ProductExpression);
}
