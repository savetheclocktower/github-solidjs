import cx from 'classnames';
import { onCleanup, Show } from 'solid-js';

import Octicon from '../atom/octicon';

import EmojiReactionsController, {
  EMOJI_REACTIONS_CONTROLLER_REACTABLE
} from '../controllers/emoji-reactions-controller';
import {
  ISSUE_TIMELINE_CONTROLLER_ISSUE,
  useIssueTimeline
} from '../controllers/issue-timeline-controller';

import { FragmentOf, graphql, readFragment } from '../graphql/index';
import { GHOST_USER } from '../helpers';
import PeriodicRefresher from '../periodic-refresher';

import { GithubDotcomMarkdown } from './github-dotcom-markdown';
import IssueishBadge from './issueish-badge';
import IssueishTimelineView from './issueish-timeline-view';
import { useReportQueryError } from './query-error-view';

export const ISSUE_DETAIL_VIEW_REPOSITORY = graphql(`
  fragment issueDetailView_repository on Repository {
    __typename
    id
    name
    owner {
      login
    }
  }
`);

export const ISSUE_DETAIL_VIEW_ISSUE = graphql(
  `
    fragment issueDetailView_issue on Issue {
      id
      __typename
      url
      state
      number
      title
      bodyHTML
      author {
        login
        avatarUrl
        url
      }

      ...issueTimelineController_issue
      ...emojiReactionsController_reactable
    }
  `,
  [ISSUE_TIMELINE_CONTROLLER_ISSUE, EMOJI_REACTIONS_CONTROLLER_REACTABLE]
);

interface IssueDetailViewProps {
  repository: FragmentOf<typeof ISSUE_DETAIL_VIEW_REPOSITORY>;
  issue: FragmentOf<typeof ISSUE_DETAIL_VIEW_ISSUE>;

  isRefreshing: boolean;

  switchToIssueish(owner: string, name: string, number: number): Promise<void>;
  refresh(): Promise<void>;
}

/** The detail view for a GitHub issue. Pull requests have their own view. */
export default function IssueDetailView(props: IssueDetailViewProps) {
  const reportQueryError = useReportQueryError();

  // `node` returns null if the issue is gone or inaccessible. Fall back to the
  // props so a failed refresh keeps showing the last data we had.
  const repo = () =>
    readFragment(ISSUE_DETAIL_VIEW_REPOSITORY, props.repository);
  const issue = () => readFragment(ISSUE_DETAIL_VIEW_ISSUE, props.issue);

  const author = () => issue().author ?? GHOST_USER;
  const issueRef = () =>
    `${repo().owner.login}/${repo().name}#${issue().number}`;

  // Ignore a refresh requested while one is still running.
  const refresh = () => {
    if (props.isRefreshing) return Promise.resolve();
    return props.refresh().catch((err) => {
      reportQueryError('Unable to refresh issue details', err);
    });
  };

  // Auto-refresh is disabled until timeline pagination is handled, so this is
  // only used for manual refreshes. Don't call `start()`.
  const refresher = new PeriodicRefresher(IssueDetailView, {
    interval: () => 5 * 60 * 1000,
    getCurrentId: () => issue().id,
    refresh,
    minimumIntervalPerId: 2 * 60 * 1000
  });
  onCleanup(() => refresher.destroy());

  const timeline = useIssueTimeline(() => issue().url);

  const handleRefreshClick = (event: MouseEvent) => {
    event.preventDefault();
    refresher.refreshNow(true);
  };

  return (
    <div class="github-IssueishDetailView native-key-bindings">
      <div class="github-IssueishDetailView-container">
        <header class="github-IssueishDetailView-header">
          <div class="github-IssueishDetailView-headerColumn">
            <a class="github-IssueishDetailView-avatar" href={author().url}>
              <img
                class="github-IssueishDetailView-avatarImage"
                src={author().avatarUrl}
                title={author().login}
                alt={author().login}
              />
            </a>
          </div>

          <div class="github-IssueishDetailView-headerColumn is-flexible">
            <div class="github-IssueishDetailView-headerRow is-fullwidth">
              <a class="github-IssueishDetailView-title" href={issue().url}>
                {issue().title}
              </a>
            </div>
            <div class="github-IssueishDetailView-headerRow">
              <IssueishBadge
                class="github-IssueishDetailView-headerBadge"
                type={issue().__typename}
                state={issue().state}
              />
              <Octicon
                icon="repo-sync"
                class={cx('github-IssueishDetailView-headerRefreshButton', {
                  refreshing: props.isRefreshing
                })}
                onClick={handleRefreshClick}
              />
              <a
                class="github-IssueishDetailView-headerLink"
                title="open on GitHub.com"
                href={issue().url}
              >
                {issueRef()}
              </a>
            </div>
          </div>
        </header>

        <div class="github-IssueishDetailView-issueBody">
          <GithubDotcomMarkdown
            html={issue().bodyHTML || '<em>No description provided.</em>'}
            switchToIssueish={props.switchToIssueish}
          />
          <EmojiReactionsController reactable={issue()} />
          <Show when={timeline.isLoaded()}>
            <IssueishTimelineView
              edges={timeline.edges()}
              issueish={null}
              hasMore={timeline.hasMore()}
              isLoadingMore={timeline.isLoadingMore()}
              loadMore={timeline.loadMore}
              switchToIssueish={props.switchToIssueish}
            />
          </Show>
        </div>

        <footer class="github-IssueishDetailView-footer">
          <a
            class="github-IssueishDetailView-footerLink icon icon-mark-github"
            href={issue().url}
          >
            {issueRef()}
          </a>
        </footer>
      </div>
    </div>
  );
}
