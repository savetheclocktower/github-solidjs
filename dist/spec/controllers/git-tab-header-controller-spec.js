'use strict';

var atom = require('atom');
var index = require('../../index5.js');
var index$1 = require('../../index3.js');
var lib_controllers_gitTabHeaderController = require('../../lib/controllers/git-tab-header-controller.js');
var lib_models_author = require('../../lib/models/author.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/views/git-tab-header-view.js');
require('path');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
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
require('../../lib/atom-environment.js');

// Port changes: the original read the controller's state and the view's props
// through Enzyme; these read the rendered header instead. "On update" cases
// change a prop through a store; "unmounted" means disposed.
describe('GitTabHeaderController', () => {
  function* createWorkdirs(workdirs) {
    for (let workdir of workdirs) yield workdir;
  }
  function buildApp(overrides = {}) {
    let [props, setProps] = index$1.createStore({
      getCommitter: async () => lib_models_author.NULL_AUTHOR,
      currentWorkDir: undefined,
      getCurrentWorkDirs: () => createWorkdirs([]),
      changeWorkingDirectory: () => {},
      contextLocked: false,
      setContextLock: () => {},
      onDidClickAvatar: () => {},
      onDidChangeWorkDirs: () => new atom.Disposable(),
      onDidUpdateRepo: () => new atom.Disposable(),
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_gitTabHeaderController, props));
    let select = () => result.container.querySelector('select');
    let lock = () => result.container.querySelector('.github-Project-lock');
    let options = () => Array.from(result.container.querySelectorAll('option')).map(o => o.value);
    return {
      ...result,
      setProps,
      select,
      lock,
      options
    };
  }
  function disposableSpy(name, dispose = () => {}) {
    return jasmine.createSpy(name).andCallFake(() => new atom.Disposable(dispose));
  }
  it('initializes the workdir options from getCurrentWorkDirs', async () => {
    let {
      options
    } = buildApp({
      getCurrentWorkDirs: () => createWorkdirs(['should be equal'])
    });
    await spec_helpers.waitForCondition(() => options().length === 1, 'options render');
    spec_helpers.assert.deepEqual(options(), ['should be equal']);
  });
  it('calls onDidChangeWorkDirs after mount', () => {
    let onDidChangeWorkDirs = disposableSpy('onDidChangeWorkDirs');
    buildApp({
      onDidChangeWorkDirs
    });
    spec_helpers.assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });
  it('calls onDidUpdateRepo after mount', () => {
    let onDidUpdateRepo = disposableSpy('onDidUpdateRepo');
    buildApp({
      onDidUpdateRepo
    });
    spec_helpers.assert.strictEqual(onDidUpdateRepo.callCount, 1);
  });
  it('does not call onDidChangeWorkDirs on update', () => {
    let onDidChangeWorkDirs = disposableSpy('onDidChangeWorkDirs');
    let {
      setProps
    } = buildApp({
      onDidChangeWorkDirs
    });
    setProps({
      onDidChangeWorkDirs,
      contextLocked: true
    });
    spec_helpers.assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });
  it('calls onDidChangeWorkDirs on update to set up a new listener', () => {
    let {
      setProps
    } = buildApp({
      onDidChangeWorkDirs: disposableSpy('first')
    });
    let onDidChangeWorkDirs = disposableSpy('second');
    setProps({
      onDidChangeWorkDirs
    });
    spec_helpers.assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
  });
  it('calls onDidUpdateRepo on update to set up a new listener', () => {
    let {
      setProps
    } = buildApp({
      onDidUpdateRepo: disposableSpy('first')
    });
    let onDidUpdateRepo = disposableSpy('second');
    setProps({
      onDidUpdateRepo
    });
    spec_helpers.assert.strictEqual(onDidUpdateRepo.callCount, 1);
  });
  it('calls onDidChangeWorkDirs on update and disposes the old listener', () => {
    let disposeSpy = jasmine.createSpy('dispose');
    let {
      setProps
    } = buildApp({
      onDidChangeWorkDirs: disposableSpy('first', disposeSpy)
    });
    let onDidChangeWorkDirs = disposableSpy('second');
    setProps({
      onDidChangeWorkDirs
    });
    spec_helpers.assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
    spec_helpers.assert.strictEqual(disposeSpy.callCount, 1);
  });
  it('calls onDidUpdateRepo on update and disposes the old listener', () => {
    let disposeSpy = jasmine.createSpy('dispose');
    let {
      setProps
    } = buildApp({
      onDidUpdateRepo: disposableSpy('first', disposeSpy)
    });
    let onDidUpdateRepo = disposableSpy('second');
    setProps({
      onDidUpdateRepo
    });
    spec_helpers.assert.strictEqual(onDidUpdateRepo.callCount, 1);
    spec_helpers.assert.strictEqual(disposeSpy.callCount, 1);
  });
  it('updates workdirs when they change', async () => {
    let workdirs = ['one'];
    let getCurrentWorkDirs = jasmine.createSpy('getCurrentWorkDirs').andCallFake(() => createWorkdirs(workdirs));
    let changeCallback;
    let {
      options
    } = buildApp({
      getCurrentWorkDirs,
      onDidChangeWorkDirs: cb => {
        changeCallback = cb;
        return new atom.Disposable();
      }
    });
    await spec_helpers.waitForCondition(() => options().length === 1, 'first options');
    workdirs = ['one', 'two'];
    changeCallback();
    await spec_helpers.waitForCondition(() => options().length === 2, 'updated options');
    spec_helpers.assert.deepEqual(options(), ['one', 'two']);
    spec_helpers.assert.strictEqual(getCurrentWorkDirs.callCount, 2);
  });
  it('updates the committer if the method changes', async () => {
    let getCommitter = jasmine.createSpy('getCommitter').andCallFake(async () => new lib_models_author.default('upd@te.d', 'updated'));
    let {
      setProps,
      container
    } = buildApp();
    setProps({
      getCommitter
    });
    spec_helpers.assert.strictEqual(getCommitter.callCount, 1);
    await spec_helpers.waitForCondition(() => container.querySelector('img.github-Project-avatar').getAttribute('title') === 'updated upd@te.d', 'committer shown');
  });
  it('fetches the committer once and not after disposal', () => {
    let getCommitter = jasmine.createSpy('getCommitter').andCallFake(async () => lib_models_author.NULL_AUTHOR);
    let {
      unmount
    } = buildApp({
      getCommitter
    });
    unmount();
    spec_helpers.assert.strictEqual(getCommitter.callCount, 1);
  });
  it('handles a lock toggle', async () => {
    let resolveLockChange;
    let setContextLock = jasmine.createSpy('setContextLock').andReturn(new Promise(resolve => {
      resolveLockChange = resolve;
    }));
    let {
      lock
    } = buildApp({
      currentWorkDir: 'the/workdir',
      contextLocked: false,
      setContextLock
    });
    spec_helpers.assert.isNotNull(lock().querySelector('.icon-unlock'));
    spec_helpers.assert.isFalse(lock().disabled);
    index.fireEvent.click(lock());
    spec_helpers.assert.isNotNull(lock().querySelector('.icon-lock'));
    spec_helpers.assert.isTrue(lock().disabled);
    spec_helpers.assert.isTrue(setContextLock.wasCalled);
    spec_helpers.assert.deepEqual(setContextLock.mostRecentCall.args, ['the/workdir', true]);
    // Ignored while in progress. (The button is disabled; call the handler's
    // path anyway by dispatching straight to it.)
    lock().disabled = false;
    index.fireEvent.click(lock());
    spec_helpers.assert.strictEqual(setContextLock.callCount, 1);
    resolveLockChange();
    await spec_helpers.waitForCondition(() => !lock().disabled, 'lock change finishes');
  });
  it('handles a workdir selection', async () => {
    let resolveWorkdirChange;
    let changeWorkingDirectory = jasmine.createSpy('changeWorkingDirectory').andReturn(new Promise(resolve => {
      resolveWorkdirChange = resolve;
    }));
    let {
      select,
      options
    } = buildApp({
      currentWorkDir: 'original',
      getCurrentWorkDirs: () => createWorkdirs(['original', 'work/dir', 'ig/nored']),
      changeWorkingDirectory
    });
    await spec_helpers.waitForCondition(() => options().length === 3, 'options render');
    spec_helpers.assert.strictEqual(select().value, 'original');
    spec_helpers.assert.isFalse(select().disabled);
    select().value = 'work/dir';
    index.fireEvent.change(select());
    spec_helpers.assert.strictEqual(select().value, 'work/dir');
    spec_helpers.assert.isTrue(select().disabled);
    spec_helpers.assert.isTrue(changeWorkingDirectory.wasCalled);
    spec_helpers.assert.deepEqual(changeWorkingDirectory.mostRecentCall.args, ['work/dir']);
    // Ignored while in progress.
    select().disabled = false;
    select().value = 'ig/nored';
    index.fireEvent.change(select());
    spec_helpers.assert.strictEqual(changeWorkingDirectory.callCount, 1);
    resolveWorkdirChange();
    await spec_helpers.waitForCondition(() => !select().disabled, 'workdir change finishes');
  });
  it('unmounts without error', () => {
    let {
      unmount,
      container
    } = buildApp();
    unmount();
    spec_helpers.assert.strictEqual(container.children.length, 0);
  });
});
