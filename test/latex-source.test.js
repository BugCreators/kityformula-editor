import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';
import { parseLatexSource, serializeLatexSource } from '../src/parse/latex-source.js';

const window = { kf: {} };
runInNewContext(
  await readFile(new URL('../public/lib/kity-formula-parser.all.min.js', import.meta.url), 'utf8'),
  { window },
);
globalThis.window = {
  kity: {},
  kf: { Operator: class {}, CompoundExpression: class {}, Expression: class {}, ...window.kf },
};
const { installEnvironmentSupport } = await import('../src/kf-ext/environment.js');
const parser = window.kf.Parser.use('latex');
installEnvironmentSupport(parser);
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
  assert.deepEqual(read('\\ce{2H2 + O2 -> 2H2O}').unsupported, ['\\ce']);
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

test('detects invalid drafts before requesting a render', () => {
  assert.throws(() => read('\\frac{'), SyntaxError);
  assert.throws(() => read('\\begin{matrix}x\\end{cases}'), SyntaxError);
});
