import { CommandRegistry, Config, KeymapManager, TooltipManager, Workspace } from 'atom';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import WorkdirContextPool from '../models/workdir-context-pool';
import ChangedFileItem from './changed-file-item';
export interface ChangedFileItemViewProps {
    workdirContextPool: WorkdirContextPool;
    commands: CommandRegistry;
    config: Config;
    keymaps: KeymapManager;
    tooltips: TooltipManager;
    workspace: Workspace;
    discardLines(patch: MultiFilePatch, chosenRows: Set<number>, repository: Repository): unknown;
    undoLastDiscard(filePath: string, repository: Repository): void;
    surfaceFileAtPath(filePath: string, stagingStatus: 'staged' | 'unstaged'): void;
}
/** The view for a {@link ChangedFileItem}. */
export default function ChangedFileItemView(props: ChangedFileItemViewProps & {
    item: ChangedFileItem;
}): import("solid-js").JSX.Element;
