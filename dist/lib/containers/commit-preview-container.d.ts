import { TextEditor } from 'atom';
import { Ref } from 'solid-js';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import type { CommitPreviewItemViewParams, CommitPreviewItemViewProps } from '../items/commit-preview-item-view';
import { ItemType } from '../views/multi-file-patch-view';
export type CommitPreviewContainerProps = CommitPreviewItemViewProps & CommitPreviewItemViewParams & {
    repository: Repository;
    largeDiffThreshold?: number;
    itemType: ItemType;
    destroy(): unknown;
    refEditor: Ref<TextEditor>;
    refInitialFocus?: Ref<HTMLElement>;
};
export interface CommitPreviewContainerData {
    multiFilePatch: MultiFilePatch;
}
export default function CommitPreviewContainer(props: CommitPreviewContainerProps): import("solid-js").JSX.Element;
