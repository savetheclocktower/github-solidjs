'use strict';

var lib_models_repositoryStates_state = require('../../../composite-git-strategy.js');
var lib_models_repositoryStates_untrusted = require('./untrusted.js');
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
 * The repository's own config can make Git run programs during the package's
 * routine operations (`core.fsmonitor`, for instance, runs on every `status`),
 * and the user hasn't trusted these settings. Git itself would happily run
 * them; the package won't, because a repository that arrives as an archive or
 * a copied folder brings its config along, chosen by whoever made it.
 *
 * Trusting it records the repository and a fingerprint of these settings in
 * the `TrustedRepositoryStore`. If the settings change, it needs trust again.
 */
class UntrustedConfig extends lib_models_repositoryStates_untrusted {
  constructor(repository, payload) {
    super(repository);
    this.payload = payload;
  }
  getUnsafePath() {
    return this.workdir();
  }
  getUnsafeRisk() {
    const settings = this.payload.entries.map(({
      key,
      value
    }) => `${key} = ${value ?? '(no value)'}`).join('\n');
    return {
      summary: 'has settings that make Git run programs. The GitHub package won’t ' + 'run Git in it until you trust it.',
      detail: 'This repository’s configuration tells Git to run programs during ' + 'everyday operations, like checking for changes:\n\n' + `${settings}\n\n` + 'A repository’s configuration comes along when it’s shared as an ' + 'archive or a copied folder, so whoever made it chose these ' + 'settings. Only trust it if you trust where it came from.\n\n' + 'If these settings change, you’ll be asked again.'
    };
  }
  async recordTrust() {
    const store = this.repository.trustStore;
    if (!store) {
      throw new Error('There is nowhere to record trust in this repository.');
    }
    await store.trust(this.payload.gitDir, this.payload.fingerprint);
  }
}
lib_models_repositoryStates_state.State.register(UntrustedConfig);

module.exports = UntrustedConfig;
