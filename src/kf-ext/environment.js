import kf from '../kf.js';
import kity from '../kity.js';
import { serializeEnvironment } from '../parse/latex-source.js';

const fences = { cases: ['{'], pmatrix: ['(', ')'], bmatrix: ['[', ']'], vmatrix: ['|', '|'] };
const unitToPixels = { pt: 4 / 3, px: 1, em: 50, ex: 25, mm: 96 / 25.4, cm: 96 / 2.54, in: 96 };
const columnGap = 14;
const rowGap = 8;

class GridOperator extends kf.Operator {
  constructor() {
    super('Environment');
  }

  applyOperand(...cells) {
    const expression = this.parentExpression;
    const { environment, spec, columns, gaps } = expression.grid;
    const alignments = spec.match(/[lcr]/g) ?? [];
    const rowCount = cells.length / columns;
    const widths = Array(columns).fill(0);
    const ascents = Array(rowCount).fill(18);
    const descents = Array(rowCount).fill(8);

    const metrics = cells.map((cell, index) => {
      const row = Math.floor(index / columns);
      const column = index % columns;
      const { width, height, x, y } = cell.getFixRenderBox();
      const baseline = cell.getBaseline();
      widths[column] = Math.max(widths[column], width);
      ascents[row] = Math.max(ascents[row], baseline);
      descents[row] = Math.max(descents[row], height - baseline);
      return { width, baseline, x, y };
    });

    const [open, close] = fences[environment] ?? [];
    const innerLeft = open ? 26 : 2;
    const starts = widths.map(
      (_, column) => innerLeft + sum(widths.slice(0, column)) + column * columnGap,
    );
    let top = 2;
    for (let row = 0; row < rowCount; row += 1) {
      for (let column = 0; column < columns; column += 1) {
        const index = row * columns + column;
        const { width, baseline, x, y } = metrics[index];
        const alignment = alignments[column] ?? defaultAlignment(environment, column);
        const remaining = widths[column] - width;
        const offset = alignment === 'l' ? 0 : alignment === 'r' ? remaining : remaining / 2;
        cells[index].translate(starts[column] + offset - x, top + ascents[row] - baseline - y);
      }
      top += ascents[row] + descents[row];
      if (row < rowCount - 1) top += rowGap + readGap(gaps[row]);
    }
    const height = top + 2;
    const innerRight = starts[starts.length - 1] + widths[widths.length - 1] + 2;
    if (open) this.addOperatorShape(drawFence(open, 2, height));
    if (close) this.addOperatorShape(drawFence(close, innerRight, height));
    if (environment === 'array') {
      let column = 0;
      for (const char of spec) {
        if (/[lcr]/.test(char)) column += 1;
        if (char === '|') {
          const x =
            column === 0 ? 0 : column === columns ? innerRight : starts[column] - columnGap / 2;
          this.addOperatorShape(new kity.Rect(1.5, height, x, 0).fill('black'));
        }
      }
    }
    expression.setBoxSize(innerRight + (close ? 26 : 0), height);
  }
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function defaultAlignment(environment, column) {
  if (environment === 'array' || environment === 'cases') return 'l';
  if (environment === 'aligned' || environment === 'split') return column % 2 === 0 ? 'r' : 'l';
  return 'c';
}

function readGap(gap) {
  const match = /^\[\s*(-?\d+(?:\.\d+)?)\s*([a-z]+)\s*\]$/.exec(gap);
  return match ? Math.max(-rowGap, Number(match[1]) * (unitToPixels[match[2]] ?? 0)) : 0;
}

function drawFence(fence, x, height) {
  const right = fence === ')' || fence === ']';
  const edge = right ? x + 18 : x + 3;
  const inward = right ? x + 3 : x + 18;
  const middle = height / 2;
  const shape = new kity.Path();
  const drawer = shape.getDrawer();
  if (fence === '|') {
    drawer.moveTo(x + 8, 0).lineTo(x + 8, height);
  } else if (fence === '[' || fence === ']') {
    drawer
      .moveTo(inward, 1)
      .lineTo(edge, 1)
      .lineTo(edge, height - 1)
      .lineTo(inward, height - 1);
  } else if (fence === '{') {
    drawer
      .moveTo(inward, 1)
      .bezierTo(edge, 1, inward, middle - 2, edge, middle)
      .bezierTo(inward, middle + 2, edge, height - 1, inward, height - 1);
  } else {
    drawer.moveTo(inward, 1).bezierTo(edge, height / 4, edge, (height * 3) / 4, inward, height - 1);
  }
  return shape.fill('none').stroke('black', 2);
}

function EnvironmentExpression(...cells) {
  kf.CompoundExpression.call(this);
  cells.forEach((cell, column) => this.setOperand(cell, column));
  this.setOperator(new GridOperator());
  this.setFlag('Environment');
  this.__KityClassName = 'EnvironmentExpression';
}
Object.setPrototypeOf(EnvironmentExpression.prototype, kf.CompoundExpression.prototype);
Object.assign(EnvironmentExpression.prototype, {
  setGrid(environment, spec, columns, gaps) {
    this.grid = { environment, spec, columns, gaps };
  },
  getMeanline(refer) {
    return this.getRenderBox(refer).height / 2;
  },
  getBaseline(refer) {
    const height = this.getRenderBox(refer).height;
    return height / 2 + Math.min(11, height / 4);
  },
});

function SourceLiteralExpression() {
  kf.Expression.call(this);
  this.text = new kity.Text().setFontSize(50);
  this.text.node.setAttribute('xml:space', 'preserve');
  this.setChildren(0, this.text);
  this.setFlag('SourceLiteral');
}
Object.setPrototypeOf(SourceLiteralExpression.prototype, kf.Expression.prototype);
Object.assign(SourceLiteralExpression.prototype, {
  setLiteral(value) {
    this.text.node.textContent = value;
  },
  addedCall() {
    this.updateBoxSize();
  },
});

export function installEnvironmentSupport(parser) {
  kf.SourceLiteralExpression = SourceLiteralExpression;
  kf.EnvironmentExpression = EnvironmentExpression;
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
