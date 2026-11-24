import BasePaneItem, { SerializedPaneItem } from '../atom/base-pane-item';
export type OpenFilesTabEvent = {
    changedFilePath: string;
    changedFilePosition: number;
};
export declare enum SubTab {
    OVERVIEW = 0,
    BUILD_STATUS = 1,
    COMMITS = 2,
    FILES = 3
}
/**
 * An issue or pull request on GitHub. Its view is `IssueishDetailItemView`.
 */
export default class IssueishDetailItem extends BasePaneItem {
    static buildURI({ host, owner, repo, number, workdir }: {
        host: string;
        owner: string;
        repo: string;
        number: number;
        workdir?: string | null;
    }): string;
    static matches(uri: string): boolean;
    selectedTab: SubTab;
    readonly host: string;
    readonly owner: string;
    readonly repo: string;
    readonly issueishNumber: number;
    /** May be empty if the issueish isn't associated with a local repo. */
    readonly workingDirectory: string;
    private title;
    constructor(uri: string, selectedTab?: SubTab);
    getTitle(): string;
    copy(): IssueishDetailItem;
    serialize(): SerializedPaneItem;
    getWorkingDirectory(): string;
    /**
     * Switches the view to its Files tab, scrolled to the given file and
     * position. Called by the Reviews pane.
     */
    openFilesTab(event: OpenFilesTabEvent): void;
    /** For the view, which owns the selected tab. */
    onDidRequestFilesTab(callback: (event: OpenFilesTabEvent) => unknown): import("event-kit").Disposable;
    /** Called by the view once it knows the issueish's actual title. */
    setTitle(title: string): void;
    setSelectedTab(newTab: SubTab): void;
}
