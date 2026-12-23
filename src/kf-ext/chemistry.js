import kf from '../kf.js';
import { registerFormula } from './register-formula.js';

let registered = false;

function drawReactionArrow([above, below], { kity, expression, addShape }, reversible = false) {
  const hasAbove = !kf.EmptyExpression.isEmpty(above);
  const hasBelow = !kf.EmptyExpression.isEmpty(below);
  const labelScale = 0.56;
  if (hasAbove) above.scale(labelScale);
  if (hasBelow) below.scale(labelScale);

  const aboveBox = above.getFixRenderBox();
  const belowBox = below.getFixRenderBox();
  const width = Math.max(42, aboveBox.width + 10, belowBox.width + 10);
  const lineStart = 4;
  const lineEnd = width - 4;
  const lineTop = hasAbove ? aboveBox.height + 8 : 6;
  const lineGap = reversible ? 8 : 0;
  const lineBottom = lineTop + lineGap;
  const lowerTop = lineBottom + 8;
  const height = Math.max(lineBottom + 8, lowerTop + (hasBelow ? belowBox.height : 0));
  const shape = new kity.Path();
  const drawer = shape.getDrawer();

  drawer
    .moveTo(lineStart, lineTop)
    .lineTo(lineEnd, lineTop)
    .moveTo(lineEnd - 7, lineTop - 5)
    .lineTo(lineEnd, lineTop)
    .lineTo(lineEnd - 7, lineTop + 5);
  if (reversible) {
    drawer
      .moveTo(lineEnd, lineBottom)
      .lineTo(lineStart, lineBottom)
      .moveTo(lineStart + 7, lineBottom - 5)
      .lineTo(lineStart, lineBottom)
      .lineTo(lineStart + 7, lineBottom + 5);
  }
  addShape(shape.fill('none').stroke('black', 1.5));

  if (hasAbove) above.translate((width - aboveBox.width) / 2, 0);
  if (hasBelow) below.translate((width - belowBox.width) / 2, lowerTop);
  expression.setOffset(hasAbove ? aboveBox.height : 0, hasBelow ? belowBox.height : 0);
  expression.setBoxSize(width, height);
}

export function registerChemistry() {
  if (registered) return;
  for (const command of ['ce', 'pu', 'boldsymbol']) {
    registerFormula({
      command,
      operandCount: 1,
      serialize: (operands) => '\\' + command + operands[0],
      layout([_formula], { expression }) {
        expression.updateBoxSize();
      },
    });
  }
  registerFormula({
    command: 'xrightarrow',
    operandCount: 2,
    serialize: (operands) => '\\xrightarrow' + operands[0] + operands[1],
    layout(operands, context) {
      drawReactionArrow(operands, context);
    },
  });
  registerFormula({
    command: 'ceequilibrium',
    operandCount: 2,
    serialize: (operands) => '\\ceequilibrium' + operands[0] + operands[1],
    layout(operands, context) {
      drawReactionArrow(operands, context, true);
    },
  });
  registered = true;
}
