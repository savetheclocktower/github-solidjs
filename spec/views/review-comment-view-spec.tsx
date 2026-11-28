import { ComponentProps } from 'solid-js';

import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import { GHOST_USER } from '../../lib/helpers';
import ReviewCommentView from '../../lib/views/review-comment-view';

import { fakeGithub } from '../github-fakes';
import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof ReviewCommentView>;

// Port changes: what the original read from ActionableReviewView's props and
// render prop is read from the rendered comment. The actions menu itself
// (what the "…" button shows) is covered by the ActionableReviewView spec;
// this view doesn't let a spec replace Electron's menu.

describe('ReviewCommentView', () => {
  beforeEach(() => {
    fakeGithub();
  });

  function build(overrides: Partial<Props> = {}) {
    let props = {
      comment: {},
      isPosting: false,
      renderEditedLink: () => <div />,
      renderAuthorAssociation: () => <div />,
      openIssueish: async () => ({}),
      openIssueishLinkInNewTab: () => {},
      deleteComment: async () => {},
      updateComment: async () => {},
      ...overrides
    } as Props;
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <ReviewCommentView {...props} />
      </GithubClientProvider>
    ));
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => result.container.querySelector<T>(selector);
    return { ...result, find };
  }

  let baseComment = {
    id: 'comment0',
    isMinimized: false,
    state: 'SUBMITTED',
    author: { login: 'me', url: 'https://github.com/me', avatarUrl: 'https://avatars.r.us/1234' },
    createdAt: '2019-01-01T10:00:00Z',
    url: 'https://github.com/a/b/pull/1#discussion_r1',
    bodyHTML: '<p>hi</p>',
    viewerCanUpdate: true,
    reactionGroups: []
  };

  it('renders the comment as an ActionableReviewView', () => {
    let { find } = build({ comment: baseComment as never, isPosting: true });
    // ActionableReviewView renders the comment through its `render` prop.
    assert.isNotNull(find('.github-Review-comment'));
    assert.isNotNull(find('.github-Review-actionsMenu'));
  });

  describe('review comment data for non-edit mode', () => {
    it('renders a placeholder message for minimized comments', () => {
      let { find } = build({ comment: { ...baseComment, isMinimized: true } as never });
      assert.isNotNull(find('.github-Review-comment--hidden'));
    });

    it('renders review comment data for non-edit mode', () => {
      let editedFor: unknown, associationFor: unknown;
      let comment = { ...baseComment };
      let { find } = build({
        comment: comment as never,
        renderEditedLink: (c) => {
          editedFor = c;
          return <div class="renderEditedLink" />;
        },
        renderAuthorAssociation: (c) => {
          associationFor = c;
          return <div class="renderAuthorAssociation" />;
        }
      });

      assert.isNotNull(find('.github-Review-comment'));
      assert.isNull(find('.github-Review-comment--pending'));
      assert.strictEqual(find('.github-Review-avatar')!.getAttribute('src'), comment.author.avatarUrl);
      assert.strictEqual(find('.github-Review-username')!.getAttribute('href'), comment.author.url);
      assert.strictEqual(find('.github-Review-username')!.textContent, comment.author.login);
      assert.isTrue(find('.github-Review-timeAgo')!.textContent!.length > 0);
      assert.isNotNull(find('.renderEditedLink'));
      assert.isNotNull(find('.renderAuthorAssociation'));
      assert.strictEqual(editedFor, comment);
      assert.strictEqual(associationFor, comment);
      assert.include(find('.github-Review-text')!.innerHTML, '<p>hi</p>');
    });

    it('uses a ghost user for comments with no author', () => {
      let { find } = build({ comment: { ...baseComment, author: null } as never });
      assert.isNotNull(find('.github-Review-comment'));
      assert.strictEqual(find('.github-Review-avatar')!.getAttribute('src'), GHOST_USER.avatarUrl);
      assert.strictEqual(find('.github-Review-username')!.getAttribute('href'), GHOST_USER.url);
      assert.strictEqual(find('.github-Review-username')!.textContent, GHOST_USER.login);
    });

    it('includes a badge to mark pending comments', () => {
      let { find } = build({ comment: { ...baseComment, state: 'PENDING' } as never });
      assert.isNotNull(find('.github-Review-comment--pending'));
      assert.isNotNull(find('.github-Review-pendingBadge'));
    });
  });
});
