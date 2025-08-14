import { createEffect, createSignal } from 'solid-js';
import yubikiri from 'yubikiri';
import { Disposable } from 'event-kit';

import OperationStateObserver, { PUSH, PULL, FETCH } from '../models/operation-state-observer';
import Refresher from '../models/refresher';
import GitHubTabController from '../controllers/github-tab-controller';
import ObserveModel from '../views/observe-model';
import RemoteSet from '../models/remote-set';
import { NULL_REMOTE } from '../models/remote';
import BranchSet from '../models/branch-set';
import { NULL_BRANCH } from '../models/branch';
import { DOTCOM } from '../models/endpoint';

// workspace: PropTypes.object.isRequired,
// repository: PropTypes.object,
// loginModel: GithubLoginModelPropType.isRequired,
// rootHolder: RefHolderPropType.isRequired,
//
// changeWorkingDirectory: PropTypes.func.isRequired,
// onDidChangeWorkDirs: PropTypes.func.isRequired,
// getCurrentWorkDirs: PropTypes.func.isRequired,
// openCreateDialog: PropTypes.func.isRequired,
// openPublishDialog: PropTypes.func.isRequired,
// openCloneDialog: PropTypes.func.isRequired,
// openGitTab: PropTypes.func.isRequired
export default function GitHubTabContainer (props) {

  return (
    <div>Temporary!</div>
  )
}
