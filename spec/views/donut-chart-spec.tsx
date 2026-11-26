import { render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';

import DonutChart, { Slice } from '../../lib/views/donut-chart';
import StatusDonutChart from '../../lib/views/status-donut-chart';
import { assert } from '../helpers';

let circlesIn = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('circle'));

describe('DonutChart', () => {
  let slices: Slice[] = [
    { type: 'failure', class: 'failure', count: 1 },
    { type: 'success', class: 'success', count: 3 }
  ];

  it('draws one ring segment per slice', () => {
    let { container } = render(() => <DonutChart slices={slices} />);
    let circles = circlesIn(container);

    assert.lengthOf(circles, 2);
    assert.isTrue(circles[0].classList.contains('donut-ring-failure'));
    assert.isTrue(circles[1].classList.contains('donut-ring-success'));
  });

  // Regression: these were written `stroke-dash-array`, `stroke-dash-offset`,
  // and `path-length`, which SVG ignores, so every slice drew a full ring and
  // the last one (success) covered the rest.
  it('sizes each segment by its share of the total', () => {
    let { container } = render(() => <DonutChart slices={slices} />);
    let [failure, success] = circlesIn(container);

    assert.strictEqual(failure.getAttribute('pathLength'), '100');
    assert.strictEqual(failure.getAttribute('stroke-dasharray'), '25 75');
    assert.strictEqual(success.getAttribute('stroke-dasharray'), '75 25');
  });

  it('starts each segment where the previous one ended', () => {
    // Offsets are `100 - position + baseOffset`; the default `baseOffset` of
    // 25 starts the first segment at twelve o'clock.
    let { container } = render(() => <DonutChart slices={slices} />);
    let [failure, success] = circlesIn(container);

    assert.strictEqual(failure.getAttribute('stroke-dashoffset'), '125');
    assert.strictEqual(success.getAttribute('stroke-dashoffset'), '100');
  });

  it('honors a custom base offset', () => {
    let { container } = render(() => (
      <DonutChart slices={slices} baseOffset={0} />
    ));
    let [failure] = circlesIn(container);

    assert.strictEqual(failure.getAttribute('stroke-dashoffset'), '100');
  });

  it('redraws when the slices change', () => {
    let [current, setCurrent] = createSignal(slices);
    let { container } = render(() => <DonutChart slices={current()} />);

    setCurrent([{ type: 'pending', class: 'pending', count: 2 }]);
    let circles = circlesIn(container);

    assert.lengthOf(circles, 1);
    assert.isTrue(circles[0].classList.contains('donut-ring-pending'));
    assert.strictEqual(circles[0].getAttribute('stroke-dasharray'), '100 0');
  });
});

describe('StatusDonutChart', () => {
  it('draws pending, failure, and success, in that order', () => {
    let { container } = render(() => (
      <StatusDonutChart pending={1} failure={1} success={2} />
    ));
    let types = circlesIn(container).map((c) => c.getAttribute('class'));

    assert.deepEqual(types, [
      'donut-ring-pending',
      'donut-ring-failure',
      'donut-ring-success'
    ]);
  });

  it('leaves out statuses with no checks', () => {
    let { container } = render(() => (
      <StatusDonutChart pending={0} failure={2} success={0} />
    ));
    let circles = circlesIn(container);

    assert.lengthOf(circles, 1);
    assert.isTrue(circles[0].classList.contains('donut-ring-failure'));
  });

  // Regression: the slices were computed once at setup.
  it('redraws when the counts change', () => {
    let [failure, setFailure] = createSignal(0);
    let { container } = render(() => (
      <StatusDonutChart failure={failure()} success={1} />
    ));
    assert.lengthOf(circlesIn(container), 1);

    setFailure(1);
    let circles = circlesIn(container);
    assert.lengthOf(circles, 2);
    assert.strictEqual(circles[0].getAttribute('stroke-dasharray'), '50 50');
  });

  it('passes other attributes through to the chart', () => {
    let { container } = render(() => (
      <StatusDonutChart success={1} class="github-IssueishList-item" />
    ));

    assert.isTrue(
      container
        .querySelector('svg')!
        .classList.contains('github-IssueishList-item')
    );
  });
});
