import assert from 'node:assert/strict';
import { checkWorkspace } from './check-workspace.mjs';
import { checkDialog, checkDialogDemo } from './check-dialog.mjs';

async function mountFixture(page, origin, format = 'esm') {
  await page.goto(origin + '/fixture.html');
  if (format === 'esm') {
    await page.evaluate(async () => {
      document.testVue = await import('vue');
      document.testVueComponent = (await import('/kityformula-editor.vue.js')).KityFormulaEditor;
    });
  } else {
    for (const file of [
      'test-vue.global.js',
      'lib/kity.formula.min.js',
      'lib/kity-formula-render.all.min.js',
      'lib/kity-formula-parser.all.min.js',
      'kityformula-editor.vue.' + format,
    ]) {
      await page.addScriptTag({ url: origin + '/' + file });
    }
    await page.evaluate(() => {
      document.testVue = window.Vue;
      document.testVueComponent = window.KityFormulaEditorVue.KityFormulaEditor;
    });
  }
  await page.evaluate(() => {
    const { createApp, ref, shallowRef, h } = document.testVue;
    const source = ref('abc');
    const visible = ref(true);
    const height = ref(240);
    const component = shallowRef(null);
    const secondary = shallowRef(null);
    const events = { source: [], ready: 0, destroy: 0, error: [], focus: [] };
    const host = document.createElement('div');
    host.style.width = '700px';
    document.body.appendChild(host);
    const app = createApp({
      setup: () => () =>
        h('div', [
          visible.value
            ? h(
                document.testVueComponent,
                {
                  ref: component,
                  id: 'vue-primary',
                  modelValue: source.value,
                  height: height.value,
                  'onUpdate:modelValue': (value) => (source.value = value),
                  onSourcechange: (value) => events.source.push(value),
                  onReady: () => events.ready++,
                  onDestroy: () => events.destroy++,
                  onError: (error) => events.error.push(error.message),
                  onFocuschange: (focused) => events.focus.push(focused),
                },
                {
                  toolbar: ({ state, execute, insert }) =>
                    h('div', { onMousedown: (event) => event.preventDefault() }, [
                      h(
                        'button',
                        {
                          id: 'vue-undo',
                          disabled: !state.canUndo,
                          onClick: () => execute('undo'),
                        },
                        'Undo',
                      ),
                      h(
                        'button',
                        {
                          id: 'vue-redo',
                          disabled: !state.canRedo,
                          onClick: () => execute('redo'),
                        },
                        'Redo',
                      ),
                      h(
                        'button',
                        { id: 'vue-insert', disabled: !state.ready, onClick: () => insert('z') },
                        'Insert',
                      ),
                    ]),
                  footer: ({ state }) => h('span', { id: 'vue-state' }, String(state.ready)),
                },
              )
            : null,
          h(document.testVueComponent, {
            ref: secondary,
            id: 'vue-secondary',
            modelValue: 'second',
          }),
        ]),
    });
    document.testVueCase = { source, visible, height, component, secondary, events, app, host };
    app.mount(host);
  });
}

export async function checkVue(browser, origin) {
  for (const format of ['esm', 'all.js', 'all.min.js']) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await mountFixture(page, origin, format);
    await page.waitForFunction(() => document.testVueCase.events.ready === 1);
    assert.equal(await page.locator('#vue-primary svg').count(), 1);
    assert.equal(await page.locator('#vue-state').textContent(), 'true');
    assert.deepEqual(await page.evaluate(() => document.testVueCase.events.source), ['abc']);
    await page.evaluate(() => {
      document.testVueCase.host.style.width = '360px';
      document.testVueCase.height.value = 300;
    });
    await page.waitForFunction(() => {
      const svg = document.querySelector('#vue-primary svg');
      return svg.viewBox.baseVal.width === 360 && svg.viewBox.baseVal.height === 300;
    });
    assert.equal(
      await page.evaluate(
        () => Math.abs(document.querySelector('#vue-primary svg').getScreenCTM().a - 1) < 0.01,
      ),
      true,
      'resizing the host must preserve the formula scale',
    );
    await page.evaluate(() => {
      const editor = document.testVueCase.component.value;
      editor.focus();
      editor.execute('selectAll');
    });
    await page.keyboard.insertText('x');
    await page.waitForFunction(() => document.testVueCase.source.value === 'x');
    assert.equal(await page.locator('#vue-undo').isEnabled(), true);
    await page.click('#vue-undo');
    await page.waitForFunction(() => document.testVueCase.source.value === 'abc');
    await page.click('#vue-redo');
    await page.waitForFunction(() => document.testVueCase.source.value === 'x');
    assert.deepEqual(await page.evaluate(() => document.testVueCase.events.source), [
      'abc',
      'x',
      'abc',
      'x',
    ]);
    await page.evaluate(() => {
      document.testVueCase.source.value = '\\frac{a}{b}';
    });
    await page.waitForFunction(
      () => document.testVueCase.component.value.getSource() === '\\frac{a}{b}',
    );
    assert.equal(await page.locator('#vue-undo').isEnabled(), false);
    await page.evaluate(() => document.testVueCase.component.value.execute('selectAll'));
    await page.click('#vue-insert');
    await page.waitForFunction(() => document.testVueCase.source.value === 'z');
    await page.click('#vue-undo');
    assert.equal(await page.evaluate(() => document.testVueCase.source.value), '\\frac{a}{b}');
    const isolation = await page.evaluate(() => ({
      source: document.testVueCase.secondary.value.getSource(),
      history: document.testVueCase.secondary.value.getState().canUndo,
      focused: document.testVueCase.events.focus.includes(true),
    }));
    assert.deepEqual(isolation, { source: 'second', history: false, focused: true });
    await page.evaluate(() => {
      document.testVueCase.source.value = '\\frac{';
    });
    await page.waitForFunction(() => document.testVueCase.events.error.length === 1);
    assert.equal(
      await page.evaluate(() => document.testVueCase.component.value.getSource()),
      '\\frac{a}{b}',
    );
    await page.evaluate(() => {
      document.testVueCase.source.value = '';
    });
    await page.waitForFunction(() => document.testVueCase.source.value === '\\placeholder');
    await page.evaluate(() => {
      document.testVueCase.source.value = '';
    });
    await page.waitForFunction(() => document.testVueCase.source.value === '\\placeholder');
    assert.equal(
      await page.evaluate(
        () =>
          document.testVueCase.events.source.filter((source) => source === '\\placeholder').length,
      ),
      1,
    );
    await page.evaluate(() => {
      const test = document.testVueCase;
      document.testOldEditor = test.component.value.getEditor();
      document.testOldCanvas = test.component.value.getEditor().getContainer();
      test.visible.value = false;
    });
    await page.waitForFunction(() => document.testVueCase.events.destroy === 1);
    assert.deepEqual(
      await page.evaluate(() => ({
        destroyed: document.testOldEditor.destroyed,
        nodes: document.testOldCanvas.children.length,
        mounted: document.testVueCase.component.value !== null,
      })),
      { destroyed: true, nodes: 0, mounted: false },
    );
    await page.evaluate(() => {
      document.testVueCase.visible.value = true;
    });
    await page.waitForFunction(() => document.testVueCase.events.ready === 2);
    assert.equal(await page.locator('#vue-primary svg').count(), 1);
    await page.evaluate(() => document.testVueCase.app.unmount());
    assert.equal(await page.locator('.kf-vue-editor').count(), 0);
    await checkWorkspace(page, format);
    await checkDialog(page, format);
    assert.deepEqual(errors, []);
    await page.close();
    console.log(
      'PASS Vue ' + format + ': v-model, slots, history, validation, isolation and remount',
    );
  }

  const delayed = await browser.newPage();
  const errors = [];
  delayed.on('pageerror', (error) => errors.push(error.message));
  let releaseFonts;
  const fontGate = new Promise((resolve) => {
    releaseFonts = resolve;
  });
  await delayed.route('**/*.woff', async (route) => {
    await fontGate;
    await route.continue();
  });
  await mountFixture(delayed, origin);
  await delayed.evaluate(async () => {
    document.testVueCase.source.value = 'newest';
    await document.testVue.nextTick();
  });
  releaseFonts();
  await delayed.waitForFunction(() => document.testVueCase.events.ready === 1);
  assert.equal(
    await delayed.evaluate(() => document.testVueCase.component.value.getSource()),
    'newest',
  );
  assert.deepEqual(await delayed.evaluate(() => document.testVueCase.events.source), ['newest']);
  assert.deepEqual(errors, []);
  await delayed.close();

  const cancelled = await browser.newPage();
  const cancellationErrors = [];
  cancelled.on('pageerror', (error) => cancellationErrors.push(error.message));
  let releaseCancelledFonts;
  const cancellationGate = new Promise((resolve) => {
    releaseCancelledFonts = resolve;
  });
  await cancelled.route('**/*.woff', async (route) => {
    await cancellationGate;
    await route.continue();
  });
  await mountFixture(cancelled, origin);
  const cancellation = await cancelled.evaluate(async () => {
    const editor = document.testVueCase.component.value.getEditor();
    document.testVueCase.app.unmount();
    try {
      await editor.whenReady;
    } catch (error) {
      return { name: error.name, events: document.testVueCase.events };
    }
    return null;
  });
  assert.equal(cancellation.name, 'AbortError');
  assert.equal(cancellation.events.ready, 0);
  assert.equal(cancellation.events.destroy, 1);
  assert.deepEqual(cancellation.events.error, []);
  releaseCancelledFonts();
  await cancelled.close();
  assert.deepEqual(cancellationErrors, []);

  const failed = await browser.newPage();
  await failed.addInitScript(() => {
    document.fonts.load = () => {
      throw new Error('Vue font failure');
    };
  });
  await mountFixture(failed, origin);
  await failed.waitForFunction(() => document.testVueCase.events.error.length === 1);
  assert.equal(await failed.locator('#vue-primary svg').count(), 0);
  assert.equal(await failed.locator('#vue-primary').getAttribute('aria-busy'), 'false');
  await failed.evaluate(() => document.testVueCase.app.unmount());
  await failed.close();

  const demo = await browser.newPage();
  await demo.goto(origin + '/examples/vue.html');
  await demo.waitForFunction(() =>
    document.querySelector('.kfw-live')?.textContent.includes('就绪'),
  );
  await demo.locator('[data-category="radicals"]').click();
  await demo.getByRole('button', { name: '全选', exact: true }).click();
  await demo.locator('[data-preset="radicals-0-0"]').click();
  assert.match(await demo.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue(), /\\sqrt/);
  await demo.locator('[data-category="presets"]').click();
  for (const [category, id, source] of [
    ['fractions', 'fractions-0-0', '\\frac'],
    ['radicals', 'radicals-0-0', '\\sqrt'],
    ['presets', 'sequences-natural-number-sum', '\\sum'],
    ['presets', 'limits-derivatives-definite-integral', '\\int'],
    ['presets', 'combinatorics-products-binomial-coefficient', '\\binom'],
    ['presets', 'combinatorics-products-factorial-product', '\\prod'],
    ['presets', 'accents-widehat', '\\widehat'],
    ['presets', 'showcase-reaction', '\\ce'],
    ['presets', 'showcase-reaction-arrow', '\\xrightarrow'],
    ['presets', 'showcase-equilibrium', '\\ceequilibrium'],
    ['presets', 'showcase-quantity', '\\pu'],
    ['presets', 'matrices-aligned', '\\begin{aligned}'],
    ['presets', 'matrices-align', '\\begin{align}'],
    ['presets', 'matrices-gather', '\\begin{gather}'],
    ['presets', 'matrices-array', '\\begin{array}'],
    ['presets', 'matrices-cases', '\\begin{cases}'],
  ]) {
    await demo.locator('[data-category="' + category + '"]').click();
    await demo.getByRole('button', { name: '全选', exact: true }).click();
    await demo.locator('[data-preset="' + id + '"]').click();
    const insertedSource = await demo.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue();
    assert.ok(insertedSource.includes(source), id + ': ' + insertedSource);
    assert.equal(await demo.locator('.kf-vue-editor-canvas svg').count(), 1, id);
  }
  await demo.getByRole('textbox', { name: 'LaTeX 源码' }).fill('demo');
  await demo.getByRole('button', { name: '应用源码' }).click();
  await demo.waitForFunction(() =>
    document.querySelector('.kf-vue-editor-canvas svg')?.textContent.includes('d'),
  );
  await demo.getByRole('button', { name: '卸载编辑器', exact: true }).click();
  assert.equal(await demo.locator('.kf-vue-editor-canvas').count(), 0);
  await demo.getByRole('button', { name: '重新挂载', exact: true }).click();
  await demo.waitForFunction(() =>
    document.querySelector('.kfw-live')?.textContent.includes('就绪'),
  );
  assert.equal(await demo.locator('.kf-vue-editor-canvas svg').count(), 1);
  await demo.close();
  console.log('PASS Vue initialization updates, cancellation, font errors and production example');
  await checkDialogDemo(browser, origin);
}
