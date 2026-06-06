import { Commit } from '@octokit/graphql-schema';
import moment from 'moment';
import { emojify } from 'node-emoji';
import { Show, createSignal } from 'solid-js';

import { graphql } from '../graphql/index';

const AVATAR_ALT_TEXT = 'committer avatar';

export const PR_COMMIT_VIEW_ITEM = graphql(`
  fragment prCommitView_item on Commit {
    committer {
      avatarUrl
      name
      date
    }
    messageHeadline
    messageBody
    shortSha: abbreviatedOid
    sha: oid
    url
  }
`);
interface PullRequestCommitViewProps {
  item: Commit & {
    shortSha: Commit['abbreviatedOid'];
    sha: Commit['oid'];
  };
  onBranch: boolean;
  openCommit(item: { sha: string }): void;
}

export default function PullRequestCommitView(
  props: PullRequestCommitViewProps
) {
  const [showMessageBody, setShowMessageBody] = createSignal<boolean>(false);

  const toggleShowMessageBody = () => setShowMessageBody((prev) => !prev);

  const humanizeTimeSince = (date: Date) => moment(date).fromNow();

  const openCommitDetailItem = () => props.openCommit({ sha: props.item.sha });

  const messageHeadline = () => props.item.messageHeadline;
  const committer = () => props.item.committer;

  return (
    <div class="github-PrCommitView-container">
      <div class="github-PrCommitView-commit">
        <h3 class="github-PrCommitView-title">
          {props.onBranch ? (
            <button
              class="github-PrCommitView-messageHeadline is-button"
              onClick={openCommitDetailItem}
            >
              {emojify(messageHeadline())}
            </button>
          ) : (
            <span class="github-PrCommitView-messageHeadline">
              {emojify(messageHeadline())}
            </span>
          )}
          <Show when={props.item.messageBody}>
            <button
              class="github-PrCommitView-moreButton"
              onClick={toggleShowMessageBody}
            >
              {showMessageBody() ? 'hide' : 'show'} more...
            </button>
          </Show>
        </h3>
        <div class="github-PrCommitView-meta">
          <img
            class="github-PrCommitView-avatar"
            src={committer()!.avatarUrl}
            alt={AVATAR_ALT_TEXT}
            title={AVATAR_ALT_TEXT}
          />
          <span class="github-PrCommitView-metaText">
            {committer()!.name} committed {humanizeTimeSince(committer()!.date)}
          </span>
        </div>
        <Show when={showMessageBody()}>
          <pre class="github-PrCommitView-moreText">
            {emojify(props.item.messageBody)}
          </pre>
        </Show>
      </div>
      <div class="github-PrCommitView-sha">
        <a
          href={props.item.url}
          title={`open commit ${props.item.shortSha} on GitHub.com`}
        >
          {props.item.shortSha}
        </a>
      </div>
    </div>
  );
}
