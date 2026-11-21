import BasePaneItem from '../atom/base-pane-item';

/**
 * A diagnostic view of how long git operations take. Its view is
 * `GitTimingsView.View`; the timing data lives in `GitTimingsView`.
 */
export default class GitTimingsItem extends BasePaneItem {
  static URI = 'atomx-github-solidjs://debug/timings';

  static buildURI() {
    return GitTimingsItem.URI;
  }

  static matches(uri: string) {
    return uri === GitTimingsItem.URI;
  }

  constructor(uri: string = GitTimingsItem.URI) {
    super(uri);
  }

  getTitle() {
    return 'GitHub Package Timings View';
  }

  copy() {
    return new GitTimingsItem(this.uri);
  }
}
