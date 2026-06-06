import { Tabs, type TabsRootProps } from '@ark-ui/solid/tabs';
import {
  Repository as GithubRepository,
  PullRequest,
  PullRequestReviewComment,
  PullRequestReviewThread
} from '@octokit/graphql-schema';
import { useQuery } from '@tanstack/solid-query';
import {
  CommandRegistry,
  Config,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';
import cx from 'classnames';
import { Ref, createEffect, createSignal, onCleanup, onMount } from 'solid-js';

import Octicon from '../atom/octicon';

import EnableableOperation from '../models/enableable-operation';
import { Endpoint } from '../models/endpoint';
import Refresher from '../models/refresher';
import Repository from '../models/repository';

import EmojiReactionsController, {
  EMOJI_REACTIONS_CONTROLLER_REACTABLE
} from '../controllers/emoji-reactions-controller';
import { IssueishDetailControllerProps } from '../controllers/issueish-detail-controller';
import { CHECKOUT_STATES } from '../controllers/pr-checkout-controller';
import { PR_TIMELINE_CONTROLLER_PULL_REQUEST } from '../controllers/pr-timeline-controller';

import {
  FragmentOf,
  ResultOf,
  VariablesOf,
  graphql,
  readFragment
} from '../graphql/index';
import { GHOST_USER, PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { SubTab } from '../items/issueish-detail-item';
import PeriodicRefresher from '../periodic-refresher';
import { KEYS } from '../queries/keys';

import CheckoutButton from './checkout-button';
import { GithubDotcomMarkdown } from './github-dotcom-markdown';
import IssueishBadge from './issueish-badge';
import { ItemType } from './multi-file-patch-view';
import PullRequestCommitsView, {
  PR_COMMITS_VIEW_PULL_REQUEST
} from './pr-commits-view';
import PullRequestStatusesView, {
  PR_STATUSES_VIEW_PULL_REQUEST
} from './pr-statuses-view';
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

const QUERY = graphql(
  `
    query prDetailViewRefetchQuery(
      $repoId: ID!
      $issueishId: ID!
      # $timelineCount: Int!
      # $timelineCursor: String
      $commitCount: Int!
      $commitCursor: String
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      repository: node(id: $repoId) {
        ...prDetailView_repository
      }

      pullRequest: node(id: $issueishId) {
        ...prDetailView_pullRequest
      }
    }
  `,
  [PR_DETAIL_VIEW_REPOSITORY, PR_DETAIL_VIEW_PULL_REQUEST]
);

type QueryParams = VariablesOf<typeof QUERY>;
type QueryResult = ResultOf<typeof QUERY>;

// interface QueryResult {
//   repository: GithubRepository;
//   pullRequest: PullRequest & {
//     recentCommits: PullRequest['commits'];
//     countedCommits?: {
//       totalCount: number;
//     };
//   };
// }
//
// interface QueryParams {
//   repoId: string;
//   issueishId: string;
//   timelineCount: number;
//   timelineCursor?: string | null;
//   commitCount: number;
//   commitCursor?: string | null;
//   checkSuiteCount: number;
//   checkSuiteCursor?: string | null;
//   checkRunCount: number;
//   checkRunCursor?: string | null;
// }

function usePrDetailViewQuery(
  _repo: PullRequestDetailViewProps['repository'],
  _pr: PullRequestDetailViewProps['pullRequest']
) {
  const client = useGithubClient();

  const repo = readFragment(PR_DETAIL_VIEW_REPOSITORY, _repo);
  const pr = readFragment(PR_DETAIL_VIEW_PULL_REQUEST, _pr);

  const params = () => ({
    repoId: repo.id,
    issueishId: pr.id,
    // timelineCount: PAGE_SIZE,
    // timelineCursor: null,
    commitCount: PAGE_SIZE,
    commitCursor: null,
    checkSuiteCount: PAGE_SIZE,
    checkSuiteCursor: null,
    checkRunCount: PAGE_SIZE,
    checkRunCursor: null
  });

  return useQuery(() => ({
    queryKey: KEYS.pullRequestDetail(pr.url),
    async queryFn() {
      return await gqlQuery<QueryResult, QueryParams>(
        client(),
        QUERY,
        params()
      );
    }
  }));
}

interface PullRequestDetailViewProps {
  repository: FragmentOf<typeof PR_DETAIL_VIEW_REPOSITORY>;
  pullRequest: FragmentOf<typeof PR_DETAIL_VIEW_PULL_REQUEST>;
  // repository: IssueishDetailControllerProps['repository'];
  // pullRequest: IssueishDetailControllerProps['repository']['pullRequest'] & {
  //   recentCommits: PullRequest['commits'];
  //   countedCommits: undefined;
  // };

  // Local model objects
  localRepository: Repository;
  checkoutOperation: EnableableOperation;
  workdirPath?: string;

  // Review comment threads
  reviewCommentsLoading: boolean;
  reviewCommentsTotalCount: number;
  reviewCommentsResolvedCount: number;
  reviewCommentThreads: Array<{
    thread: PullRequestReviewThread;
    comments: PullRequestReviewComment[];
  }>;

  // Connection information
  endpoint: Endpoint;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  keymaps: KeymapManager;
  tooltips: TooltipManager;
  workspace: Workspace;

  // Action functions
  openCommit(commit: { sha: string }): Promise<object>;
  openReviews(): Promise<object>;
  switchToIssueish(owner: string, name: string, number: number): Promise<void>;
  destroy(): void;

  // Item context
  itemType: ItemType;
  refEditor: Ref<TextEditor>;

  // Tab management
  initChangedFilePath?: string;
  initChangedFilePosition?: SubTab;
  selectedTab: number; // TODO
  onTabSelected: IssueishDetailControllerProps['onTabSelected'];
  onOpenFilesTab: IssueishDetailControllerProps['onOpenFilesTab'];
}

export default function PullRequestDetailView(
  props: PullRequestDetailViewProps
) {
  const $query = usePrDetailViewQuery(props.repository, props.pullRequest);

  const isRefreshing = () => $query.isRefetching;
  const refresh = () => $query.refetch();
  const repo = () => {
    let frag = readFragment(
      PR_DETAIL_VIEW_REPOSITORY,
      $query.data?.repository ?? props.repository
    );
    if (frag.__typename !== 'Repository') {
      throw new Error('Data mismatch');
    }
    return frag;
  };
  const pr = () => {
    let frag = readFragment(
      PR_DETAIL_VIEW_PULL_REQUEST,
      $query.data?.pullRequest ?? props.pullRequest
    );
    if (frag.__typename !== 'PullRequest') {
      throw new Error('Data mismatch');
    }
    return frag;
  };

  const author = () => pr().author || GHOST_USER;
  const onBranch = () =>
    props.checkoutOperation.why() === CHECKOUT_STATES.CURRENT;

  let refresher: PeriodicRefresher | undefined;

  onMount(() => {
    refresher = new PeriodicRefresher(PullRequestDetailView, {
      interval: () => 5 * 60 * 1000,
      getCurrentId: () => pr().id,
      refresh,
      minimumIntervalPerId: 2 * 60 * 1000
    });
  });

  onCleanup(() => refresher?.destroy());

  const handleRefreshClick = (event: MouseEvent) => {
    event.preventDefault();
    refresher?.refreshNow(true);
  };

  createEffect(() => {
    console.log('Selected tab:', props.selectedTab, SubTab[props.selectedTab]);
  });

  const onTabSelected: TabsRootProps['onValueChange'] = (details) => {
    let val = SubTab[details.value as any] as unknown as SubTab;
    console.log('NEW VALUE:', val);
    props.onTabSelected(val);
  };

  const refreshButtonClassNames = () =>
    cx('github-IssueishDetailView-headerRefreshButton', {
      refreshing: isRefreshing()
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
              class="github-IssueishDetailView-checkoutButton'"
            />
          </div>
        </header>

        {/* PR BODY */}
        {/* value={SubTab[props.selectedTab]}
        onValueChange={onTabSelected} */}

        <Tabs.Root>
          <Tabs.List class="github-tablist">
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
          </Tabs.List>

          {/* 'Reviews' tab to be added in the future. */}

          {/* overview */}
          <Tabs.Content value={SubTab[SubTab.OVERVIEW]}>
            <div class="github-IssueishDetailView-overview">
              <GithubDotcomMarkdown
                markdown={pr().bodyHTML || '<em>No description provided.</em>'}
                switchToIssueish={props.switchToIssueish}
              />
              <EmojiReactionsController
                reactable={pr()}
                tooltips={props.tooltips}
              />
              {/* <PullRequestTimelineController
                onBranch={onBranch}
                openCommit={props.openCommit}
                pullRequest={pullRequest}
                switchToIssueish={props.switchToIssueish}
              /> */}
            </div>
          </Tabs.Content>

          {/* build status */}
          <Tabs.Content value={SubTab[SubTab.BUILD_STATUS]}>
            <div class="github-IssueishDetailView-buildStatus">
              <PullRequestStatusesView
                pullRequest={pr()}
                displayType="full"
                switchToIssueish={props.switchToIssueish}
              />
            </div>
          </Tabs.Content>

          {/* commits */}
          <Tabs.Content value={SubTab[SubTab.COMMITS]}>
            <PullRequestCommitsView
              pullRequest={pr()}
              onBranch={onBranch()}
              openCommit={props.openCommit}
            />
          </Tabs.Content>

          {/* files changed */}
          <Tabs.Content
            value={SubTab[SubTab.FILES]}
            class="github-IssueishDetailView-filesChanged"
          >
            {/* <PullRequestChangedFilesContainer
              localRepository={props.localRepository}
              owner={props.repository.owner.login}
              repo={props.repository.name}
              number={pr().number}
              endpoint={props.endpoint}
              reviewCommentsLoading={props.reviewCommentsLoading}
              reviewCommentThreads={props.reviewCommentThreads}
              workspace={props.workspace}
              commands={props.commands}
              keymaps={props.keymaps}
              tooltips={props.tooltips}
              config={props.config}
              workdirPath={props.workdirPath}
              itemType={props.itemType}
              refEditor={props.refEditor}
              destroy={props.destroy}
              shouldRefetch={isRefreshing()}
              switchToIssueish={props.switchToIssueish}
              pullRequest={props.pullRequest}
              initChangedFilePath={props.initChangedFilePath}
              initChangedFilePosition={props.initChangedFilePosition}
              onOpenFilesTab={props.onOpenFilesTab}
            /> */}
          </Tabs.Content>
        </Tabs.Root>

        <ReviewsFooterView
          commentsResolved={props.reviewCommentsResolvedCount}
          totalComments={props.reviewCommentsTotalCount}
          openReviews={props.openReviews}
          pullRequestURL={`${props.pullRequest.url}/files`}
        />
      </div>
    </div>
  );
}
