import { Disposable } from 'atom';
import FilePatch from '../models/patch/file-patch';
import { CommitPreviewContainerData, CommitPreviewContainerProps } from '../containers/commit-preview-container';
export type CommitPreviewControllerProps = CommitPreviewContainerProps & CommitPreviewContainerData & {
    stagingStatus: 'staged' | 'unstaged';
    onWillUpdatePatch(callback: () => unknown): Disposable;
    onDidUpdatePatch(callback: (patch: FilePatch) => unknown): Disposable;
};
export default function CommitPreviewController(props: CommitPreviewControllerProps): import("solid-js").JSX.Element;
