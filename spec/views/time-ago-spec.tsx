import moment from 'moment';
import { createSignal } from 'solid-js';

import TimeAgo from '../../lib/views/time-ago';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port changes: `Timeago.getTimeDisplay(time, now, style)` is private now, so
// these render `TimeAgo` with "now" pinned (via `moment.now`) to the
// original's base date. Added: the display refreshes every minute, and the
// element's tag, class, and title.

const BASE = moment('May 6 1987', 'MMMM D YYYY');

describe('TimeAgo', () => {
  let now: number;
  let originalNow: () => number;

  beforeEach(() => {
    now = BASE.valueOf();
    originalNow = moment.now;
    moment.now = () => now;
  });

  afterEach(() => {
    moment.now = originalNow;
  });

  function display(time: moment.Moment, displayStyle: 'short' | 'long') {
    let { container } = renderWithPulsar(() => <TimeAgo time={time} displayStyle={displayStyle} />);
    return container.querySelector('.timeago')!.textContent;
  }

  function test(kindOfDisplay: string, style: 'short' | 'long', modifier: (m: moment.Moment) => moment.Moment, expectation: string) {
    it(`displays correctly for ${kindOfDisplay}`, () => {
      let m = modifier(moment(BASE)); // copy `BASE` since `modifier` mutates
      assert.strictEqual(display(m, style), expectation);
    });
  }

  describe('long time display calculation', () => {
    test('recent items', 'long', (m) => m, 'a few seconds ago');
    test('items within a minute', 'long', (m) => m.subtract(45, 'seconds'), 'a minute ago');
    test('items within two minutes', 'long', (m) => m.subtract(2, 'minutes'), '2 minutes ago');
    test('items within five minutes', 'long', (m) => m.subtract(5, 'minutes'), '5 minutes ago');
    test('items within thirty minutes', 'long', (m) => m.subtract(30, 'minutes'), '30 minutes ago');
    test('items within an hour', 'long', (m) => m.subtract(1, 'hours'), 'an hour ago');
    test('items within the same day', 'long', (m) => m.subtract(20, 'hours'), '20 hours ago');
    test('items within a day', 'long', (m) => m.subtract(1, 'day'), 'a day ago');
    test('items within the same week', 'long', (m) => m.subtract(4, 'days'), '4 days ago');
    test('items within the same month', 'long', (m) => m.subtract(20, 'days'), '20 days ago');
    test('items within a month', 'long', (m) => m.subtract(1, 'month'), 'a month ago');
    test('items beyond a month', 'long', (m) => m.subtract(31, 'days'), 'on Apr 5th, 1987');
    test('items way beyond a month', 'long', (m) => m.subtract(2, 'years'), 'on May 6th, 1985');
  });

  describe('short time display calculation', () => {
    test('recent items', 'short', (m) => m, 'Now');
    test('items within a minute', 'short', (m) => m.subtract(45, 'seconds'), '1m');
    test('items within two minutes', 'short', (m) => m.subtract(2, 'minutes'), '2m');
    test('items within five minutes', 'short', (m) => m.subtract(5, 'minutes'), '5m');
    test('items within thirty minutes', 'short', (m) => m.subtract(30, 'minutes'), '30m');
    test('items within an hour', 'short', (m) => m.subtract(1, 'hours'), '1h');
    test('items within the same day', 'short', (m) => m.subtract(20, 'hours'), '20h');
    test('items within a day', 'short', (m) => m.subtract(1, 'day'), '1d');
    test('items within the same week', 'short', (m) => m.subtract(4, 'days'), '4d');
    test('items within the same month', 'short', (m) => m.subtract(20, 'days'), '20d');
    test('items within a month', 'short', (m) => m.subtract(1, 'month'), '1M');
    test('items beyond a month', 'short', (m) => m.subtract(31, 'days'), '1M');
    test('items way beyond a month', 'short', (m) => m.subtract(2, 'years'), '2y');
  });

  it('defaults to the long style', () => {
    let { container } = renderWithPulsar(() => <TimeAgo time={moment(BASE).subtract(5, 'minutes')} {...({} as { displayStyle: 'long' })} />);
    assert.strictEqual(container.querySelector('.timeago')!.textContent, '5 minutes ago');
  });

  it('accepts an ISO 8601 string', () => {
    assert.strictEqual(display(moment(BASE).subtract(2, 'hours').toISOString() as never, 'long'), '2 hours ago');
  });

  it('renders a span by default, with its class and title', () => {
    let { container } = renderWithPulsar(() => (
      <TimeAgo time={BASE} displayStyle="long" class="extra" title="the title" />
    ));
    let element = container.querySelector('.timeago')!;
    assert.strictEqual(element.tagName, 'SPAN');
    assert.isTrue(element.classList.contains('extra'));
    assert.strictEqual(element.getAttribute('title'), 'the title');
  });

  it('renders the given tag', () => {
    let { container } = renderWithPulsar(() => <TimeAgo type="div" time={BASE} displayStyle="long" />);
    assert.strictEqual(container.querySelector('.timeago')!.tagName, 'DIV');
  });

  it('updates when the time changes', () => {
    let [time, setTime] = createSignal(moment(BASE).subtract(5, 'minutes'));
    let { container } = renderWithPulsar(() => <TimeAgo time={time()} displayStyle="short" />);
    setTime(moment(BASE).subtract(3, 'hours'));
    assert.strictEqual(container.querySelector('.timeago')!.textContent, '3h');
  });

  it('recomputes the display every minute', () => {
    // `renderWithPulsar` needs the real clock, so catch the interval instead
    // of advancing a fake one.
    let setInterval = spyOn(window, 'setInterval').andReturn(0 as never);
    let { container } = renderWithPulsar(() => <TimeAgo time={moment(BASE)} displayStyle="short" />);
    let text = () => container.querySelector('.timeago')!.textContent;
    assert.strictEqual(text(), 'Now');

    let [tick, delay] = setInterval.mostRecentCall.args as [() => void, number];
    assert.strictEqual(delay, 60000);

    now = moment(BASE).add(5, 'minutes').valueOf();
    assert.strictEqual(text(), 'Now', 'not before the timer fires');
    tick();
    assert.strictEqual(text(), '5m');
  });

  it('stops its timer when unmounted', () => {
    let clearInterval = spyOn(window, 'clearInterval').andCallThrough();
    let { unmount } = renderWithPulsar(() => <TimeAgo time={moment(BASE)} displayStyle="short" />);
    unmount();
    assert.isTrue(clearInterval.wasCalled);
  });
});
