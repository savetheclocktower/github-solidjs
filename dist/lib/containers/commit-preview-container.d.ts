import { Ref } from 'solid-js';
import Repository from '../models/repository';
import { TextEditor } from 'atom';
import { CommitPreviewItemViewParams, CommitPreviewItemViewProps } from '../items/commit-preview-item';
import MultiFilePatch from '../models/patch/multi-file-patch';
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
