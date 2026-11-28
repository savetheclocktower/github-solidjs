import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import IssueishTimelineView from '../../lib/views/issueish-timeline-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof IssueishTimelineView>;

// Port changes: the view takes `edges`, `hasMore`, `isLoadingMore` and
// `loadMore` instead of a Relay connection, and groups are read from the DOM.
// Dropped: the `collectionRenderer` cases, a Relay helper the port lacks.

describe('IssueishTimelineView', () => {
  let user = { name: 'someone', avatarUrl: '', user: { login: 'someone' } };
  let nodes: Record<string, (id: number) => object> = {
    PullRequestCommit: (id) => ({
      __typename: 'PullRequestCommit',
      commit: {
        id: `commit${id}`,
        author: user,
        committer: user,
        authoredByCommitter: true,
        sha: `sha${id}`,
        message: `commit ${id}`,
        messageHeadlineHTML: `commit ${id}`,
        commitUrl: ''
      }
    }),
    IssueComment: (id) => ({
      __typename: 'IssueComment',
      author: { avatarUrl: '', login: 'someone' },
      bodyHTML: `<p>comment ${id}</p>`,
      createdAt: '2026-01-01T00:00:00Z',
      url: ''
    }),
    MergedEvent: (id) => ({
      __typename: 'MergedEvent',
      actor: { avatarUrl: '', login: 'someone' },
      commit: { oid: `merge${id}` },
      mergeRefName: 'main',
      createdAt: '2026-01-01T00:00:00Z'
    })
  };
  let edges = (kinds: string[]) =>
    kinds.map((kind, i) => ({ cursor: `result${i}`, node: (nodes[kind]?.(i) ?? { __typename: kind }) as never }));

  function build(overrides: Partial<Props> = {}) {
    let result = renderWithPulsar(() => (
      <IssueishTimelineView
        edges={[]}
        issueish={null}
        hasMore={false}
        isLoadingMore={false}
        loadMore={() => {}}
        switchToIssueish={async () => {}}
        {...overrides}
      />
    ));
    let timeline = () => result.container.querySelector('.github-PrTimeline')!;
    return { ...result, timeline };
  }

  /** Each top-level group's kind and how many items it holds. */
  let groupsOf = (timeline: Element) =>
    Array.from(timeline.children)
      .filter((el) => !el.classList.contains('github-PrTimeline-loadMore'))
      .map((el) => {
        if (el.classList.contains('commits')) return `commits:${el.querySelectorAll('.commit').length}`;
        if (el.classList.contains('issue')) return 'comment';
        if (el.querySelector('.merged-event')) return `merged:${el.querySelectorAll('.merged-event').length}`;
        return el.className;
      });

  it('separates timeline issues by typename and renders a grouped child component for each', () => {
    let { timeline } = build({
      edges: edges([
        'PullRequestCommit', 'PullRequestCommit', 'IssueComment', 'MergedEvent', 'PullRequestCommit',
        'PullRequestCommit', 'PullRequestCommit', 'PullRequestCommit', 'IssueComment', 'IssueComment'
      ])
    });
    // Comments render one view per comment within their group.
    assert.deepEqual(groupsOf(timeline()), [
      'commits:2', 'comment', 'merged:1', 'commits:4', 'comment', 'comment'
    ]);
  });

  it('skips unrecognized timeline events', () => {
    let warn = spyOn(console, 'warn');
    let { timeline } = build({
      edges: edges(['PullRequestCommit', 'PullRequestCommit', 'FancyNewDotcomFeature', 'IssueComment'])
    });
    assert.deepEqual(groupsOf(timeline()), ['commits:2', 'comment']);
    assert.match(warn.mostRecentCall.args[0], /unrecognized timeline event type: FancyNewDotcomFeature/i);
  });

  it('omits the load more link if there are no more events', () => {
    let { timeline } = build({ hasMore: false });
    assert.isNull(timeline().querySelector('.github-PrTimeline-loadMoreButton'));
  });

  it('renders a link to load more timeline events', () => {
    let loadMore = jasmine.createSpy('loadMore');
    let { timeline } = build({ hasMore: true, loadMore, edges: edges(['PullRequestCommit', 'IssueComment']) });
    let button = timeline().querySelector('.github-PrTimeline-loadMoreButton')!;
    assert.strictEqual(button.textContent, 'Load More');
    assert.isFalse(loadMore.wasCalled);
    fireEvent.click(button);
    assert.isTrue(loadMore.wasCalled);
  });

  it('renders ellipses while loading', () => {
    let { timeline } = build({ hasMore: true, isLoadingMore: true });
    assert.isNotNull(timeline().querySelector('.github-PrTimeline-loadMoreButton .icon-ellipsis'));
  });
});
