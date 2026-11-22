'use strict';

var path = require('path');
var lib_atom_uriPattern = require('../atom/uri-pattern.js');
var lib_items_filePatchPaneItem = require('./file-patch-pane-item.js');
require('url');
require('../atom/base-pane-item.js');
require('../../event-kit.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

const URI_PATTERN = new lib_atom_uriPattern.default('atomx-github-solidjs://file-patch/{relPath...}?workdir={workingDirectory}&stagingStatus={stagingStatus}');
function isStagingStatus(value) {
  return value === 'staged' || value === 'unstaged';
}
/**
 * A diff of one changed file in a working directory, either staged or
 * unstaged. Its view is `ChangedFileItemView`.
 */
class ChangedFileItem extends lib_items_filePatchPaneItem {
  static buildURI(relPath, workingDirectory, stagingStatus) {
    return 'atomx-github-solidjs://file-patch/' + encodeURIComponent(relPath) + `?workdir=${encodeURIComponent(workingDirectory)}` + `&stagingStatus=${encodeURIComponent(stagingStatus)}`;
  }
  static matches(uri) {
    let match = URI_PATTERN.matches(uri);
    return match.ok() && isStagingStatus(match.getParams().stagingStatus);
  }
  constructor(uri) {
    super(uri);
    this.multiFilePatch = null;
    let match = URI_PATTERN.matches(uri);
    let {
      relPath,
      workingDirectory,
      stagingStatus
    } = match.getParams();
    if (!match.ok() || !isStagingStatus(stagingStatus)) {
      throw new Error(`Invalid ChangedFileItem URI: ${uri}`);
    }
    this.relPath = path__namespace.join(...[relPath].flat());
    this.workingDirectory = [workingDirectory].flat().join('');
    this.stagingStatus = stagingStatus;
  }
  // PULSAR PANE ITEM INTERFACE
  // ==========================
  getTitle() {
    let adjective = this.stagingStatus === 'staged' ? 'Staged' : 'Unstaged';
    return `${adjective} Changes: ${this.relPath}`;
  }
  copy() {
    return new ChangedFileItem(this.uri);
  }
  // Diff views are not yet restored across reloads, so there is no `serialize`
  // method. Restoring one needs the view to cope with a repository that the
  // package hasn't yet discovered at startup.
  // FILE PATCH INFO
  // ===============
  isFilePatchItem() {
    return true;
  }
  getFilePath() {
    return this.relPath;
  }
  getWorkingDirectory() {
    return this.workingDirectory;
  }
  getStagingStatus() {
    return this.stagingStatus;
  }
  /**
   * Whether the diff has no changes left to show. `false` until the patch
   * has loaded.
   */
  isEmpty() {
    return this.multiFilePatch ? !this.multiFilePatch.anyPresent() : false;
  }
  /** Called by the view whenever a new version of the patch has loaded. */
  didLoadPatch(multiFilePatch) {
    this.multiFilePatch = multiFilePatch;
  }
}

module.exports = ChangedFileItem;
