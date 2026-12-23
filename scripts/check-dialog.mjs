import assert from 'node:assert/strict';

async function checkPopover(page) {
  const popover = page.getByRole('tooltip', { name: '预设预览' });
  await popover.waitFor({ state: 'visible' });
  assert.equal(
    await popover.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return (
        bounds.left >= 11 &&
        bounds.right <= innerWidth - 11 &&
        bounds.top >= 11 &&
        bounds.bottom <= innerHeight - 11 &&
        getComputedStyle(element).position === 'fixed' &&
        getComputedStyle(element).pointerEvents === 'none'
      );
    }),
    true,
    'floating preview stays inside the viewport without blocking insertion',
  );
  return popover;
}

async function checkPanelAnchor(page, category) {
  const anchor = await page.locator('[data-category="' + category + '"]').boundingBox();
  const panel = await page.locator('.kfd-preset-panel').boundingBox();
  const viewportWidth = await page.evaluate(() => document.documentElement.clientWidth);
  assert.ok(
    Math.abs(panel.y - (anchor.y + anchor.height + 4)) < 1,
    'list opens directly below the hovered button',
  );
  assert.ok(
    Math.abs(panel.x - Math.max(12, Math.min(anchor.x, viewportWidth - panel.width - 12))) < 1,
    'list starts at the button and only shifts for the viewport edge',
  );
}

export async function checkDialog(page, format) {
  await page.evaluate(async (format) => {
    const api =
      format === 'esm' ? await import('/kityformula-editor.vue.js') : window.KityFormulaEditorVue;
    const { createApp, h, ref, shallowRef } = document.testVue;
    const source = ref('');
    const component = shallowRef(null);
    const selected = [];
    const host = document.createElement('div');
    host.style.width = '870px';
    document.body.appendChild(host);
    const app = createApp({
      setup: () => () =>
        h(api.FormulaDialogEditor, {
          ref: component,
          modelValue: source.value,
          'onUpdate:modelValue': (value) => (source.value = value),
          onPresetselect: (item) => selected.push(item.id),
          presets: [
            {
              id: 'custom',
              label: '业务模板',
              groups: [
                {
                  id: 'custom-group',
                  items: [
                    { id: 'custom-test', label: '测试模板', source: 'abc', keywords: ['custom'] },
                  ],
                },
              ],
            },
          ],
        }),
    });
    app.mount(host);
    document.testDialog = { app, source, component, selected };
  }, format);
  await page.addStyleTag({ url: '/kityformula-editor.vue.css' });
  const panel = page.locator('.kfd');
  await page.waitForFunction(() => document.testDialog.component.value.getEditor()?.isReady());
  assert.equal(await panel.locator('[data-category]').count(), 17);
  assert.equal(await panel.getByRole('searchbox').count(), 0);
  assert.equal(await page.getByRole('tooltip').count(), 0);
  assert.equal(await page.locator('.kfd-preset-panel').count(), 0);
  const canvasBeforeMenu = await panel.locator('.kfd-canvas-panel').boundingBox();
  await panel.locator('[data-category="fractions"]').hover();
  const list = page.locator('.kfd-preset-panel');
  await list.waitFor({ state: 'visible' });
  await checkPanelAnchor(page, 'fractions');
  assert.equal(await page.locator('[data-preset]').count(), 6);
  assert.equal(
    await list
      .locator('.kfd-preset-label')
      .first()
      .evaluate((element) => getComputedStyle(element).fontSize),
    '13px',
  );
  assert.deepEqual(await panel.locator('.kfd-canvas-panel').boundingBox(), canvasBeforeMenu);
  assert.equal(await page.evaluate(() => document.testDialog.source.value), '');
  const tabBounds = await panel.locator('[data-category="fractions"]').boundingBox();
  const menuBounds = await list.boundingBox();
  await page.mouse.move(tabBounds.x + tabBounds.width / 2, menuBounds.y - 4);
  await page.waitForTimeout(70);
  await list.locator('.kfd-library-heading').hover();
  await page.waitForTimeout(220);
  assert.equal(await list.count(), 1, 'pointer can cross the gap into the list');
  await page.mouse.move(0, 0);
  await list.waitFor({ state: 'detached' });
  await panel.locator('[data-category="custom"]').hover();
  assert.equal(await list.getAttribute('aria-label'), '业务模板预设');
  await checkPanelAnchor(page, 'custom');
  await panel.locator('.kfd-canvas-panel').hover({ position: { x: 5, y: 290 } });
  await list.waitFor({ state: 'detached' });
  await panel.locator('[data-category="fractions"]').click();
  await panel.getByRole('textbox', { name: 'LaTeX 源码' }).click();
  assert.equal(await list.count(), 0, 'outside click dismisses the floating list');
  assert.equal(
    await panel.locator('.kf-vue-editor-canvas').evaluate((element) => element.clientHeight),
    300,
  );
  assert.deepEqual(
    await page.evaluate(() => ({
      value: document.testDialog.source.value,
      draft: document.testDialog.component.value.getDraft(),
    })),
    { value: '', draft: '' },
  );
  await panel.getByRole('tab', { name: '最近使用' }).click();
  assert.equal(await page.locator('[data-preset]').count(), 0);
  await panel.locator('[data-category="presets"]').focus();
  await page.keyboard.press('Home');
  assert.equal(
    await panel.locator('[data-category="recent"]').getAttribute('aria-selected'),
    'true',
  );
  await page.keyboard.press('ArrowRight');
  assert.equal(
    await panel.locator('[data-category="presets"]').getAttribute('aria-selected'),
    'true',
  );
  await panel.locator('[data-category="fractions"]').click();
  assert.equal(await page.locator('[data-preset]').count(), 6);
  const fraction = page.locator('[data-preset="fractions-0-0"]');
  await panel.evaluate((element) => (element.parentElement.style.width = '470px'));
  await panel.locator('[data-category="fractions"]').click();
  await panel.locator('[data-category="fractions"]').focus();
  await page.keyboard.press('ArrowDown');
  assert.equal(await fraction.evaluate((element) => document.activeElement === element), true);
  await page.keyboard.press('ArrowDown');
  const rowBelow = page.locator('.kfd-preset:focus');
  const rowBelowId = await rowBelow.getAttribute('data-preset');
  assert.notEqual(rowBelowId, 'fractions-0-0');
  assert.ok((await rowBelow.boundingBox()).y > (await fraction.boundingBox()).y);
  await page.keyboard.press('ArrowRight');
  assert.notEqual(await page.locator('.kfd-preset:focus').getAttribute('data-preset'), rowBelowId);
  await page.keyboard.press('ArrowLeft');
  assert.equal(await page.locator('.kfd-preset:focus').getAttribute('data-preset'), rowBelowId);
  await page.keyboard.press('ArrowUp');
  assert.equal(await fraction.evaluate((element) => document.activeElement === element), true);
  await page.keyboard.press('End');
  assert.equal(
    await page
      .locator('[data-preset]')
      .nth(5)
      .evaluate((element) => document.activeElement === element),
    true,
  );
  await page.keyboard.press('Home');
  assert.equal(await fraction.evaluate((element) => document.activeElement === element), true);
  assert.equal(await page.locator('.kfd-preset[tabindex="0"]').count(), 1);
  const keyboardPreview = await checkPopover(page);
  assert.equal(
    await fraction.getAttribute('aria-describedby'),
    await keyboardPreview.getAttribute('id'),
  );
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('tooltip').count(), 0);
  assert.equal(await fraction.evaluate((element) => document.activeElement === element), true);
  const canvasBeforePreview = await panel.locator('.kfd-canvas-panel').boundingBox();
  await page.keyboard.press('Escape');
  assert.equal(await list.count(), 0);
  assert.equal(
    await panel
      .locator('[data-category="fractions"]')
      .evaluate((element) => document.activeElement === element),
    true,
  );
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  assert.equal(await list.count(), 0);
  assert.equal(
    await panel
      .locator('.kf-editor-input-box')
      .evaluate((element) => document.activeElement === element),
    true,
  );
  await panel.locator('[data-category="fractions"]').click();
  await fraction.hover();
  const hoverPreview = await checkPopover(page);
  assert.match(await hoverPreview.locator('code').textContent(), /frac/);
  assert.deepEqual(await panel.locator('.kfd-canvas-panel').boundingBox(), canvasBeforePreview);
  assert.equal(await page.evaluate(() => document.testDialog.source.value), '');
  assert.deepEqual(await page.evaluate(() => document.testDialog.selected), []);
  await fraction.click();
  await page.waitForFunction(() => document.testDialog.source.value.includes('\\frac'));
  assert.equal(await page.getByRole('tooltip').count(), 0);
  assert.deepEqual(await page.evaluate(() => document.testDialog.selected), ['fractions-0-0']);
  assert.equal(
    await page.evaluate(() => document.testDialog.component.value.getEditor().getState().focused),
    true,
  );
  await panel.getByRole('button', { name: '撤销', exact: true }).click();
  await page.waitForFunction(() => document.testDialog.source.value === '');
  await panel.getByRole('button', { name: '重做', exact: true }).click();
  await page.waitForFunction(() => document.testDialog.source.value.includes('\\frac'));
  await panel.locator('[data-category="recent"]').click();
  assert.equal(await page.locator('[data-preset]').count(), 1);
  await page.keyboard.press('Escape');
  await page.evaluate(() => document.testDialog.component.value.getEditor().execute('selectAll'));
  await panel.locator('[data-category="custom"]').click();
  assert.equal(await page.locator('[data-preset]').count(), 1);
  await page.locator('[data-preset="custom-test"]').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.testDialog.source.value === 'abc');
  await page.evaluate(() => document.testDialog.component.value.getEditor().execute('selectAll'));
  const selectionCount = await page.evaluate(() => document.testDialog.selected.length);
  await panel.locator('[data-category="custom"]').click();
  await page.locator('[data-preset="custom-test"]').focus();
  await page.keyboard.press('Space');
  await page.waitForFunction(() => document.testDialog.source.value === 'abc');
  assert.equal(await page.evaluate(() => document.testDialog.selected.length), selectionCount + 1);
  const textarea = panel.getByRole('textbox', { name: 'LaTeX 源码' });
  await textarea.fill('unapplied');
  await textarea.hover();
  await panel.locator('[data-category="custom"]').hover();
  await page.locator('[data-preset="custom-test"]').hover();
  assert.equal(await textarea.inputValue(), 'unapplied');
  assert.equal(await page.evaluate(() => document.testDialog.source.value), 'abc');
  assert.equal(
    await page.evaluate(() => document.testDialog.component.value.getDraft()),
    'unapplied',
  );
  await panel.getByRole('button', { name: '应用', exact: true }).click();
  await page.waitForFunction(() => document.testDialog.source.value === 'unapplied');
  assert.equal(await page.evaluate(() => document.testDialog.component.value.applySource()), true);
  await textarea.fill('\\frac{');
  await panel.getByRole('button', { name: '应用', exact: true }).click();
  assert.equal(await panel.locator('.kfd-message.is-error').count(), 1);
  assert.equal(await page.evaluate(() => document.testDialog.source.value), 'unapplied');
  assert.equal(await textarea.inputValue(), '\\frac{');
  assert.equal(await page.evaluate(() => document.testDialog.component.value.applySource()), false);
  await textarea.fill('');
  await panel.getByRole('button', { name: '应用', exact: true }).click();
  await page.waitForFunction(() => document.testDialog.source.value === '');
  assert.equal(await panel.locator('.kfd-message.is-error').count(), 0);
  await panel.locator('[data-category="recent"]').click();
  assert.equal(await page.locator('[data-preset]').count(), 2);
  await page.locator('[data-preset="custom-test"]').click();
  await page.waitForFunction(() => document.testDialog.source.value === 'abc');
  await panel.locator('[data-category="recent"]').click();
  assert.equal(await page.locator('[data-preset]').count(), 2, 'recent presets are deduplicated');
  await page.locator('[data-preset="custom-test"]').hover();
  await checkPopover(page);
  await page.evaluate(() => document.testDialog.app.unmount());
  assert.equal(await page.locator('.kfd').count(), 0);
  assert.equal(await page.getByRole('tooltip').count(), 0);
  await checkControlledDialog(page, format);
  console.log(
    'PASS compact ' +
      format +
      ': category/card keys, floating preview, direct insert, recent, history and draft',
  );
}

async function checkControlledDialog(page, format) {
  await page.evaluate(async (format) => {
    const api =
      format === 'esm' ? await import('/kityformula-editor.vue.js') : window.KityFormulaEditorVue;
    const { createApp, h, ref, shallowRef } = document.testVue;
    const source = ref('\\frac {a} {b}');
    const disabled = ref(false);
    const component = shallowRef(null);
    const updates = [];
    const requests = [];
    const errors = [];
    const host = document.createElement('div');
    host.style.width = '600px';
    document.body.appendChild(host);
    const app = createApp({
      setup: () => () =>
        h(api.FormulaDialogEditor, {
          ref: component,
          modelValue: source.value,
          disabled: disabled.value,
          historyMode: 'external',
          showToolbar: false,
          showSource: false,
          showMessage: false,
          includeBuiltins: false,
          presets: [
            {
              id: 'host',
              label: '宿主',
              groups: [{ id: 'host-group', items: [{ id: 'host-x', label: 'X', source: 'x' }] }],
            },
          ],
          'onUpdate:modelValue': (value) => {
            updates.push(value);
            source.value = value;
          },
          onHistoryrequest: (command) => requests.push(command),
          onError: (error) => errors.push(error.message),
        }),
    });
    app.mount(host);
    document.controlledDialog = { app, source, disabled, component, updates, requests, errors };
  }, format);
  const panel = page.locator('.kfd');
  await page.waitForFunction(() =>
    document.controlledDialog.component.value.getEditor()?.isReady(),
  );
  assert.equal(await panel.locator('.kfd-toolbar, .kfd-source, .kfd-message').count(), 0);
  assert.equal(await page.evaluate(() => document.controlledDialog.source.value), '\\frac {a} {b}');
  assert.deepEqual(await page.evaluate(() => document.controlledDialog.updates), []);
  assert.equal(
    await page.evaluate(() => document.controlledDialog.component.value.applySource()),
    true,
  );
  assert.equal(
    await page.evaluate(() => document.controlledDialog.component.value.getDraft()),
    '\\frac {a} {b}',
  );
  assert.deepEqual(await page.evaluate(() => document.controlledDialog.updates), []);
  await page.evaluate(() => document.controlledDialog.component.value.execute('selectAll'));
  await panel.locator('[data-category="host"]').click();
  await page.locator('[data-preset="host-x"]').click();
  await page.waitForFunction(() => document.controlledDialog.source.value === 'x');
  for (const key of ['Control+z', 'Control+y', 'Control+Shift+z', 'Meta+z', 'Meta+Shift+z']) {
    await page.keyboard.press(key);
  }
  await page.evaluate(() => document.controlledDialog.component.value.execute('undo'));
  assert.deepEqual(await page.evaluate(() => document.controlledDialog.requests), [
    'undo',
    'redo',
    'redo',
    'undo',
    'redo',
    'undo',
  ]);
  assert.equal(
    await page.evaluate(() => document.controlledDialog.source.value),
    'x',
    'external shortcuts never execute core history',
  );
  await page.evaluate(() => (document.controlledDialog.source.value = 'parent'));
  await page.waitForFunction(
    () => document.controlledDialog.component.value.getEditor().getSource() === 'parent',
  );
  await panel.locator('.kf-editor-input-box').focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(
    await page.evaluate(() => document.controlledDialog.component.value.getState().focused),
    true,
  );
  assert.deepEqual(
    await page.evaluate(() => document.controlledDialog.updates),
    ['x'],
    'parent render does not record another draft',
  );
  await page.evaluate(() => (document.controlledDialog.source.value = '\\frac{'));
  await page.waitForFunction(() => document.controlledDialog.errors.length === 1);
  assert.equal(await page.evaluate(() => document.controlledDialog.source.value), '\\frac{');
  assert.equal(
    await page.evaluate(() => document.controlledDialog.component.value.getEditor().getSource()),
    'parent',
  );
  await page.evaluate(() => (document.controlledDialog.source.value = 'valid'));
  await page.waitForFunction(
    () => document.controlledDialog.component.value.getEditor().getSource() === 'valid',
  );
  assert.equal(
    await page.evaluate(() => document.controlledDialog.component.value.applySource()),
    true,
  );
  await page.evaluate(() => (document.controlledDialog.disabled.value = true));
  assert.equal(await panel.locator('.kf-editor-input-box').isDisabled(), true);
  assert.equal(await panel.locator('[data-category="host"]').isDisabled(), true);
  assert.equal(await page.locator('.kfd-preset-panel').count(), 0);
  await page.evaluate(() => {
    const component = document.controlledDialog.component.value;
    component.insertPreset({ id: 'blocked', source: 'blocked' });
    component.execute('undo');
  });
  assert.equal(
    await page.evaluate(() => document.controlledDialog.component.value.applySource()),
    false,
  );
  assert.equal(await page.evaluate(() => document.controlledDialog.source.value), 'valid');
  assert.equal(await page.evaluate(() => document.controlledDialog.requests.length), 6);
  await page.evaluate(() => (document.controlledDialog.disabled.value = false));
  assert.equal(await panel.locator('.kf-editor-input-box').isEnabled(), true);
  await panel.locator('[data-category="host"]').click();
  await page.locator('[data-preset="host-x"]').click();
  assert.equal(await page.evaluate(() => document.controlledDialog.updates.length), 2);
  await page.evaluate(() => document.controlledDialog.app.unmount());
  console.log(
    'PASS controlled compact ' +
      format +
      ': host history, render isolation, invalid drafts, disabled and recovery',
  );
}

export async function checkDialogDemo(browser, origin) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(origin + '/examples/vue-dialog.html');
  const dialog = page.getByRole('dialog');
  await page.waitForFunction(() =>
    document.querySelector('.kfd .kf-vue-editor[aria-busy="false"]'),
  );
  const initial = await page.locator('.dialog-demo-preview code').textContent();
  const layout = await dialog.evaluate((element) => {
    const library = element.querySelector('.kfd-library').getBoundingClientRect();
    const canvas = element.querySelector('.kfd-canvas-panel').getBoundingClientRect();
    const source = element.querySelector('.dialog-demo-source').getBoundingClientRect();
    return {
      stacked: library.bottom <= canvas.top && canvas.bottom <= source.top,
      tabSize: parseFloat(
        getComputedStyle(element.querySelector('.kfd-categories button')).fontSize,
      ),
      canvasHeight: element.querySelector('.kf-vue-editor-canvas').clientHeight,
    };
  });
  assert.deepEqual(layout, { stacked: true, tabSize: 14, canvasHeight: 300 });
  assert.equal(await dialog.getByRole('searchbox').count(), 0);
  assert.equal(await dialog.locator('.kfd-toolbar, .kfd-source, .kfd-message').count(), 0);
  const undo = dialog.getByRole('button', { name: '撤销', exact: true });
  const redo = dialog.getByRole('button', { name: '重做', exact: true });
  assert.equal(await undo.isEnabled(), false);
  assert.equal(await redo.isEnabled(), false);
  await dialog.locator('[data-category="presets"]').hover();
  await checkPanelAnchor(page, 'presets');
  const buttonBounds = await dialog.locator('[data-category="presets"]').boundingBox();
  await page.mouse.move(
    buttonBounds.x + buttonBounds.width / 2,
    buttonBounds.y + buttonBounds.height + 12,
    { steps: 10 },
  );
  assert.equal(
    await page.locator('.kfd-preset-panel').getAttribute('aria-label'),
    '预设预设',
    'moving down from a wrapped category never crosses another category',
  );
  await dialog.getByRole('heading', { name: '编辑公式', exact: true }).hover();
  await page.locator('.kfd-preset-panel').waitFor({ state: 'detached' });
  await dialog.locator('[data-category="presets"]').click();
  const accentPreset = page.locator('[data-preset="accents-overrightarrow"]');
  await accentPreset.scrollIntoViewIfNeeded();
  await accentPreset.hover();
  assert.equal(await dialog.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue(), initial);
  await page.waitForFunction(() => document.querySelector('.kfd-preset-popover svg'));
  await checkPopover(page);
  assert.equal(await dialog.getByRole('tooltip').count(), 0, 'preview escapes modal overflow');
  await dialog.getByRole('heading', { name: '编辑公式', exact: true }).hover();
  assert.equal(await page.getByRole('tooltip').count(), 0);
  await dialog.locator('[data-category="presets"]').hover();
  await dialog.locator('[data-category="presets"]').focus();
  await accentPreset.scrollIntoViewIfNeeded();
  await accentPreset.hover();
  await checkPopover(page);
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('tooltip').count(), 0);
  assert.equal(await dialog.count(), 1);
  await accentPreset.scrollIntoViewIfNeeded();
  await accentPreset.focus();
  await checkPopover(page);
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('tooltip').count(), 0);
  assert.equal(await dialog.count(), 1, 'Escape dismisses the preview before the modal');
  await page.locator('[data-preset="accents-overrightarrow"]').click();
  assert.match(
    await dialog.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue(),
    /overrightarrow/,
  );
  await undo.click();
  assert.equal(await dialog.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue(), initial);
  await redo.click();
  const inserted = await dialog.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue();
  assert.match(inserted, /overrightarrow/);
  await dialog.locator('.kf-editor-input-box').focus();
  await page.keyboard.press('Control+z');
  assert.equal(await dialog.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue(), initial);
  await page.keyboard.press('Control+Shift+z');
  assert.equal(await dialog.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue(), inserted);
  assert.equal(initial, '\\frac{a}{b}+\\sqrt{x}');
  const source = dialog.getByRole('textbox', { name: 'LaTeX 源码' });
  await source.fill('discard');
  await page.keyboard.press('Control+z');
  assert.equal(await source.inputValue(), inserted);
  await source.fill('\\frac{');
  await page.waitForFunction(() => document.querySelector('.dialog-demo-status'));
  assert.equal(await source.inputValue(), '\\frac{');
  await undo.click();
  assert.equal(await source.inputValue(), inserted);
  await dialog.getByRole('button', { name: '取消', exact: true }).click();
  assert.equal(await page.locator('.dialog-demo-preview code').textContent(), initial);
  assert.equal(await page.locator('.kfd').count(), 0);
  await page.getByRole('button', { name: '编辑公式', exact: true }).click();
  await page.waitForFunction(() =>
    document.querySelector('.kfd .kf-vue-editor[aria-busy="false"]'),
  );
  assert.equal(await source.inputValue(), initial);
  await source.fill('confirmed');
  await dialog.getByRole('button', { name: '确定', exact: true }).click();
  assert.equal(await page.locator('.dialog-demo-preview code').textContent(), 'confirmed');
  await page.getByRole('button', { name: '编辑公式', exact: true }).click();
  await page.waitForFunction(() =>
    document.querySelector('.kfd .kf-vue-editor[aria-busy="false"]'),
  );
  assert.equal(await source.inputValue(), 'confirmed');
  await source.fill('');
  assert.equal(await dialog.getByRole('button', { name: '确定', exact: true }).isEnabled(), false);
  await dialog.locator('[data-category="presets"]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  const activeCategoryVisible = () =>
    page.waitForFunction(() => {
      const container = document.querySelector('.kfd-categories').getBoundingClientRect();
      const tab = document
        .querySelector('.kfd-categories [aria-selected="true"]')
        .getBoundingClientRect();
      return tab.left >= container.left - 1 && tab.right <= container.right + 1;
    });
  await activeCategoryVisible();
  assert.equal(
    await dialog.locator('[data-category="presets"]').getAttribute('aria-selected'),
    'true',
  );
  await dialog.locator('[data-category="presets"]').focus();
  await page.keyboard.press('End');
  await activeCategoryVisible();
  await page.keyboard.press('Home');
  await activeCategoryVisible();
  await dialog.locator('[data-category="fractions"]').evaluate((element) => element.click());
  await activeCategoryVisible();
  assert.equal(
    await dialog.locator('[data-category="fractions"]').getAttribute('aria-selected'),
    'true',
  );
  const mobilePreset = page.locator('[data-preset="fractions-0-0"]');
  await mobilePreset.hover();
  await checkPopover(page);
  await page.setViewportSize({ width: 420, height: 844 });
  await page.getByRole('tooltip').waitFor({ state: 'detached' });
  await dialog.locator('[data-category="fractions"]').click();
  await mobilePreset.focus();
  await checkPopover(page);
  await dialog.locator('[data-category="basic"]').click();
  await page.locator('[data-preset]').first().focus();
  await checkPopover(page);
  await page
    .locator('.kfd-preset-scroll')
    .evaluate((element) => (element.scrollTop = element.scrollHeight));
  await page.waitForFunction(() => !document.querySelector('.kfd-preset-popover'));
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  assert.equal(
    await dialog.evaluate((element) => element.scrollWidth > element.clientWidth),
    false,
  );
  await page.setViewportSize({ width: 390, height: 540 });
  const footer = await dialog.getByRole('button', { name: '确定', exact: true }).boundingBox();
  assert.ok(
    footer.y >= 0 && footer.y + footer.height <= 540,
    'confirmation stays visible on a short screen',
  );
  assert.deepEqual(errors, []);
  await page.close();
  const formulaPage = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const formulaErrors = [];
  formulaPage.on('pageerror', (error) => formulaErrors.push(error.message));
  await formulaPage.goto(origin + '/examples/vue-dialog.html');
  const formulaDialog = formulaPage.getByRole('dialog');
  await formulaPage.waitForFunction(() =>
    document.querySelector('.kfd .kf-vue-editor[aria-busy="false"]'),
  );
  const formulaSource = formulaDialog.getByRole('textbox', { name: 'LaTeX 源码' });
  await formulaDialog.locator('[data-category="presets"]').click();
  const presetGroups = formulaPage.locator('.kfd-preset-group');
  const groupLabels = await presetGroups.evaluateAll((groups) =>
    groups.map((group) => group.getAttribute('aria-label')),
  );
  assert.deepEqual(groupLabels.slice(-8), [
    '矩阵与方程组',
    '重音与向量',
    '极限与导数',
    '概率与统计',
    '数列与求和',
    '组合与连乘',
    '解析几何',
    '化学与单位',
  ]);
  const matrixGroup = presetGroups.filter({
    has: formulaPage.getByRole('button', { name: '矩阵与方程组' }),
  });
  const matrixToggle = matrixGroup.locator('.kfd-preset-group-toggle');
  const matrixGrid = matrixGroup.locator('.kfd-preset-grid');
  assert.equal(await matrixToggle.getAttribute('aria-expanded'), 'true');
  await matrixToggle.click();
  assert.equal(await matrixToggle.getAttribute('aria-expanded'), 'false');
  assert.equal(await matrixGrid.isVisible(), false);
  await matrixToggle.click();
  assert.equal(await matrixGrid.isVisible(), true);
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
    await formulaSource.fill('');
    await formulaDialog.locator('[data-category="' + category + '"]').click();
    await formulaPage.locator('[data-preset="' + id + '"]').click();
    assert.ok((await formulaSource.inputValue()).includes(source), id);
    assert.equal(await formulaDialog.locator('.kf-vue-editor-canvas svg').count(), 1, id);
  }
  assert.deepEqual(formulaErrors, []);
  await formulaPage.close();
  const touchPage = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await touchPage.goto(origin + '/examples/vue-dialog.html');
  await touchPage.waitForFunction(() =>
    document.querySelector('.kfd .kf-vue-editor[aria-busy="false"]'),
  );
  await touchPage.locator('[data-category="presets"]').tap();
  await touchPage.locator('[data-preset="accents-overrightarrow"]').tap();
  assert.match(
    await touchPage.getByRole('textbox', { name: 'LaTeX 源码' }).inputValue(),
    /overrightarrow/,
  );
  assert.equal(await touchPage.getByRole('tooltip').count(), 0);
  await touchPage.close();
  console.log(
    'PASS compact modal demo: floating preview, cancel isolation, raw draft confirmation, reopen, mobile and touch',
  );
}
