import { TextEditor } from 'atom';
import { Ref } from 'solid-js';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import type { CommitPreviewItemViewParams, CommitPreviewItemViewProps } from '../items/commit-preview-item-view';
import type { RefCallback } from '../utils/types';
import { ItemType } from '../views/multi-file-patch-view';
export type CommitPreviewContainerProps = CommitPreviewItemViewProps & CommitPreviewItemViewParams & {
    repository: Repository;
    largeDiffThreshold?: number;
    itemType: ItemType;
    destroy(): unknown;
    /** Closes the item because it has nothing to show. */
    autoClose?(): unknown;
    /** Whether the item was restored from a previous session. */
    wasRestored?: boolean;
    /** Overrides `AUTO_CLOSE_DELAY` (for specs). */
    autoCloseDelay?: number;
    refEditor: RefCallback<TextEditor>;
    refInitialFocus?: Ref<HTMLElement>;
};
export interface CommitPreviewContainerData {
    multiFilePatch: MultiFilePatch;
}
export default function CommitPreviewContainer(props: CommitPreviewContainerProps): import("solid-js").JSX.Element;
