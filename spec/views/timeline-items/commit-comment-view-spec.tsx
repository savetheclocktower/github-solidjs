import { GHOST_USER } from '../../../lib/helpers';
import CommitCommentView from '../../../lib/views/timeline-items/commit-comment-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';
import { timeAgoText } from './timeline-fakes';

describe('CommitCommentView', () => {
  let item = (overrides: object = {}) => ({
    author: { login: 'me', avatarUrl: 'https://avatars2.githubusercontent.com/u/1?v=2' },
    commit: { oid: '0000ffffaaaa' },
    bodyHTML: '<p>text here</p>',
    createdAt: '2018-06-28T15:04:05Z',
    path: null,
    position: null,
    ...overrides
  });
  function build(overrides: object = {}, isReply = false) {
    let { container } = renderWithPulsar(() => (
      <CommitCommentView item={item(overrides) as never} isReply={isReply} switchToIssueish={async () => {}} />
    ));
    let find = (selector: string) => container.querySelector<HTMLElement>(selector);
    return { container, find, header: () => find('.comment-message-header')!.textContent! };
  }

  it('renders comment data', () => {
    let { find, header } = build();
    assert.isTrue(find('.icon-comment')!.classList.contains('pre-timeline-item-icon'));
    let avatar = find('img.author-avatar')!;
    assert.strictEqual(avatar.getAttribute('src'), 'https://avatars2.githubusercontent.com/u/1?v=2');
    assert.strictEqual(avatar.getAttribute('title'), 'me');
    assert.match(header(), /^me commented/);
    assert.match(header(), /in 0000fff/);
    assert.strictEqual(find('.timeago')!.textContent, timeAgoText('2018-06-28T15:04:05Z'));
    assert.include(find('.github-DotComMarkdownHtml')!.innerHTML, '<p>text here</p>');
  });

  it('shows ghost user when author is null', () => {
    let { find, header } = build({ author: null });
    assert.match(header(), new RegExp(`^${GHOST_USER.login}`));
    assert.strictEqual(find('.author-avatar')!.getAttribute('src'), GHOST_USER.avatarUrl);
    assert.strictEqual(find('.author-avatar')!.getAttribute('alt'), GHOST_USER.login);
  });

  it('renders a reply comment', () => {
    let { find, header } = build({ createdAt: '2018-06-29T15:04:05Z' }, true);
    assert.isNull(find('.pre-timeline-item-icon'));
    assert.match(header(), /^me replied/);
    assert.strictEqual(find('.timeago')!.textContent, timeAgoText('2018-06-29T15:04:05Z'));
  });

  it('renders a path when available', () => {
    assert.match(build({ path: 'aaa/bbb/ccc.txt' }).header(), /on aaa\/bbb\/ccc.txt/);
  });
});
