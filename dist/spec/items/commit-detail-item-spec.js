'use strict';

var lib_items_commitDetailItem = require('../../lib/items/commit-detail-item.js');
var lib_models_workdirContextPool = require('../../lib/models/workdir-context-pool.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_items_sharedPaneItemBehavior = require('./shared-pane-item-behavior.js');
var spec_items_workdirRepositoryHelper = require('./workdir-repository-helper.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../compare-sets.js');
require('../../_commonjsHelpers.js');
require('../../lib/models/workdir-context.js');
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
require('../../lib/models/author.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('@electron/remote');
require('../../lib/models/repository.js');
require('../../index4.js');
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
require('../../lib/models/branch.js');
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
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../web.js');
require('../../solid.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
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
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../utils.js');
require('../../lib/hooks/use-workdir-repository.js');
require('../../lib/hooks/use-model-value.js');
require('../render.js');
require('../../index5.js');
require('../../index3.js');
require('../../lib/atom-environment.js');

// Port changes: see the ChangedFileItem spec. The two "initial focus" cases
// (including `preventFocus`) are covered by the FilePatchPaneItem spec.
describe('CommitDetailItem', () => {
  let build = (workdir = '/dir', sha = '420') => new lib_items_commitDetailItem(lib_items_commitDetailItem.buildURI(workdir, sha));
  it('constructs and opens the correct URI', async () => {
    jasmine.useRealClock();
    let sub = atom.workspace.addOpener(uri => lib_items_commitDetailItem.matches(uri) ? new lib_items_commitDetailItem(uri) : undefined);
    let item = await atom.workspace.open(lib_items_commitDetailItem.buildURI('/dir', '420'));
    spec_helpers.assert.isTrue(item instanceof lib_items_commitDetailItem);
    spec_helpers.assert.strictEqual(item.getURI(), 'atomx-github-solidjs://commit-detail?workdir=%2Fdir&sha=420');
    sub.dispose();
  });
  it('serializes itself so that it can be rebuilt from its URI', () => {
    let item = build('/dir0', '420');
    spec_helpers.assert.deepEqual(item.serialize(), {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:PaneItem`,
      uri: 'atomx-github-solidjs://commit-detail?workdir=%2Fdir0&sha=420'
    });
    let copy = new lib_items_commitDetailItem(item.serialize().uri);
    spec_helpers.assert.strictEqual(copy.getWorkingDirectory(), '/dir0');
    spec_helpers.assert.strictEqual(copy.getSha(), '420');
  });
  describe('finding its repository', () => {
    let pool;
    beforeEach(() => {
      jasmine.useRealClock();
      pool = new lib_models_workdirContextPool({
        window,
        workspace: atom.workspace
      });
    });
    afterEach(() => pool.clear());
    it('locates the repository from the context pool', async () => {
      let workdirPath = await spec_helpers.cloneRepository();
      let repository = pool.add(workdirPath).getRepository();
      spec_helpers.assert.strictEqual(spec_items_workdirRepositoryHelper.lookUpRepository(pool, build(workdirPath).getWorkingDirectory())(), repository);
    });
    it('passes an absent repository if the working directory is unrecognized', () => {
      spec_helpers.assert.isTrue(spec_items_workdirRepositoryHelper.lookUpRepository(pool, build('/nope').getWorkingDirectory())().isAbsent());
    });
  });
  it('returns a fixed title and icon', () => {
    let item = build('/dir', '1337');
    spec_helpers.assert.strictEqual(item.getTitle(), 'Commit: 1337');
    spec_helpers.assert.strictEqual(item.getIconName(), 'git-commit');
  });
  spec_items_sharedPaneItemBehavior.itBehavesLikeABasePaneItem(() => build());
  it('has an item-level accessor for the current working directory & sha', () => {
    let item = build('/dir7', '420');
    spec_helpers.assert.strictEqual(item.getWorkingDirectory(), '/dir7');
    spec_helpers.assert.strictEqual(item.getSha(), '420');
  });
});
