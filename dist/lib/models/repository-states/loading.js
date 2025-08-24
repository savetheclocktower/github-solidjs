'use strict';

var lib_gitPromptServer = require('../../../worker-manager.js');
require('atom');
require('electron');
require('../../../event-kit.js');
require('path');
require('querystring');
require('../../../_commonjsHelpers.js');
require('../../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../../solid.js');
require('../../atom/pane-item.js');
require('../../../web.js');
require('../../items/stub-item.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../../index2.js');
require('../../views/loading-view.js');
require('../../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../../async-queue.js');
require('net');
require('../author.js');
require('../patch/file.js');
require('../branch.js');
require('../../utils/console.js');
require('../../../tslib.es6.js');
require('../patch/patch.js');
require('../patch/hunk.js');
require('../patch/region.js');
require('../patch/multi-file-patch.js');
require('../patch/patch-buffer.js');
require('../operation-states.js');
require('../remote.js');
require('../endpoint.js');
require('./cache/keys.js');
require('../../views/git-timings-view.js');
require('../../atom/octicon.js');
require('../../../index4.js');
require('../../atom/commands.js');
require('../../atom/button.js');
require('../../views/file-patch-meta-view.js');
require('../../atom/keystroke.js');
require('../model-observer.js');

/**
 * Initial state to be used when it's uncertain whether or not a git repository
 * is present in a working directory.
 *
 * If it is a git repository, transition to `Present`; otherwise transition to
 * `Empty`.
 */
class Loading extends lib_gitPromptServer.State {
  async start() {
    const dotGitDir = await this.resolveDotGitDir();
    if (dotGitDir) {
      this.repository.setGitDirectoryPath(dotGitDir);
      const history = await this.loadHistoryPayload();
      return this.transitionTo('Present', history);
    } else {
      return this.transitionTo('Empty');
    }
  }
  isLoading() {
    return true;
  }
  async init() {
    await this.getLoadPromise();
    await this.repository.init();
  }
  async clone(remoteUrl) {
    await this.getLoadPromise();
    await this.repository.clone(remoteUrl);
  }
  showGitTabLoading() {
    return true;
  }
  directResolveDotGitDir() {
    return this.git().resolveDotGitDir();
  }
  directGetConfig(key, options = {}) {
    return this.git().getConfig(key, options);
  }
  directGetBlobContents(sha) {
    return this.git().getBlobContents(sha);
  }
}
lib_gitPromptServer.State.register(Loading);

module.exports = Loading;
