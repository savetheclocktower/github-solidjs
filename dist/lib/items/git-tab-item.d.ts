import { CommandRegistry, Config, Disposable, GrammarRegistry, NotificationManager, Project, TooltipManager, Workspace } from 'atom';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import GitHubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import RepositoryState from '../models/repository-states/state';
import { DidChangeContextEvent } from '../models/workdir-context-pool';
import { RootControllerProps } from '../controllers/root-controller';
export interface GitTabItemViewProps {
    workspace: Workspace;
    commands: CommandRegistry;
    notifications: NotificationManager;
    tooltips: TooltipManager;
    grammars: GrammarRegistry;
    project: Project;
    confirm: typeof atom.confirm;
    config: Config;
    repository: Repository;
    repositoryState: RepositoryState;
    loginModel: GitHubLoginModel;
    contextLocked: boolean;
    resolutionProgress: ResolutionProgress;
    changeWorkingDirectory: RootControllerProps['changeWorkingDirectory'];
    setContextLock: RootControllerProps['setContextLock'];
    openInitializeDialog: (dirPath: string | undefined) => Promise<void>;
    ensureGitTab: () => Promise<boolean>;
    openFiles: (filePaths: string[], repository?: Repository) => Promise<object[]>;
    discardWorkDirChangesForPaths: (filePaths: string[]) => Promise<void>;
    undoLastDiscard: (partialDiscardFilePath?: string | null, repository?: Repository) => Promise<void>;
    refreshResolutionProgress: (fullPath: string) => Promise<void>;
    currentWorkDir: RootControllerProps['currentWorkDir'];
    getCurrentWorkDirs: () => Iterable<string> | Promise<Iterable<string>>;
    onDidChangeWorkDirs: (callback: (event: DidChangeContextEvent) => unknown) => Disposable;
}
declare function GitTabItemView(props: GitTabItemViewProps): import("solid-js").JSX.Element;
declare const GitTabPaneItem: {
    URI_PATTERN: string;
    buildURI(): string;
    OVERRIDES: {
        getTitle(): string;
        getIconName(): string;
        getDefaultLocation(): string;
        getPreferredWidth(): number;
    };
    View: typeof GitTabItemView;
};
export default GitTabPaneItem;
