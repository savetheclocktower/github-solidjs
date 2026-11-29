import { fireEvent } from '@solidjs/testing-library';

import PullRequestReviewView from '../../../lib/views/timeline-items/pull-request-review-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';

// No original spec: this timeline item is new in the port.

describe('PullRequestReviewView', () => {
  let build = (overrides: object = {}, openReviews: () => unknown = () => {}) => {
    let { container } = renderWithPulsar(() => (
      <PullRequestReviewView
        item={{
          author: { login: 'reviewer', avatarUrl: 'https://avatars.com/u/3' },
          state: 'APPROVED',
          bodyHTML: '<p>Looks good</p>',
          submittedAt: '2026-01-01T00:00:00Z',
          comments: { totalCount: 0, nodes: [] },
          ...overrides
        } as never}
        openReviews={openReviews}
        switchToIssueish={async () => {}}
      />
    ));
    let find = (selector: string) => container.querySelector<HTMLElement>(selector);
    return { find, header: () => find('.comment-message-header')!.textContent! };
  };

  it('describes the review decision', () => {
    assert.match(build({ state: 'APPROVED' }).header(), /^reviewer approved these changes/);
    assert.match(build({ state: 'CHANGES_REQUESTED' }).header(), /^reviewer requested changes/);
    assert.match(build({ state: 'COMMENTED' }).header(), /^reviewer commented/);
    assert.match(build({ state: 'DISMISSED' }).header(), /^reviewer reviewed/);
  });

  it('shows the review summary', () => {
    assert.include(build().find('.github-DotComMarkdownHtml')!.innerHTML, '<p>Looks good</p>');
  });

  it('shows the only comment of a review without a summary', () => {
    let { find, header } = build({
      state: 'COMMENTED',
      bodyHTML: '',
      comments: { totalCount: 1, nodes: [{ path: 'lib/file.js', bodyHTML: '<p>Nit</p>' }] }
    });
    assert.match(header(), /commented on lib\/file.js/);
    assert.include(find('.github-DotComMarkdownHtml')!.innerHTML, '<p>Nit</p>');
  });

  it('links its comment count to the Reviews tab', () => {
    let openReviews = jasmine.createSpy('openReviews');
    let { find, header } = build({ comments: { totalCount: 3, nodes: [] } }, openReviews);
    assert.match(header(), /3 comments/);
    fireEvent.click(find('.comment-message-header a')!);
    assert.isTrue(openReviews.wasCalled);
  });

  it('omits the comment count when there are no comments', () => {
    assert.isNull(build().find('.comment-message-header a'));
  });
});
