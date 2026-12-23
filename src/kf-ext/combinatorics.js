import { registerFormula } from './register-formula.js';

let registered = false;

export function registerCombinatorics() {
  if (registered) return;
  registerFormula({
    command: 'binom',
    operandCount: 2,
    layout([upper, lower], { kity, expression, addShape }) {
      const scale = 0.72;
      upper.scale(scale);
      lower.scale(scale);
      const upperBox = upper.getFixRenderBox();
      const lowerBox = lower.getFixRenderBox();
      const innerWidth = Math.max(upperBox.width, lowerBox.width);
      const innerHeight = upperBox.height + lowerBox.height + 6;
      const side = 10;
      const left = new kity.Path();
      const right = new kity.Path();

      left
        .getDrawer()
        .moveTo(side, 0)
        .bezierTo(1, innerHeight * 0.2, 1, innerHeight * 0.8, side, innerHeight);
      right
        .getDrawer()
        .moveTo(0, 0)
        .bezierTo(side - 1, innerHeight * 0.2, side - 1, innerHeight * 0.8, 0, innerHeight);

      addShape(left.fill('none').stroke('black', 2));
      addShape(right.fill('none').stroke('black', 2));
      right.translate(side + innerWidth + 2, 0);

      upper.translate(side + (innerWidth - upperBox.width) / 2, 0);
      lower.translate(side + (innerWidth - lowerBox.width) / 2, upperBox.height + 6);
      expression.updateBoxSize();
    },
  });
  registered = true;
}
