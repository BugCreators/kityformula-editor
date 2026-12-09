import assert from 'node:assert/strict';

export async function checkWorkspace(page, format) {
  await page.addStyleTag({ url: '/kityformula-editor.vue.css' });
  const catalog = await page.evaluate(async (format) => {
    const api =
      format === 'esm' ? await import('/kityformula-editor.vue.js') : window.KityFormulaEditorVue;
    document.testWorkspaceApi = api;
    const { createApp, h, ref, shallowRef } = document.testVue;
    const source = ref('abc');
    const workspace = shallowRef(null);
    const presets = ref([
      {
        id: 'custom',
        label: '自定义模板',
        groups: [
          {
            id: 'custom-group',
            label: '测试',
            items: [
              { id: 'custom-energy', label: '质能方程', source: 'E=mc^2', keywords: ['energy'] },
            ],
          },
        ],
      },
    ]);
    const selected = [];
    const host = document.createElement('div');
    document.body.appendChild(host);
    const app = createApp({
      setup: () => () =>
        h(api.FormulaWorkspace, {
          ref: workspace,
          modelValue: source.value,
          presets: presets.value,
          'onUpdate:modelValue': (value) => (source.value = value),
          onPresetselect: (item) => selected.push(item.id),
        }),
    });
    app.mount(host);
    document.testWorkspace = { app, source, workspace, selected, presets };
    const categories = api.getPresetCategories();
    const all = categories.flatMap((c) => c.groups.flatMap((g) => g.items));
    return {
      count: all.length,
      categories: categories.length,
      unique: new Set(all.map((item) => item.id)).size,
    };
  }, format);
  assert.deepEqual(catalog, { count: 420, categories: 16, unique: 420 });
  if (format === 'esm') {
    const merging = await page.evaluate(() => {
      const api = document.testWorkspaceApi;
      const base = [
        {
          id: 'custom',
          label: 'Custom',
          groups: [{ id: 'group', items: [{ id: 'one', label: 'One', source: 'x' }] }],
        },
      ];
      const extension = [
        {
          id: 'custom',
          label: 'Custom',
          groups: [{ id: 'group', items: [{ id: 'two', label: 'Two', source: 'y' }] }],
        },
      ];
      const merged = api.mergePresetCategories(base, extension);
      const rejects = (callback) => {
        try {
          callback();
          return false;
        } catch {
          return true;
        }
      };
      return {
        items: merged[0].groups[0].items.map((item) => item.id),
        original: base[0].groups[0].items.length,
        duplicates: rejects(() => api.mergePresetCategories(base, base)),
        invalidSection: rejects(() => api.mergePresetCategories([{ ...base[0], section: 'typo' }])),
      };
    });
    assert.deepEqual(merging, {
      items: ['one', 'two'],
      original: 1,
      duplicates: true,
      invalidSection: true,
    });
  }
  await page.waitForFunction(() => document.testWorkspace.workspace.value.getEditor()?.isReady());
  assert.equal(await page.locator('[data-category]').count(), 17);
  if (format === 'esm') {
    const result = await page.evaluate(() => {
      const api = document.testWorkspaceApi;
      const editor = document.testWorkspace.workspace.value.getEditor();
      const errors = [];
      for (const category of api.getPresetCategories()) {
        for (const group of category.groups) {
          for (const item of group.items) {
            try {
              editor.render('x');
              editor.execute('selectAll');
              editor.insert(item.source);
            } catch (error) {
              errors.push(item.id + ': ' + error.message);
            }
          }
        }
      }
      editor.render('abc');
      return errors;
    });
    assert.deepEqual(result, [], 'every built-in preset inserts through the editing core');
  }
  await page.locator('[data-category="fractions"]').click();
  assert.equal(await page.locator('[data-preset]').count(), 6);
  await page.getByRole('button', { name: '全选', exact: true }).click();
  await page.locator('[data-preset="fractions-0-0"]').click();
  await page.waitForFunction(() => document.testWorkspace.source.value.includes('\\frac'));
  assert.equal(await page.getByRole('button', { name: '撤销', exact: true }).isEnabled(), true);
  await page.getByRole('button', { name: '撤销', exact: true }).click();
  await page.waitForFunction(() => document.testWorkspace.source.value === 'abc');
  await page.getByRole('button', { name: /最近使用/ }).click();
  assert.equal(await page.locator('[data-preset]').count(), 1);
  const search = page.getByRole('searchbox', { name: '搜索预设' });
  await search.fill('energy');
  assert.equal(await page.locator('[data-preset]').count(), 1);
  await page.getByRole('button', { name: '全选', exact: true }).click();
  await page.locator('[data-preset="custom-energy"]').click();
  await page.waitForFunction(() => document.testWorkspace.source.value === 'E=m{c}^{2}');
  await search.fill('no-such-formula-xyz');
  assert.equal(await page.getByText('没有找到匹配预设', { exact: true }).count(), 1);
  await page.getByRole('button', { name: '清除搜索', exact: true }).click();
  await page.evaluate(() => {
    const api = document.testWorkspaceApi;
    api.registerFormula({
      command: 'workspacetest',
      operandCount: 1,
      layout([operand], { expression }) {
        operand.translate(0, 0);
        expression.updateBoxSize();
      },
      toolbar: { label: '动态扩展' },
    });
    document.testWorkspace.workspace.value.refreshPresets();
  });
  await page.locator('[data-category="extensions"]').click();
  await page.locator('[data-preset="formula-workspacetest"]').waitFor();
  await page.waitForFunction(() =>
    document.querySelector('[data-preset="formula-workspacetest"] svg'),
  );
  await page.getByRole('button', { name: '全选', exact: true }).click();
  await page.locator('[data-preset="formula-workspacetest"]').click();
  await page.waitForFunction(() => document.testWorkspace.source.value.includes('\\workspacetest'));
  await page.locator('[data-category="matrices"]').click();
  await page.waitForFunction(() => document.querySelectorAll('.kfw-live-preview svg').length === 7);
  await page.getByRole('button', { name: '全选', exact: true }).click();
  await page.locator('[data-preset="matrices-pmatrix"]').click();
  await page.waitForFunction(() => document.testWorkspace.source.value.includes('pmatrix'));
  await page.getByRole('button', { name: '+ 行', exact: true }).click();
  assert.match(await page.getByRole('status').textContent(), /先将光标放入/);
  await page.locator('.kf-vue-editor-canvas [data-environment-cell]').first().click();
  await page.getByRole('button', { name: '+ 行', exact: true }).click();
  assert.match(await page.getByRole('status').textContent(), /矩阵已更新/);
  assert.equal(
    await page.evaluate(() => (document.testWorkspace.source.value.match(/\\\\/g) ?? []).length),
    2,
  );
  await page.getByRole('button', { name: '放大', exact: true }).click();
  assert.equal((await page.getByRole('button', { name: '重置缩放' }).textContent()).trim(), '110%');
  await page.getByRole('button', { name: '重置缩放' }).click();
  await page.getByRole('textbox', { name: 'LaTeX 源码', exact: true }).fill('updated');
  await page.getByRole('button', { name: '应用源码' }).click();
  await page.waitForFunction(() => document.testWorkspace.source.value === 'updated');
  await page.evaluate(() => document.testWorkspace.app.unmount());
  assert.equal(await page.locator('.kfw').count(), 0);
  console.log(
    'PASS workspace ' +
      format +
      ': complete catalog, search, recent, extensions, previews, source and matrix tools',
  );
}
