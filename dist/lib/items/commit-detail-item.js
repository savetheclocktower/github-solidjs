'use strict';

var lib_atom_uriPattern = require('../atom/uri-pattern.js');
var filePatchPaneItem = require('../../file-patch-pane-item.js');
require('url');
require('../../base-pane-item.js');
require('../../event-kit.js');

const URI_PATTERN = new lib_atom_uriPattern.default('atomx-github-solidjs://commit-detail?workdir={workingDirectory}&sha={sha}');
/**
 * The details and diff of a single commit. Its view is
 * `CommitDetailItemView`.
 */
class CommitDetailItem extends filePatchPaneItem.FilePatchPaneItem {
  static buildURI(workingDirectory, sha) {
    return `atomx-github-solidjs://commit-detail?workdir=${encodeURIComponent(workingDirectory)}&sha=${encodeURIComponent(sha)}`;
  }
  static matches(uri) {
    return URI_PATTERN.matches(uri).ok();
  }
  constructor(uri) {
    super(uri);
    let match = URI_PATTERN.matches(uri);
    if (!match.ok()) {
      throw new Error(`Invalid CommitDetailItem URI: ${uri}`);
    }
    let {
      workingDirectory,
      sha
    } = match.getParams();
    this.workingDirectory = [workingDirectory].flat().join('');
    this.sha = [sha].flat().join('');
    this.element.classList.add('github-CommitDetail-root');
  }
  // PULSAR PANE ITEM INTERFACE
  // ==========================
  getTitle() {
    return `Commit: ${this.sha}`;
  }
  getIconName() {
    return 'git-commit';
  }
  copy() {
    return new CommitDetailItem(this.uri);
  }
  // Not yet restored across reloads; see `ChangedFileItem`.
  getWorkingDirectory() {
    return this.workingDirectory;
  }
  getSha() {
    return this.sha;
  }
}

module.exports = CommitDetailItem;
