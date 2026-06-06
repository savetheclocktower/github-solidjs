import {
  Repository as GithubRepository,
  PullRequest,
  PullRequestConnection
} from '@octokit/graphql-schema';
import { useQuery } from '@tanstack/solid-query';
import { Workspace } from 'atom';
import { Accessor, Match, Switch, createMemo, mergeProps } from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import Issueish from '../models/issueish';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';

import IssueishListController, {
  ISSUEISH_LIST_CONTROLLER_RESULTS
} from '../controllers/issueish-list-controller';

import { ResultOf, graphql } from '../graphql/index';
import { CHECK_RUN_PAGE_SIZE, CHECK_SUITE_PAGE_SIZE } from '../helpers';
import { gqlQuery, useGithubClient } from '../hooks/use-github-client';
import { KEYS } from '../queries/keys';
import Console from '../utils/console';
import CreatePullRequestTile from '../views/create-pull-request-tile';
import { QueryError, UnknownQueryError } from '../views/query-error-view';

const DEBUG = true;
const CONSOLE = new Console('[CurrentPullRequestContainer]', {
  enabled: DEBUG
});

const QUERY = graphql(
  `
    query currentPullRequestContainerQuery(
      $headOwner: String!
      $headName: String!
      $headRef: String!
      $first: Int!
      $checkSuiteCount: Int!
      $checkSuiteCursor: String
      $checkRunCount: Int!
      $checkRunCursor: String
    ) {
      repository(owner: $headOwner, name: $headName) {
        ref(qualifiedName: $headRef) {
          associatedPullRequests(first: $first, states: [OPEN]) {
            totalCount
            nodes {
              ...issueishListController_results
            }
          }
        }
      }
    }
  `,
  [ISSUEISH_LIST_CONTROLLER_RESULTS]
);

type QueryResponse = ResultOf<typeof QUERY>;
type QueryResult = NonNullable<
  NonNullable<
    NonNullable<QueryResponse['repository']>['ref']
  >['associatedPullRequests']
>;

// What the query function will actually return.
// type QueryResult = PullRequestConnection & {
//   nodes: PullRequest[];
// };

// What the GraphQL query returns.
// interface QueryResponse {
//   repository: Pick<GithubRepository, 'ref'>;
// }

interface QueryParams {
  headOwner: string | null;
  headName: string | null;
  headRef: string;
  first: number;
  checkSuiteCount: number;
  checkSuiteCursor: string | null;
  checkRunCount: number;
  checkRunCursor: string | null;
  [key: string]: unknown;
}

interface CurrentPullRequestContainerProps {
  repository: any;

  // Connection
  endpoint: Endpoint;
  token: string;

  // Search constraints
  limit?: number;

  // Atom environment
  workspace?: Workspace;

  // Repository model attributes
  workingDirectory?: string;
  remote: AbstractRemote;
  remotes: RemoteSet;
  branches: BranchSet;
  aheadCount?: number;
  pushInProgress: boolean;

  // Actions
  onOpenIssueish(issueish: Issueish): Promise<object>;
  onOpenReviews(issueish: Issueish): Promise<object>;
  onCreatePr(): unknown;
}

function createCurrentPullRequestContainerQuery(
  variables: Accessor<QueryParams | null>
) {
  const client = useGithubClient();
  CONSOLE.log(
    'createCurrentPullRequestContainerQuery using client:',
    client(),
    performance.now()
  );
  // UGH. Should be paginated? Let's start with non-paginated and progress from
  // there.
  return useQuery<QueryResult, QueryError>(() => {
    let vars: Partial<QueryParams> = variables() ?? {};
    let { headOwner, headName, headRef, first } = vars;
    return {
      queryKey: KEYS.currentPullRequestContainer(
        headOwner,
        headName,
        headRef,
        first
      ),
      async queryFn() {
        let vars = variables();
        CONSOLE.log('Requesting with variables:', vars);
        let response = await gqlQuery<QueryResponse, QueryParams>(
          client(),
          QUERY,
          vars!
        );
        CONSOLE.log('Response:', response);
        let result = response.repository?.ref?.associatedPullRequests;
        if (!result) {
          throw new UnknownQueryError('No such pull requests');
        }
        return result; //as QueryResult;
      },
      enabled: variables() !== null
    };
  });
}

export default function CurrentPullRequestContainer(
  rawProps: CurrentPullRequestContainerProps
) {
  const props = mergeProps(
    {
      limit: 5
    },
    rawProps
  );
  CONSOLE.log('Props:', { ...props });

  const queryVariables = createMemo<QueryParams | null>(() => {
    const head = props.branches.getHeadBranch();
    if (!head.isPresent()) {
      CONSOLE.error(
        'queryVariables = null because head is present?',
        head.isPresent()
      );
      return null;
    }
    const push = head.getPush();
    if (!push.isPresent() || !push.isRemoteTracking()) {
      CONSOLE.error(
        'queryVariables = null because push is present?',
        push.isPresent(),
        'and is remote tracking?',
        push.isRemoteTracking()
      );
      return null;
    }
    const pushRemote = props.remotes.withName(push.getRemoteName());
    if (!pushRemote.isPresent() || !pushRemote.isGithubRepo()) {
      CONSOLE.error(
        'queryVariables = null because remote is present?',
        pushRemote.isPresent(),
        'and is GitHub repo?',
        !pushRemote.isGithubRepo()
      );
      return null;
    }

    return {
      headOwner: pushRemote.getOwner(),
      headName: pushRemote.getRepo(),
      headRef: push.getRemoteRef(),
      first: props.limit,
      checkSuiteCount: CHECK_SUITE_PAGE_SIZE,
      checkSuiteCursor: null,
      checkRunCount: CHECK_RUN_PAGE_SIZE,
      checkRunCursor: null
    };
  });

  const $query = createCurrentPullRequestContainerQuery(queryVariables);

  const renderEmptyTile = () => {
    return (
      <CreatePullRequestTile
        repository={props.repository}
        remote={props.remote}
        branches={props.branches}
        aheadCount={props.aheadCount}
        pushInProgress={props.pushInProgress}
        onCreatePr={props.onCreatePr}
      />
    );
  };

  const controllerProps = () => ({
    title: 'Checked out pull request',
    onOpenIssueish: props.onOpenIssueish,
    onOpenReviews: props.onOpenReviews,
    emptyComponent: renderEmptyTile,
    needReviewsButton: true
  });

  const listControllerResults = () => {
    return ($query.data?.nodes ?? []).filter((node) => !!node);
  };

  return (
    <Switch>
      <Match when={$query.isError}>
        <IssueishListController
          isLoading={false}
          error={$query.error!}
          {...controllerProps()}
        />
      </Match>
      <Match when={!props.repository || !props.repository.ref}>
        <IssueishListController isLoading={false} {...controllerProps()} />
      </Match>
      <Match when={$query.isSuccess}>
        <IssueishListController
          total={$query.data!.totalCount}
          results={listControllerResults()}
          isLoading={false}
          endpoint={props.endpoint}
          resultFilter={(issueish: Issueish) =>
            issueish.getHeadRepositoryID() === props.repository.id
          }
          {...controllerProps()}
        />
      </Match>
    </Switch>
  );
}
