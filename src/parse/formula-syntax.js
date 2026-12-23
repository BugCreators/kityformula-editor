/** Install a fixed-arity LaTeX command whose arguments stay editable groups. */
export function installFixedArityFormulaSyntax(parser, { command, operandCount, name, serialize }) {
  if (typeof command !== 'string' || !/^[A-Za-z]+$/.test(command)) {
    throw new TypeError('A formula command must contain only ASCII letters, without a backslash.');
  }
  if (!Number.isSafeInteger(operandCount) || operandCount < 1) {
    throw new TypeError('A formula requires a positive operandCount.');
  }
  if (typeof name !== 'string' || !name) {
    throw new TypeError('A formula requires an expression name.');
  }

  const latex = '\\' + command;
  if (!isUnknownCommand(parser, latex)) {
    throw new Error('Formula command already registered: ' + latex);
  }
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
      [name]: (operands) =>
        typeof serialize === 'function' ? serialize(operands) : latex + ' ' + operands.join(' '),
    },
  });
  return { latex, name };
}

function asEditableGroup(operand) {
  if (operand.name === 'combination') return operand;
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
