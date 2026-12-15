'use strict';

var index = require('../../../index.js');
var lib_models_repositoryStates_state = require('../../../composite-git-strategy.js');
require('../../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('../../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../../event-kit.js');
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
require('../command-config.js');
require('crypto');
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
 * Git is asynchronously cloning a repository into this working directory.
 */
class Cloning extends lib_models_repositoryStates_state.State {
  constructor(repository, remoteUrl, sourceRemoteName, signal) {
    super(repository);
    this.remoteUrl = remoteUrl;
    this.sourceRemoteName = sourceRemoteName;
    this.signal = signal;
  }
  async start() {
    await index.fs.mkdirs(this.workdir());
    try {
      await this.doClone(this.remoteUrl, {
        recursive: true,
        sourceRemoteName: this.sourceRemoteName,
        signal: this.signal
      });
    } catch (error) {
      // When killed, `git clone` removes what it wrote, leaving the directory
      // as it was. Go back to `Empty` so the repository isn't stuck here.
      if (this.signal?.aborted) await this.transitionTo('Empty');
      throw error;
    }
    await this.transitionTo('Loading');
  }
  showGitTabLoading() {
    return true;
  }
  directClone(remoteUrl, options = {}) {
    return this.git().clone(remoteUrl, options);
  }
}
lib_models_repositoryStates_state.State.register(Cloning);

module.exports = Cloning;
