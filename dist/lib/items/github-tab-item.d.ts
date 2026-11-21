import BasePaneItem from '../atom/base-pane-item';
/** The GitHub dock item. Its view is `GithubTabItemView`. */
export default class GithubTabItem extends BasePaneItem {
    static URI: string;
    static buildURI(): string;
    static matches(uri: string): boolean;
    private workingDirectory;
    constructor(uri?: string);
    getTitle(): string;
    getIconName(): string;
    getDefaultLocation(): string;
    getPreferredWidth(): number;
    serialize(): {
        deserializer: string;
        uri: string;
    };
    copy(): GithubTabItem;
    getWorkingDirectory(): string | null;
    setWorkingDirectory(workingDirectory: string | null): void;
    /**
     * Called by `RootController` (via `TabTracker`). The original package did
     * nothing here, either.
     */
    restoreFocus(): void;
}
