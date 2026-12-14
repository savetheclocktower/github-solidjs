import type { StatusBar as IStatusBar } from 'atom/status-bar';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import GitHubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import type { GitMethodOptions } from '../models/repository-states/state';
import WorkdirContextPool from '../models/workdir-context-pool';
import ActionPipelineManager from '../action-pipeline';
import { PromptCallback } from '../git-prompt-server';
import Switchboard from '../switchboard';
export interface RootControllerProps {
    registerCredentialsDialog: (open: PromptCallback) => void;
    loginModel: GitHubLoginModel;
    workdirContextPool: WorkdirContextPool;
    repository: Repository;
    resolutionProgress: ResolutionProgress;
    statusBar?: IStatusBar;
    initialize: (root: string, signal?: AbortSignal, options?: GitMethodOptions['init']) => Promise<void>;
    clone: (remoteUrl: string, projectPath: string, sourceRemoteName?: string, signal?: AbortSignal) => Promise<void>;
    switchboard: Switchboard;
    startOpen: boolean;
    startRevealed: boolean;
    /** Whether `startOpen` and `startRevealed` are final (activation decides). */
    startupDecided: boolean;
    currentWorkDir: string;
    contextLocked: boolean;
    changeWorkingDirectory: (workDir: string) => Promise<void>;
    setContextLock: (workDir: string, lock: boolean | null | undefined) => Promise<void>;
    pipelineManager: ActionPipelineManager;
}
export default function RootController(props: RootControllerProps): import("solid-js").JSX.Element;
