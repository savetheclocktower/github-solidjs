import { CommandRegistry, Disposable, Workspace } from 'atom';
import GithubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import { DidChangeContextEvent } from '../models/workdir-context-pool';
import GithubTabItem from './github-tab-item';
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
/** The view for a {@link GithubTabItem}. */
export default function GithubTabItemView(props: GithubTabItemViewProps & {
    item: GithubTabItem;
}): import("solid-js").JSX.Element;
