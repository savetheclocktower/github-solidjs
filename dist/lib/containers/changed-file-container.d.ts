import { TextEditor } from 'atom';
import { Ref } from 'solid-js';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';
import { ChangedFileItemViewProps } from '../items/changed-file-item';
import { ItemType } from '../views/multi-file-patch-view';
export type ChangedFileContainerProps = ChangedFileItemViewProps & {
    repository: Repository;
    largeDiffThreshold?: number;
    itemType: ItemType;
    destroy(): void;
    refEditor?: Ref<TextEditor>;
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
