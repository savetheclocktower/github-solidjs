'use strict';

var lib_compositeGitStrategy = require('../../../git-shell-out-strategy-Chrx3bGS.js');
require('../../../index-CIp3_uWr.js');
require('../../../_commonjsHelpers-Cfy8GtE8.js');
require('electron');
require('child_process');
require('dugite');
require('../../../event-kit-C8-2dERA.js');
require('../../../index-Bd1Ept0Z.js');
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
require('../../../helpers-DimZuspN.js');
require('atom');
require('events');
require('../../../solid-z-Hc6QoT.js');
require('../../atom/pane-item.js');
require('../../../web-A_fTijwr.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../items/stub-item.js');
require('../../../index-Cpnpdtc7.js');
require('../../views/loading-view.js');
require('../author.js');
require('../../../index-Br9Te2i6.js');
require('../../atom/commands.js');
require('../../atom/octicon.js');
require('../../atom/button.js');
require('../../views/file-patch-meta-view.js');
require('../../atom/keystroke.js');
require('../../items/commit-detail-item.js');
require('../../containers/commit-detail-container.js');
require('../../views/observe-model.js');
require('../model-observer.js');
require('../../controllers/commit-detail-controller.js');
require('../../views/commit-detail-view.js');
require('../../../index-CtnYcQC_.js');
require('../../../moment-CqgAsJ81.js');
require('../../items/issueish-detail-item.js');
require('../patch/file.js');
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
 * Initial state to be used when we anticipate that the workspace will contain
 * zero or many projects once bootstrapping has completed. Presents in the UI
 * like the `Absent` state, but is "sticky" during the initial package
 * activation.
 */
class AbsentGuess extends lib_compositeGitStrategy.State {
  isAbsentGuess() {
    return true;
  }
  isUndetermined() {
    return true;
  }
  showGitTabLoading() {
    return false;
  }
  showGitTabInit() {
    return true;
  }
  hasDirectory() {
    return false;
  }
}
lib_compositeGitStrategy.State.register(AbsentGuess);

module.exports = AbsentGuess;
