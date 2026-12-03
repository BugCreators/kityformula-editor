import { localize } from '../i18n.js';
import { buttonSprite, templateSprite } from '../ui/toolbar-assets.js';

export function registerVector(kity, kf) {
  class VectorOperator extends kf.Operator {
    constructor() {
      super('Vector');
      this.__KityClassName = 'VectorOperator';
    }

    applyOperand(operand) {
      operand.scale(0.66);
      const width = Math.ceil(operand.getWidth());
      const padding = 3;
      const arrowWidth = 10;
      this.addOperatorShape(new kity.Rect(arrowWidth, 1, 0, 0).fill('black').rotate(30));
      this.addOperatorShape(new kity.Rect(arrowWidth, 1, 0, 0).fill('black').rotate(-30));
      const shape = this.addOperatorShape(new kity.Rect(width, 1).fill('black'));
      shape.rotate(180).translate(width, -7);
      this.parentExpression.expand(padding * 2, padding * 2);
      this.parentExpression.translateElement(padding * 2, padding * 5);
    }
  }

  function VectorExpression(operand) {
    kf.CompoundExpression.call(this);
    this.setOperand(operand, 0);
    this.setFlag('Vector');
    this.setOperator(new VectorOperator());
    this.__KityClassName = 'VectorExpression';
  }

  Object.setPrototypeOf(VectorExpression.prototype, kf.CompoundExpression.prototype);
  kf.VectorExpression = VectorExpression;
  kf.Parser.use('latex').expand({
    parse: {
      vector: {
        name: 'vector',
        type: 2,
        handler(info, processedStack, unprocessedStack) {
          const operand = unprocessedStack.shift();
          if (operand === undefined) {
            throw new Error('Vec: Syntax Error');
          }
          info.operand = [operand];
          delete info.handler;
          return info;
        },
        sign: false,
        isVirtualGroup: true,
      },
    },
    reverse: {
      vector: (operands) => '\\vector ' + operands[0],
    },
  });
}

export function appendVectorTool(editor, locale) {
  const label = localize('向量', locale);
  editor.requestService('ui.toolbar.append', {
    type: 1,
    options: {
      button: {
        label,
        icon: {
          src: buttonSprite,
          x: 388,
          y: 0,
        },
      },
      box: {
        width: 332,
        group: [
          {
            title: label,
            items: [
              {
                title: label,
                content: [
                  {
                    item: {
                      val: '\\vector \\placeholder',
                      img: templateSprite,
                      pos: { x: 3690, y: 0 },
                      size: { width: 56, height: 75 },
                    },
                  },
                ],
              },
            ],
          },
        ],
      },
    },
  });
  editor.requestService('ui.toolbar.enable');
}
