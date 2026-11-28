import { createSignal, Show } from 'solid-js';

import Commands, { Command } from '../../lib/atom/commands';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: a target that arrives later is an accessor-backed prop (here a
// signal) instead of a RefHolder.

describe('Commands', () => {
  it('registers commands on mount and unregisters them on unmount', () => {
    let callback1 = jasmine.createSpy('callback1');
    let callback2 = jasmine.createSpy('callback2');
    let element = document.createElement('div');
    let [both, setBoth] = createSignal(true);

    let { unmount } = renderWithPulsar(() => (
      <Commands target={element}>
        <Command command="github:do-thing1" callback={callback1} />
        <Show when={both()}>
          <Command command="github:do-thing2" callback={callback2} />
        </Show>
      </Commands>
    ));

    atom.commands.dispatch(element, 'github:do-thing1');
    assert.strictEqual(callback1.callCount, 1);
    atom.commands.dispatch(element, 'github:do-thing2');
    assert.strictEqual(callback2.callCount, 1);

    setBoth(false);
    callback1.reset();
    callback2.reset();
    atom.commands.dispatch(element, 'github:do-thing1');
    assert.strictEqual(callback1.callCount, 1);
    atom.commands.dispatch(element, 'github:do-thing2');
    assert.strictEqual(callback2.callCount, 0);

    unmount();
    callback1.reset();
    atom.commands.dispatch(element, 'github:do-thing1');
    assert.strictEqual(callback1.callCount, 0);
  });

  it('updates commands when props change', () => {
    let element = document.createElement('div');
    let callback1 = jasmine.createSpy('callback1');
    let callback2 = jasmine.createSpy('callback2');
    let [command, setCommand] = createSignal({ name: 'user:command1', callback: callback1 });

    renderWithPulsar(() => (
      <Commands target={element}>
        <Command command={command().name} callback={command().callback} />
      </Commands>
    ));
    atom.commands.dispatch(element, 'user:command1');
    assert.strictEqual(callback1.callCount, 1);

    setCommand({ name: 'user:command2', callback: callback2 });
    callback1.reset();
    atom.commands.dispatch(element, 'user:command1');
    assert.strictEqual(callback1.callCount, 0);
    assert.strictEqual(callback2.callCount, 0);
    atom.commands.dispatch(element, 'user:command2');
    assert.strictEqual(callback1.callCount, 0);
    assert.strictEqual(callback2.callCount, 1);
  });

  it('registers once a target that arrives later is set', () => {
    let callback = jasmine.createSpy('callback');
    let [target, setTarget] = createSignal<HTMLElement | undefined>();
    renderWithPulsar(() => (
      <Commands target={target()}>
        <Command command="github:do-thing" callback={callback} />
      </Commands>
    ));
    let element = document.createElement('div');
    atom.commands.dispatch(element, 'github:do-thing');
    assert.isFalse(callback.wasCalled);

    setTarget(element);
    atom.commands.dispatch(element, 'github:do-thing');
    assert.isTrue(callback.wasCalled);
  });
});
