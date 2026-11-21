import { Disposable } from 'event-kit';
import BasePaneItem from '../atom/base-pane-item';
import { FocusableGroup } from '../focusable-group';
type StagingStatus = 'staged' | 'unstaged';
/** What the staging view exposes to its {@link GitTabItem}. */
export interface StagingViewHandle {
    /**
     * Selects the given file without opening its diff. Returns whether the
     * file was found.
     */
    quietlySelectItem(filePath: string, stagingStatus: StagingStatus): boolean;
}
/** The Git dock item. Its view is `GitTabItemView`. */
export default class GitTabItem extends BasePaneItem {
    static URI: string;
    static buildURI(): string;
    static matches(uri: string): boolean;
    /**
     * Keyboard focus moves among the staging view, commit view, and recent
     * commits list. Reaching either end does not wrap.
     */
    readonly focusGroup: FocusableGroup;
    private workingDirectory;
    private stagingView;
    constructor(uri?: string);
    getTitle(): string;
    getIconName(): string;
    getDefaultLocation(): string;
    getPreferredWidth(): number;
    serialize(): {
        deserializer: string;
        uri: string;
    };
    copy(): GitTabItem;
    focus(): Promise<boolean>;
    protected didFocusElement(): void;
    getWorkingDirectory(): string | null;
    setWorkingDirectory(workingDirectory: string | null): void;
    restoreFocus(): Promise<boolean>;
    focusAndSelectCommitPreviewButton(): Promise<boolean>;
    focusAndSelectRecentCommit(): Promise<boolean>;
    focusAndSelectStagingItem(filePath: string, stagingStatus: StagingStatus): Promise<boolean>;
    registerStagingView(handle: StagingViewHandle): Disposable;
    /** Called by `RootController`. Does nothing if the view isn't rendered. */
    quietlySelectItem(filePath: string, stagingStatus: StagingStatus): boolean;
}
export {};
