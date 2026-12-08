import assert from 'node:assert/strict';
import { test } from 'node:test';
import utils from '../src/base/common.js';

test('deep option merging keeps defaults and editor instances independent', () => {
  const defaults = { render: { padding: [0], fontsize: 50 }, ui: { locale: 'zh_cn' } };
  const overrides = { render: { padding: [4, 8] } };
  const first = utils.extend(true, {}, defaults, overrides);
  const second = utils.extend(true, {}, defaults);
  assert.deepEqual(first.render, { padding: [4, 8], fontsize: 50 });
  first.render.padding.push(12);
  first.ui.locale = 'en_us';
  assert.deepEqual(second, defaults);
  assert.deepEqual(overrides, { render: { padding: [4, 8] } });
  const shallow = utils.extend({}, null, defaults);
  assert.equal(shallow.render, defaults.render);
});

test('collection iteration supports array-like values, own properties, and early stopping', () => {
  const values = [];
  const collection = { 0: 'a', 1: 'b', 2: 'c', length: 3 };
  utils.each(collection, (value, index, original) => {
    assert.equal(original, collection);
    values.push([index, value]);
    return index < 1;
  });
  assert.deepEqual(values, [
    [0, 'a'],
    [1, 'b'],
  ]);
  const own = Object.assign(Object.create({ inherited: true }), { value: 1 });
  const keys = [];
  utils.each(own, (_value, key) => keys.push(key));
  assert.deepEqual(keys, ['value']);
});

test('bound services preserve their context, arguments, and return value', () => {
  const context = { value: 2 };
  const service = utils.proxy(function (left, right) {
    return this.value + left + right;
  }, context);
  assert.equal(service.call({ value: 100 }, 3, 4), 9);
  context.value = 5;
  assert.equal(service(3, 4), 12);
});
