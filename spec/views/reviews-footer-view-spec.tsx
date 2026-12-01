import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import ReviewsFooterView from '../../lib/views/reviews-footer-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof ReviewsFooterView>;

// Port changes: dropped "records an event when review is started from footer"
// (the port has no telemetry). Added: the "Start a new review" link goes to
// the pull request. (It isn't clicked, so no browser opens.)

describe('ReviewsFooterView', () => {
  function build(overrides: Partial<Props> = {}) {
    let props: Props = {
      commentsResolved: 3,
      totalComments: 4,
      pullRequestURL: 'https://github.com/atom/github/pull/1',
      openReviews: () => {},
      ...overrides
    };
    let result = renderWithPulsar(() => <ReviewsFooterView {...props} />);
    let find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      result.container.querySelector<T>(selector)!;
    return { ...result, find };
  }

  it('renders the resolved and total comment counts', () => {
    let { find } = build({ commentsResolved: 4, totalComments: 7 });
    assert.strictEqual(find('.github-ReviewsFooterView-commentsResolved').textContent, '4');
    assert.strictEqual(find('.github-ReviewsFooterView-totalComments').textContent, '7');
    let progress = find<HTMLProgressElement>('.github-ReviewsFooterView-progessBar');
    assert.strictEqual(progress.value, 4);
    assert.strictEqual(progress.max, 7);
  });

  it('triggers openReviews on button click', () => {
    let openReviews = jasmine.createSpy('openReviews');
    let { find } = build({ openReviews });
    fireEvent.click(find('.github-ReviewsFooterView-openReviewsButton'));
    assert.isTrue(openReviews.wasCalled);
  });

  it('links "Start a new review" to the pull request', () => {
    let { find } = build({ pullRequestURL: 'https://github.com/owner/repo/pull/12' });
    assert.strictEqual(
      find('.github-ReviewsFooterView-reviewChangesButton').getAttribute('href'),
      'https://github.com/owner/repo/pull/12'
    );
  });
});
