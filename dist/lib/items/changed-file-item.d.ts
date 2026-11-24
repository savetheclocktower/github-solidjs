import { SerializedPaneItem } from '../atom/base-pane-item';
import MultiFilePatch from '../models/patch/multi-file-patch';
import FilePatchPaneItem from './file-patch-pane-item';
export type StagingStatus = 'staged' | 'unstaged';
/**
 * A diff of one changed file in a working directory, either staged or
 * unstaged. Its view is `ChangedFileItemView`.
 */
export default class ChangedFileItem extends FilePatchPaneItem {
    static buildURI(relPath: string, workingDirectory: string, stagingStatus: string): string;
    static matches(uri: string): boolean;
    readonly relPath: string;
    readonly workingDirectory: string;
    readonly stagingStatus: StagingStatus;
    private multiFilePatch;
    constructor(uri: string);
    getTitle(): string;
    copy(): ChangedFileItem;
    serialize(): SerializedPaneItem;
    isFilePatchItem(): boolean;
    getFilePath(): string;
    getWorkingDirectory(): string;
    getStagingStatus(): StagingStatus;
    /**
     * Whether the diff has no changes left to show. `false` until the patch
     * has loaded.
     */
    isEmpty(): boolean;
    /** Called by the view whenever a new version of the patch has loaded. */
    didLoadPatch(multiFilePatch: MultiFilePatch): void;
}
