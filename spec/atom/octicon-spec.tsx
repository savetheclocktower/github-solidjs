import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';

import Octicon from '../../lib/atom/octicon';
import { assert } from '../helpers';

describe('Octicon', () => {
  let iconIn = (container: HTMLElement) =>
    container.querySelector<HTMLSpanElement>('span.icon')!;

  it('renders an icon-font span for the named icon', () => {
    let { container } = render(() => <Octicon icon="git-commit" />);
    let el = iconIn(container);

    assert.isTrue(el.classList.contains('icon'));
    assert.isTrue(el.classList.contains('icon-git-commit'));
    assert.isNull(el.querySelector('svg'));
  });

  it('adds extra classes alongside the icon classes', () => {
    let { container } = render(() => (
      <Octicon icon="check" class="github-Foo is-active" />
    ));
    let el = iconIn(container);

    assert.isTrue(el.classList.contains('icon-check'));
    assert.isTrue(el.classList.contains('github-Foo'));
    assert.isTrue(el.classList.contains('is-active'));
  });

  // Regression: `splitProps`' results were swapped, so every attribute and
  // handler other than `icon` was silently dropped.
  it('passes other attributes through to the element', () => {
    let { container } = render(() => (
      <Octicon
        icon="info"
        title="Details"
        aria-label="Show details"
        data-x="1"
      />
    ));
    let el = iconIn(container);

    assert.strictEqual(el.getAttribute('title'), 'Details');
    assert.strictEqual(el.getAttribute('aria-label'), 'Show details');
    assert.strictEqual(el.dataset.x, '1');
  });

  it('calls its click handler', () => {
    let onClick = jasmine.createSpy('onClick');
    let { container } = render(() => (
      <Octicon icon="repo-sync" onClick={onClick} />
    ));

    fireEvent.click(iconIn(container));

    expect(onClick.callCount).toBe(1);
  });

  // Regression: the class list was computed once, so e.g. the refresh icon's
  // `refreshing` class never toggled.
  it('updates its classes when `class` changes', () => {
    let [refreshing, setRefreshing] = createSignal(false);
    let { container } = render(() => (
      <Octicon icon="repo-sync" class={refreshing() ? 'refreshing' : ''} />
    ));
    let el = iconIn(container);
    assert.isFalse(el.classList.contains('refreshing'));

    setRefreshing(true);
    assert.isTrue(el.classList.contains('refreshing'));
    assert.isTrue(el.classList.contains('icon-repo-sync'));

    setRefreshing(false);
    assert.isFalse(el.classList.contains('refreshing'));
  });

  it('updates its icon class when `icon` changes', () => {
    let [icon, setIcon] = createSignal('check');
    let { container } = render(() => <Octicon icon={icon()} />);

    assert.isTrue(iconIn(container).classList.contains('icon-check'));
    setIcon('x');
    assert.isTrue(iconIn(container).classList.contains('icon-x'));
    assert.isFalse(iconIn(container).classList.contains('icon-check'));
  });

  it('renders an inline SVG for icons that need one', () => {
    let { container } = render(() => <Octicon icon="unlock" />);
    let svg = iconIn(container).querySelector('svg');

    assert.isTrue(svg !== null);
    assert.strictEqual(svg!.getAttribute('viewBox'), '0 0 24 16');
  });

  // Regression: the SVG contents were one DOM node created at module load, so
  // a second icon moved it out of the first, leaving that one empty.
  it('gives each SVG icon its own contents', () => {
    let { container } = render(() => (
      <>
        <Octicon icon="unlock" />
        <Octicon icon="unlock" />
      </>
    ));
    let svgs = Array.from(container.querySelectorAll('svg'));

    assert.lengthOf(svgs, 2);
    assert.isTrue(svgs[0].querySelector('path') !== null);
    assert.isTrue(svgs[1].querySelector('path') !== null);
  });
});
