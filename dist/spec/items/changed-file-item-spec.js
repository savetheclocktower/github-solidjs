'use strict';

var lib_items_changedFileItem = require('../../lib/items/changed-file-item.js');
var lib_models_workdirContextPool = require('../../lib/models/workdir-context-pool.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_items_sharedPaneItemBehavior = require('./shared-pane-item-behavior.js');
var spec_items_workdirRepositoryHelper = require('./workdir-repository-helper.js');
require('path');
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
require('os');
require('events');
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

// Port changes: items are plain classes that are constructed from their URI
// (no React props), so "passes other props to the container" is gone. Every
// item serializes to the package's one `PaneItem` deserializer, which rebuilds
// it from the URI. The repository lookup is the view's `useWorkdirRepository`.
describe('ChangedFileItem', () => {
  function build(options = {}) {
    let {
      relPath = 'a.txt',
      workingDirectory = '/dir',
      stagingStatus = 'unstaged'
    } = options;
    return new lib_items_changedFileItem(lib_items_changedFileItem.buildURI(relPath, workingDirectory, stagingStatus));
  }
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
      let item = build({
        workingDirectory: workdirPath
      });
      spec_helpers.assert.strictEqual(spec_items_workdirRepositoryHelper.lookUpRepository(pool, item.getWorkingDirectory())(), repository);
    });
    it('passes an absent repository if the working directory is unrecognized', () => {
      let item = build({
        workingDirectory: '/nope'
      });
      spec_helpers.assert.isTrue(spec_items_workdirRepositoryHelper.lookUpRepository(pool, item.getWorkingDirectory())().isAbsent());
    });
    it('finds the repository once its working directory joins the pool', async () => {
      let workdirPath = await spec_helpers.cloneRepository();
      let item = build({
        workingDirectory: workdirPath
      });
      let repository = spec_items_workdirRepositoryHelper.lookUpRepository(pool, item.getWorkingDirectory());
      spec_helpers.assert.isTrue(repository().isAbsent());
      let added = pool.add(workdirPath).getRepository();
      spec_helpers.assert.strictEqual(repository(), added);
    });
  });
  describe('getTitle()', () => {
    it('renders an unstaged title', () => {
      spec_helpers.assert.strictEqual(build({
        stagingStatus: 'unstaged'
      }).getTitle(), 'Unstaged Changes: a.txt');
    });
    it('renders a staged title', () => {
      spec_helpers.assert.strictEqual(build({
        stagingStatus: 'staged'
      }).getTitle(), 'Staged Changes: a.txt');
    });
  });
  describe('buildURI', () => {
    it('correctly uri encodes all components', () => {
      let filePathWithSpecialChars = '???.txt';
      let workdirPath = '/???/!!!';
      let uri = lib_items_changedFileItem.buildURI(filePathWithSpecialChars, workdirPath, 'staged');
      spec_helpers.assert.include(uri, encodeURIComponent(filePathWithSpecialChars));
      spec_helpers.assert.include(uri, encodeURIComponent(workdirPath));
      spec_helpers.assert.include(uri, encodeURIComponent('staged'));
      // And decodes them again.
      let item = new lib_items_changedFileItem(uri);
      spec_helpers.assert.strictEqual(item.getFilePath(), filePathWithSpecialChars);
      spec_helpers.assert.strictEqual(item.getWorkingDirectory(), workdirPath);
    });
  });
  spec_items_sharedPaneItemBehavior.itBehavesLikeABasePaneItem(() => build());
  it('serializes itself so that it can be rebuilt from its URI', () => {
    let item0 = build({
      relPath: 'a.txt',
      workingDirectory: '/dir0',
      stagingStatus: 'unstaged'
    });
    spec_helpers.assert.deepEqual(item0.serialize(), {
      deserializer: `${lib_packageConfig.PACKAGE_NAME}:PaneItem`,
      uri: lib_items_changedFileItem.buildURI('a.txt', '/dir0', 'unstaged')
    });
    let item1 = build({
      relPath: 'b.txt',
      workingDirectory: '/dir1',
      stagingStatus: 'staged'
    });
    let copy = new lib_items_changedFileItem(item1.serialize().uri);
    spec_helpers.assert.strictEqual(copy.getFilePath(), 'b.txt');
    spec_helpers.assert.strictEqual(copy.getWorkingDirectory(), '/dir1');
    spec_helpers.assert.strictEqual(copy.getStagingStatus(), 'staged');
  });
  it('has some item-level accessors', () => {
    let item = build({
      relPath: 'a.txt',
      workingDirectory: '/dir',
      stagingStatus: 'unstaged'
    });
    spec_helpers.assert.strictEqual(item.getStagingStatus(), 'unstaged');
    spec_helpers.assert.strictEqual(item.getFilePath(), 'a.txt');
    spec_helpers.assert.strictEqual(item.getWorkingDirectory(), '/dir');
    spec_helpers.assert.isTrue(item.isFilePatchItem());
  });
  describe('autoClose()', () => {
    let outside;
    let item;
    beforeEach(() => {
      outside = document.createElement('button');
      outside.textContent = 'outside';
      jasmine.attachToDOM(outside);
      item = build();
      jasmine.attachToDOM(item.getElement());
    });
    it('closes the item and returns focus to where it came from', () => {
      outside.focus();
      item.getElement().focus();
      spec_helpers.assert.strictEqual(document.activeElement, item.getElement());
      item.autoClose();
      spec_helpers.assert.isTrue(item.isDestroyed());
      spec_helpers.assert.strictEqual(document.activeElement, outside);
    });
    it('leaves focus alone if it was elsewhere', () => {
      outside.focus();
      item.getElement().focus();
      let elsewhere = document.createElement('input');
      jasmine.attachToDOM(elsewhere);
      elsewhere.focus();
      item.autoClose();
      spec_helpers.assert.isTrue(item.isDestroyed());
      spec_helpers.assert.strictEqual(document.activeElement, elsewhere);
    });
  });
});
