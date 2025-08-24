import { CommandRegistry, Config, KeymapManager, TooltipManager, Workspace } from 'atom';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';
export interface CommitPreviewItemViewProps {
    workdirContextPool: WorkdirContextPool;
    discardLines(multiFilePatch: MultiFilePatch, lines: Set<number>, repository?: Repository): unknown;
    undoLastDiscard(): unknown;
    surfaceToCommitPreviewButton(): unknown;
    commands: CommandRegistry;
    config: Config;
    keymaps: KeymapManager;
    tooltips: TooltipManager;
    workspace: Workspace;
}
export interface CommitPreviewItemViewParams {
    workingDirectory: string;
}
declare function CommitPreviewItemView(props: CommitPreviewItemViewProps): import("solid-js").JSX.Element;
declare const CommitPreviewItem: {
    URI_PATTERN: string;
    buildURI(workingDirectory: string | null | undefined): string;
    OVERRIDES: {
        getTitle(): string;
        getIconName(): string;
    };
    View: typeof CommitPreviewItemView;
};
export default CommitPreviewItem;
