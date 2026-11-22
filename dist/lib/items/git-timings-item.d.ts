import BasePaneItem from '../atom/base-pane-item';
/**
 * A diagnostic view of how long git operations take. Its view is
 * `GitTimingsView.View`; the timing data lives in `GitTimingsView`.
 */
export default class GitTimingsItem extends BasePaneItem {
    static URI: string;
    static buildURI(): string;
    static matches(uri: string): boolean;
    constructor(uri?: string);
    getTitle(): string;
    copy(): GitTimingsItem;
}
