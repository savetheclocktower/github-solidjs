'use strict';

var eventKit = require('../../event-kit.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');

// import CommentDecorationsController from '../controllers/comment-decorations-controller';
// import ObserveModel from '../views/observe-model';
// import RelayEnvironment from '../views/relay-environment';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
// import { QueryRenderer, graphql } from 'react-relay';
function CommentDecorationsContainer(props) {
  const [loadedRepo, setLoadedRepo] = solid.createSignal(false);
  const {
    commands,
    workspace
  } = lib_atomEnvironment.useAtom();
  const subs = new eventKit.eventKitExports.CompositeDisposable();
  solid.onCleanup(() => subs?.dispose());
  subs.add(props.localRepository.onDidChangeState(() => {
    if (props.localRepository.isPresent()) {
      setLoadedRepo(true);
    }
  }));
  const fetchRepositoryData = async () => {
    let repo = props.localRepository;
    let result = await index.pProps({
      branches: repo.getBranches(),
      remotes: repo.getRemotes(),
      currentRemote: repo.getCurrentGitHubRemote(),
      workingDirectoryPath: repo.getWorkingDirectoryPath()
    });
    return result;
  };
  const fetchToken = async (loginModel, repoData) => {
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
  const [repoData] = solid.createResource(loadedRepo, fetchRepositoryData);
  // …then once that's present, obtain a token…
  const [token] = solid.createResource(repoData, () => {
    console.log('[%%%] REPO DATA IS NOW', repoData(), 'so we can proceed');
    return fetchToken(props.loginModel, repoData());
  });
  // …and once we have a token, we can fetch comment data.
  solid.createResource(token, fetchCommentData);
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

module.exports = CommentDecorationsContainer;
