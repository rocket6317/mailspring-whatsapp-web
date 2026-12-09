'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { attachCopyCommand } = require('../lib/copy-command');

function setup({ visible = true, focused = true, mounted = true } = {}) {
  let copies = 0;
  let listener;
  const webview = { copy: () => copies++ };
  const document = {
    activeElement: focused ? webview : {},
    addEventListener(name, callback, capture) {
      assert.equal(name, 'core:copy');
      assert.equal(capture, true);
      listener = callback;
    },
    removeEventListener(name, callback, capture) {
      assert.equal(name, 'core:copy');
      assert.equal(callback, listener);
      assert.equal(capture, true);
      listener = null;
    },
  };
  const detach = attachCopyCommand(document, () => mounted ? webview : null, () => visible);
  const event = {
    prevented: false,
    stopped: false,
    preventDefault() { this.prevented = true; },
    stopImmediatePropagation() { this.stopped = true; },
  };
  return { detach, event, dispatch: () => listener(event), copies: () => copies, attached: () => !!listener };
}

test('focused WhatsApp receives Copy and the host handler is suppressed', () => {
  const state = setup();
  state.dispatch();
  assert.equal(state.copies(), 1);
  assert.equal(state.event.prevented, true);
  assert.equal(state.event.stopped, true);
});

for (const [name, options] of [
  ['hidden WhatsApp', { visible: false }],
  ['mail or another host field has focus', { focused: false }],
  ['webview is not mounted', { mounted: false }],
]) {
  test(`${name} leaves Mailspring Copy unchanged`, () => {
    const state = setup(options);
    state.dispatch();
    assert.equal(state.copies(), 0);
    assert.equal(state.event.prevented, false);
    assert.equal(state.event.stopped, false);
  });
}

test('unmount removes the capture listener', () => {
  const state = setup();
  state.detach();
  assert.equal(state.attached(), false);
});
