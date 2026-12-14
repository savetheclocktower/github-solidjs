'use strict';

var lib_models_repositoryStates_state = require('../../../composite-git-strategy.js');
require('os');
require('../../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../../event-kit.js');
require('../../../index.js');
require('../../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../../git-prompt-server.js');
require('net');
require('../../../helpers.js');
require('atom');
require('events');
require('../../items/changed-file-item.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../package-config.js');
require('../../../package-json.js');
require('../../items/file-patch-pane-item.js');
require('../../atom/base-pane-item.js');
require('../author.js');
require('../../git-temp-dir.js');
require('../../git-worker.js');
require('../patch/file.js');
require('../branch-set.js');
require('../branch.js');
require('../commit.js');
require('../patch/builder.js');
require('../../../console.js');
require('../patch/file-patch.js');
require('../patch/patch.js');
require('../patch/hunk.js');
require('../patch/region.js');
require('../patch/multi-file-patch.js');
require('../patch/patch-buffer.js');
require('../operation-states.js');
require('../remote-set.js');
require('../remote.js');
require('../endpoint.js');
require('./cache/keys.js');
require('../../views/git-timings-view.js');
require('../../../web.js');
require('../../../solid.js');
require('../../atom/octicon.js');
require('../../../index2.js');

/**
 * The working directory holds a Git repository, but Git refuses to work in it
 * because another user owns it and it isn't listed in the `safe.directory`
 * setting. (See pulsar-edit/github#28.)
 *
 * `trustRepository` adds it to `safe.directory` in the user's global Git
 * config and loads the repository again.
 */
class Unsafe extends lib_models_repositoryStates_state.State {
  constructor(repository, unsafePath) {
    super(repository);
    this.unsafePath = unsafePath;
  }
  isUnsafe() {
    return true;
  }
  getUnsafePath() {
    return this.unsafePath;
  }
  async trustRepository() {
    await this.setConfig('safe.directory', this.unsafePath, {
      global: true,
      add: true
    });
    await this.transitionTo('Loading');
  }
}
lib_models_repositoryStates_state.State.register(Unsafe);

module.exports = Unsafe;
