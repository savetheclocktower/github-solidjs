import { CommitPreviewContainerData, CommitPreviewContainerProps } from '../containers/commit-preview-container';
import FilePatch from '../models/patch/file-patch';
export type CommitPreviewControllerProps = CommitPreviewContainerProps & CommitPreviewContainerData & {
    stagingStatus: 'staged' | 'unstaged';
    onWillUpdatePatch(callback: () => unknown): Disposable;
    onDidUpdatePatch(callback: (patch: FilePatch) => unknown): Disposable;
};
export default function CommitPreviewController(props: CommitPreviewControllerProps): import("solid-js").JSX.Element;
