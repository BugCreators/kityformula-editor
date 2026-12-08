import assert from 'node:assert/strict';
import { test } from 'node:test';
import Events from '../src/base/event/event.js';

function host() {
  const node = new EventTarget();
  node.ownerDocument = { defaultView: { Event } };
  return node;
}

test('removing one editor listener preserves other subscribers on the same target', () => {
  const target = host();
  const calls = [];
  const offFirst = Events.addEvent(target, 'input', () => calls.push('first'));
  const offSecond = Events.addEvent(target, 'input', () => calls.push('second'));
  Events.trigger(target, 'input');
  offFirst();
  offFirst();
  Events.trigger(target, 'input');
  offSecond();
  Events.trigger(target, 'input');
  assert.deepEqual(calls, ['first', 'second', 'second']);
});

test('before-event cancellation stays local to the target and current dispatch', () => {
  const first = host();
  const second = host();
  const calls = [];
  const cancel = Events.addEvent(first, 'beforeinput', () => false);
  Events.addEvent(first, 'input', () => calls.push('first'));
  Events.addEvent(second, 'input', () => calls.push('second'));
  Events.trigger(first, 'input');
  Events.trigger(second, 'input');
  cancel();
  Events.trigger(first, 'input');
  assert.deepEqual(calls, ['second', 'first']);
});
