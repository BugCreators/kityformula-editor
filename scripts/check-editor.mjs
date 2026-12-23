import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { checkVue } from './check-vue.mjs';

const root = resolve('dist');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.woff': 'font/woff',
};
const server = createServer(async (request, response) => {
  try {
    const pathname = new URL(request.url, 'http://localhost').pathname;
    if (pathname === '/fixture.html') {
      response.setHeader('Content-Type', 'text/html');
      response.end(
        '<!doctype html><html><head><link rel="icon" href="data:,"><script type="importmap">' +
          JSON.stringify({
            imports: {
              'kity/formula': '/vendor/kity/kity.formula.esm.js',
              'kityformula-render': '/vendor/kityformula-render/kityformula-render.js',
              'kityformula-parser': '/vendor/kityformula-parser/kityformula-parser.js',
              vue: '/test-vue.js',
            },
          }) +
          '</script></head><body></body></html>',
      );
      return;
    }
    if (pathname === '/test-vue.js' || pathname === '/test-vue.global.js') {
      response.setHeader('Content-Type', 'text/javascript; charset=utf-8');
      response.end(
        await readFile(
          resolve(
            'node_modules/vue/dist',
            pathname === '/test-vue.js' ? 'vue.esm-browser.prod.js' : 'vue.global.prod.js',
          ),
        ),
      );
      return;
    }
    const base = pathname.startsWith('/vendor/') ? resolve('vendor') : root;
    const relative = pathname.startsWith('/vendor/') ? pathname.slice('/vendor'.length) : pathname;
    const file = resolve(base, '.' + (relative === '/' ? '/index.html' : relative));
    if (!file.startsWith(base + sep)) throw new Error('Invalid path');
    response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
    response.end(await readFile(file));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const origin = 'http://127.0.0.1:' + server.address().port;
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.BROWSER_EXECUTABLE ?? (existsSync(edge) ? edge : undefined),
  });
  console.log('Browser: Chromium ' + browser.version());
  for (const format of ['esm', 'all.js', 'all.min.js']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin + '/fixture.html');
    await page.evaluate(() => {
      const add = document.addEventListener.bind(document);
      const remove = document.removeEventListener.bind(document);
      const active = new Map();
      document.testDocumentListeners = active;
      document.addEventListener = (type, handler, options) => {
        if (type === 'mouseup' || type === 'mousemove') {
          if (!active.has(type)) active.set(type, new Set());
          active.get(type).add(handler);
        }
        add(type, handler, options);
      };
      document.removeEventListener = (type, handler, options) => {
        active.get(type)?.delete(handler);
        remove(type, handler, options);
      };
    });
    if (format === 'esm') {
      await page.evaluate(async () => {
        document.testCore = await import('/kityformula-editor.core.js');
        document.testLegacy = await import('/kityformula-editor.js');
      });
    } else {
      for (const file of [
        'lib/kity.formula.min.js',
        'lib/kity-formula-render.all.min.js',
        'lib/kity-formula-parser.all.min.js',
        'kityformula-editor.' + format,
      ]) {
        await page.addScriptTag({ url: origin + '/' + file });
      }
      await page.evaluate(() => {
        document.testCore = window.KityFormulaEditor;
        document.testLegacy = window.KityFormulaEditor;
      });
    }
    await page.addStyleTag({ url: origin + '/kityformula-editor.css' });
    assert.deepEqual(errors, [], 'bundle initialization');
    const initial = await page.evaluate(async () => {
      const host = (name) => {
        const element = document.createElement('div');
        element.id = name;
        element.style.cssText = 'width:700px;height:320px;overflow:hidden';
        document.body.appendChild(element);
        return element;
      };
      const coreHost = host('core');
      coreHost.appendChild(document.createElement('span')).textContent = 'Host content';
      const core = document.testCore.createEditorCore(coreHost, { value: 'abc' });
      document.testEditor = core;
      const changes = [];
      document.testChanges = changes;
      core.on('sourcechange', (source) => {
        changes.push(source);
        // Simulate a controlled UI reflecting a sourcechange through v-model.
        if (core.isReady()) core.render(source);
      });
      document.testLegacy.registerFormula({
        command: 'qlxssguard',
        operandCount: 1,
        layout([operand], { expression }) {
          operand.translate(0, 0);
          expression.updateBoxSize();
        },
        toolbar: { label: '<img src=x onerror=window.__toolbarXss=1>' },
      });
      const factory = document.testLegacy.EditorFactory.create(host('legacy'));
      document.testFactory = factory;
      await Promise.all([core.whenReady, factory.whenReady]);
      return {
        source: core.getSource(),
        legacy: factory.editor.getSource(),
        toolbar: coreHost.querySelectorAll('.kf-editor-toolbar').length,
        legacyToolbar: document.getElementById('legacy').querySelectorAll('.kf-editor-toolbar')
          .length,
      };
    });
    assert.deepEqual(initial, {
      source: 'abc',
      legacy: '\\placeholder',
      toolbar: 0,
      legacyToolbar: 1,
    });
    await page.evaluate(() => {
      const editor = document.testEditor;
      editor.focus();
      editor.execute('selectAll');
    });
    await page.keyboard.insertText('x');
    assert.equal(await page.evaluate(() => document.testEditor.getSource()), 'x');
    assert.equal(await page.evaluate(() => document.testEditor.getState().canUndo), true);
    await page.evaluate(() => document.testEditor.execute('undo'));
    assert.equal(await page.evaluate(() => document.testEditor.getSource()), 'abc');
    await page.evaluate(() => document.testEditor.execute('redo'));
    assert.equal(await page.evaluate(() => document.testEditor.getSource()), 'x');
    await page.keyboard.press('Control+a');
    await page.keyboard.insertText('q');
    assert.equal(await page.evaluate(() => document.testEditor.getSource()), 'q');
    const sourceChanges = await page.evaluate(() => document.testChanges.slice());
    assert.deepEqual(sourceChanges, ['abc', 'x', 'abc', 'x', 'q']);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Backspace');
    assert.ok((await page.evaluate(() => document.testEditor.getSource())).includes('placeholder'));
    await page.evaluate(() => document.testEditor.execute('undo'));
    assert.equal(await page.evaluate(() => document.testEditor.getSource()), 'q');
    const regressions = await page.evaluate(() => {
      const editor = document.testEditor;
      editor.render('\\frac{a}{b}+\\sqrt{x}');
      editor.execute('selectAll');
      editor.insert('z');
      const inserted = editor.getSource();
      editor.execute('undo');
      const fraction = editor.getSource();
      editor.render('\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}');
      editor.focus();
      const first = editor.requestService('syntax.get.objtree').parsedTree.operand[0];
      editor.requestService('syntax.update.record.cursor', first.operand[0].attr.id, 0);
      editor.execute('grid.edit', 'row.insert');
      const grid = editor.getSource();
      editor.execute('undo');
      const originalGrid = editor.getSource();
      editor.render('abc');
      let invalid;
      try {
        editor.render('\\frac{');
      } catch (error) {
        invalid = error.name;
      }
      const afterInvalid = editor.getSource();
      document.testFactory.editor.render('legacy');
      return {
        inserted,
        fraction,
        grid,
        originalGrid,
        invalid,
        afterInvalid,
        legacy: document.testFactory.editor.getSource(),
      };
    });
    assert.equal(regressions.inserted, 'z');
    assert.match(regressions.fraction, /\\frac/);
    assert.equal(regressions.grid.split('&').length, 4);
    assert.equal(regressions.originalGrid, '\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}');
    assert.equal(regressions.invalid, 'SyntaxError');
    assert.equal(regressions.afterInvalid, 'abc');
    assert.equal(regressions.legacy, 'legacy');
    const formulaExtensions = await page.evaluate(() => {
      const editor = document.testEditor;
      const host = document.getElementById('core');
      return [
        '\\binom{n}{k}',
        '\\prod_{i=1}^{n}i',
        '\\boldsymbol{x}',
        '\\ce{CH3CH2CH2Br + NaOH -> CH3CH2CH2OH + NaBr}',
        '\\ce{A + B \\xrightarrow[\\Delta]{H2O} C}',
        '\\ce{CH3COOH \\underset{\\lower{7mu}{\\Delta}}{\\overset{\\text{heat}}{\\longrightleftharpoons}} CH3COOCH3}',
        '\\pu{6.022e23 mol^{-1}}',
        '\\begin{align}a&=b\\\\c&=d\\end{align}',
      ].map((source) => {
        const result = editor.execute('inspect.latex', source);
        editor.render(source);
        return {
          supported: result.supported,
          shapes: host.querySelectorAll('svg path, svg rect, svg text').length,
        };
      });
    });
    assert.equal(formulaExtensions.length, 8);
    assert.ok(formulaExtensions.every((result) => result.supported && result.shapes > 0));
    const toolbar = await page.evaluate(() => {
      const editor = document.testFactory.editor;
      const host = document.getElementById('legacy');
      const down = (element, button = 0) => {
        if (!element) throw new Error('Missing toolbar item');
        element.dispatchEvent(
          new MouseEvent('mousedown', { bubbles: true, cancelable: true, button }),
        );
      };
      const prepare = () => {
        editor.render('');
        editor.focus();
        editor.execute('selectAll');
      };
      prepare();
      const area = host.querySelector('.kf-editor-ui-area');
      const symbol = area.querySelector('.kf-editor-ui-area-item-img');
      down(symbol, 2);
      const afterRightClick = editor.getSource();
      down(symbol);
      const insertedSymbol = editor.getSource();
      editor.execute('undo');
      const afterUndo = editor.getSource();
      down(area.querySelector('.kf-editor-ui-area-button'));
      down(area.querySelector('.kf-editor-ui-button-label'));
      const category = area.querySelector('[data-index="1"]');
      down(category.querySelector('.kf-editor-ui-list-item-icon'));
      const categorySelected = category.classList.contains('kf-editor-ui-list-item-select');
      const panelUpdated = area.querySelector('.kf-editor-ui-area-item').getAttribute('data-value');
      prepare();
      const fraction = [...host.querySelectorAll('.kf-editor-ui-box-item')].find((item) =>
        item.getAttribute('data-value').includes('frac'),
      );
      down(fraction.closest('.kf-editor-ui-button').querySelector('.kf-editor-ui-button-label'));
      down(fraction.querySelector('.kf-editor-ui-item-image'));
      const insertedFraction = editor.getSource();
      host.querySelector('input').blur();
      const beforeDisabled = editor.getSource();
      down(area.querySelector('.kf-editor-ui-area-item-img'));
      return {
        afterRightClick,
        insertedSymbol,
        afterUndo,
        categorySelected,
        panelUpdated,
        insertedFraction,
        disabled: editor.getSource() === beforeDisabled,
      };
    });
    assert.equal(toolbar.afterRightClick, toolbar.afterUndo);
    assert.notEqual(toolbar.insertedSymbol, toolbar.afterUndo);
    assert.equal(toolbar.categorySelected, true);
    assert.ok(toolbar.panelUpdated.includes('alpha'));
    assert.ok(toolbar.insertedFraction.includes('frac'));
    assert.equal(toolbar.disabled, true);
    const toolbarAccessibility = await page.evaluate(() => {
      const host = document.getElementById('legacy');
      const label = '<img src=x onerror=window.__toolbarXss=1>';
      const matching = [...host.querySelectorAll('.kf-editor-ui-box-group-title')].find(
        (element) => element.textContent === label,
      );
      const button = host.querySelector('.kf-editor-ui-button[role="button"]');
      return {
        safeLabel: !!matching && host.querySelectorAll('img').length === 0,
        noExecution: window.__toolbarXss !== 1,
        role: button?.getAttribute('role'),
        tabindex: button?.getAttribute('tabindex'),
        ariaDisabled: button?.getAttribute('aria-disabled'),
      };
    });
    assert.deepEqual(toolbarAccessibility, {
      safeLabel: true,
      noExecution: true,
      role: 'button',
      tabindex: '0',
      ariaDisabled: 'true',
    });
    const downloadPromise = page.waitForEvent('download');
    await page.evaluate(() => {
      const editor = document.testFactory.editor;
      editor.focus();
      editor.render('export');
    });
    await page.keyboard.press('Control+s');
    const download = await downloadPromise;
    const exportState = await page.evaluate(() => ({
      hostContent: document.querySelector('#core > span')?.textContent,
      svg: document.getElementById('legacy').querySelectorAll('svg').length,
    }));
    assert.equal(download.suggestedFilename(), 'formula.png');
    assert.equal(exportState.hostContent, 'Host content');
    assert.equal(exportState.svg, 1);
    const literal = await page.evaluate(() => {
      const editor = document.testEditor;
      const source = String.fromCharCode(92) + 'text{甲 乙}';
      editor.render(source);
      return {
        source: editor.getSource(),
        text: document.getElementById('core').querySelector('svg').textContent,
      };
    });
    assert.ok(literal.source.endsWith('text{甲 乙}'));
    assert.ok(literal.text.includes('甲 乙'));
    const empty = await page.evaluate(() => {
      const editor = document.testEditor;
      editor.render('');
      editor.focus();
      editor.insert('empty');
      return editor.getSource();
    });
    assert.equal(empty, 'empty');
    const lifecycle = await page.evaluate(async () => {
      const editor = document.testEditor;
      const oldInput = document.getElementById('core').querySelector('input');
      const before = document.testChanges.length;
      editor.destroy();
      editor.destroy();
      oldInput.dispatchEvent(new Event('input'));
      const factory = document.testFactory;
      factory.destroy();
      const pending = document.testCore.createEditorCore(document.getElementById('core'));
      pending.destroy();
      let cancellation;
      try {
        await pending.whenReady;
      } catch (error) {
        cancellation = error.name;
      }
      const fresh = document.testCore.createEditorCore(document.getElementById('core'), {
        value: 'fresh',
      });
      await fresh.whenReady;
      fresh.focus();
      fresh.execute('selectAll');
      fresh.insert('again');
      const remounted = fresh.getSource();
      fresh.destroy();
      return {
        cancellation,
        remounted,
        staleEvents: document.testChanges.length - before,
        svg: document.querySelectorAll('svg').length,
        input: document.querySelectorAll('input').length,
        hostContent: document.getElementById('core').textContent,
        legacyChildren: document.getElementById('legacy').children.length,
        documentListeners: [...document.testDocumentListeners.values()].reduce(
          (sum, handlers) => sum + handlers.size,
          0,
        ),
      };
    });
    assert.deepEqual(lifecycle, {
      cancellation: 'AbortError',
      remounted: 'again',
      staleEvents: 0,
      svg: 0,
      input: 0,
      hostContent: 'Host content',
      legacyChildren: 0,
      documentListeners: 0,
    });
    {
      const shared = await page.evaluate(async () => {
        document.testCore.registerFormula({
          command: 'coreextension',
          operandCount: 1,
          layout([operand], { expression }) {
            operand.translate(0, 0);
            expression.updateBoxSize();
          },
        });
        const factory = document.testLegacy.EditorFactory.create(
          document.getElementById('legacy'),
          { value: '\\coreextension{x}' },
        );
        await factory.whenReady;
        const source = factory.editor.getSource();
        factory.destroy();
        return source;
      });
      assert.match(shared, /\\coreextension/);
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS ' +
        format +
        ': editing, events, history, grids, toolbar, extensions, instance isolation, lifecycle',
    );
    await page.close();
  }
  for (const format of ['all.js', 'all.min.js']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(origin + '/fixture.html');
    for (const file of [
      'lib/kity.formula.min.js',
      'lib/kity-formula-render.all.min.js',
      'lib/kity-formula-parser.all.min.js',
      'kityformula-editor.core.' + format,
    ]) {
      await page.addScriptTag({ url: origin + '/' + file });
    }
    const result = await page.evaluate(async () => {
      const host = document.createElement('div');
      host.style.cssText = 'width:300px;height:200px;overflow:hidden';
      document.body.appendChild(host);
      const editor = window.KityFormulaEditorCore.createEditorCore(host, { value: 'abc' });
      await editor.whenReady;
      document.testEditor = editor;
      editor.focus();
      editor.execute('selectAll');
      const input = host.querySelector('input').getBoundingClientRect();
      return {
        inputHidden: input.right < 0,
        styles: document.querySelectorAll('link[rel="stylesheet"]').length,
        svg: host.querySelectorAll('svg').length,
      };
    });
    assert.deepEqual(result, { inputHidden: true, styles: 0, svg: 1 });
    await page.keyboard.insertText('standalone');
    assert.equal(await page.evaluate(() => document.testEditor.getSource()), 'standalone');
    await page.evaluate(() => document.testEditor.destroy());
    assert.deepEqual(errors, []);
    await page.close();
  }
  const failure = await browser.newPage();
  await failure.goto(origin + '/fixture.html');
  const failed = await failure.evaluate(async () => {
    const { createEditorCore } = await import('/kityformula-editor.core.js');
    document.fonts.load = () => {
      throw new Error('Simulated font initialization failure');
    };
    const host = document.createElement('div');
    document.body.appendChild(host);
    const editor = createEditorCore(host);
    let reported;
    editor.on('error', (error) => {
      reported = error.message;
    });
    try {
      await editor.whenReady;
    } catch (error) {
      const result = {
        reported: reported === error.message,
        ready: editor.isReady(),
        children: host.children.length,
      };
      editor.destroy();
      return result;
    }
    return null;
  });
  assert.deepEqual(failed, { reported: true, ready: false, children: 0 });
  await failure.close();

  const delayed = await browser.newPage();
  await delayed.goto(origin + '/fixture.html');
  await delayed.evaluate(async () => {
    const { createEditorCore } = await import('/kityformula-editor.core.js');
    document.testCore = { createEditorCore };
    let resolveFontRequest;
    document.testFontRequested = new Promise((resolve) => {
      resolveFontRequest = resolve;
    });
    let releaseFonts;
    document.testFontGate = new Promise((resolve) => {
      releaseFonts = resolve;
    });
    document.testReleaseFonts = releaseFonts;
    document.fonts.load = () => {
      resolveFontRequest();
      return document.testFontGate;
    };
    const host = document.createElement('div');
    host.style.cssText = 'width:300px;height:200px';
    document.body.appendChild(host);
    const editor = createEditorCore(host);
    document.testEditor = editor;
    document.testReadyEvents = 0;
    editor.ready(() => document.testReadyEvents++);
  });
  await Promise.race([
    delayed.evaluate(() => document.testFontRequested),
    delayed.waitForTimeout(5000).then(() => {
      throw new Error('Timed out waiting for document.fonts.load.');
    }),
  ]);
  const cancelled = await delayed.evaluate(async () => {
    document.testEditor.destroy();
    try {
      await document.testEditor.whenReady;
    } catch (error) {
      return error.name;
    }
  });
  assert.equal(cancelled, 'AbortError');
  await delayed.evaluate(() => document.testReleaseFonts());
  const afterCancellation = await delayed.evaluate(async () => {
    const host = document.testEditor.getContainer();
    const next = document.testCore.createEditorCore(host, { value: 'next' });
    await next.whenReady;
    const result = {
      svg: host.querySelectorAll('svg').length,
      callbacks: document.testReadyEvents,
      source: next.getSource(),
    };
    next.destroy();
    return result;
  });
  assert.deepEqual(afterCancellation, { svg: 1, callbacks: 0, source: 'next' });
  await delayed.close();
  console.log(
    'PASS standalone core without UI CSS, initialization failure and cancellation during font loading',
  );
  await checkVue(browser, origin);
  const demo = await browser.newPage();
  const errors = [];
  demo.on('pageerror', (error) => errors.push(error.message));
  await demo.goto(origin + '/examples/core.html');
  await demo.waitForFunction(() => !document.getElementById('lifecycle').disabled);
  await demo.click('[data-insert="sqrt"]');
  assert.match(await demo.locator('#source').inputValue(), /\\sqrt/);
  for (const [value, label] of [
    ['fraction', '分式与根式'],
    ['sum-integral', '求和与积分'],
    ['binomial-product', '组合数与乘积'],
    ['accents', '重音与粗体'],
    ['reaction', '化学反应式'],
    ['reaction-arrow', '带条件的反应箭头'],
    ['equilibrium', '可逆反应'],
    ['quantity', '科学计数与单位'],
    ['aligned', '多行等式对齐（aligned）'],
    ['align', '多行等式对齐（align）'],
    ['gather', '多行公式居中（gather）'],
    ['array', '增广矩阵（array）'],
    ['cases', '分段函数（cases）'],
  ]) {
    await demo.selectOption('#formula-example', value);
    await demo.click('#load-example');
    assert.equal(await demo.locator('#status').innerText(), '已载入示例：' + label + '。');
    assert.equal(await demo.locator('#canvas svg').count(), 1, value);
  }
  await demo.click('#lifecycle');
  assert.equal(await demo.locator('#canvas svg').count(), 0);
  await demo.click('#lifecycle');
  await demo.waitForFunction(() => !document.getElementById('lifecycle').disabled);
  assert.equal(await demo.locator('#canvas svg').count(), 1);
  assert.deepEqual(errors, []);
  await demo.goto(origin + '/');
  await demo.waitForFunction(() => document.getElementById('kfEditorContainer').editor?.isReady());
  await demo.keyboard.press('Control+a');
  await demo.keyboard.insertText('legacy');
  assert.equal(
    await demo.evaluate(() => document.getElementById('kfEditorContainer').editor.getSource()),
    'legacy',
  );
  assert.deepEqual(errors, []);
  console.log('PASS production core and legacy examples');
} finally {
  await browser?.close();
  await new Promise((done) => server.close(done));
}
