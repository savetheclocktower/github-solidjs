'use strict';

var lib_atom_uriPattern = require('../atom/uri-pattern.js');
var lib_packageConfig = require('../package-config.js');
var lib_items_filePatchPaneItem = require('./file-patch-pane-item.js');
require('url');
require('../../package-json.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');

const URI_PATTERN = new lib_atom_uriPattern.default('atomx-github-solidjs://commit-preview?workdir={workingDirectory}');
/**
 * A diff of all staged changes in a working directory — i.e., what would be
 * committed. Its view is `CommitPreviewItemView`.
 */
class CommitPreviewItem extends lib_items_filePatchPaneItem {
  static buildURI(workingDirectory) {
    return `atomx-github-solidjs://commit-preview?workdir=${encodeURIComponent(workingDirectory ?? '')}`;
  }
  static matches(uri) {
    return URI_PATTERN.matches(uri).ok();
  }
  constructor(uri) {
    super(uri);
    let match = URI_PATTERN.matches(uri);
    if (!match.ok()) {
      throw new Error(`Invalid CommitPreviewItem URI: ${uri}`);
    }
    this.workingDirectory = [match.getParams().workingDirectory].flat().join('');
    this.element.classList.add('github-CommitPreview-root');
  }
  // PULSAR PANE ITEM INTERFACE
  // ==========================
  getTitle() {
    return 'Staged Changes';
  }
  getIconName() {
    return 'tasklist';
  }
  copy() {
    return new CommitPreviewItem(this.uri);
  }
  serialize() {
    return {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:PaneItem`,
      uri: this.uri
    };
  }
  getWorkingDirectory() {
    return this.workingDirectory;
  }
}

module.exports = CommitPreviewItem;
