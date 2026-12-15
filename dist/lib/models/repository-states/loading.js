'use strict';

var lib_models_commandConfig = require('../command-config.js');
var lib_models_repositoryStates_state = require('../../../composite-git-strategy.js');
require('crypto');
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
 * Initial state to be used when it's uncertain whether or not a git repository
 * is present in a working directory.
 *
 * If it is a git repository, transition to `Present` (or to `UntrustedOwner`
 * or `UntrustedConfig`, if Git won't work in it or we shouldn't run Git in it
 * yet); otherwise transition to `Empty`.
 */
class Loading extends lib_models_repositoryStates_state.State {
  async start() {
    const dotGitDir = await this.resolveDotGitDir();
    if (dotGitDir) {
      // Finding `.git` doesn't mean Git will work here; it refuses
      // repositories owned by another user.
      const unsafePath = await this.git().getUnsafeRepositoryPath();
      if (unsafePath) return this.transitionTo('UntrustedOwner', unsafePath);
      // Nothing before this point runs anything the repository's config
      // names; loading it (`git status`, for one) can.
      const untrusted = await this.findUntrustedConfig(dotGitDir);
      if (untrusted) return this.transitionTo('UntrustedConfig', untrusted);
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
  /**
   * If the repository's own config can make Git run programs, and the user
   * hasn't trusted exactly these settings, what `UntrustedConfig` needs to
   * know; otherwise `null`.
   */
  async findUntrustedConfig(gitDir) {
    const entries = await this.git().getCommandConfig();
    if (entries.length === 0) return null;
    const fingerprint = lib_models_commandConfig.fingerprintCommandConfig(entries);
    const store = this.repository.trustStore;
    if (store && (await store.isTrusted(gitDir, fingerprint))) return null;
    return {
      gitDir,
      fingerprint,
      entries
    };
  }
  async init(options = {}) {
    await this.getLoadPromise();
    await this.repository.init(options);
  }
  async clone(remoteUrl, sourceRemoteName, signal) {
    await this.getLoadPromise();
    await this.repository.clone(remoteUrl, sourceRemoteName, signal);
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
lib_models_repositoryStates_state.State.register(Loading);

module.exports = Loading;
