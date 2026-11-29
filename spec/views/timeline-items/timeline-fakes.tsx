// Shared helpers for the timeline item specs.

import TimeAgo from '../../../lib/views/time-ago';

import { renderWithPulsar } from '../../render';

/** What a `TimeAgo` for `time` displays, to compare with a view's. */
export function timeAgoText(time: string) {
  return renderWithPulsar(() => <TimeAgo time={time} displayStyle="long" />).container.textContent;
}
