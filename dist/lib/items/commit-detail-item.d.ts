import { CommandRegistry, Config, KeymapManager, TooltipManager, Workspace } from 'atom';
import WorkdirContextPool from '../models/workdir-context-pool';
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
    buildURI(workingDirectory: string, sha: string): string;
    OVERRIDES: {
        getTitle(): string;
    };
    View: typeof CommitDetailItemView;
};
export default CommitDetailItem;
