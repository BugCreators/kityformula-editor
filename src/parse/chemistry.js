/** Convert the common mhchem subset needed by the editor into editable LaTeX. */
const STATE_RE = /^(?:s|l|g|aq|cr|am)$/i;
const ARROWS = [
  ['<=>', '\\leftrightarrow'],
  ['<->', '\\leftrightarrow'],
  ['->', '\\rightarrow'],
  ['<-', '\\leftarrow'],
  ['=>', '\\Rightarrow'],
  ['<=', '\\Leftarrow'],
];

function readGroup(source, start, open = '{', close = '}') {
  if (source[start] !== open) return null;
  let depth = 0;
  for (let index = start; index < source.length; index += 1) {
    if (source[index] === '\\') {
      index += 1;
      continue;
    }
    if (source[index] === open) depth += 1;
    else if (source[index] === close && --depth === 0) {
      return { content: source.slice(start + 1, index), end: index + 1 };
    }
  }
  return null;
}

function readCommand(source, start, command) {
  const token = '\\' + command;
  if (!source.startsWith(token, start) || /[A-Za-z]/.test(source[start + token.length] ?? '')) {
    return null;
  }
  return start + token.length;
}

function readTwoGroups(
  source,
  start,
  firstOpen = '{',
  firstClose = '}',
  secondOpen = '{',
  secondClose = '}',
) {
  const firstStart = source.indexOf(firstOpen, start);
  if (firstStart === -1 || source.slice(start, firstStart).trim()) return null;
  const first = readGroup(source, firstStart, firstOpen, firstClose);
  if (!first) return null;
  const secondStart =
    first.end + (source.slice(first.end).length - source.slice(first.end).trimStart().length);
  const second = readGroup(source, secondStart, secondOpen, secondClose);
  return second ? { first, second } : null;
}

function normalizeArrowLabel(source) {
  let result = '';
  let index = 0;
  while (index < source.length) {
    const commandEnd = readCommand(source, index, 'lower');
    if (commandEnd !== null) {
      const groups = readTwoGroups(source, commandEnd);
      if (!groups) return null;
      result += groups.second.content;
      index = groups.second.end;
      continue;
    }
    result += source[index++];
  }
  return result;
}

function readLabeledArrow(source, start) {
  const undersetEnd = readCommand(source, start, 'underset');
  if (undersetEnd === null) return null;
  const lowerAndArrow = readTwoGroups(source, undersetEnd);
  if (!lowerAndArrow) return null;
  const oversetStart = lowerAndArrow.second.content.indexOf('\\overset');
  if (oversetStart !== 0) return null;
  const oversetEnd = readCommand(lowerAndArrow.second.content, 0, 'overset');
  const upperAndSymbol = readTwoGroups(lowerAndArrow.second.content, oversetEnd);
  if (
    !upperAndSymbol ||
    !/^\\(?:long)?rightleftharpoons$/.test(upperAndSymbol.second.content.trim())
  ) {
    return null;
  }
  const upper = normalizeArrowLabel(upperAndSymbol.first.content);
  const lower = normalizeArrowLabel(lowerAndArrow.first.content);
  if (upper === null || lower === null) return null;
  return {
    latex: '\\ceequilibrium{' + upper + '}{' + lower + '}',
    end: lowerAndArrow.second.end,
  };
}

function readXArrow(source, start) {
  const commandEnd = readCommand(source, start, 'xrightarrow');
  if (commandEnd === null) return null;
  let index = commandEnd;
  while (/\s/.test(source[index] ?? '')) index += 1;
  let below = '';
  if (source[index] === '[') {
    const group = readGroup(source, index, '[', ']');
    if (!group) return null;
    below = group.content;
    index = group.end;
    while (/\s/.test(source[index] ?? '')) index += 1;
  }
  const aboveGroup = readGroup(source, index);
  if (!aboveGroup) return null;
  index = aboveGroup.end;
  let belowGroup = null;
  const nextGroupStart =
    index + (source.slice(index).length - source.slice(index).trimStart().length);
  if (source[nextGroupStart] === '{') {
    belowGroup = readGroup(source, nextGroupStart);
    if (!belowGroup) return null;
    index = belowGroup.end;
  }
  return {
    latex: '\\xrightarrow{' + aboveGroup.content + '}{' + (belowGroup?.content ?? below) + '}',
    end: index,
  };
}

function convertFormulaBody(source) {
  let index = 0;
  let latex = '';
  let formulaEndsAt = -1;

  const readNumber = () => {
    const match = /^\d+/.exec(source.slice(index));
    if (!match) return '';
    index += match[0].length;
    return match[0];
  };

  const convertGroup = (open, close) => {
    const group = readGroup(source, index, open, close);
    if (!group) return null;
    index = group.end;
    if (open === '(' && STATE_RE.test(group.content.trim())) {
      return '\\mathrm{(' + group.content.trim() + ')}';
    }
    const inner = convertFormulaBody(group.content);
    if (!inner.supported) return null;
    const count = readNumber();
    return (
      (open === '[' ? '[' : '(') +
      inner.latex +
      (open === '[' ? ']' : ')') +
      (count ? '_{' + count + '}' : '')
    );
  };

  while (index < source.length) {
    const char = source[index];
    if (/\s/.test(char)) {
      latex += ' ';
      index += 1;
      continue;
    }

    const labeledArrow = readLabeledArrow(source, index);
    if (labeledArrow) {
      latex += labeledArrow.latex;
      index = labeledArrow.end;
      continue;
    }

    const xArrow = readXArrow(source, index);
    if (xArrow) {
      latex += xArrow.latex;
      index = xArrow.end;
      continue;
    }

    if (char === '\\') {
      const command = /^\\([A-Za-z]+)/.exec(source.slice(index));
      if (!command) return { supported: false, latex: source };
      const token = command[0];
      const commandName = command[1];
      const commandEnd = index + token.length;
      if (commandName === 'mathrm' || commandName === 'text') {
        let groupStart = commandEnd;
        while (/\s/.test(source[groupStart] ?? '')) groupStart += 1;
        const group = readGroup(source, groupStart);
        if (!group) return { supported: false, latex: source };
        latex += token + source.slice(groupStart, group.end);
        index = group.end;
        formulaEndsAt = index;
        continue;
      }
      if (commandName === 'ceequilibrium') {
        const groups = readTwoGroups(source, commandEnd);
        if (!groups) return { supported: false, latex: source };
        latex += token + source.slice(commandEnd, groups.second.end);
        index = groups.second.end;
        formulaEndsAt = index;
        continue;
      }
      if (
        [
          'downarrow',
          'uparrow',
          'rightarrow',
          'leftarrow',
          'Rightarrow',
          'Leftarrow',
          'leftrightarrow',
          'cdot',
          'Delta',
        ].includes(commandName)
      ) {
        latex += token;
        index = commandEnd;
        formulaEndsAt = index;
        continue;
      }
      return { supported: false, latex: source };
    }

    const arrow = ARROWS.find(([token]) => source.startsWith(token, index));
    if (arrow) {
      latex += ' ' + arrow[1] + ' ';
      index += arrow[0].length;
      formulaEndsAt = -1;
      continue;
    }
    if (char === '=') {
      latex += char;
      index += 1;
      continue;
    }
    if (char === '+') {
      const next = source[index + 1];
      if (formulaEndsAt === index && (!next || /\s/.test(next) || '+='.includes(next))) {
        latex += '^{+}';
      } else {
        latex += char;
        formulaEndsAt = -1;
      }
      index += 1;
      continue;
    }
    if (char === '·' || char === '.') {
      latex += '\\cdot ';
      index += 1;
      formulaEndsAt = -1;
      continue;
    }
    if (char === 'v') {
      latex += '\\downarrow ';
      index += 1;
      formulaEndsAt = -1;
      continue;
    }
    if (char === '^') {
      index += 1;
      if (/\s/.test(source[index] ?? '') || index === source.length || source[index] === '+') {
        latex += '\\uparrow ';
        continue;
      }
      let charge = '';
      if (source[index] === '{') {
        const group = readGroup(source, index);
        if (!group || !/^(?:\d*[+-]|[+-]\d*)$/.test(group.content.replace(/\s/g, ''))) {
          return { supported: false, latex: source };
        }
        charge = group.content.replace(/\s/g, '');
        index = group.end;
      } else {
        const match = /^(?:\d*[+-]|[+-]\d*)/.exec(source.slice(index));
        if (!match) return { supported: false, latex: source };
        charge = match[0];
        index += match[0].length;
      }
      latex += '^{' + charge + '}';
      formulaEndsAt = index;
      continue;
    }
    if (char === '_') {
      const group = readGroup(source, index + 1);
      const digits = group ? group.content : /^\d+/.exec(source.slice(index + 1))?.[0];
      if (!digits || !/^\d+$/.test(digits)) return { supported: false, latex: source };
      latex += '_{' + digits + '}';
      index = group ? group.end : index + 1 + digits.length;
      formulaEndsAt = index;
      continue;
    }
    if (char === '(' || char === '[') {
      const group = convertGroup(char, char === '(' ? ')' : ']');
      if (group === null) return { supported: false, latex: source };
      latex += group;
      formulaEndsAt = index;
      continue;
    }
    if (/\d/.test(char)) {
      const coefficient = readNumber();
      if (!/[A-Z([]/.test(source[index] ?? '')) return { supported: false, latex: source };
      latex += '\\mathrm{' + coefficient + '}';
      formulaEndsAt = -1;
      continue;
    }
    if (/[A-Z]/.test(char)) {
      const element = /^[A-Z][a-z]?/.exec(source.slice(index))[0];
      index += element.length;
      latex += '\\mathrm{' + element + '}';
      const count = readNumber();
      if (count) latex += '_{' + count + '}';
      formulaEndsAt = index;
      continue;
    }
    if (char === '-') {
      const next = source[index + 1];
      const after = source.slice(index + 1).trimStart()[0];
      if (
        !next ||
        /\s/.test(next) ||
        !after ||
        '+='.includes(after) ||
        ARROWS.some(([token]) => source.startsWith(token, index + 1))
      ) {
        latex += '^{-}';
        index += 1;
        formulaEndsAt = index;
        continue;
      }
      return { supported: false, latex: source };
    }

    return { supported: false, latex: source };
  }

  return { supported: true, latex };
}

export function convertMhchem(source) {
  return convertFormulaBody(source);
}

export function convertMhchemQuantity(source) {
  let index = 0;
  let latex = '';
  while (index < source.length) {
    const char = source[index];
    if (/\s/.test(char)) {
      latex += char;
      index += 1;
      continue;
    }
    if (char === '\\') {
      const command = /^\\(cdot|times|mu|degree|mathrm|text)(?![A-Za-z])/.exec(source.slice(index));
      if (!command) return { supported: false, latex: source };
      const token = command[0];
      index += token.length;
      if (command[1] === 'mathrm' || command[1] === 'text') {
        while (/\s/.test(source[index] ?? '')) index += 1;
        const group = readGroup(source, index);
        if (!group) return { supported: false, latex: source };
        latex += token + source.slice(index, group.end);
        index = group.end;
      } else {
        latex += token;
      }
      continue;
    }
    const number = /^(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?/.exec(source.slice(index));
    if (number) {
      index += number[0].length;
      const exponentAt = number[0].search(/[eE]/);
      if (exponentAt < 0) {
        latex += '\\mathrm{' + number[0] + '}';
      } else {
        latex +=
          '\\mathrm{' +
          number[0].slice(0, exponentAt) +
          '}\\times\\mathrm{10}^{' +
          number[0].slice(exponentAt + 1) +
          '}';
      }
      continue;
    }
    const unit = /^[A-Za-zµμ°%]+/.exec(source.slice(index));
    if (unit) {
      latex += '\\mathrm{' + unit[0] + '}';
      index += unit[0].length;
      continue;
    }
    if (char === '^' || char === '_') {
      const group = readGroup(source, index + 1);
      const power = group ? group.content : /^[+-]?\d+/.exec(source.slice(index + 1))?.[0];
      if (!power || !/^[+-]?\d+$/.test(power)) return { supported: false, latex: source };
      latex += char + '{' + power + '}';
      index = group ? group.end : index + 1 + power.length;
      continue;
    }
    if ('/*·()[]+-'.includes(char)) {
      latex += char === '*' || char === '·' ? '\\cdot ' : char;
      index += 1;
      continue;
    }
    return { supported: false, latex: source };
  }
  return { supported: true, latex };
}
