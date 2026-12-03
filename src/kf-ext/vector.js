import { buttonSprite, templateSprite } from '../ui/toolbar-assets.js';

export const vectorFormula = {
  command: 'vector',
  operandCount: 1,
  layout([operand], { kity, expression, addShape }) {
    operand.scale(0.66);
    const width = Math.ceil(operand.getWidth());
    const padding = 3;
    const arrowWidth = 10;
    addShape(new kity.Rect(arrowWidth, 1, 0, 0).fill('black').rotate(30));
    addShape(new kity.Rect(arrowWidth, 1, 0, 0).fill('black').rotate(-30));
    const shape = addShape(new kity.Rect(width, 1).fill('black'));
    shape.rotate(180).translate(width, -7);
    expression.expand(padding * 2, padding * 2);
    expression.translateElement(padding * 2, padding * 5);
  },
  toolbar: {
    label: '向量',
    icon: { src: buttonSprite, x: 388, y: 0 },
    preview: {
      img: templateSprite,
      pos: { x: 3690, y: 0 },
      size: { width: 56, height: 75 },
    },
  },
};
