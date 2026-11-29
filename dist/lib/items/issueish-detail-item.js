'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var lib_atom_basePaneItem = require('../atom/base-pane-item.js');
var lib_atom_uriPattern = require('../atom/uri-pattern.js');
var lib_packageConfig = require('../package-config.js');
require('../../event-kit.js');
require('url');
require('../../package-json.js');

exports.SubTab = void 0;
(function (SubTab) {
  SubTab[SubTab["OVERVIEW"] = 0] = "OVERVIEW";
  SubTab[SubTab["BUILD_STATUS"] = 1] = "BUILD_STATUS";
  SubTab[SubTab["COMMITS"] = 2] = "COMMITS";
  SubTab[SubTab["FILES"] = 3] = "FILES";
})(exports.SubTab || (exports.SubTab = {}));
const URI_PATTERN = new lib_atom_uriPattern.default('atomx-github-solidjs://issueish/{host}/{owner}/{repo}/{issueishNumber}?workdir={workingDirectory}');
const param = value => [value ?? ''].flat().join('');
/**
 * An issue or pull request on GitHub. Its view is `IssueishDetailItemView`.
 */
class IssueishDetailItem extends lib_atom_basePaneItem {
  static buildURI({
    host,
    owner,
    repo,
    number,
    workdir
  }) {
    return 'atomx-github-solidjs://issueish/' + encodeURIComponent(host) + '/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/' + encodeURIComponent(number) + '?workdir=' + (workdir ? encodeURIComponent(workdir) : '');
  }
  static matches(uri) {
    return URI_PATTERN.matches(uri).ok();
  }
  constructor(uri, selectedTab) {
    super(uri);
    this.selectedTab = exports.SubTab.OVERVIEW;
    let match = URI_PATTERN.matches(uri);
    if (!match.ok()) {
      throw new Error(`Invalid IssueishDetailItem URI: ${uri}`);
    }
    let params = match.getParams();
    this.host = param(params.host);
    this.owner = param(params.owner);
    this.repo = param(params.repo);
    if (selectedTab && selectedTab in exports.SubTab) this.selectedTab = selectedTab;
    this.issueishNumber = Number(param(params.issueishNumber));
    this.workingDirectory = param(params.workingDirectory);
    this.title = `${this.owner}/${this.repo}#${this.issueishNumber}`;
  }
  // PULSAR PANE ITEM INTERFACE
  // ==========================
  getTitle() {
    return this.title;
  }
  copy() {
    return new IssueishDetailItem(this.uri, this.selectedTab);
  }
  serialize() {
    return {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:PaneItem`,
      uri: this.uri,
      selectedTab: this.selectedTab
    };
  }
  getWorkingDirectory() {
    return this.workingDirectory;
  }
  // NAVIGATION
  // ==========
  /**
   * Switches the view to its Files tab, scrolled to the given file and
   * position. Called by the Reviews pane.
   */
  openFilesTab(event) {
    this.emitter.emit('did-request-files-tab', event);
  }
  /** For the view, which owns the selected tab. */
  onDidRequestFilesTab(callback) {
    return this.emitter.on('did-request-files-tab', callback);
  }
  // REPORTED BY THE VIEW
  // ====================
  /** Called by the view once it knows the issueish's actual title. */
  setTitle(title) {
    if (title === this.title) return;
    this.title = title;
    this.didChangeTitle();
  }
  setSelectedTab(newTab) {
    this.selectedTab = newTab;
  }
}

exports.default = IssueishDetailItem;
