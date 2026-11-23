import { Disposable, TextEditor } from 'atom';
import { createEffect, Match, Switch } from 'solid-js';

import { useAtom } from '../atom-environment';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';

import type { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { FragmentOf, graphql, readFragment } from '../graphql/index';
import CommitDetailItem from '../items/commit-detail-item';
import { OpenFilesTabEvent, SubTab } from '../items/issueish-detail-item';
import ReviewsItem from '../items/reviews-item';
import { RefCallback } from '../utils/types';
import IssueDetailView, {
  ISSUE_DETAIL_VIEW_ISSUE,
  ISSUE_DETAIL_VIEW_REPOSITORY
} from '../views/issue-detail-view';
import { ItemType } from '../views/multi-file-patch-view';
import PullRequestDetailView, {
  PR_DETAIL_VIEW_PULL_REQUEST,
  PR_DETAIL_VIEW_REPOSITORY
} from '../views/pr-detail-view';

import PullRequestCheckoutController, {
  PR_CHECKOUT_CONTROLLER_PULL_REQUEST,
  PR_CHECKOUT_CONTROLLER_REPOSITORY
} from './pr-checkout-controller';

// const DEBUG = true;
// const CONSOLE = new Console('[IssueishDetailController]', { enabled: DEBUG });

export const ISSUEISH_DETAIL_CONTROLLER_REPOSITORY = graphql(
  `
    fragment issueishDetailController_repository on Repository {
      ...issueDetailView_repository
      ...prCheckoutController_repository
      ...prDetailView_repository
      name
      owner {
        login
      }
      # issue: issueOrPullRequest(number: $issueishNumber) {
      #   __typename
      #   ... on Issue {
      #     title
      #     number
      #     ...issueDetailView_issue
      #   }
      # }
      # pullRequest: issueOrPullRequest(number: $issueishNumber) {
      #   __typename
      #   ... on PullRequest {
      #     title
      #     number
      #     ...prCheckoutController_pullRequest
      #     ...prDetailView_pullRequest
      #   }
      # }
      issueish: issueOrPullRequest(number: $issueishNumber) {
        __typename
        ... on Issue {
          title
          number
          ...issueDetailView_issue
        }
        ... on PullRequest {
          title
          number
          ...prCheckoutController_pullRequest
          ...prDetailView_pullRequest
        }
      }
    }
  `,
  [
    ISSUE_DETAIL_VIEW_REPOSITORY,
    ISSUE_DETAIL_VIEW_ISSUE,
    PR_CHECKOUT_CONTROLLER_REPOSITORY,
    PR_DETAIL_VIEW_REPOSITORY,
    PR_CHECKOUT_CONTROLLER_PULL_REQUEST,
    PR_DETAIL_VIEW_PULL_REQUEST
  ]
);

export interface IssueishDetailControllerProps {
  // repository: GithubRepository & {
  //   // name: string;
  //   // owner: { login: string };
  //   issueish: IssueOrPullRequest;
  //   issue?: Issue;
  //   pullRequest?: PullRequest & {
  //     recentCommits: PullRequest['commits'];
  //     countedCommits: undefined;
  //   };
  // };

  // repository: IssueishDetailContainerQueryResult['repository'];
  repository: FragmentOf<typeof ISSUEISH_DETAIL_CONTROLLER_REPOSITORY>;

  // Local Repository model properties
  localRepository: Repository;
  branches: BranchSet;
  remotes: RemoteSet;
  isMerging: boolean;
  isRebasing: boolean;
  isAbsent: boolean;
  isLoading: boolean;
  isPresent: boolean;
  workdirPath?: string;
  issueishNumber: number;

  // Review comment threads
  reviewCommentsLoading: boolean;
  reviewCommentsTotalCount: number;
  reviewCommentsResolvedCount: number;
  reviewCommentThreads: RCAGroupedCommentsByThread;

  // Connection information
  endpoint: Endpoint;

  // Action methods
  onTitleChange(newTitle: string): void;
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
  destroy(): void;
  refresh(): Promise<void>;

  // State
  isRefreshing: boolean;

  // Item context
  itemType: ItemType;
  refEditor: RefCallback<TextEditor>;

  // For opening files-changed tab
  initChangedFilePath?: string;
  initChangedFilePosition?: number;
  selectedTab: SubTab;
  onTabSelected(index: SubTab): unknown;
  onOpenFilesTab(callback: (event: OpenFilesTabEvent) => unknown): Disposable;
}

export default function IssueishDetailController(
  props: IssueishDetailControllerProps
) {
  const { workspace } = useAtom();
  const fragment = () =>
    readFragment(ISSUEISH_DETAIL_CONTROLLER_REPOSITORY, props.repository);
  const typename = () => {
    return fragment()?.issueish?.__typename ?? null;
  };

  // Each narrows the issueish to one type, or returns `null`.
  const issue = () => {
    let issueish = fragment()?.issueish;
    return issueish?.__typename === 'Issue' ? issueish : null;
  };
  const pullRequest = () => {
    let issueish = fragment()?.issueish;
    return issueish?.__typename === 'PullRequest' ? issueish : null;
  };

  const openCommit = async ({ sha }: { sha: string }) => {
    if (!props.workdirPath) throw new Error('No workdir path');
    const uri = CommitDetailItem.buildURI(props.workdirPath, sha);
    return await workspace.open(uri, { pending: true });
  };

  const openReviews = async () => {
    if (typename() !== 'PullRequest' || !props.workdirPath) {
      throw new Error('Cannot open review');
    }

    const uri = ReviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: fragment()?.owner.login ?? '',
      repo: fragment()?.name ?? '',
      number: String(props.issueishNumber),
      workdir: props.workdirPath
    });

    return await workspace.open(uri);
  };

  const prCheckoutPullRequest = () => {
    let frag = fragment();
    return frag.issueish?.__typename === 'Issue' ? null : frag.issueish;
  };

  // let fragment = readFragment(
  //   ISSUEISH_DETAIL_CONTROLLER_REPOSITORY,
  //   props.repository
  // );

  // let prCheckoutControllerPullRequestFragment = () => {
  //   if (!props.repository) return null;
  //   let candidateFragment = readFragment(
  //     PR_CHECKOUT_CONTROLLER_PULL_REQUEST,
  //     fragment().issueish
  //   );
  //   if (!candidateFragment) return null;
  //   if (candidateFragment.__typename === 'Issue') {
  //     return null;
  //   }
  //   return candidateFragment;
  // };
  // ...
  // {
  /* <Show when={narrow(result, v => 'msg' in v)}>{success =>
    <ShowSuccess success={success()} />
  }</Show> */
  // }
  // ...

  createEffect(() => {
    const repo = fragment();
    const issueish = repo?.issueish;
    if (!repo || !issueish) return;
    const prefix = issueish.__typename === 'PullRequest' ? 'PR:' : 'Issue:';
    props.onTitleChange(
      `${prefix} ${repo.owner.login}/${repo.name}#${issueish.number} — ${issueish.title}`
    );
  });

  return (
    <Switch>
      <Match when={!fragment() || (!issue() && !pullRequest())}>
        <div>Issue/PR #{props.issueishNumber} not found</div>
      </Match>
      <Match when={issue()}>
        {(issueish) => (
          <IssueDetailView
            repository={fragment()}
            issue={issueish()}
            switchToIssueish={props.switchToIssueish}
            refresh={props.refresh}
            isRefreshing={props.isRefreshing}
          />
        )}
      </Match>
      <Match when={prCheckoutPullRequest() && pullRequest()}>
        {(pr) => (
          <>
            <PullRequestCheckoutController
              repository={fragment()!}
              pullRequest={prCheckoutPullRequest()!}
              localRepository={props.localRepository}
              isAbsent={props.isAbsent}
              isLoading={props.isLoading}
              isPresent={props.isPresent}
              isMerging={props.isMerging}
              isRebasing={props.isRebasing}
              branches={props.branches}
              remotes={props.remotes}
            >
              {(checkoutOperation) => (
                <PullRequestDetailView
                  repository={props.repository}
                  pullRequest={pr()}
                  refresh={props.refresh}
                  isRefreshing={props.isRefreshing}
                  checkoutOperation={checkoutOperation}
                  localRepository={props.localRepository}
                  reviewCommentsLoading={props.reviewCommentsLoading}
                  reviewCommentsTotalCount={props.reviewCommentsTotalCount}
                  reviewCommentsResolvedCount={
                    props.reviewCommentsResolvedCount
                  }
                  reviewCommentThreads={props.reviewCommentThreads}
                  endpoint={props.endpoint}
                  openCommit={openCommit}
                  openReviews={openReviews}
                  switchToIssueish={props.switchToIssueish}
                  destroy={props.destroy}
                  itemType={props.itemType}
                  refEditor={props.refEditor}
                  initChangedFilePath={props.initChangedFilePath}
                  initChangedFilePosition={props.initChangedFilePosition}
                  selectedTab={props.selectedTab}
                  onTabSelected={props.onTabSelected}
                  onOpenFilesTab={props.onOpenFilesTab}
                  workdirPath={props.workdirPath}
                />
              )}
            </PullRequestCheckoutController>
          </>
        )}
      </Match>
    </Switch>
  );
}
