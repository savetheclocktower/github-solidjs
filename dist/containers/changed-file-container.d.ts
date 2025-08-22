import { Ref } from 'solid-js';
import Repository from '../models/repository';
import { TextEditor } from 'atom';
import MultiFilePatch from '../models/patch/multi-file-patch';
import { ChangedFileItemViewProps } from '../items/changed-file-item';
export type ChangedFileContainerProps = ChangedFileItemViewProps & {
    repository: Repository;
    largeDiffThreshold?: number;
    itemType: string;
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
