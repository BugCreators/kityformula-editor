import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseLatexSource, serializeLatexSource } from '../src/parse/latex-source.js';

import { Parser } from 'kityformula-parser';
import { installEnvironmentSyntax } from '../src/parse/environment.js';
import { installFixedArityFormulaSyntax } from '../src/parse/formula-syntax.js';

const parser = Parser.use('latex');
installEnvironmentSyntax(parser);
installFixedArityFormulaSyntax(parser, {
  command: 'ce',
  operandCount: 1,
  name: 'ce',
  serialize: (operands) => '\\ce' + operands[0],
});
parser.expand({
  parse: {
    placeholder: {
      name: 'placeholder',
      sign: false,
      handler: () => ({ name: 'placeholder', operand: [] }),
    },
  },
  reverse: { placeholder: () => '\\placeholder ' },
});

function read(source) {
  const result = parseLatexSource(parser, source, (name) => name === 'alpha');
  const setAttributes = (node, root = false) => {
    if (!node || typeof node !== 'object') return;
    node.attr = { ...node.attr };
    if (root) node.attr['data-root'] = true;
    node.operand.forEach((child) => setAttributes(child));
  };
  setAttributes(result.tree, true);
  return { ...result, source: serializeLatexSource(parser, result.tree) };
}

test('preserves text, unknown commands, and necessary control-word boundaries', () => {
  for (const source of [
    '\\text{甲 乙}',
    '\\text{甲\\ 乙}',
    '\\mathrm{甲~乙}',
    '\\dfrac{\\text{甲 乙}}{2}',
    '\\unknown  {a  b}',
    '\\alpha b',
    'a\\quad b',
  ]) {
    assert.equal(read(source).source, source);
  }
  const chemistry = read('\\ce{2H2 + O2 -> 2H2O}');
  assert.deepEqual(chemistry.unsupported, []);
  assert.match(JSON.stringify(chemistry.tree), /"name":"ce"/);
  assert.deepEqual(read('\\unknown {a}').unsupported, ['\\unknown']);
});

test('preserves grid separators, empty cells, nested braces, and row spacing', () => {
  for (const source of [
    'a\\\\b',
    '\\begin{array}{c}a\\\\b\\end{array}',
    '\\begin{array}{l|r}a&b\\\\[6pt]c&d\\end{array}',
    '\\begin{cases}a&x>0\\\\b&\\alpha x\\end{cases}',
    '\\begin{bmatrix}a&\\\\b&c\\end{bmatrix}',
    '\\begin{aligned}x&=\\begin{pmatrix}1&2\\end{pmatrix}\\\\y&=z\\end{aligned}',
    '\\left\\{\\begin{array}{c}a\\\\b\\end{array}\\right.',
  ]) {
    const first = read(source);
    assert.deepEqual(first.unsupported, []);
    assert.equal(first.source, source);
    assert.equal(read(read(first.source).source).source, source);
  }
});

test('preserves unknown environments, including nested environments inside groups', () => {
  for (const source of [
    '\\frac{\\begin{foo}x\\end{foo}}{1}',
    '\\begin{foo}a\\begin{bar}b\\end{bar}c\\end{foo}',
    '\\begin{foo}x% \\end{foo}\ny\\end{foo}',
  ]) {
    const result = read(source);
    assert.equal(result.source, source);
    assert.deepEqual(result.unsupported, ['\\begin{foo}']);
  }
});

test('detects invalid drafts before requesting a render', () => {
  assert.throws(() => read('\\frac{'), SyntaxError);
  assert.throws(() => read('\\begin{matrix}x\\end{cases}'), SyntaxError);
  assert.throws(() => read('\\begin{foo}x'), SyntaxError);
  assert.throws(() => read('\\begin{foo}\\begin{bar}x\\end{foo}\\end{bar}'), SyntaxError);
});
