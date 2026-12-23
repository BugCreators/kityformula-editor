import kf, { expressionRegistry } from '../kf.js';
import { Parser } from 'kityformula-parser';
import kity from '../kity.js';
import { installFixedArityFormulaSyntax } from '../parse/formula-syntax.js';
const toolbarEntries = [];
export function registerFormula({ command, operandCount, layout, toolbar, serialize }) {
  if (typeof command !== 'string' || !/^[A-Za-z]+$/.test(command)) {
    throw new TypeError('A formula command must contain only ASCII letters, without a backslash.');
  }
  if (!Number.isSafeInteger(operandCount) || operandCount < 1 || typeof layout !== 'function') {
    throw new TypeError('A formula requires a positive operandCount and a layout function.');
  }
  if (toolbar && !toolbar.label) {
    throw new TypeError('A formula toolbar entry requires a label.');
  }
  const latex = '\\' + command;
  // The legacy assembler treats node names containing "text" as text leaves.
  const name = command.replaceAll('text', 'Text');
  const typeName = name[0].toUpperCase() + name.slice(1);
  const constructorName = typeName + 'Expression';
  const parser = Parser.use('latex');
  if (command === 'placeholder' || expressionRegistry.has(constructorName)) {
    throw new Error('Formula command already registered: ' + latex);
  }
  class FormulaOperator extends kf.Operator {
    constructor() {
      super(typeName);
      this.__KityClassName = typeName + 'Operator';
    }

    applyOperand(...operands) {
      layout(operands, {
        kity,
        expression: this.parentExpression,
        addShape: (shape) => this.addOperatorShape(shape),
      });
    }
  }

  class FormulaExpression extends kf.CompoundExpression {
    constructor(...operands) {
      super();
      operands.forEach((operand, index) => this.setOperand(operand, index));
      this.setFlag(typeName);
      this.setOperator(new FormulaOperator());
      this.__KityClassName = constructorName;
    }
  }
  installFixedArityFormulaSyntax(parser, { command, operandCount, name, serialize });
  expressionRegistry.register(constructorName, FormulaExpression);
  if (toolbar) {
    toolbarEntries.push({
      ...toolbar,
      command,
      template: toolbar.template ?? latex + '{\\placeholder}'.repeat(operandCount),
    });
  }
}
export function getFormulaToolbarEntries() {
  return toolbarEntries.slice();
}
