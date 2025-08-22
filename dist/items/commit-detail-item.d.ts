import WorkdirContextPool from '../models/workdir-context-pool';
import { CommandRegistry, Config, KeymapManager, TooltipManager, Workspace } from 'atom';
export interface CommitDetailItemViewParams {
    workingDirectory: string;
    sha: string;
}
export interface CommitDetailItemViewProps {
    workdirContextPool: WorkdirContextPool;
    config: Config;
    commands: CommandRegistry;
    keymaps: KeymapManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    surfaceCommit(): unknown;
}
declare function CommitDetailItemView(props: CommitDetailItemViewProps): import("solid-js").JSX.Element;
declare const CommitDetailItem: {
    URI_PATTERN: string;
    buildURI(workingDirectory: any, sha: any): string;
    OVERRIDES: {
        getTitle(): string;
    };
    View: typeof CommitDetailItemView;
};
export default CommitDetailItem;
