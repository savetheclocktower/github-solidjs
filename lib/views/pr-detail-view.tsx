import { Tabs } from '@ark-ui/solid/tabs';
import { TextEditor } from 'atom';
import cx from 'classnames';
import { onCleanup, Show } from 'solid-js';

import Octicon from '../atom/octicon';
import { TabList } from '../atom/ui/tabs';

import EnableableOperation from '../models/enableable-operation';
import { Endpoint } from '../models/endpoint';
import Repository from '../models/repository';

import EmojiReactionsController, {
  EMOJI_REACTIONS_CONTROLLER_REACTABLE
} from '../controllers/emoji-reactions-controller';
import { IssueishDetailControllerProps } from '../controllers/issueish-detail-controller';
import { CHECKOUT_STATES } from '../controllers/pr-checkout-controller';
import { usePullRequestTimeline } from '../controllers/pr-timeline-controller';

import PullRequestChangedFilesContainer from '../containers/pr-changed-files-container';

import type { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { FragmentOf, graphql, readFragment } from '../graphql/index';
import { GHOST_USER } from '../helpers';
import { SubTab } from '../items/issueish-detail-item';
import PeriodicRefresher from '../periodic-refresher';
import { RefCallback } from '../utils/types';

import CheckoutButton from './checkout-button';
import { GithubDotcomMarkdown } from './github-dotcom-markdown';
import IssueishBadge from './issueish-badge';
import IssueishTimelineView from './issueish-timeline-view';
import { ItemType } from './multi-file-patch-view';
import PullRequestCommitsView, {
  PR_COMMITS_VIEW_PULL_REQUEST
} from './pr-commits-view';
import PullRequestStatusesView, {
  PR_STATUSES_VIEW_PULL_REQUEST
} from './pr-statuses-view';
import { useReportQueryError } from './query-error-view';
import ReviewsFooterView from './reviews-footer-view';

export const PR_DETAIL_VIEW_REPOSITORY = graphql(`
  fragment prDetailView_repository on Repository {
    __typename
    id
    name
    owner {
      login
    }
  }
`);

export const PR_DETAIL_VIEW_PULL_REQUEST = graphql(
  `
    fragment prDetailView_pullRequest on PullRequest {
      id
      __typename
      url
      isCrossRepository
      changedFiles
      state
      number
      title
      bodyHTML
      baseRefName
      headRefName
      countedCommits: commits {
        totalCount
      }
      author {
        login
        avatarUrl
        url
      }

      ...prCommitsView_pullRequest
      ...prStatusesView_pullRequest
      # ...prTimelineController_pullRequest
      ...emojiReactionsController_reactable
    }
  `,
  [
    PR_COMMITS_VIEW_PULL_REQUEST,
    PR_STATUSES_VIEW_PULL_REQUEST,
    EMOJI_REACTIONS_CONTROLLER_REACTABLE
  ]
);

interface PullRequestDetailViewProps {
  repository: FragmentOf<typeof PR_DETAIL_VIEW_REPOSITORY>;
  pullRequest: FragmentOf<typeof PR_DETAIL_VIEW_PULL_REQUEST>;

  // Local model objects
  localRepository: Repository;
  checkoutOperation: EnableableOperation;
  workdirPath?: string;

  // Review comment threads
  reviewCommentsLoading: boolean;
  reviewCommentsTotalCount: number;
  reviewCommentsResolvedCount: number;
  reviewCommentThreads: RCAGroupedCommentsByThread;

  // Connection information
  endpoint: Endpoint;

  // Action functions
  openCommit(commit: { sha: string }): Promise<object>;
  openReviews(): Promise<object>;
  switchToIssueish(owner: string, name: string, number: number): Promise<void>;
  destroy(): void;
  refresh(): Promise<void>;

  // Local state
  isRefreshing: boolean;

  // Item context
  itemType: ItemType;
  refEditor: RefCallback<TextEditor>;

  // Tab management
  initChangedFilePath?: string;
  initChangedFilePosition?: SubTab;
  selectedTab: SubTab;
  onTabSelected: IssueishDetailControllerProps['onTabSelected'];
  onOpenFilesTab: IssueishDetailControllerProps['onOpenFilesTab'];
}

export default function PullRequestDetailView(
  props: PullRequestDetailViewProps
) {
  const reportQueryError = useReportQueryError();

  // Ignore a refresh requested while one is still running.
  const refresh = () => {
    if (props.isRefreshing) return Promise.resolve();
    return props.refresh().catch((err) => {
      reportQueryError('Unable to refresh pull request details', err);
    });
  };

  const repo = () => readFragment(PR_DETAIL_VIEW_REPOSITORY, props.repository);
  const pr = () => readFragment(PR_DETAIL_VIEW_PULL_REQUEST, props.pullRequest);

  const author = () => pr().author || GHOST_USER;
  const onBranch = () =>
    props.checkoutOperation.why() === CHECKOUT_STATES.CURRENT;

  // Auto-refresh is disabled for now until pagination is handled.
  let refresher = new PeriodicRefresher(PullRequestDetailView, {
    interval: () => 5 * 60 * 1000,
    getCurrentId: () => pr().id,
    refresh,
    minimumIntervalPerId: 2 * 60 * 1000
  });
  onCleanup(() => refresher.destroy());

  const timeline = usePullRequestTimeline(() => pr().url);

  const handleRefreshClick = (event: MouseEvent) => {
    event.preventDefault();
    refresher?.refreshNow(true);
  };

  const refreshButtonClassNames = () =>
    cx('github-IssueishDetailView-headerRefreshButton', {
      refreshing: props.isRefreshing
    });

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
              <a class="github-IssueishDetailView-title" href={pr().url}>
                {pr().title}
              </a>
            </div>
            <div class="github-IssueishDetailView-headerRow">
              <IssueishBadge
                class="github-IssueishDetailView-headerBadge"
                type={pr().__typename!}
                state={pr().state}
              />
              <Octicon
                icon="repo-sync"
                class={refreshButtonClassNames()}
                onClick={handleRefreshClick}
              />
              <a
                class="github-IssueishDetailView-headerLink"
                title="open on GitHub.com"
                href={pr().url}
              >
                {repo().owner.login}/{repo().name}#{pr().number}
              </a>
              <span class="github-IssueishDetailView-headerStatus">
                <PullRequestStatusesView
                  pullRequest={pr()}
                  displayType="check"
                  switchToIssueish={props.switchToIssueish}
                />
              </span>
            </div>
            <div class="github-IssueishDetailView-headerRow">
              <span class="github-IssueishDetailView-meta">
                <code class="github-IssueishDetailView-baseRefName">
                  {pr().isCrossRepository
                    ? `${repo().owner.login}/${pr().baseRefName}`
                    : pr().baseRefName}
                </code>
                {' ‹ '}
                <code class="github-IssueishDetailView-headRefName">
                  {pr().isCrossRepository
                    ? `${author().login}/${pr().headRefName}`
                    : pr().headRefName}
                </code>
              </span>
            </div>
          </div>

          <div class="github-IssueishDetailView-headerColumn">
            <CheckoutButton
              checkoutOperation={props.checkoutOperation}
              classNamePrefix="github-IssueishDetailView-checkoutButton--"
              class="github-IssueishDetailView-checkoutButton"
            />
          </div>
        </header>

        {/* PR BODY */}
        {/* value={SubTab[props.selectedTab]}
        onValueChange={onTabSelected} */}

        <Tabs.Root
          class="github-tabs"
          value={SubTab[props.selectedTab]}
          onValueChange={(details) => {
            props.onTabSelected(SubTab[details.value as keyof typeof SubTab]);
          }}
        >
          <TabList class="github-tablist">
            <Tabs.Trigger class="github-tab" value={SubTab[SubTab.OVERVIEW]}>
              <Octicon icon="info" class="github-tab-icon" />
              Overview
            </Tabs.Trigger>
            <Tabs.Trigger
              class="github-tab"
              value={SubTab[SubTab.BUILD_STATUS]}
            >
              <Octicon icon="checklist" class="github-tab-icon" />
              Build Status
            </Tabs.Trigger>
            <Tabs.Trigger class="github-tab" value={SubTab[SubTab.COMMITS]}>
              <Octicon icon="git-commit" class="github-tab-icon" />
              Commits
              <span class="github-tab-count">
                {/* TODO: ? */}
                {pr().countedCommits?.totalCount ?? ''}
              </span>
            </Tabs.Trigger>
            <Tabs.Trigger class="github-tab" value={SubTab[SubTab.FILES]}>
              <Octicon icon="diff" class="github-tab-icon" />
              Files
              <span class="github-tab-count">{pr().changedFiles}</span>
            </Tabs.Trigger>
          </TabList>

          {/* 'Reviews' tab to be added in the future. */}

          {/* overview */}
          <Tabs.Content
            class="github-tab-panel"
            value={SubTab[SubTab.OVERVIEW]}
          >
            <div class="github-IssueishDetailView-overview">
              <GithubDotcomMarkdown
                html={pr().bodyHTML || '<em>No description provided.</em>'}
                switchToIssueish={props.switchToIssueish}
              />
              <EmojiReactionsController reactable={pr()} />
              <Show when={timeline.pullRequest()}>
                {(issueish) => (
                  <IssueishTimelineView
                    edges={timeline.edges()}
                    issueish={issueish()}
                    hasMore={timeline.hasMore()}
                    isLoadingMore={timeline.isLoadingMore()}
                    loadMore={timeline.loadMore}
                    switchToIssueish={props.switchToIssueish}
                    onBranch={onBranch()}
                    openCommit={props.openCommit}
                    openReviews={props.openReviews}
                  />
                )}
              </Show>
            </div>
          </Tabs.Content>

          {/* build status */}
          <Tabs.Content
            class="github-tab-panel"
            value={SubTab[SubTab.BUILD_STATUS]}
          >
            <div class="github-IssueishDetailView-buildStatus">
              <PullRequestStatusesView
                pullRequest={pr()}
                displayType="full"
                switchToIssueish={props.switchToIssueish}
              />
            </div>
          </Tabs.Content>

          {/* commits */}
          <Tabs.Content class="github-tab-panel" value={SubTab[SubTab.COMMITS]}>
            <PullRequestCommitsView
              pullRequest={pr()}
              onBranch={onBranch()}
              openCommit={props.openCommit}
            />
          </Tabs.Content>

          {/* files changed */}
          <Tabs.Content
            class="github-tab-panel github-IssueishDetailView-filesChanged"
            value={SubTab[SubTab.FILES]}
          >
            <PullRequestChangedFilesContainer
              localRepository={props.localRepository}
              owner={repo().owner.login}
              repo={repo().name}
              number={pr().number}
              endpoint={props.endpoint}
              reviewCommentsLoading={props.reviewCommentsLoading}
              reviewCommentThreads={props.reviewCommentThreads}
              isRefreshing={props.isRefreshing}
              workdirPath={props.workdirPath}
              itemType={props.itemType}
              refEditor={props.refEditor}
              destroy={props.destroy}
              initChangedFilePath={props.initChangedFilePath}
              initChangedFilePosition={props.initChangedFilePosition}
              onOpenFilesTab={props.onOpenFilesTab}
            />
          </Tabs.Content>
        </Tabs.Root>

        <ReviewsFooterView
          commentsResolved={props.reviewCommentsResolvedCount}
          totalComments={props.reviewCommentsTotalCount}
          openReviews={props.openReviews}
          pullRequestURL={`${pr().url}/files`}
        />
      </div>
    </div>
  );
}
