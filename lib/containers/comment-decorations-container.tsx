// import CommentDecorationsController from '../controllers/comment-decorations-controller';
// import ObserveModel from '../views/observe-model';
// import RelayEnvironment from '../views/relay-environment';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
// import { QueryRenderer, graphql } from 'react-relay';
import { useQuery } from '@tanstack/solid-query';
import pProps from 'p-props';
import {
  createEffect,
  createMemo,
  createResource,
  createSignal,
  on,
  onCleanup,
  Show
} from 'solid-js';

import BranchSet from '../models/branch-set';
import { Endpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import MultiFilePatch from '../models/patch/multi-file-patch';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';

import CommentDecorationsController from '../controllers/comment-decorations-controller';

import { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { graphql, ResultOf, VariablesOf } from '../graphql/index';
import { useCommentTranslations } from '../hooks/use-comment-translations';
import {
  GithubClientProvider,
  gqlQuery,
  useGithubClient
} from '../hooks/use-github-client';
import { useModelValue } from '../hooks/use-model-value';
import { KEYS } from '../queries/keys';

import { useAggregatedReviews } from './aggregated-reviews-container';
import { usePullRequestPatch } from './pr-patch-container';

interface CommentDecorationsContainerProps {
  localRepository: Repository;
  loginModel: GithubLoginModel;
}

export interface CommentDecorationsContainerData {
  branches: BranchSet;
  remotes: RemoteSet;
  currentRemote: AbstractRemote;
  /** Asserted so that we can filter out `null`s. */
  workingDirectoryPath: string;
}

export default function CommentDecorationsContainer(
  props: CommentDecorationsContainerProps
) {
  // 1. Local repository data, refetched whenever the repository updates
  //    (checkouts, fetches…). `createResource` alone fetches once per
  //    repository object.
  const repoLoaded = useModelValue(
    () => props.localRepository,
    (repo) => repo.isPresent(),
    (repo, cb) => repo.onDidChangeState(cb)
  );
  const [repoVersion, setRepoVersion] = createSignal(0);
  createEffect(
    on(
      () => props.localRepository,
      (repo) => {
        const sub = repo.onDidUpdate(() => setRepoVersion((v) => v + 1));
        onCleanup(() => sub.dispose());
      }
    )
  );
  const [repoData] = createResource(
    () =>
      repoLoaded()
        ? { repo: props.localRepository, version: repoVersion() }
        : false,
    ({ repo }) => fetchRepositoryData(repo)
  );

  // 2. A token for the current remote's host. We never prompt: no usable
  //    token means no decorations. (Re-runs when repoData changes; the original
  //    also re-fetched when the login model updated, so bump on
  //    `props.loginModel.onDidUpdate` the same way as above.)
  const [token] = createResource(repoData, (data) =>
    fetchToken(props.loginModel, data)
  );
  const usableToken = () => {
    const t = token();
    return typeof t === 'string' ? t : null; // UNAUTHENTICATED, INSUFFICIENT, Error → null
  };

  const fetchRepositoryData = async (
    repo: Repository
  ): Promise<CommentDecorationsContainerData> => {
    const workingDirectoryPath = repo.getWorkingDirectoryPath();
    if (workingDirectoryPath === null) {
      throw new Error('Expected a working directory for a present repository');
    }
    let result = await pProps({
      branches: repo.getBranches(),
      remotes: repo.getRemotes(),
      currentRemote: repo.getCurrentGitHubRemote(),
      workingDirectoryPath
    });
    return result;
  };

  const fetchToken = async (
    loginModel: GithubLoginModel,
    repoData: CommentDecorationsContainerData
  ) => {
    if (!repoData.currentRemote.isGithubRepo()) return null;
    try {
      const endpoint = repoData.currentRemote.getEndpoint();
      if (!endpoint) return null;
      return loginModel.getToken(endpoint.getLoginAccount());
    } catch (err) {
      console.error(err);
      return null;
    }
  };

  // 3. What to query: the head branch's push target, if it's a GitHub repo.
  const target = createMemo(() => {
    const data = repoData();
    if (!data) return null;
    const head = data.branches.getHeadBranch();
    if (!head.isPresent()) return null;
    const push = head.getPush();
    if (!push.isPresent() || !push.isRemoteTracking()) return null;
    const pushRemote = data.remotes.withName(push.getRemoteName());
    if (!pushRemote.isPresent() || !pushRemote.isGithubRepo()) return null;
    const endpoint = data.currentRemote.getEndpoint();
    if (!endpoint) return null;
    return {
      endpoint,
      headOwner: pushRemote.getOwner()!,
      headName: pushRemote.getRepo()!,
      headRef: push.getRemoteRef(),
      repoData: data
    };
  });

  return (
    <Show when={usableToken() !== null ? target() : null}>
      {(t) => (
        <GithubClientProvider token={usableToken()!}>
          <CommentDecorationsForBranch
            {...t()}
            localRepository={props.localRepository}
          />
        </GithubClientProvider>
      )}
    </Show>
  );
}

const QUERY = graphql(`
  query commentDecorationsContainerQuery(
    $headOwner: String!
    $headName: String!
    $headRef: String!
  ) {
    repository(owner: $headOwner, name: $headName) {
      ref(qualifiedName: $headRef) {
        associatedPullRequests(first: 1, states: [OPEN]) {
          nodes {
            id
            url
            number
            headRefOid
            headRefName
            headRepository {
              name
              owner {
                login
              }
            }
            repository {
              name
              owner {
                login
              }
            }
          }
        }
      }
    }
  }
`);

type QueryResult = ResultOf<typeof QUERY>;

/** The pull request associated with the head branch, as the query returns it. */
export type AssociatedPullRequest = NonNullable<
  NonNullable<
    NonNullable<
      NonNullable<QueryResult['repository']>['ref']
    >['associatedPullRequests']['nodes']
  >[number]
>;

/** What `CommentDecorationsContainer` resolves before querying GitHub. */
interface BranchTarget {
  localRepository: Repository;
  headOwner: string;
  headName: string;
  headRef: string;
  endpoint: Endpoint;
  repoData: CommentDecorationsContainerData;
}

type CommentDecorationsForBranchProps = BranchTarget & {
  localRepository: Repository;
};

function CommentDecorationsForBranch(props: CommentDecorationsForBranchProps) {
  const client = useGithubClient();
  const $pr = useQuery(() => ({
    queryKey: KEYS.commentDecorationsForBranch(
      props.endpoint.getHost(),
      props.headOwner,
      props.headName,
      props.headRef
    ),
    queryFn: () =>
      gqlQuery<ResultOf<typeof QUERY>, VariablesOf<typeof QUERY>>(
        client(),
        QUERY,
        {
          headOwner: props.headOwner,
          headName: props.headName,
          headRef: props.headRef
        }
      )
  }));
  createEffect(() => {
    if ($pr.error)
      console.warn('Error fetching comment decoration data:', $pr.error);
  });

  const pullRequest = () =>
    $pr.data?.repository?.ref?.associatedPullRequests.nodes?.[0] ?? null;

  return (
    <Show when={pullRequest()}>
      {(pr) => (
        <CommentDecorationsForReviews
          pullRequest={pr()}
          endpoint={props.endpoint}
          repoData={props.repoData}
          localRepository={props.localRepository}
        />
      )}
    </Show>
  );
}

/** Fetches the pull request's review threads; decorates only if there are any. */
function CommentDecorationsForReviews(
  props: Omit<CommentDecorationsForPullRequestProps, 'commentThreads'>
) {
  const reviews = useAggregatedReviews(() => props.pullRequest);

  createEffect(() => {
    const errors = reviews.errors();
    if (errors.length > 0) {
      console.warn('Errors aggregating reviews:', ...errors);
    }
  });

  // Not keyed: once shown, the decorations stay mounted while threads update.
  return (
    <Show
      when={
        reviews.errors().length === 0 && reviews.commentThreads().length > 0
      }
    >
      <CommentDecorationsForPullRequest
        {...props}
        commentThreads={reviews.commentThreads()}
      />
    </Show>
  );
}

interface CommentDecorationsForPullRequestProps {
  pullRequest: AssociatedPullRequest;
  commentThreads: RCAGroupedCommentsByThread;
  endpoint: Endpoint;
  repoData: CommentDecorationsContainerData;
  localRepository: Repository;
}

function CommentDecorationsForPullRequest(
  props: CommentDecorationsForPullRequestProps
) {
  const base = () => props.pullRequest.repository;
  const $patch = usePullRequestPatch(
    () => ({
      owner: base().owner.login,
      repo: base().name,
      number: props.pullRequest.number,
      endpoint: props.endpoint
    }),
    { largeDiffThreshold: Infinity }
  );
  createEffect(() => {
    if ($patch.error)
      console.warn(
        'Error fetching patch for current pull request:',
        $patch.error
      );
  });

  return (
    <Show when={$patch.data}>
      {(patch) => (
        <CommentDecorationsForPatch {...props} multiFilePatch={patch()} />
      )}
    </Show>
  );
}

/** Once the pull request's patch is loaded: place the comments, then decorate. */
function CommentDecorationsForPatch(
  props: CommentDecorationsForPullRequestProps & {
    multiFilePatch: MultiFilePatch;
  }
) {
  const base = () => props.pullRequest.repository;

  const translations = useCommentTranslations({
    localRepository: () => props.localRepository,
    multiFilePatch: () => props.multiFilePatch,
    commentThreads: () => props.commentThreads,
    prCommitSha: () => props.pullRequest.headRefOid
  });

  return (
    <Show when={translations()}>
      {(commentTranslations) => (
        <CommentDecorationsController
          endpoint={props.endpoint}
          owner={base().owner.login}
          repo={base().name}
          pullRequest={props.pullRequest}
          repoData={props.repoData}
          commentThreads={props.commentThreads}
          commentTranslations={commentTranslations()}
        />
      )}
    </Show>
  );
}
