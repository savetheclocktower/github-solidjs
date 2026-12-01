export function gitHubTabItemProps(atomEnv: any, repository: any, overrides?: {}): {
    workspace: any;
    repository: any;
    loginModel: GithubLoginModel;
    changeWorkingDirectory: () => void;
    onDidChangeWorkDirs: () => {
        dispose: () => void;
    };
    getCurrentWorkDirs: () => never[];
};
export function gitHubTabContainerProps(atomEnv: any, repository: any, overrides?: {}): {
    rootHolder: any;
    workspace: any;
    repository: any;
    loginModel: GithubLoginModel;
    changeWorkingDirectory: () => void;
    onDidChangeWorkDirs: () => {
        dispose: () => void;
    };
    getCurrentWorkDirs: () => never[];
};
export function gitHubTabControllerProps(atomEnv: any, repository: any, overrides?: {}): {
    remoteOperationObserver: OperationStateObserver;
    workingDirectory: any;
    allRemotes: RemoteSet;
    branches: BranchSet;
    aheadCount: number;
    pushInProgress: boolean;
    rootHolder: any;
    workspace: any;
    repository: any;
    loginModel: GithubLoginModel;
    changeWorkingDirectory: () => void;
    onDidChangeWorkDirs: () => {
        dispose: () => void;
    };
    getCurrentWorkDirs: () => never[];
};
export function gitHubTabViewProps(atomEnv: any, repository: any, overrides?: {}): {
    workspace: any;
    remoteOperationObserver: OperationStateObserver;
    loginModel: GithubLoginModel;
    rootHolder: any;
    workingDirectory: any;
    branches: BranchSet;
    currentBranch: any;
    remotes: RemoteSet;
    currentRemote: any;
    manyRemotesAvailable: boolean;
    aheadCount: number;
    pushInProgress: boolean;
    handlePushBranch: () => void;
    handleRemoteSelect: () => void;
    changeWorkingDirectory: () => void;
    onDidChangeWorkDirs: () => {
        dispose: () => void;
    };
    getCurrentWorkDirs: () => never[];
    repository: any;
};
import GithubLoginModel from '../../../lib/models/github-login-model';
import OperationStateObserver from '../../../lib/models/operation-state-observer';
import RemoteSet from '../../../lib/models/remote-set';
import BranchSet from '../../../lib/models/branch-set';
