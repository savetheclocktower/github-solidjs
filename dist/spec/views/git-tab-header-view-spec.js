'use strict';

var index = require('../../index5.js');
var path = require('path');
var lib_models_author = require('../../lib/models/author.js');
var lib_views_gitTabHeaderView = require('../../lib/views/git-tab-header-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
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

describe('GitTabHeaderView', () => {
  function* createWorkdirs(workdirs) {
    for (let workdir of workdirs) yield workdir;
  }
  function build(options = {}) {
    let props = {
      committer: lib_models_author.NULL_AUTHOR,
      workdir: null,
      workdirs: createWorkdirs([]),
      contextLocked: false,
      changingWorkDir: false,
      changingLock: false,
      handleAvatarClick: () => {},
      handleWorkDirSelect: () => {},
      handleLockToggle: () => {},
      ...options
    };
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_gitTabHeaderView, props));
    return container;
  }
  describe('with a select listener and paths', () => {
    let container;
    let select;
    let path1 = path.normalize('test/path/project1');
    let path2 = path.normalize('2nd-test/path/project2');
    let paths = [path1, path2];
    beforeEach(() => {
      select = jasmine.createSpy('handleWorkDirSelect');
      container = build({
        handleWorkDirSelect: select,
        workdirs: createWorkdirs(paths),
        workdir: path2
      });
    });
    it('renders an option for all given working directories', () => {
      let options = Array.from(container.querySelectorAll('option'));
      spec_helpers.assert.lengthOf(options, 2);
      options.forEach((node, index) => {
        spec_helpers.assert.strictEqual(node.value, paths[index]);
        spec_helpers.assert.strictEqual(node.textContent, path.basename(paths[index]));
      });
    });
    it("selects the current working directory's path", () => {
      spec_helpers.assert.strictEqual(container.querySelector('select').value, path2);
    });
    it('calls handleWorkDirSelect on select', () => {
      let selectEl = container.querySelector('select');
      selectEl.value = path1;
      index.fireEvent.change(selectEl);
      spec_helpers.assert.isTrue(select.wasCalled);
      spec_helpers.assert.strictEqual(select.mostRecentCall.args[0].target, selectEl);
      spec_helpers.assert.strictEqual(select.mostRecentCall.args[0].target.value, path1);
    });
  });
  it('triggers the handler callback on avatar button click', () => {
    let handleAvatarClick = jasmine.createSpy('handleAvatarClick');
    let container = build({
      handleAvatarClick
    });
    index.fireEvent.click(container.querySelector('.github-Project-avatarBtn'));
    spec_helpers.assert.isTrue(handleAvatarClick.wasCalled);
  });
  describe('context lock control', () => {
    it('renders locked when the lock is engaged', () => {
      let container = build({
        contextLocked: true
      });
      spec_helpers.assert.isNotNull(container.querySelector('.github-Project-lock .icon-lock'));
    });
    it('renders unlocked when the lock is disengaged', () => {
      let container = build({
        contextLocked: false
      });
      spec_helpers.assert.isNotNull(container.querySelector('.github-Project-lock .icon-unlock'));
    });
    it('calls handleLockToggle when the lock is clicked', () => {
      let handleLockToggle = jasmine.createSpy('handleLockToggle');
      let container = build({
        handleLockToggle
      });
      index.fireEvent.click(container.querySelector('.github-Project-lock'));
      spec_helpers.assert.isTrue(handleLockToggle.wasCalled);
    });
  });
  describe('when changes are in progress', () => {
    it('disables the workdir select while the workdir is changing', () => {
      let container = build({
        changingWorkDir: true
      });
      spec_helpers.assert.isTrue(container.querySelector('select').disabled);
    });
    it('disables the context lock toggle while the context lock is changing', () => {
      let container = build({
        changingLock: true
      });
      spec_helpers.assert.isTrue(container.querySelector('.github-Project-lock').disabled);
    });
  });
  describe('with falsish props', () => {
    let container;
    beforeEach(() => {
      container = build();
    });
    it('renders no options', () => {
      spec_helpers.assert.lengthOf(container.querySelectorAll('select option'), 0);
    });
    it('renders an avatar placeholder', () => {
      spec_helpers.assert.strictEqual(container.querySelector('img.github-Project-avatar').getAttribute('src'), 'atom://github/img/avatar.svg');
    });
  });
});
