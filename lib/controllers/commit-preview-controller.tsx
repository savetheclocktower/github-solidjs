import { CommitPreviewContainerData, CommitPreviewContainerProps } from '../containers/commit-preview-container';
import FilePatch from '../models/patch/file-patch';
import MultiFilePatchController from './multi-file-patch-controller';

export type CommitPreviewControllerProps = CommitPreviewContainerProps & CommitPreviewContainerData & {
  stagingStatus: 'staged' | 'unstaged';
  onWillUpdatePatch(callback: () => unknown): Disposable;
  onDidUpdatePatch(callback: (patch: FilePatch) => unknown): Disposable;
};

export default function CommitPreviewController (props: CommitPreviewControllerProps) {
  return (
    <MultiFilePatchController
      surface={props.surfaceToCommitPreviewButton}
      {...props}
    />
  )
}
