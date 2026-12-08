import kf, { expressionRegistry } from '../kf.js';
import { Parser } from 'kityformula-parser';
import kity from '../kity.js';
import { localize } from '../i18n.js';
import elementType from '../ui/ui-impl/def/ele-type.js';

const toolbarEntries = [];

export function registerFormula({ command, operandCount, layout, toolbar }) {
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

  if (
    command === 'placeholder' ||
    expressionRegistry.has(constructorName) ||
    !isUnknownCommand(parser, latex)
  ) {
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

  // The legacy assembler invokes the expression constructor with Function.prototype.apply.
  function FormulaExpression(...operands) {
    kf.CompoundExpression.call(this);
    operands.forEach((operand, index) => this.setOperand(operand, index));
    this.setFlag(typeName);
    this.setOperator(new FormulaOperator());
    this.__KityClassName = constructorName;
  }
  Object.setPrototypeOf(FormulaExpression.prototype, kf.CompoundExpression.prototype);

  parser.expand({
    parse: {
      [command]: {
        name,
        type: 2,
        sign: false,
        isVirtualGroup: true,
        handler(info, _processed, remaining) {
          if (remaining.length < operandCount) {
            throw new SyntaxError(latex + ' requires ' + operandCount + ' operand(s).');
          }
          info.operand = remaining.splice(0, operandCount).map(asEditableGroup);
          delete info.handler;
          return info;
        },
      },
    },
    reverse: {
      [name]: (operands) => latex + ' ' + operands.join(' '),
    },
  });
  expressionRegistry.register(constructorName, FormulaExpression);

  if (toolbar) {
    toolbarEntries.push({
      ...toolbar,
      template: toolbar.template ?? latex + '{\\placeholder}'.repeat(operandCount),
    });
  }
}

export function getFormulaToolbarElements(locale) {
  return toolbarEntries.map(({ label, icon, preview, template }) => {
    const title = localize(label, locale);
    return {
      type: elementType.DRAPDOWN_BOX,
      options: {
        button: { label: title, icon },
        box: {
          width: 332,
          group: [
            {
              title,
              items: [
                {
                  title,
                  content: [
                    {
                      item: { ...preview, val: template, text: title },
                    },
                  ],
                },
              ],
            },
          ],
        },
      },
    };
  });
}

function asEditableGroup(operand) {
  if (operand.name === 'combination') {
    return operand;
  }
  return { name: 'combination', operand: [operand] };
}

function isUnknownCommand(parser, latex) {
  try {
    const { operand } = parser.parse(latex).tree;
    return operand.length === 1 && operand[0] === latex + '\\';
  } catch {
    return false;
  }
}
