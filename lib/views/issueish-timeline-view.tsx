import { createMemo, For, Match, Show, Switch } from 'solid-js';

import Octicon from '../atom/octicon';

import CommitCommentThreadView from './timeline-items/commit-comment-thread-view';
import CommitsView from './timeline-items/commits-view';
import CrossReferencedEventsView from './timeline-items/cross-referenced-events-view';
import HeadRefForcePushedEventView, {
  Issueish
} from './timeline-items/head-ref-force-pushed-event-view';
import IssueCommentView from './timeline-items/issue-comment-view';
import MergedEventView from './timeline-items/merged-event-view';
import PullRequestReviewView from './timeline-items/pull-request-review-view';

type TimelineEdge = { cursor: string; node: { __typename: string } | null };

/** A run of consecutive timeline items of the same type. */
type Group = { type: string; key: string; nodes: any[] };

const KNOWN_TYPES = new Set([
  'CrossReferencedEvent',
  'HeadRefForcePushedEvent',
  'IssueComment',
  'MergedEvent',
  'PullRequestCommit',
  'PullRequestCommitCommentThread',
  'PullRequestReview'
]);

interface IssueishTimelineViewProps {
  edges: TimelineEdge[];
  /** The pull request or issue; some items need it (e.g. force pushes). */
  issueish: Issueish | null;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMore(): void;
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
  onBranch?: boolean;
  openCommit?(params: { sha: string }): unknown;
  openReviews?(): unknown;
}

export default function IssueishTimelineView(props: IssueishTimelineViewProps) {
  // Consecutive items of one type render as a group (e.g. "pushed 3 commits").
  const groups = createMemo(() => {
    const result: Group[] = [];
    for (const edge of props.edges) {
      const node = edge.node;
      if (!node) continue;
      if (!KNOWN_TYPES.has(node.__typename)) {
        console.warn(`Unrecognized timeline event type: ${node.__typename}`);
        continue;
      }
      const last = result[result.length - 1];
      if (last?.type === node.__typename) {
        last.nodes.push(node);
      } else {
        result.push({ type: node.__typename, key: edge.cursor, nodes: [node] });
      }
    }
    console.log('[???] GROUPS:', result);
    return result;
  });

  return (
    <div class="github-PrTimeline">
      <For each={groups()}>
        {(group) => (
          <Switch>
            <Match
              when={group.type === 'PullRequestReview' && props.openReviews}
            >
              {(openReviews) => (
                <For each={group.nodes}>
                  {(item) => (
                    <PullRequestReviewView
                      item={item}
                      openReviews={openReviews()}
                      switchToIssueish={props.switchToIssueish}
                    />
                  )}
                </For>
              )}
            </Match>
            <Match when={group.type === 'PullRequestCommit'}>
              <CommitsView
                nodes={group.nodes}
                onBranch={props.onBranch ?? false}
                openCommit={props.openCommit ?? (() => {})}
              />
            </Match>
            <Match when={group.type === 'IssueComment'}>
              <For each={group.nodes}>
                {(item) => (
                  <IssueCommentView
                    item={item}
                    switchToIssueish={props.switchToIssueish}
                  />
                )}
              </For>
            </Match>
            <Match when={group.type === 'PullRequestCommitCommentThread'}>
              <For each={group.nodes}>
                {(item) => (
                  <CommitCommentThreadView
                    item={item}
                    switchToIssueish={props.switchToIssueish}
                  />
                )}
              </For>
            </Match>
            <Match when={group.type === 'MergedEvent'}>
              <div class="timeline-item">
                <For each={group.nodes}>
                  {(item) => <MergedEventView item={item} />}
                </For>
              </div>
            </Match>
            <Match
              when={group.type === 'HeadRefForcePushedEvent' && props.issueish}
            >
              {(issueish) => (
                <div class="timeline-item">
                  <For each={group.nodes}>
                    {(item) => (
                      <HeadRefForcePushedEventView
                        item={item}
                        issueish={issueish()}
                      />
                    )}
                  </For>
                </div>
              )}
            </Match>
            <Match when={group.type === 'CrossReferencedEvent'}>
              <CrossReferencedEventsView nodes={group.nodes} />
            </Match>
          </Switch>
        )}
      </For>

      <Show when={props.hasMore}>
        <div class="github-PrTimeline-loadMore">
          <button
            class="github-PrTimeline-loadMoreButton btn"
            onClick={() => props.loadMore()}
            disabled={props.isLoadingMore}
          >
            <Show when={props.isLoadingMore} fallback="Load More">
              <Octicon icon="ellipsis" />
            </Show>
          </button>
        </div>
      </Show>
    </div>
  );
}
