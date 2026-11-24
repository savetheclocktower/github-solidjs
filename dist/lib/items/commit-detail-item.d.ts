import { SerializedPaneItem } from '../atom/base-pane-item';
import FilePatchPaneItem from './file-patch-pane-item';
/**
 * The details and diff of a single commit. Its view is
 * `CommitDetailItemView`.
 */
export default class CommitDetailItem extends FilePatchPaneItem {
    static buildURI(workingDirectory: string, sha: string): string;
    static matches(uri: string): boolean;
    readonly workingDirectory: string;
    readonly sha: string;
    constructor(uri: string);
    getTitle(): string;
    getIconName(): string;
    copy(): CommitDetailItem;
    serialize(): SerializedPaneItem;
    getWorkingDirectory(): string;
    getSha(): string;
}
