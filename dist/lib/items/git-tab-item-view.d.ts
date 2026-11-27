import { Disposable } from 'atom';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import GitHubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import RepositoryState from '../models/repository-states/state';
import { DidChangeContextEvent } from '../models/workdir-context-pool';
import { RootControllerProps } from '../controllers/root-controller';
import GitTabItem from './git-tab-item';
export interface GitTabItemViewProps {
    repository: Repository;
    repositoryState: RepositoryState;
    loginModel: GitHubLoginModel;
    contextLocked: boolean;
    resolutionProgress: ResolutionProgress;
    changeWorkingDirectory: RootControllerProps['changeWorkingDirectory'];
    setContextLock: RootControllerProps['setContextLock'];
    openInitializeDialog: (dirPath: string | undefined) => Promise<unknown>;
    ensureGitTab: () => Promise<boolean>;
    openFiles: (filePaths: string[], repository?: Repository) => Promise<object[]>;
    discardWorkDirChangesForPaths: (filePaths: string[]) => Promise<unknown>;
    undoLastDiscard: (partialDiscardFilePath?: string | null, repository?: Repository) => Promise<void>;
    refreshResolutionProgress: (fullPath: string) => Promise<void>;
    currentWorkDir: RootControllerProps['currentWorkDir'];
    getCurrentWorkDirs: () => Iterable<string> | Promise<Iterable<string>>;
    onDidChangeWorkDirs: (callback: (event: DidChangeContextEvent) => unknown) => Disposable;
}
/** The view for a {@link GitTabItem}. */
export default function GitTabItemView(props: GitTabItemViewProps & {
    item: GitTabItem;
}): import("solid-js").JSX.Element;
