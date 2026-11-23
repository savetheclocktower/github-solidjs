// import CommentDecorationsController from '../controllers/comment-decorations-controller';
// import ObserveModel from '../views/observe-model';
// import RelayEnvironment from '../views/relay-environment';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
// import { QueryRenderer, graphql } from 'react-relay';
import pProps from 'p-props';
import { createResource, createSignal } from 'solid-js';

import BranchSet from '../models/branch-set';
import GithubLoginModel from '../models/github-login-model';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';

import { useModelValue } from '../hooks/use-model-value';

// import AggregatedReviewsContainer from './aggregated-reviews-container';
// import CommentPositioningContainer from './comment-positioning-container';
// import PullRequestPatchContainer from './pr-patch-container';

// localRepository: PropTypes.object.isRequired,
// loginModel: GithubLoginModelPropType.isRequired,

interface CommentDecorationsContainerProps {
  localRepository: Repository;
  loginModel: GithubLoginModel;
}

interface CommentDecorationsContainerData {
  branches: BranchSet;
  remotes: RemoteSet;
  currentRemote: AbstractRemote;
  workingDirectoryPath: string | null;
}

export default function CommentDecorationsContainer(
  props: CommentDecorationsContainerProps
) {
  const [loadedRepo, setLoadedRepo] = createSignal<boolean>(false);

  const repoLoaded = useModelValue(
    () => props.localRepository,
    (repo) => repo.isPresent(),
    (repo, cb) => repo.onDidChangeState(cb)
  );

  const fetchRepositoryData = async (
    repo: Repository
  ): Promise<CommentDecorationsContainerData> => {
    let result = await pProps({
      branches: repo.getBranches(),
      remotes: repo.getRemotes(),
      currentRemote: repo.getCurrentGitHubRemote(),
      workingDirectoryPath: repo.getWorkingDirectoryPath()
    });
    return result;
  };

  const fetchToken = async (
    loginModel: GithubLoginModel,
    repoData: CommentDecorationsContainerData
  ) => {
    console.log('fetchToken:', loginModel, repoData);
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

  const fetchCommentData = () => {
    // TODO: GraphQL request.
  };

  // Once the real repo has loaded, fetch repository data…
  const [repoData] = createResource(
    () => (repoLoaded() ? props.localRepository : false),
    fetchRepositoryData
  );

  // …then once that's present, obtain a token…
  const [token] = createResource(repoData, () => {
    return fetchToken(props.loginModel, repoData()!);
  });

  // …and once we have a token, we can fetch comment data.
  const [commentData] = createResource(token, fetchCommentData);

  const head = () => repoData()?.branches.getHeadBranch();
  const push = () => head()?.getPush();
  const pushRemote = () => {
    let remoteName = push()?.getRemoteName();
    if (!remoteName) return undefined;
    return repoData()?.remotes.withName(remoteName);
  };

  const shouldRender = () => {
    let pushData = push();
    let pushRemoteData = pushRemote();
    if (!repoData() || !token()) return false;
    if (!head()) return false;
    if (!pushData || !pushData.isPresent() || !pushData.isRemoteTracking()) {
      return false;
    }
    if (
      !pushRemoteData ||
      !pushRemoteData.isPresent() ||
      !pushRemoteData.isGithubRepo()
    ) {
      return false;
    }
    return true;
  };

  const endpoint = () => repoData()?.currentRemote.getEndpoint();
  const environment = () => null; // TODO
  // RelayNetworkLayerManager.getEnvironmentForHost(endpoint, token);

  const _query = ''; // TODO
  const _variables = {}; // TODO

  // const currentPullRequest = () => {
  //   return props.repository?.ref.associatedPullRequests.nodes[0];
  // };

  return null;

  // TODO
  // return (
  //   <Show when={shouldRender()}>
  //     <AggregatedReviewsContainer
  //       pullRequest={currentPullRequest}
  //     >
  //
  //     </AggregatedReviewsContainer>
  //   </Show>
  // )
}
