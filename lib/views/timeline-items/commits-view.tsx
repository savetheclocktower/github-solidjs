import { For, Show } from 'solid-js';

import Octicon from '../../atom/octicon';
import { graphql, ResultOf } from '../../graphql/index';

import CommitView, { COMMIT_VIEW_COMMIT } from './commit-view';

export const COMMITS_VIEW_NODES = graphql(
  `
    fragment commitsView_nodes on PullRequestCommit {
      commit {
        id
        author {
          name
          user {
            login
          }
        }
        ...commitView_commit
      }
    }
  `,
  [COMMIT_VIEW_COMMIT]
);

type CommitsNode = ResultOf<typeof COMMITS_VIEW_NODES>;

interface CommitsViewProps {
  nodes: CommitsNode[];
  onBranch: boolean;
  openCommit(params: { sha: string }): unknown;
}

// "alice", "alice and bob", or "alice, bob, and others".
function summarizeNames(commits: CommitsNode['commit'][]) {
  const names = new Set<string>();
  for (const commit of commits) {
    const name = commit.author?.user?.login ?? commit.author?.name;
    if (name) names.add(name);
  }
  const list = Array.from(names);
  if (list.length === 1) return list[0];
  if (list.length === 2) return `${list[0]} and ${list[1]}`;
  if (list.length > 2) return `${list[0]}, ${list[1]}, and others`;
  return 'Someone';
}

/** A run of consecutive commits pushed to the pull request. */
export default function CommitsView(props: CommitsViewProps) {
  const commits = () => props.nodes.map((node) => node.commit);
  return (
    <div class="timeline-item commits">
      <Show when={props.nodes.length > 1}>
        <div class="info-row">
          <Octicon class="pre-timeline-item-icon" icon="repo-push" />
          <span class="comment-message-header">
            {summarizeNames(commits())} added some commits...
          </span>
        </div>
      </Show>
      <For each={commits()}>
        {(commit) => (
          <CommitView
            commit={commit}
            onBranch={props.onBranch}
            openCommit={props.openCommit}
          />
        )}
      </For>
    </div>
  );
}
