'use strict';

var eventKit = require('../../event-kit.js');
var lib_atom_basePaneItem = require('../atom/base-pane-item.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_views_commitView = require('../views/commit-view.js');
var lib_views_recentCommitsView = require('../views/recent-commits-view.js');
var lib_views_stagingView = require('../views/staging-view.js');
require('../../solid.js');
require('../../web.js');
require('../../index6.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/atom-text-editor.js');
require('atom');
require('../../helpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('./changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('./file-patch-pane-item.js');
require('../models/author.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../atom/tooltip.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../package-config.js');
require('../views/co-author-form.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('../../moment.js');
require('../../index5.js');
require('../views/time-ago.js');
require('@electron/remote');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('./git-tab-item-context.js');
require('../utils/console.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');

/** The Git dock item. Its view is `GitTabItemView`. */
class GitTabItem extends lib_atom_basePaneItem {
  static buildURI() {
    return GitTabItem.URI;
  }
  static matches(uri) {
    return uri === GitTabItem.URI;
  }
  constructor(uri = GitTabItem.URI) {
    super(uri);
    /**
     * Keyboard focus moves among the staging view, commit view, and recent
     * commits list. Reaching either end does not wrap.
     */
    this.focusGroup = new lib_focusableGroup.FocusableGroup({
      wrap: false
    });
    this.workingDirectory = null;
    this.stagingView = null;
    this.element.classList.add('github-Git-root');
  }
  // PULSAR PANE ITEM INTERFACE
  // ==========================
  getTitle() {
    return 'Git';
  }
  getIconName() {
    return 'git-commit';
  }
  getDefaultLocation() {
    return 'right';
  }
  getPreferredWidth() {
    return 400;
  }
  serialize() {
    return {
      deserializer: 'github-solidjs:GitDockItem',
      uri: this.uri
    };
  }
  copy() {
    return new GitTabItem(this.uri);
  }
  focus() {
    return this.restoreFocus();
  }
  didFocusElement() {
    void this.restoreFocus();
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
  //
  // Called by `RootController` (via `TabTracker`).
  restoreFocus() {
    return this.focusGroup.focus(this.focusGroup.lastFocusedId ?? lib_views_stagingView.STAGING, lib_views_commitView.COMMIT_EDITOR);
  }
  focusAndSelectCommitPreviewButton() {
    return this.focusGroup.focus(lib_views_commitView.COMMIT_PREVIEW_BUTTON);
  }
  focusAndSelectRecentCommit() {
    return this.focusGroup.focus(lib_views_recentCommitsView.RECENT_COMMIT);
  }
  focusAndSelectStagingItem(filePath, stagingStatus) {
    this.quietlySelectItem(filePath, stagingStatus);
    return this.focusGroup.focus(lib_views_stagingView.STAGING);
  }
  // STAGING VIEW
  // ============
  //
  // Some requests can only be answered by the staging view, so it registers
  // itself here while it's rendered.
  registerStagingView(handle) {
    this.stagingView = handle;
    return new eventKit.eventKitExports.Disposable(() => {
      if (this.stagingView === handle) this.stagingView = null;
    });
  }
  /** Called by `RootController`. Does nothing if the view isn't rendered. */
  quietlySelectItem(filePath, stagingStatus) {
    return this.stagingView?.quietlySelectItem(filePath, stagingStatus) ?? false;
  }
}
GitTabItem.URI = 'atomx-github-solidjs://dock-item/git';

module.exports = GitTabItem;
