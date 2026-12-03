import { TextEditor } from 'atom';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import type { ChangedFileItemViewProps } from '../items/changed-file-item-view';
import type { RefCallback } from '../utils/types';
import { ItemType } from '../views/multi-file-patch-view';
export type ChangedFileContainerProps = ChangedFileItemViewProps & {
    repository: Repository;
    largeDiffThreshold?: number;
    itemType: ItemType;
    destroy(): void;
    /** Closes the item because it has nothing to show. */
    autoClose?(): void;
    /** Whether the item was restored from a previous session. */
    wasRestored?: boolean;
    /** Overrides `AUTO_CLOSE_DELAY` (for specs). */
    autoCloseDelay?: number;
    refEditor?: RefCallback<TextEditor>;
    /** Called whenever a new version of the patch has loaded. */
    onDidLoadPatch?(multiFilePatch: MultiFilePatch): void;
    relPath: string;
    workingDirectory: string;
    stagingStatus: 'staged' | 'unstaged';
};
export type ChangedFileContainerData = {
    multiFilePatch?: MultiFilePatch;
    isPartiallyStaged?: boolean;
    hasUndoHistory?: boolean;
};
export default function ChangedFileContainer(props: ChangedFileContainerProps): import("solid-js").JSX.Element;
