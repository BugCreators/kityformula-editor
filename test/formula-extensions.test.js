import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { createServer } from 'vite';

globalThis.window = { opera: undefined };
globalThis.document = {
  documentMode: undefined,
  createElement: () => ({ innerHTML: '', firstChild: { firstChild: { textContent: '' } } }),
};
Object.defineProperty(globalThis, 'navigator', {
  configurable: true,
  value: { userAgent: 'Mozilla/5.0 Chrome/120.0', platform: 'Win32', product: 'Gecko' },
});

test('registers, parses, and preserves the added editable formula commands', async () => {
  const server = await createServer({
    configFile: false,
    appType: 'custom',
    logLevel: 'silent',
    root: resolve('.'),
    server: { middlewareMode: true },
  });
  try {
    await server.ssrLoadModule('/src/editor/components.js');
    const { default: renderer, expressionRegistry } = await server.ssrLoadModule('/src/kf.js');
    const { default: EditorParser } = await server.ssrLoadModule('/src/parse/parser.js');
    const { parseLatexSource, serializeLatexSource } = await server.ssrLoadModule(
      '/src/parse/latex-source.js',
    );
    const editorParser = new EditorParser({
      registerService() {},
      registerCommand() {},
      getOptions: () => ({ locale: 'zh_cn' }),
    });
    const parser = editorParser.getKFParser();

    for (const name of [
      'CeExpression',
      'PuExpression',
      'XrightarrowExpression',
      'CeequilibriumExpression',
      'BoldsymbolExpression',
      'BinomExpression',
      'ProductExpression',
      'OverlineExpression',
      'WidehatExpression',
    ]) {
      assert.equal(expressionRegistry.has(name), true, name);
    }

    function parse(source) {
      const result = parseLatexSource(parser, source, renderer.hasLatexSymbol);
      const tagRoot = (node, root = false) => {
        if (!node || typeof node !== 'object') return;
        node.attr = { ...node.attr };
        if (root) node.attr['data-root'] = 'true';
        node.operand?.forEach((child) => tagRoot(child));
      };
      tagRoot(result.tree, true);
      return { ...result, source: serializeLatexSource(parser, result.tree) };
    }

    for (const [source, name] of [
      ['\\binom{n}{k}', 'binom'],
      ['\\prod_{i=1}^{n}i', 'product'],
      ['\\overline{x}', 'overline'],
      ['\\widehat{AB}', 'widehat'],
      ['\\boldsymbol{x}', 'boldsymbol'],
      ['A \\xrightarrow[\\Delta]{H2O} B', 'xrightarrow'],
    ]) {
      const result = parse(source);
      assert.deepEqual(result.unsupported, [], source);
      assert.match(JSON.stringify(result.tree), new RegExp('"name":"' + name + '"'));
      assert.deepEqual(parse(result.source).unsupported, [], result.source);
    }

    for (const source of [
      '\\begin{align}a&=b\\\\c&=d\\end{align}',
      '\\begin{gather*}a=b\\\\c=d\\end{gather*}',
    ]) {
      const result = parse(source);
      assert.deepEqual(result.unsupported, [], source);
      assert.equal(result.source, source);
    }

    for (const [source, name] of [
      ['\\ce{CH3CH2CH2Br + NaOH -> CH3CH2CH2OH + NaBr}', 'ce'],
      ['\\ce{A + B \\xrightarrow[\\Delta]{H2O} C}', 'xrightarrow'],
      [
        '\\ce{CH3COOH \\underset{\\lower{7mu}{\\Delta}}{\\overset{\\text{heat}}{\\longrightleftharpoons}} CH3COOCH3}',
        'ceequilibrium',
      ],
      ['\\pu{6.022e23 mol^{-1}}', 'pu'],
      ['A \\xrightarrow[\\Delta]{H2O} B', 'xrightarrow'],
    ]) {
      const result = parse(source);
      assert.deepEqual(result.unsupported, [], source);
      assert.match(JSON.stringify(result.tree), new RegExp('"name":"' + name + '"'));
      assert.ok(result.source.length > 0, source);
      assert.deepEqual(parse(result.source).unsupported, [], result.source);
    }

    const unsupported = parse('\\ce{\\unknownchemicalmacro{x}}');
    assert.deepEqual(unsupported.unsupported, ['\\ce']);
    assert.equal(unsupported.source, '\\ce{\\unknownchemicalmacro{x}}');
  } finally {
    await server.close();
  }
});
