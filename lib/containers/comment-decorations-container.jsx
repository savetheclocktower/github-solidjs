import {
  createResource,
  createSignal,
  onCleanup,
  onMount
} from 'solid-js';
import yubikiri from 'yubikiri';
// import { QueryRenderer, graphql } from 'react-relay';
import { CompositeDisposable } from 'event-kit';

// import CommentDecorationsController from '../controllers/comment-decorations-controller';
// import ObserveModel from '../views/observe-model';
// import RelayEnvironment from '../views/relay-environment';
import { UNAUTHENTICATED, INSUFFICIENT } from '../shared/keytar-strategy';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
import { PAGE_SIZE } from '../helpers';
// import AggregatedReviewsContainer from './aggregated-reviews-container';
// import CommentPositioningContainer from './comment-positioning-container';
// import PullRequestPatchContainer from './pr-patch-container';


// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// localRepository: PropTypes.object.isRequired,
// loginModel: GithubLoginModelPropType.isRequired,
// reportRelayError: PropTypes.func.isRequired,
export default function CommentDecorationsContainer (props) {
  const [loadedRepo, setLoadedRepo] = createSignal(false);

  const subs = new CompositeDisposable();
  onCleanup(() => subs?.dispose());

  subs.add(
    props.localRepository.onDidChangeState(() => {
      // fetchRepositoryData(props.localRepository).then(result => {
      //   console.log('YUBIKIRI result:', result);
      // })
      if (props.localRepository.isPresent()) {
        console.log('FOR REAL!');
        setLoadedRepo(true);
      }
    })
  );

  const fetchRepositoryData = () => {
    let repo = props.localRepository;
    console.log('fetchRepositoryData:', repo);
    let result = yubikiri({
      branches: repo.getBranches(),
      remotes: repo.getRemotes(),
      currentRemote: repo.getCurrentGitHubRemote(),
      workingDirectoryPath: repo.getWorkingDirectoryPath()
    });
    return result;
  };

  const fetchToken = (loginModel, repoData) => {
    console.log('fetchToken repoData:', repoData, repoData.currentRemote);
    if (!repoData.currentRemote.isGithubRepo) return null;
    try {
      const endpoint = repoData.currentRemote.getEndpoint();
      if (!endpoint) return null;
      return loginModel.getToken(endpoint.getLoginAccount());
    } catch (err) {
      console.error('NAH!', repoData);
      console.error(err);
      return null;
    }
  };

  const fetchCommentData = () => {
    // TODO: GraphQL request.
    return Promise.resolve({
      repository: null,
      reportRelayError() {}, // TEMP
    });
  };

  const [repoData] = createResource(loadedRepo, fetchRepositoryData);
  const [token] = createResource(repoData, () => fetchToken(props.loginModel, repoData()));
  const [commentData] = createResource(token, fetchCommentData);

  const head = () => repoData()?.branches.getHeadBranch();
  const push = () => head()?.getPush();
  const pushRemote = () => repoData()?.remotes.withName(push().getRemoteName());

  const shouldRender = () => {
    if (!repoData() || !token()) return false;
    if (!head()) return false;
    if (!push() || !push().isPresent() || !push().isRemoteTracking()) {
      return false;
    }
    if (!pushRemote().isPresent() || !pushRemote().isGithubRepo()) {
      return false;
    }
    return true;
  };


  const endpoint = () => repoData().currentRemote.getEndpoint();
  const environment = () => null; // TODO
  // RelayNetworkLayerManager.getEnvironmentForHost(endpoint, token);

  const _query = ''; // TODO
  const _variables = {}; // TODO

  const currentPullRequest = () => {
    return props.repository?.ref.associatedPullRequests.nodes[0];
  };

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
