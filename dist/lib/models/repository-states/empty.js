'use strict';

var lib_gitPromptServer = require('../../../worker-manager.js');
require('atom');
require('electron');
require('../../../event-kit.js');
require('path');
require('querystring');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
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
require('../model-observer.js');
require('../patch/patch-buffer.js');
require('../../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../../async-queue.js');
require('net');
require('../author.js');
require('../patch/file.js');
require('../branch.js');
require('../../../console.js');
require('../patch/patch.js');
require('../patch/hunk.js');
require('../patch/region.js');
require('../patch/multi-file-patch.js');
require('../operation-states.js');
require('../remote.js');
require('../endpoint.js');
require('./cache/keys.js');
require('../../atom/octicon.js');
require('../../../index4.js');
require('../../atom/commands.js');
require('../../atom/button.js');
require('../../views/file-patch-meta-view.js');
require('../../atom/keystroke.js');
require('../../views/loading-view.js');

/**
 * The working directory exists, but contains no git repository yet.
 */
class Empty extends lib_gitPromptServer.State {
  isEmpty() {
    return true;
  }
  init() {
    return this.transitionTo('Initializing');
  }
  clone(remoteUrl, sourceRemoteName) {
    return this.transitionTo('Cloning', remoteUrl, sourceRemoteName);
  }
  showGitTabInit() {
    return true;
  }
}
lib_gitPromptServer.State.register(Empty);

module.exports = Empty;
