import type { StatusBar as StatusBarService } from 'atom/status-bar';
import { createSignal } from 'solid-js';

import StatusBar from '../../lib/atom/status-bar';
import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type FakeTile = { item: HTMLElement; priority: number; destroy: jasmine.Spy };

/** Just enough of the status bar service: records the tiles added. */
function fakeStatusBar() {
  let left: FakeTile[] = [];
  let right: FakeTile[] = [];
  let tileFor =
    (tiles: FakeTile[]) =>
    ({ item, priority }: { item: HTMLElement; priority: number }) => {
      let tile = { item, priority, destroy: jasmine.createSpy('destroy') };
      tiles.push(tile);
      return tile;
    };
  let service = {
    addLeftTile: jasmine.createSpy('addLeftTile').andCallFake(tileFor(left)),
    addRightTile: jasmine.createSpy('addRightTile').andCallFake(tileFor(right))
  };
  return { service: service as unknown as StatusBarService, left, right };
}

describe('StatusBar', () => {
  let noop = () => {};

  it('adds its children as a right tile with the default priority', () => {
    let bar = fakeStatusBar();
    renderWithPulsar(() => (
      <StatusBar statusBar={bar.service} onConsumeStatusBar={noop}>
        <span class="github-Test-tile">Tile</span>
      </StatusBar>
    ));

    assert.lengthOf(bar.right, 1);
    assert.lengthOf(bar.left, 0);
    assert.strictEqual(bar.right[0].priority, -50);
    assert.strictEqual(
      bar.right[0].item.querySelector('.github-Test-tile')?.textContent,
      'Tile'
    );
  });

  // Regression: the tile was only added on mount, and the service arrives
  // after the package activates, so the port's tiles never appeared.
  it('adds its tile once a status bar arrives after mounting', () => {
    let bar = fakeStatusBar();
    let [service, setService] = createSignal<StatusBarService | undefined>();
    renderWithPulsar(() => (
      <StatusBar statusBar={service()} onConsumeStatusBar={noop}>
        <span>Tile</span>
      </StatusBar>
    ));
    assert.lengthOf(bar.right, 0);

    setService(bar.service);

    assert.lengthOf(bar.right, 1);
  });

  it('goes on the requested side with the requested priority', () => {
    let bar = fakeStatusBar();
    renderWithPulsar(() => (
      <StatusBar
        statusBar={bar.service}
        position="left"
        priority={10}
        onConsumeStatusBar={noop}
      >
        <span>Tile</span>
      </StatusBar>
    ));

    assert.lengthOf(bar.left, 1);
    assert.lengthOf(bar.right, 0);
    assert.strictEqual(bar.left[0].priority, 10);
  });

  it('moves its tile when the side changes', () => {
    let bar = fakeStatusBar();
    let [position, setPosition] = createSignal<'left' | 'right'>('right');
    renderWithPulsar(() => (
      <StatusBar
        statusBar={bar.service}
        position={position()}
        onConsumeStatusBar={noop}
      >
        <span>Tile</span>
      </StatusBar>
    ));

    setPosition('left');

    expect(bar.right[0].destroy.callCount).toBe(1);
    assert.lengthOf(bar.left, 1);
    // Same element, so the rendered children aren't rebuilt.
    assert.strictEqual(bar.left[0].item, bar.right[0].item);
  });

  it('reports each tile it adds', () => {
    let bar = fakeStatusBar();
    let onConsume = jasmine.createSpy('onConsumeStatusBar');
    renderWithPulsar(() => (
      <StatusBar statusBar={bar.service} onConsumeStatusBar={onConsume}>
        <span>Tile</span>
      </StatusBar>
    ));

    expect(onConsume.callCount).toBe(1);
    expect(onConsume).toHaveBeenCalledWith(bar.service);
  });

  it('puts its class on the tile', () => {
    let bar = fakeStatusBar();
    renderWithPulsar(() => (
      <StatusBar
        statusBar={bar.service}
        class="github-StatusBarTileController"
        onConsumeStatusBar={noop}
      >
        <span>Tile</span>
      </StatusBar>
    ));

    let classList = bar.right[0].item.classList;
    assert.isTrue(classList.contains('github-status-bar'));
    assert.isTrue(classList.contains('github-StatusBarTileController'));
  });

  it('replaces its class when `class` changes', () => {
    let bar = fakeStatusBar();
    let [className, setClassName] = createSignal('github-One');
    renderWithPulsar(() => (
      <StatusBar
        statusBar={bar.service}
        class={className()}
        onConsumeStatusBar={noop}
      >
        <span>Tile</span>
      </StatusBar>
    ));

    setClassName('github-Two');

    let classList = bar.right[0].item.classList;
    assert.isFalse(classList.contains('github-One'));
    assert.isTrue(classList.contains('github-Two'));
  });

  it('removes its tile when unmounted', () => {
    let bar = fakeStatusBar();
    let { unmount } = renderWithPulsar(() => (
      <StatusBar statusBar={bar.service} onConsumeStatusBar={noop}>
        <span>Tile</span>
      </StatusBar>
    ));

    unmount();

    expect(bar.right[0].destroy.callCount).toBe(1);
  });
});
