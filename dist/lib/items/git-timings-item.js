'use strict';

var lib_atom_basePaneItem = require('../atom/base-pane-item.js');
require('../../event-kit.js');

/**
 * A diagnostic view of how long git operations take. Its view is
 * `GitTimingsView.View`; the timing data lives in `GitTimingsView`.
 */
class GitTimingsItem extends lib_atom_basePaneItem {
  static buildURI() {
    return GitTimingsItem.URI;
  }
  static matches(uri) {
    return uri === GitTimingsItem.URI;
  }
  constructor(uri = GitTimingsItem.URI) {
    super(uri);
  }
  getTitle() {
    return 'GitHub Package Timings View';
  }
  copy() {
    return new GitTimingsItem(this.uri);
  }
}
GitTimingsItem.URI = 'atomx-github-solidjs://debug/timings';

module.exports = GitTimingsItem;
