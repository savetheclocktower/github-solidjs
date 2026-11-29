'use strict';

var lib_atom_basePaneItem = require('../atom/base-pane-item.js');
var lib_packageConfig = require('../package-config.js');
require('../../event-kit.js');
require('../../package-json.js');

/** The GitHub dock item. Its view is `GithubTabItemView`. */
class GithubTabItem extends lib_atom_basePaneItem {
  static buildURI() {
    return GithubTabItem.URI;
  }
  static matches(uri) {
    return uri === GithubTabItem.URI;
  }
  constructor(uri = GithubTabItem.URI) {
    super(uri);
    this.workingDirectory = null;
    this.element.classList.add('github-GitHub-root');
  }
  // PULSAR PANE ITEM INTERFACE
  // ==========================
  getTitle() {
    return 'GitHub';
  }
  getIconName() {
    return 'octoface';
  }
  getDefaultLocation() {
    return 'right';
  }
  getPreferredWidth() {
    return 400;
  }
  serialize() {
    return {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:GithubDockItem`,
      uri: this.uri
    };
  }
  copy() {
    return new GithubTabItem(this.uri);
  }
  // WORKING DIRECTORY
  // =================
  //
  // When this item is active, the package asks it which repository it's
  // showing (see `pathForPaneItem` in `app.tsx`). Only the view knows, so it
  // reports it here.
  getWorkingDirectory() {
    return this.workingDirectory;
  }
  setWorkingDirectory(workingDirectory) {
    this.workingDirectory = workingDirectory;
  }
  // FOCUS
  // =====
  /**
   * Called by `RootController` (via `TabTracker`). The original package did
   * nothing here, either.
   */
  restoreFocus() {}
}
GithubTabItem.URI = 'atomx-github-solidjs://dock-item/github';

module.exports = GithubTabItem;
