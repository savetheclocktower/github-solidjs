'use strict';

var index = require('../../index5.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var lib_views_remoteSelectorView = require('../../lib/views/remote-selector-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/models/endpoint.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index3.js');
require('../../lib/atom-environment.js');

describe('RemoteSelectorView', () => {
  function build(overrides = {}) {
    let props = {
      remotes: new lib_models_remoteSet(),
      currentBranch: lib_models_branch.NULL_BRANCH,
      selectRemote: () => {},
      ...overrides
    };
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_remoteSelectorView, props));
    let buttons = () => Array.from(result.container.querySelectorAll('li button'));
    return {
      ...result,
      buttons
    };
  }
  it('shows the current branch name', () => {
    let {
      container
    } = build({
      currentBranch: new lib_models_branch.default('aaa')
    });
    spec_helpers.assert.strictEqual(container.querySelector('strong').textContent, 'aaa');
  });
  it('renders each remote', () => {
    let remote0 = new lib_models_remote.default('zero', 'git@github.com:aaa/bbb.git');
    let remote1 = new lib_models_remote.default('one', 'git@github.com:ccc/ddd.git');
    let selectRemote = jasmine.createSpy('selectRemote');
    let {
      buttons
    } = build({
      remotes: new lib_models_remoteSet([remote0, remote1]),
      selectRemote
    });
    let [zero, one] = buttons();
    spec_helpers.assert.lengthOf(buttons(), 2);
    spec_helpers.assert.strictEqual(zero.textContent, 'zero (aaa/bbb)');
    index.fireEvent.click(zero);
    let [event0, chosen0] = selectRemote.mostRecentCall.args;
    spec_helpers.assert.isTrue(event0 instanceof MouseEvent);
    spec_helpers.assert.strictEqual(chosen0, remote0);
    spec_helpers.assert.strictEqual(one.textContent, 'one (ccc/ddd)');
    index.fireEvent.click(one);
    spec_helpers.assert.strictEqual(selectRemote.mostRecentCall.args[1], remote1);
  });
});
