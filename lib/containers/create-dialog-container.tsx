// import CreateDialogController from '../controllers/create-dialog-controller';
import ObserveModel from '../views/observe-model';
// import { PAGE_SIZE } from '../views/repository-home-selection-view';
// import RelayNetworkLayerManager from '../relay-network-layer-manager';
import { getEndpoint } from '../models/endpoint';
import GithubLoginModel from '../models/github-login-model';
import { CommandRegistry, Config, Workspace } from 'atom';
import { GitError } from '../git-shell-out-strategy';

const DOTCOM = getEndpoint('github.com');

// // Model
// loginModel: GithubLoginModelPropType.isRequired,
// request: PropTypes.object.isRequired,
// error: PropTypes.instanceOf(Error),
// inProgress: PropTypes.bool.isRequired,
//
// // Atom environment
// currentWindow: PropTypes.object.isRequired,
// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// config: PropTypes.object.isRequired,

interface CreateDialogContainerProps {
  // Model
  loginModel: GithubLoginModel;
  request: unknown;
  error?: GitError;
  inProgress: boolean;

  // Atom environment
  commands: CommandRegistry;
  config: Config;
  workspace: Workspace;
  currentWindow: ReturnType<typeof atom.getCurrentWindow>;
}

export default function CreateDialogContainer (props: CreateDialogContainerProps) {
  const fetchToken = (loginModel: GithubLoginModel) => {
    return loginModel.getToken(DOTCOM.getLoginAccount());
  };

  const renderWithToken = (token) => {
    if (!token) return null;

    // const environment = RelayNetworkLayerManager.getEnvironmentForHost(DOTCOM, token);
    // const query = graphql`
    //   query createDialogContainerQuery(
    //     $organizationCount: Int!
    //     $organizationCursor: String
    //   ) {
    //     viewer {
    //       ...createDialogController_user @arguments(
    //         organizationCount: $organizationCount
    //         organizationCursor: $organizationCursor
    //       )
    //     }
    //   }
    // `;

    // const variables = {
    //   organizationCount: 50, // TEMP PAGE_SIZE
    //   organizationCursor: null,
    //
    //   // Force QueryRenderer to re-render when dialog request state changes.
    //   error: props.error,
    //   inProgress: props.inProgress
    // };

    // TODO: GraphQL stuff.
    return null;
  };

  return (
    <ObserveModel model={props.loginModel} fetchData={fetchToken}>
      {renderWithToken}
    </ObserveModel>
  );
}
