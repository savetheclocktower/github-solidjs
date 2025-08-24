'use strict';

var lib_compositeGitStrategy = require('../../../git-shell-out-strategy.js');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
require('electron');
require('child_process');
require('dugite');
require('../../../event-kit.js');
require('../../../index2.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('what-the-status');
require('../../async-queue.js');
require('../../git-prompt-server.js');
require('net');
require('../../../helpers.js');
require('atom');
require('events');
require('../../../solid.js');
require('../../atom/pane-item.js');
require('../../../web.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../items/stub-item.js');
require('../../../index3.js');
require('../../views/loading-view.js');
require('../author.js');
require('../../../index4.js');
require('../../atom/commands.js');
require('../patch/file.js');
require('../../utils/console.js');
require('../../../tslib.es6.js');
require('../../atom/button.js');
require('../../atom/octicon.js');
require('../../views/file-patch-meta-view.js');
require('../../atom/keystroke.js');
require('../model-observer.js');
require('../patch/patch-buffer.js');
require('../../git-temp-dir.js');
require('../../views/git-timings-view.js');
require('../../worker-manager.js');
require('querystring');
require('../branch-set.js');
require('../branch.js');
require('../commit.js');
require('../patch/builder.js');
require('../patch/file-patch.js');
require('../patch/patch.js');
require('../patch/hunk.js');
require('../patch/region.js');
require('../patch/multi-file-patch.js');
require('../operation-states.js');
require('../remote-set.js');
require('../remote.js');
require('../endpoint.js');
require('./cache/keys.js');

/**
 * Git is asynchronously initializing a new repository in this working
 * directory.
 */
class Initializing extends lib_compositeGitStrategy.State {
  async start() {
    await this.doInit(this.workdir());
    await this.transitionTo('Loading');
  }
  showGitTabLoading() {
    return true;
  }
  async directInit(_workdir) {
    await this.git().init();
  }
}
lib_compositeGitStrategy.State.register(Initializing);

module.exports = Initializing;
