import {
  Repository as GithubRepository,
  Issue,
  IssueOrPullRequest,
  PullRequest,
  PullRequestReviewComment,
  PullRequestReviewThread
} from '@octokit/graphql-schema';
import {
  CommandRegistry,
  Config,
  Disposable,
  KeymapManager,
  TextEditor,
  TooltipManager,
  Workspace
} from 'atom';

import { Match, Ref, Switch } from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';

import type { QueryResult as IssueishDetailContainerQueryResult } from '../containers/issueish-detail-container';

import { FragmentOf, graphql, readFragment } from '../graphql/index';
import { narrow } from '../helpers';
import CommitDetailItem from '../items/commit-detail-item';
import { OpenFilesTabEvent, SubTab } from '../items/issueish-detail-item';
import ReviewsItem from '../items/reviews-item';
import Console from '../utils/console';
import {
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

const DEBUG = true;
const CONSOLE = new Console('[IssueishDetailController]', { enabled: DEBUG });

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

  // Action methods
  onTitleChange(newTitle: string): void;
  switchToIssueish(owner: string, repo: string, number: number): Promise<void>;
  destroy(): void;

  // Item context
  itemType: ItemType;
  refEditor: Ref<TextEditor>;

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
  CONSOLE.log('Props:', { ...props });
  const fragment = () =>
    readFragment(ISSUEISH_DETAIL_CONTROLLER_REPOSITORY, props.repository);
  const typename = () => {
    return fragment()?.issueish?.__typename ?? null;
  };

  const issue = () => (typename() === 'Issue' ? fragment()?.issueish : null);
  const pullRequest = () =>
    typename() === 'PullRequest' ? fragment()?.issueish : null;

  const openCommit = async ({ sha }: { sha: string }) => {
    if (!props.workdirPath) throw new Error('No workdir path');
    const uri = CommitDetailItem.buildURI(props.workdirPath, sha);
    return await props.workspace.open(uri, { pending: true });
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

    return await props.workspace.open(uri);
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
  {
    /* <Show when={narrow(result, v => 'msg' in v)}>{success =>
    <ShowSuccess success={success()} />
  }</Show> */
  }
  // ...
  return (
    <Switch fallback={<p>(shrug)</p>}>
      <Match when={!fragment() || !issue() || !pullRequest()}>
        <div>Issue/PR #{props.issueishNumber} not found</div>
      </Match>

      <Match
        when={
          typename() === 'PullRequest' &&
          !issue() &&
          prCheckoutPullRequest() &&
          fragment()
        }
      >
        {(frag) => (
          <>
            <p>It is a pull request! (temporary)</p>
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
                  pullRequest={frag().issueish}
                  checkoutOperation={checkoutOperation}
                  localRepository={props.localRepository}
                  reviewCommentsLoading={props.reviewCommentsLoading}
                  reviewCommentsTotalCount={props.reviewCommentsTotalCount}
                  reviewCommentsResolvedCount={
                    props.reviewCommentsResolvedCount
                  }
                  reviewCommentThreads={props.reviewCommentThreads}
                  endpoint={props.endpoint}
                  workspace={props.workspace}
                  commands={props.commands}
                  keymaps={props.keymaps}
                  tooltips={props.tooltips}
                  config={props.config}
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
