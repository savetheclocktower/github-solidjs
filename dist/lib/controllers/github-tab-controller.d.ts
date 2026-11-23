import { Disposable } from 'atom';
import { AbstractBranch } from '../models/branch';
import BranchSet from '../models/branch-set';
import GithubLoginModel, { Token } from '../models/github-login-model';
import Refresher from '../models/refresher';
import { AbstractRemote } from '../models/remote';
import RemoteSet from '../models/remote-set';
import Repository from '../models/repository';
import { DidChangeContextEvent } from '../models/workdir-context-pool';
interface GitHubTabControllerProps {
    refresher: Refresher;
    loginModel: GithubLoginModel;
    /** Null while it's still being read from the keychain. */
    token: Token | null;
    workingDirectory: string;
    repository: Repository;
    allRemotes: RemoteSet;
    githubRemotes: RemoteSet;
    currentRemote: AbstractRemote;
    branches: BranchSet;
    currentBranch: AbstractBranch;
    aheadCount: number;
    manyRemotesAvailable: boolean;
    pushInProgress: boolean;
    isLoading: boolean;
    currentWorkDir?: string;
    changeWorkingDirectory(workDir: string): Promise<void>;
    setContextLock(workDir: string, lock: boolean | null | undefined): Promise<void>;
    contextLocked: boolean;
    onDidChangeWorkDirs(callback: (event: DidChangeContextEvent) => unknown): Disposable;
    getCurrentWorkDirs(): Iterable<string>;
    openCreateDialog(): unknown;
    openPublishDialog(repository: Repository): unknown;
    openCloneDialog(): unknown;
    openGitTab(): unknown;
}
export default function GitHubTabController(props: GitHubTabControllerProps): import("solid-js").JSX.Element;
export {};
