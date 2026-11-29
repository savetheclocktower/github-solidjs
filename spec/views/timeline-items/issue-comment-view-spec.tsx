import { GHOST_USER } from '../../../lib/helpers';
import IssueCommentView from '../../../lib/views/timeline-items/issue-comment-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';
import { timeAgoText } from './timeline-fakes';

describe('IssueCommentView', () => {
  let build = (author: object | null = { login: 'author', avatarUrl: 'https://avatars.com/u/1' }) => {
    let { container } = renderWithPulsar(() => (
      <IssueCommentView
        item={{ author, bodyHTML: '<p>body</p>', createdAt: '2018-07-02T09:00:00Z', url: 'https://github.com/a/b/issues/1#c' } as never}
        switchToIssueish={async () => {}}
      />
    ));
    return (selector: string) => container.querySelector<HTMLElement>(selector);
  };

  it('renders the comment data', () => {
    let find = build();
    assert.strictEqual(find('img.author-avatar')!.getAttribute('src'), 'https://avatars.com/u/1');
    assert.strictEqual(find('img.author-avatar')!.getAttribute('title'), 'author');
    assert.match(find('.comment-message-header')!.textContent!, /^author commented/);
    assert.strictEqual(find('.timeago')!.textContent, timeAgoText('2018-07-02T09:00:00Z'));
    assert.include(find('.github-DotComMarkdownHtml')!.innerHTML, '<p>body</p>');
  });

  it('renders ghost author info when no author is provided', () => {
    let find = build(null);
    assert.strictEqual(find('img.author-avatar')!.getAttribute('src'), GHOST_USER.avatarUrl);
    assert.match(find('.comment-message-header')!.textContent!, new RegExp(`^${GHOST_USER.login} commented`));
  });
});
