import { CommandRegistry, Config, KeymapManager, TooltipManager, Workspace } from 'atom';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import { ItemType, ReviewCommentThread } from '../views/multi-file-patch-view';
export interface MultiFilePatchControllerProps {
    repository: Repository;
    multiFilePatch: MultiFilePatch;
    stagingStatus?: 'staged' | 'unstaged';
    hasUndoHistory?: boolean;
    itemType: ItemType;
    reviewCommentsLoading?: boolean;
    reviewCommentThreads?: ReviewCommentThread[];
    commands: CommandRegistry;
    config: Config;
    keymaps: KeymapManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    destroy?(): unknown;
    discardLines?(multiFilePatch: MultiFilePatch, lines: Set<number>, repository?: Repository): unknown;
    undoLastDiscard?(filePatchPath: string, repository: Repository): unknown;
    surface?(): unknown;
    switchToIssueish?(): unknown;
}
export default function MultiFilePatchController(props: MultiFilePatchControllerProps): import("solid-js").JSX.Element;
