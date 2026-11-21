import type { StatusBar as IStatusBar } from 'atom/status-bar';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import GitHubLoginModel from '../models/github-login-model';
import Repository from '../models/repository';
import WorkdirContextPool, { PromptCallback } from '../models/workdir-context-pool';
import ActionPipelineManager from '../action-pipeline';
import Switchboard from '../switchboard';
export interface RootControllerProps {
    registerCredentialsDialog: (open: PromptCallback) => void;
    loginModel: GitHubLoginModel;
    workdirContextPool: WorkdirContextPool;
    repository: Repository;
    resolutionProgress: ResolutionProgress;
    statusBar: IStatusBar;
    initialize: (root: string) => Promise<void>;
    clone: (remoteUrl: string, projectPath: string, sourceRemoteName?: string) => Promise<void>;
    switchboard: Switchboard;
    startOpen: boolean;
    startRevealed: boolean;
    currentWorkDir: string;
    contextLocked: boolean;
    changeWorkingDirectory: (workDir: string) => Promise<void>;
    setContextLock: (workDir: string, lock: boolean | null | undefined) => Promise<void>;
    pipelineManager: ActionPipelineManager;
}
export default function RootController(props: RootControllerProps): import("solid-js").JSX.Element;
