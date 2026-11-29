'use strict';

var solid = require('../../solid.js');
var lib_atom_basePaneItem = require('../atom/base-pane-item.js');
var lib_atom_uriPattern = require('../atom/uri-pattern.js');
var lib_packageConfig = require('../package-config.js');
require('../../event-kit.js');
require('url');
require('../../package-json.js');

const URI_PATTERN = new lib_atom_uriPattern.default('atomx-github-solidjs://reviews/{host}/{owner}/{repo}/{number}?workdir={workdir}');
const param = value => [value ?? ''].flat().join('');
/**
 * The review comments on a pull request. Its view is `ReviewsItemView`.
 */
class ReviewsItem extends lib_atom_basePaneItem {
  static buildURI({
    host,
    owner,
    repo,
    number,
    workdir
  }) {
    return 'atomx-github-solidjs://reviews/' + encodeURIComponent(host) + '/' + encodeURIComponent(owner) + '/' + encodeURIComponent(repo) + '/' + encodeURIComponent(number) + '?workdir=' + encodeURIComponent(workdir || '');
  }
  static matches(uri) {
    return URI_PATTERN.matches(uri).ok();
  }
  constructor(uri) {
    super(uri);
    // The review thread to scroll to, if any. A signal so that the view can
    // react to `jumpToThread`.
    this.threadIdSignal = solid.createSignal(null);
    let match = URI_PATTERN.matches(uri);
    if (!match.ok()) {
      throw new Error(`Invalid ReviewsItem URI: ${uri}`);
    }
    let params = match.getParams();
    this.host = param(params.host);
    this.owner = param(params.owner);
    this.repo = param(params.repo);
    this.number = parseInt(param(params.number), 10);
    this.workdir = param(params.workdir);
  }
  // PULSAR PANE ITEM INTERFACE
  // ==========================
  getTitle() {
    return `Reviews #${this.number}`;
  }
  getDefaultLocation() {
    return 'right';
  }
  getPreferredWidth() {
    return 400;
  }
  copy() {
    return new ReviewsItem(this.uri);
  }
  serialize() {
    return {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:PaneItem`,
      uri: this.uri
    };
  }
  getWorkingDirectory() {
    return this.workdir;
  }
  // NAVIGATION
  // ==========
  /** Scrolls the view to the given review thread. */
  jumpToThread(id) {
    let [threadId, setThreadId] = this.threadIdSignal;
    // Jumping to the same thread twice should still scroll, so clear first.
    if (threadId() === id) setThreadId(null);
    setThreadId(id);
  }
  /** For the view: the thread to scroll to, if any. */
  getInitialThreadId() {
    return this.threadIdSignal[0]();
  }
}

module.exports = ReviewsItem;
