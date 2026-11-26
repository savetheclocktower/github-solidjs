import { createSignal } from 'solid-js';

import Tooltip from '../../lib/atom/tooltip';
import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

describe('Tooltip', () => {
  let target: HTMLElement;
  let disposals: jasmine.Spy[];
  let add: jasmine.Spy;

  // The options and dispose spy for each tooltip added, in order.
  let added = () =>
    add.argsForCall!.map(([addTarget, options], i) => ({
      target: addTarget as HTMLElement,
      options: options as Record<string, unknown>,
      dispose: disposals[i]
    }));
  let last = () => added()[added().length - 1];

  beforeEach(() => {
    target = document.createElement('button');
    jasmine.attachToDOM(target);
    disposals = [];
    add = spyOn(atom.tooltips, 'add').andCallFake(() => {
      let dispose = jasmine.createSpy('dispose');
      disposals.push(dispose);
      return { dispose };
    });
  });

  it('adds a tooltip to its target with the native options', () => {
    renderWithPulsar(() => (
      <Tooltip
        target={target}
        title="Refresh"
        placement="bottom"
        trigger="hover"
      />
    ));

    expect(add.callCount).toBe(1);
    assert.strictEqual(last().target, target);
    assert.strictEqual(last().options.title, 'Refresh');
    assert.strictEqual(last().options.placement, 'bottom');
    assert.strictEqual(last().options.trigger, 'hover');
  });

  // Regression: `class`, `delay`, and `item` were assigned onto a read-only
  // props proxy, which discarded them without an error.
  it('passes its class', () => {
    renderWithPulsar(() => (
      <Tooltip target={target} title="x" class="github-Popover" />
    ));

    assert.strictEqual(last().options.class, 'github-Popover');
  });

  it('turns show and hide delays into a `delay` option', () => {
    renderWithPulsar(() => (
      <Tooltip target={target} title="x" showDelay={200} />
    ));

    // Hover tooltips default to a 100 ms hide delay.
    assert.deepEqual(last().options.delay, { show: 200, hide: 100 });
  });

  it('defaults the other delay to 0 for non-hover triggers', () => {
    renderWithPulsar(() => (
      <Tooltip target={target} title="x" trigger="click" hideDelay={50} />
    ));

    assert.deepEqual(last().options.delay, { show: 0, hide: 50 });
  });

  it('leaves delays to Pulsar when none are given', () => {
    renderWithPulsar(() => <Tooltip target={target} title="x" />);

    assert.isUndefined(last().options.delay);
  });

  it('renders its children into the tooltip item', () => {
    renderWithPulsar(() => (
      <Tooltip target={target} trigger="click">
        <span class="github-Test-content">Menu</span>
      </Tooltip>
    ));

    let item = last().options.item as HTMLElement;
    assert.isTrue(item instanceof HTMLElement);
    assert.strictEqual(
      item.querySelector('.github-Test-content')?.textContent,
      'Menu'
    );
  });

  // Regression: checking for children read `props.children`, which in Solid
  // builds them, so every effect run created a hidden extra copy (with its
  // own commands and subscriptions).
  it('builds its children only once', () => {
    let builds = 0;
    function Content() {
      builds++;
      return <span>Menu</span>;
    }
    let [title, setTitle] = createSignal('one');
    renderWithPulsar(() => (
      <Tooltip target={target} title={title()} trigger="click">
        <Content />
      </Tooltip>
    ));

    setTitle('two'); // re-runs the tooltip's effect
    expect(builds).toBe(1);
  });

  it('has no item when it has no children', () => {
    renderWithPulsar(() => <Tooltip target={target} title="x" />);

    assert.isUndefined(last().options.item);
  });

  it('replaces the tooltip when its options change', () => {
    let [title, setTitle] = createSignal('one');
    renderWithPulsar(() => <Tooltip target={target} title={title()} />);
    let first = last();

    setTitle('two');

    expect(first.dispose.callCount).toBe(1);
    expect(add.callCount).toBe(2);
    assert.strictEqual(last().options.title, 'two');
  });

  it('adds nothing until it has a target', () => {
    let [current, setCurrent] = createSignal<HTMLElement | undefined>();
    renderWithPulsar(() => <Tooltip target={current()} title="x" />);
    expect(add).not.toHaveBeenCalled();

    setCurrent(target);
    expect(add.callCount).toBe(1);
  });

  it('removes the tooltip when unmounted', () => {
    let { unmount } = renderWithPulsar(() => (
      <Tooltip target={target} title="x" />
    ));

    unmount();

    expect(last().dispose.callCount).toBe(1);
  });
});
