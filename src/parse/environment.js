import { serializeEnvironment } from './latex-source.js';

export function installEnvironmentSyntax(parser) {
  parser.expand({
    parse: {
      kitysource: {
        name: 'encoded-source',
        type: 2,
        sign: false,
        handler(info, _processed, remaining) {
          info.operand = [remaining.shift()];
          delete info.handler;
          return info;
        },
      },
    },
    reverse: {
      'source-literal': function () {
        return this.raw;
      },
      environment: function (operands) {
        return serializeEnvironment(operands, this);
      },
      brackets: ([left, right, content]) => {
        const delimit = (value) => {
          const symbol = value.trim();
          return symbol === '{' || symbol === '}' ? '\\' + symbol : symbol;
        };
        // The parser creates one combination for the contents of every \left...\right pair.
        return '\\left' + delimit(left) + content.slice(1, -1) + '\\right' + delimit(right);
      },
      dfrac: (operands) => '\\dfrac' + operands.join(''),
      tfrac: (operands) => '\\tfrac' + operands.join(''),
    },
  });
}
