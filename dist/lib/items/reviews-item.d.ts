import BasePaneItem, { SerializedPaneItem } from '../atom/base-pane-item';
/**
 * The review comments on a pull request. Its view is `ReviewsItemView`.
 */
export default class ReviewsItem extends BasePaneItem {
    static buildURI({ host, owner, repo, number, workdir }: {
        host: string;
        owner: string;
        repo: string;
        number: string | number;
        workdir?: string | null;
    }): string;
    static matches(uri: string): boolean;
    readonly host: string;
    readonly owner: string;
    readonly repo: string;
    readonly number: number;
    /** May be empty if the pull request isn't associated with a local repo. */
    readonly workdir: string;
    private threadIdSignal;
    constructor(uri: string);
    getTitle(): string;
    getDefaultLocation(): string;
    getPreferredWidth(): number;
    copy(): ReviewsItem;
    serialize(): SerializedPaneItem;
    getWorkingDirectory(): string;
    /** Scrolls the view to the given review thread. */
    jumpToThread(id: string): void;
    /** For the view: the thread to scroll to, if any. */
    getInitialThreadId(): string | null;
}
