// import CommentDecorationsController from '../controllers/comment-decorations-controller';
// import ObserveModel from '../views/observe-model';
// import RelayEnvironment from '../views/relay-environment';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
import { CommandRegistry, Workspace } from 'atom';
// import { QueryRenderer, graphql } from 'react-relay';
import { CompositeDisposable } from 'event-kit';
import pProps from 'p-props';
import { createResource, createSignal, onCleanup } from 'solid-js';

import BranchSet from '../models/branch-set';
import GithubLoginModel from '../models/github-login-model';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';

// import AggregatedReviewsContainer from './aggregated-reviews-container';
// import CommentPositioningContainer from './comment-positioning-container';
// import PullRequestPatchContainer from './pr-patch-container';

// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// localRepository: PropTypes.object.isRequired,
// loginModel: GithubLoginModelPropType.isRequired,
// reportRelayError: PropTypes.func.isRequired,

interface CommentDecorationsContainerProps {
  commands: CommandRegistry;
  workspace: Workspace;

  localRepository: Repository;
  loginModel: GithubLoginModel;

  reportRelayError(friendlyMessage: string, error: any): unknown;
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

  const subs = new CompositeDisposable();
  onCleanup(() => subs?.dispose());

  subs.add(
    props.localRepository.onDidChangeState(() => {
      if (props.localRepository.isPresent()) {
        setLoadedRepo(true);
      }
    })
  );

  const fetchRepositoryData =
    async (): Promise<CommentDecorationsContainerData> => {
      let repo = props.localRepository;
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
    return Promise.resolve({
      repository: null,
      reportRelayError() {} // TEMP
    });
  };

  // Once the real repo has loaded, fetch repository data…
  const [repoData] = createResource(loadedRepo, fetchRepositoryData);
  // …then once that's present, obtain a token…
  const [token] = createResource(repoData, () => {
    console.log('[%%%] REPO DATA IS NOW', repoData(), 'so we can proceed');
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
