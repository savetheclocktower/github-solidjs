import { Show } from 'solid-js';

import Octicon from '../../atom/octicon';
import { graphql, ResultOf } from '../../graphql/index';
import { sanitizeHTML } from '../../helpers';

export const COMMIT_VIEW_COMMIT = graphql(`
  fragment commitView_commit on Commit {
    author {
      name
      avatarUrl
      user {
        login
      }
    }
    committer {
      name
      email
      avatarUrl
      user {
        login
      }
    }
    authoredByCommitter
    sha: oid
    message
    messageHeadlineHTML
    commitUrl
  }
`);

type Commit = ResultOf<typeof COMMIT_VIEW_COMMIT>;

interface CommitViewProps {
  commit: Commit;
  onBranch: boolean;
  openCommit(params: { sha: string }): unknown;
}

// Whether to show only the author's avatar. Commits made on github.com list
// "GitHub" as the committer, which isn't worth a second avatar.
function authoredByCommitter(commit: Commit) {
  if (commit.authoredByCommitter) return true;
  // Commits made on github.com: name "GitHub", email "noreply@github.com".
  if (commit.committer?.email === 'noreply@github.com') return true;
  return commit.committer?.name === 'GitHub' && !commit.committer.user;
}

/** One commit in a "pushed commits" timeline item. */
export default function CommitView(props: CommitViewProps) {
  const author = () => props.commit.author;
  const committer = () => props.commit.committer;
  const headline = () => Array.from(sanitizeHTML(props.commit.messageHeadlineHTML).childNodes);
  return (
    <div class="commit">
      <Octicon class="pre-timeline-item-icon" icon="git-commit" />
      <span class="commit-author">
        <img
          class="author-avatar"
          alt="author's avatar"
          src={author()?.avatarUrl}
          title={author()?.user?.login ?? author()?.name ?? ''}
        />
        <Show when={!authoredByCommitter(props.commit)}>
          <img
            class="author-avatar"
            alt="committer's avatar"
            src={committer()?.avatarUrl}
            title={committer()?.user?.login ?? committer()?.name ?? ''}
          />
        </Show>
      </span>
      <p class="commit-message-headline">
        {/* GitHub renders and sanitizes `messageHeadlineHTML`; we sanitize it again. */}
        <Show
          when={props.onBranch}
          fallback={<span title={props.commit.message}>{headline()}</span>}
        >
          <button
            class="open-commit-detail-button"
            title={props.commit.message}
            onClick={() => props.openCommit({ sha: props.commit.sha })}
          >
            {headline()}
          </button>
        </Show>
      </p>
      <a class="commit-sha" href={props.commit.commitUrl}>
        {props.commit.sha.slice(0, 8)}
      </a>
    </div>
  );
}
