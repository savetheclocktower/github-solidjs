import { ChangedFileContainerData, ChangedFileContainerProps } from '../containers/changed-file-container';
import MultiFilePatch from '../models/patch/multi-file-patch';
export type ChangedFileControllerProps = Exclude<ChangedFileContainerProps, 'largeDiffThreshold'> & Partial<ChangedFileContainerData> & {
    onWillUpdatePatch(callback: () => unknown): Disposable;
    onDidUpdatePatch(callback: (patch: MultiFilePatch) => unknown): Disposable;
};
export default function ChangedFileController(props: ChangedFileControllerProps): import("solid-js").JSX.Element;
