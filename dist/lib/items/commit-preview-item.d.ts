import { SerializedPaneItem } from '../atom/base-pane-item';
import FilePatchPaneItem from './file-patch-pane-item';
/**
 * A diff of all staged changes in a working directory — i.e., what would be
 * committed. Its view is `CommitPreviewItemView`.
 */
export default class CommitPreviewItem extends FilePatchPaneItem {
    static buildURI(workingDirectory: string | null | undefined): string;
    static matches(uri: string): boolean;
    readonly workingDirectory: string;
    constructor(uri: string);
    getTitle(): string;
    getIconName(): string;
    copy(): CommitPreviewItem;
    serialize(): SerializedPaneItem;
    getWorkingDirectory(): string;
}
