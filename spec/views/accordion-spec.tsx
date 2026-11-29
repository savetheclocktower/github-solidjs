import { fireEvent } from '@solidjs/testing-library';
import { Component, createSignal } from 'solid-js';

import RealAccordion from '../../lib/views/accordion';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Its prop types mark the optional components required; the spec omits them.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Accordion = RealAccordion as Component<any>;

const CustomChild = () => <div class="custom-child" />;
const WrongChild = () => <div class="wrong-child" />;

describe('Accordion', () => {
  function build(props: Record<string, unknown> = {}) {
    let { container } = renderWithPulsar(() => (
      <Accordion leftTitle="" results={[]} total={0} isLoading={false} {...props}>
        {(props.children as (item: unknown) => unknown) ?? (() => null)}
      </Accordion>
    ));
    let count = (selector: string) => container.querySelectorAll(selector).length;
    return { container, count };
  }

  it('renders a left title', () => {
    let { container } = build({ leftTitle: 'left' });
    assert.strictEqual(container.querySelector('summary.github-Accordion-header span.github-Accordion--leftTitle')!.textContent, 'left');
  });

  it('renders a right title', () => {
    let { container } = build({ rightTitle: 'right' });
    assert.strictEqual(container.querySelector('summary.github-Accordion-header span.github-Accordion--rightTitle')!.textContent, 'right');
  });

  it('is initially expanded', () => {
    assert.isTrue(build().container.querySelector<HTMLDetailsElement>('details.github-Accordion')!.open);
  });

  it('toggles expansion state on a header click', () => {
    let { container } = build();
    let event = new MouseEvent('click', { bubbles: true, cancelable: true });
    container.querySelector('.github-Accordion-header')!.dispatchEvent(event);
    assert.isFalse(container.querySelector<HTMLDetailsElement>('details.github-Accordion')!.open);
    assert.isTrue(event.defaultPrevented);
  });

  describe('while loading', () => {
    it('defaults to rendering no children', () => {
      assert.strictEqual(build({ isLoading: true, children: WrongChild }).count('.wrong-child'), 0);
    });

    it('renders a custom child component', () => {
      let { count } = build({ isLoading: true, loadingComponent: CustomChild, emptyComponent: WrongChild });
      assert.strictEqual(count('.custom-child'), 1);
      assert.strictEqual(count('.wrong-child'), 0);
    });
  });

  describe('when empty', () => {
    it('defaults to rendering no children', () => {
      assert.strictEqual(build({ results: [], children: WrongChild }).count('.wrong-child'), 0);
    });

    it('renders a custom child component', () => {
      let { count } = build({ results: [], loadingComponent: WrongChild, emptyComponent: CustomChild });
      assert.strictEqual(count('.custom-child'), 1);
      assert.strictEqual(count('.wrong-child'), 0);
    });
  });

  describe('with results', () => {
    it('renders its child render prop with each', () => {
      let { container, count } = build({
        results: [1, 2, 3],
        total: 3,
        loadingComponent: WrongChild,
        emptyComponent: WrongChild,
        children: (each: unknown) => <div class="custom-child">{String(each)}</div>
      });
      assert.strictEqual(count('.wrong-child'), 0);
      assert.deepEqual(Array.from(container.querySelectorAll('.custom-child'), (el) => el.textContent), ['1', '2', '3']);
    });

    it('passes an onClick handler to each item', () => {
      let handler = jasmine.createSpy('handler');
      let { container } = build({ results: [1, 2, 3], total: 3, onClickItem: handler, children: (each: unknown) => <span>{String(each)}</span> });
      let items = container.querySelectorAll('.github-Accordion-listItem');
      fireEvent.click(items[1]);
      assert.strictEqual(handler.mostRecentCall.args[0], 2);
      fireEvent.click(items[2]);
      assert.strictEqual(handler.mostRecentCall.args[0], 3);
    });

    it('renders a more tile when the results have been truncated', () => {
      let [total, setTotal] = createSignal(3);
      let { container } = renderWithPulsar(() => (
        <Accordion leftTitle="" results={[1, 2, 3]} isLoading={false} moreComponent={CustomChild} total={total()}>
          {() => null}
        </Accordion>
      ));
      assert.isNull(container.querySelector('.custom-child'));
      setTotal(4);
      assert.isNotNull(container.querySelector('.custom-child'));
    });
  });
});
