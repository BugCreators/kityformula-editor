import { convertMhchem, convertMhchemQuantity } from './chemistry.js';

const textCommands = new Set(['text', 'mbox', 'mathrm']);
const environments = new Set([
  'array',
  'cases',
  'matrix',
  'pmatrix',
  'bmatrix',
  'vmatrix',
  'aligned',
  'align',
  'align*',
  'gathered',
  'gather',
  'gather*',
  'split',
]);
const control = /\\([A-Za-z]+|[^])/y;
const argument = /\s*\{([A-Za-z*]+)\}/y;
const marker = '\\kitysource';
const cursor = '\uf155';

function tokenAt(pattern, source, index) {
  pattern.lastIndex = index;
  return pattern.exec(source);
}

function groupEnd(source, start, close = '}') {
  let depth = 0;
  for (let index = start + 1; index < source.length; index += 1) {
    const char = source[index];
    if (char === '\\') {
      index += 1;
    } else if (char === close && depth === 0) {
      return index + 1;
    } else if (char === '{') {
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
    }
  }
  throw new SyntaxError('Unclosed LaTeX group.');
}

function environmentEnd(source, start, outerName) {
  const stack = [outerName];
  let index = start;
  while (index < source.length) {
    if (source[index] === '%') {
      const newline = source.indexOf('\n', index);
      index = newline < 0 ? source.length : newline + 1;
      continue;
    }
    if (source[index] !== '\\') {
      index += 1;
      continue;
    }
    const match = tokenAt(control, source, index);
    if (!match) throw new SyntaxError('Incomplete LaTeX command.');
    index = control.lastIndex;
    if (match[1] !== 'begin' && match[1] !== 'end') continue;
    const name = tokenAt(argument, source, index);
    if (!name) throw new SyntaxError('Expected a LaTeX environment name.');
    index = argument.lastIndex;
    if (match[1] === 'begin') {
      stack.push(name[1]);
      continue;
    }
    if (stack[stack.length - 1] !== name[1]) {
      throw new SyntaxError('Unexpected end of environment ' + name[1] + '.');
    }
    stack.pop();
    if (!stack.length) return index;
  }
  throw new SyntaxError('Unclosed LaTeX environment ' + outerName + '.');
}

function nextNonSpace(source, index) {
  while (/\s/.test(source[index] ?? '')) index += 1;
  return index;
}

function textContent(source) {
  return source.replace(/\\([ #$%&_{}~])|[{}~]/g, (match, escaped) => {
    if (escaped) return escaped === ' ' ? '\u00a0' : escaped;
    return match === '~' ? '\u00a0' : '';
  });
}

export function parseLatexSource(parser, source, hasSymbol) {
  const nodes = [];
  const unsupported = new Set();
  const recognized = new Map();
  let index = 0;

  function storeNode(node) {
    const id = nodes.push(node) - 1;
    return marker + '{' + id + '}';
  }

  function literal(raw, display = raw) {
    return storeNode({
      name: 'source-literal',
      operand: [],
      raw,
      callFn: { setLiteral: [display] },
    });
  }

  function supportsCommand(command) {
    if (!recognized.has(command)) {
      const latex = '\\' + command;
      let supported = hasSymbol(command);
      if (!supported) {
        try {
          const { operand } = parser.parse(latex).tree;
          supported = operand.length !== 1 || operand[0] !== latex + '\\';
        } catch {
          supported = true;
        }
      }
      recognized.set(command, supported);
    }
    return recognized.get(command);
  }

  function grid(environment, spec, rows, gaps) {
    const declared = (spec.match(/[lcr]/g) ?? []).length;
    const columns = Math.max(declared, ...rows.map((row) => row.length));
    if (columns === 0 || columns * rows.length > 1000) {
      throw new SyntaxError('Invalid LaTeX grid size.');
    }
    return storeNode({
      name: 'environment',
      isVirtualGroup: true,
      environment,
      spec,
      columns,
      rowLengths: rows.map((row) => row.length),
      operand: rows.flatMap((row) =>
        Array.from({ length: columns }, (_, column) => {
          const cell = restore(parser.parse(row[column] || '').tree);
          if (cell.operand.every((part) => part === '\uf155')) {
            cell.operand.push({ name: 'placeholder', operand: [] });
          }
          return cell;
        }),
      ),
      callFn: { setGrid: [environment, spec, columns, gaps] },
    });
  }

  function scan(environment = '', spec = '', inGroup = false) {
    const rows = [[]];
    const gaps = [];
    let latex = '';
    let left = 0;

    function finish() {
      if (environment || rows.length > 1) {
        rows[rows.length - 1].push(latex);
        return grid(environment, spec, rows, gaps);
      }
      return latex;
    }

    while (index < source.length) {
      const start = index;
      const char = source[index++];
      if (char === '}') {
        if (!inGroup) throw new SyntaxError('Unexpected closing LaTeX brace.');
        return finish();
      }
      if (char === '{') {
        latex += '{' + scan('', '', true) + '}';
        continue;
      }
      if (char === '&' && environment) {
        rows[rows.length - 1].push(latex);
        latex = '';
        continue;
      }
      if (char !== '\\') {
        if (char === '&') {
          unsupported.add('&');
          latex += literal('&');
        } else {
          latex += char;
        }
        continue;
      }

      const match = tokenAt(control, source, start);
      if (!match) throw new SyntaxError('Incomplete LaTeX command.');
      const command = match[1];
      index = control.lastIndex;

      if (command === 'ce' || command === 'pu') {
        const open = nextNonSpace(source, index);
        if (source[open] === '{') {
          index = groupEnd(source, open);
          const raw = source.slice(start, index);
          const convert = command === 'ce' ? convertMhchem : convertMhchemQuantity;
          const converted = convert(source.slice(open + 1, index - 1));
          if (!converted.supported) {
            unsupported.add('\\' + command);
            latex += literal(raw);
          } else {
            latex += '\\' + command + '{' + converted.latex + '}';
          }
          continue;
        }
      }

      if (command === 'xrightarrow') {
        let open = nextNonSpace(source, index);
        let below = '';
        if (source[open] === '[') {
          const close = groupEnd(source, open, ']');
          below = source.slice(open + 1, close - 1);
          open = nextNonSpace(source, close);
        }
        if (source[open] === '{') {
          const close = groupEnd(source, open);
          const above = source.slice(open + 1, close - 1);
          index = close;
          const next = nextNonSpace(source, index);
          if (source[next] === '{') {
            const lowerClose = groupEnd(source, next);
            below = source.slice(next + 1, lowerClose - 1);
            index = lowerClose;
          }
          latex += '\\xrightarrow{' + above + '}{' + below + '}';
          continue;
        }
      }

      if (command === 'begin' || command === 'end') {
        const name = tokenAt(argument, source, index);
        if (!name) throw new SyntaxError('Expected a LaTeX environment name.');
        const kind = name[1];
        index = argument.lastIndex;
        if (command === 'end') {
          if (kind !== environment)
            throw new SyntaxError('Unexpected end of environment ' + kind + '.');
          return finish();
        }
        if (!environments.has(kind)) {
          unsupported.add('\\begin{' + kind + '}');
          index = environmentEnd(source, index, kind);
          const raw = source.slice(start, index);
          return storeNode({
            name: 'source-literal',
            operand: [],
            raw,
            callFn: { setLiteral: [raw] },
          });
        }
        let columns = '';
        if (kind === 'array') {
          const open = nextNonSpace(source, index);
          if (source[open] !== '{') throw new SyntaxError('Expected array column alignment.');
          index = groupEnd(source, open);
          columns = source.slice(open + 1, index - 1);
          if (!/^[lcr|\s]+$/.test(columns)) unsupported.add('array column alignment');
        }
        latex += scan(kind, columns);
      } else if (command === '\\') {
        const open = nextNonSpace(source, index);
        let gap = '';
        if (source[open] === '[') {
          index = groupEnd(source, open, ']');
          gap = source.slice(open, index);
          if (!/^\[\s*-?\d+(?:\.\d+)?\s*(?:pt|px|em|ex|mm|cm|in)\s*\]$/.test(gap)) {
            unsupported.add('row spacing');
          }
        }
        gaps.push(gap);
        rows[rows.length - 1].push(latex);
        rows.push([]);
        latex = '';
      } else if (textCommands.has(command) && source[nextNonSpace(source, index)] === '{') {
        const open = nextNonSpace(source, index);
        index = groupEnd(source, open);
        const body = source.slice(open + 1, index - 1);
        if (body.includes('\uf155')) throw new SyntaxError('A text command is edited as one unit.');
        if (/\\[A-Za-z]/.test(body)) unsupported.add('\\' + command);
        latex += literal(source.slice(start, index), textContent(body));
      } else if (command === 'left' || command === 'right') {
        const open = nextNonSpace(source, index);
        const delimiter =
          source[open] === '\\' ? tokenAt(control, source, open)?.[0] : source[open];
        if (!delimiter) throw new SyntaxError('Missing LaTeX delimiter.');
        index = open + delimiter.length;
        if (command === 'right' && left === 0 && delimiter === '.') {
          // Legacy question data can end in an extra invisible delimiter.
          latex += literal(source.slice(start, index), '');
        } else {
          left += command === 'left' ? 1 : -1;
          // The legacy parser expects the delimiter as a separate token.
          latex += match[0] + delimiter;
        }
      } else if (command === 'quad' || command === 'qquad' || command === ' ') {
        const separated =
          command !== ' ' && /[A-Za-z]/.test(source[nextNonSpace(source, index)] ?? '');
        latex += literal(
          separated ? match[0] + ' ' : match[0],
          '\u00a0'.repeat(command === 'qquad' ? 8 : command === 'quad' ? 4 : 1),
        );
      } else if (
        command === 'dfrac' ||
        command === 'tfrac' ||
        (command === 'frac' && source[nextNonSpace(source, index)] === '{')
      ) {
        const open = nextNonSpace(source, index);
        const second = source[open] === '{' ? nextNonSpace(source, groupEnd(source, open)) : -1;
        if (source[second] !== '{') throw new SyntaxError('Expected two fraction arguments.');
        index = open + 1;
        const numerator = scan('', '', true);
        index = second + 1;
        const denominator = scan('', '', true);
        const fraction = restore(
          parser.parse('\\frac{' + numerator + '}{' + denominator + '}').tree,
        ).operand[0];
        if (command !== 'frac') fraction.attr = { _reverse: command };
        latex += storeNode(fraction);
      } else if (
        /^[A-Za-z]+$/.test(command) &&
        (match[0] === marker || !supportsCommand(command))
      ) {
        let end = nextNonSpace(source, index);
        while (source[end] === '{' || source[end] === '[') {
          index = groupEnd(source, end, source[end] === '{' ? '}' : ']');
          end = nextNonSpace(source, index);
        }
        if (index === start + match[0].length && /[A-Za-z]/.test(source[end] ?? '')) {
          index = end;
        }
        unsupported.add(match[0]);
        latex += literal(source.slice(start, index));
      } else {
        latex += match[0];
      }
    }
    if (environment || inGroup) throw new SyntaxError('Unclosed LaTeX group or environment.');
    return finish();
  }

  function restore(tree) {
    if (typeof tree !== 'object' || !tree) return tree;
    if (tree.name === 'encoded-source') return nodes[Number(tree.operand[0].operand.join(''))];
    tree.operand = tree.operand.map(restore);
    return tree;
  }

  const latex = scan();
  const result = parser.parse(latex);
  if ([...unsupported].some((token) => token.startsWith('\\begin{'))) {
    result.tree = {
      name: 'combination',
      operand: [
        {
          name: 'source-literal',
          operand: [],
          raw: source,
          callFn: { setLiteral: [source] },
        },
      ],
    };
  } else {
    result.tree = restore(result.tree);
  }
  return { ...result, unsupported: [...unsupported] };
}

function compactLatex(latex) {
  let result = '';
  let index = 0;
  while (index < latex.length) {
    const start = index;
    const char = latex[index++];
    if (char === '\\') {
      const match = tokenAt(control, latex, start);
      if (!match) return result + char;
      const command = match[1];
      index = control.lastIndex;
      if (/^[A-Za-z]+$/.test(command)) {
        const next = nextNonSpace(latex, index);
        if (textCommands.has(command) && latex[next] === '{') {
          index = groupEnd(latex, next);
          result += match[0] + latex.slice(next, index);
          continue;
        }
        if (!/[A-Za-z]/.test(latex[next] ?? '') && latex[next] !== cursor) index = next;
        else if (next !== index) {
          result += match[0] + ' ';
          index = next;
          continue;
        }
      }
      result += match[0];
    } else if (char === '}' && latex[nextNonSpace(latex, index)] === '{') {
      result += char;
      index = nextNonSpace(latex, index);
    } else {
      result += char;
    }
  }
  return result;
}

export function serializeLatexSource(parser, tree) {
  const literals = [];
  function protect(node) {
    if (typeof node !== 'object' || !node) return node;
    if (node.name === 'source-literal') {
      const index = literals.push(node.raw) - 1;
      return { ...node, raw: '\uf100' + index + '\uf101' };
    }
    return { ...node, operand: node.operand.map(protect) };
  }
  const source = compactLatex(parser.serialization(protect(tree)));
  return source.replace(/\uf100(\d+)\uf101/g, (_, index) => literals[index] ?? _);
}

export function serializeEnvironment(operands, { environment, spec, columns, rowLengths, callFn }) {
  const gaps = callFn.setGrid[3];
  const rows = rowLengths
    .map((length, row) => {
      const cells = operands.slice(row * columns, (row + 1) * columns).map((cell) => {
        const content = cell.slice(1, -1);
        return content.trim() === '\\placeholder' ? '' : content;
      });
      while (cells.length > length && cells[cells.length - 1] === '') cells.pop();
      const gap = gaps[row];
      return cells.join('&') + (row === rowLengths.length - 1 ? '' : '\\\\' + gap);
    })
    .join('');
  if (!environment) return rows;
  return (
    '\\begin{' +
    environment +
    '}' +
    (environment === 'array' ? '{' + spec + '}' : '') +
    rows +
    '\\end{' +
    environment +
    '}'
  );
}
