import { PackageDelegate } from './github-package';
import GitHubLoginModel from './models/github-login-model';
import type { GitMethodOptions } from './models/repository-states/state';
import WorkdirCache from './models/workdir-cache';
import WorkdirContext from './models/workdir-context';
import WorkdirContextPool from './models/workdir-context-pool';
import Switchboard from './switchboard';
export type ConfirmOptions = {
    message: string;
    detailedMessage?: string | undefined;
    buttons?: readonly string[] | undefined;
};
export type Confirm = (options: ConfirmOptions) => number | boolean;
/** What a mounted {@link App} exposes through its {@link PackageDelegate}. */
export interface AppApi {
    getActiveContext(): WorkdirContext | null;
    getLockedContext(): WorkdirContext | null;
    getContextPool(): WorkdirContextPool;
    getWorkdirCache(): WorkdirCache;
    getSwitchboard(): Switchboard;
    getStartOpen(): boolean;
    getStartRevealed(): boolean;
    scheduleActiveContextUpdate(options?: {
        usePath?: string | null;
        lock?: boolean | null;
    }): Promise<void>;
    initialize(projectPath: string, signal?: AbortSignal, options?: GitMethodOptions['init']): Promise<void>;
    clone(remoteUrl: string, projectPath: string, sourceRemoteName?: string, signal?: AbortSignal): Promise<void>;
}
interface AppProps {
    configDirPath: ReturnType<typeof atom.getConfigDirPath>;
    getLoadSettings: typeof atom.getLoadSettings;
    loginModel?: GitHubLoginModel;
    delegate: PackageDelegate;
}
export default function App(props: AppProps): import("solid-js").JSX.Element;
export {};
