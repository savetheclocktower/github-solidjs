import { CommandRegistry, Disposable, Workspace } from 'atom';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import { DidChangeContextEvent } from '../models/workdir-context-pool';
export interface GithubTabItemViewProps {
    repository: Repository;
    loginModel: GithubLoginModel;
    currentWorkDir: string;
    contextLocked: boolean;
    setContextLock: (workDir: string, lock: boolean | null | undefined) => Promise<void>;
    commands: CommandRegistry;
    workspace: Workspace;
    changeWorkingDirectory(workDir: string): Promise<void>;
    onDidChangeWorkDirs(callback: (event: DidChangeContextEvent) => unknown): Disposable;
    getCurrentWorkDirs(): Iterable<string>;
    openCreateDialog(): unknown;
    openPublishDialog(repository: Repository): void;
    openCloneDialog(): unknown;
    openGitTab(): unknown;
}
declare function GithubTabItemView(props: GithubTabItemViewProps): import("solid-js").JSX.Element;
declare const GithubTabItem: {
    URI_PATTERN: string;
    buildURI(): string;
    OVERRIDES: {
        getIconName(): string;
        getDefaultLocation(): string;
        getTitle(): string;
        getPreferredWidth(): number;
    };
    View: typeof GithubTabItemView;
};
export default GithubTabItem;
