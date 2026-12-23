import { registerFormula } from './register-formula.js';

export function registerAccents() {
  for (const command of ['vec', 'overrightarrow']) {
    registerFormula({
      command,
      operandCount: 1,
      layout([operand], { kity, expression, addShape }) {
        const width = command === 'vec' ? 18 : Math.max(18, operand.getWidth());
        const x = Math.max(0, (operand.getWidth() - width) / 2);
        const arrow = new kity.Path();
        arrow
          .getDrawer()
          .moveTo(x, 5)
          .lineTo(x + width, 5)
          .moveTo(x + width - 5, 1)
          .lineTo(x + width, 5)
          .lineTo(x + width - 5, 9);
        addShape(arrow.fill('none').stroke('black', 1.5));
        operand.translate(0, 10);
        expression.updateBoxSize();
      },
    });
  }
  registerFormula({
    command: 'dot',
    operandCount: 1,
    layout([operand], { kity, expression, addShape }) {
      addShape(new kity.Circle(2, operand.getWidth() / 2, 4).fill('black'));
      operand.translate(0, 7);
      expression.updateBoxSize();
    },
  });
  registerFormula({
    command: 'overline',
    operandCount: 1,
    layout([operand], { kity, expression, addShape }) {
      const width = Math.max(10, operand.getWidth());
      addShape(new kity.Rect(width, 1.5, 0, 0).fill('black'));
      operand.translate(0, 8);
      expression.updateBoxSize();
    },
  });
  registerFormula({
    command: 'widehat',
    operandCount: 1,
    layout([operand], { kity, expression, addShape }) {
      const width = Math.max(14, operand.getWidth());
      const hat = new kity.Path();
      hat
        .getDrawer()
        .moveTo(0, 9)
        .lineTo(width / 2, 1)
        .lineTo(width, 9);
      addShape(hat.fill('none').stroke('black', 1.5));
      operand.translate(0, 10);
      expression.updateBoxSize();
    },
  });
}
