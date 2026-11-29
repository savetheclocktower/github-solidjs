import CommitCommentThreadView from '../../../lib/views/timeline-items/commit-comment-thread-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';

describe('CommitCommentThreadView', () => {
  it('renders a CommitCommentView for each comment', () => {
    let comment = (login: string) => ({
      node: {
        id: login,
        author: { login, avatarUrl: '' },
        commit: { oid: '0000ffff' },
        bodyHTML: '',
        createdAt: '2018-06-28T15:04:05Z',
        path: null,
        position: null
      }
    });
    let { container } = renderWithPulsar(() => (
      <CommitCommentThreadView
        item={{ commit: { oid: '0000ffff' }, comments: { edges: [comment('user0'), comment('user1'), comment('user2')] } } as never}
        switchToIssueish={async () => {}}
      />
    ));
    let headers = Array.from(container.querySelectorAll('.comment-message-header'), (el) => el.textContent!);
    assert.lengthOf(headers, 3);
    // The first comment starts the thread; the rest reply.
    assert.match(headers[0], /^user0 commented/);
    assert.match(headers[1], /^user1 replied/);
    assert.match(headers[2], /^user2 replied/);
  });
});
