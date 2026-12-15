'use strict';

var atom = require('atom');
var index = require('../../index5.js');
var index$1 = require('../../index3.js');
var lib_controllers_githubTabHeaderController = require('../../lib/controllers/github-tab-header-controller.js');
var lib_models_author = require('../../lib/models/author.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../helpers.js');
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
require('../../console.js');
require('../../lib/views/github-tab-header-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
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
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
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

// Port changes: as in the GitTabHeaderController spec, these read the rendered
// header rather than component state and props. "On update" cases change a
// prop through a store.
describe('GithubTabHeaderController', () => {
  function* createWorkdirs(workdirs) {
    for (let workdir of workdirs) yield workdir;
  }
  function buildApp(overrides = {}) {
    let [props, setProps] = index$1.createStore({
      user: lib_models_author.NULL_AUTHOR,
      currentWorkDir: undefined,
      contextLocked: false,
      changeWorkingDirectory: () => {},
      setContextLock: () => {},
      getCurrentWorkDirs: () => createWorkdirs([]),
      onDidChangeWorkDirs: () => new atom.Disposable(),
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_githubTabHeaderController, props));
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
  let disposableSpy = (name, dispose = () => {}) => jasmine.createSpy(name).andCallFake(() => new atom.Disposable(dispose));
  it('initializes the workdir options from getCurrentWorkDirs', () => {
    let {
      options
    } = buildApp({
      getCurrentWorkDirs: () => createWorkdirs(['should be equal'])
    });
    spec_helpers.assert.deepEqual(options(), ['should be equal']);
  });
  it('calls onDidChangeWorkDirs after mount', () => {
    let onDidChangeWorkDirs = disposableSpy('onDidChangeWorkDirs');
    buildApp({
      onDidChangeWorkDirs
    });
    spec_helpers.assert.strictEqual(onDidChangeWorkDirs.callCount, 1);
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
    spec_helpers.assert.deepEqual(options(), ['one']);
    let calls = getCurrentWorkDirs.callCount;
    workdirs = ['one', 'two'];
    changeCallback();
    await spec_helpers.waitForCondition(() => options().length === 2, 'updated options');
    spec_helpers.assert.deepEqual(options(), ['one', 'two']);
    spec_helpers.assert.isTrue(getCurrentWorkDirs.callCount > calls);
  });
  it('handles a lock toggle', async () => {
    let resolveLockChange;
    let setContextLock = jasmine.createSpy('setContextLock').andReturn(new Promise(resolve => resolveLockChange = resolve));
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
    spec_helpers.assert.deepEqual(setContextLock.mostRecentCall.args, ['the/workdir', true]);
    // Ignored while in progress.
    lock().disabled = false;
    index.fireEvent.click(lock());
    spec_helpers.assert.strictEqual(setContextLock.callCount, 1);
    resolveLockChange();
    await spec_helpers.waitForCondition(() => !lock().disabled, 'lock change finishes');
  });
  it('handles a workdir selection', async () => {
    let resolveWorkdirChange;
    let changeWorkingDirectory = jasmine.createSpy('changeWorkingDirectory').andReturn(new Promise(resolve => resolveWorkdirChange = resolve));
    let {
      select
    } = buildApp({
      currentWorkDir: 'original',
      getCurrentWorkDirs: () => createWorkdirs(['original', 'work/dir', 'ig/nored']),
      changeWorkingDirectory
    });
    spec_helpers.assert.strictEqual(select().value, 'original');
    spec_helpers.assert.isFalse(select().disabled);
    select().value = 'work/dir';
    index.fireEvent.change(select());
    spec_helpers.assert.strictEqual(select().value, 'work/dir');
    spec_helpers.assert.isTrue(select().disabled);
    spec_helpers.assert.deepEqual(changeWorkingDirectory.mostRecentCall?.args, ['work/dir']);
    // Ignored while in progress.
    select().disabled = false;
    select().value = 'ig/nored';
    index.fireEvent.change(select());
    spec_helpers.assert.strictEqual(changeWorkingDirectory.callCount, 1);
    resolveWorkdirChange();
    await spec_helpers.waitForCondition(() => !select().disabled, 'workdir change finishes');
  });
  // pulsar-edit/github#30
  it('follows changes to the current workdir', () => {
    let {
      select,
      setProps
    } = buildApp({
      currentWorkDir: 'a',
      getCurrentWorkDirs: () => createWorkdirs(['a', 'b', 'c'])
    });
    spec_helpers.assert.strictEqual(select().value, 'a');
    setProps('currentWorkDir', 'b');
    spec_helpers.assert.strictEqual(select().value, 'b');
    setProps('currentWorkDir', 'a');
    spec_helpers.assert.strictEqual(select().value, 'a');
  });
  it('keeps the current workdir selected when the workdirs change', async () => {
    let workdirs = ['a', 'b'];
    let changeCallback;
    let {
      select,
      options
    } = buildApp({
      currentWorkDir: 'b',
      getCurrentWorkDirs: () => createWorkdirs(workdirs),
      onDidChangeWorkDirs: cb => {
        changeCallback = cb;
        return new atom.Disposable();
      }
    });
    spec_helpers.assert.strictEqual(select().value, 'b');
    workdirs = ['c', 'a', 'b'];
    changeCallback();
    await spec_helpers.waitForCondition(() => options().length === 3, 'updated options');
    spec_helpers.assert.strictEqual(select().value, 'b');
  });
  it('shows the current workdir after a selection finishes', async () => {
    let {
      select,
      setProps
    } = buildApp({
      currentWorkDir: 'a',
      getCurrentWorkDirs: () => createWorkdirs(['a', 'b', 'c']),
      changeWorkingDirectory: async workdir => {
        setProps('currentWorkDir', workdir);
      }
    });
    select().value = 'b';
    index.fireEvent.change(select());
    await spec_helpers.waitForCondition(() => !select().disabled, 'workdir change finishes');
    spec_helpers.assert.strictEqual(select().value, 'b');
    // The active pane item moves back to `a`.
    setProps('currentWorkDir', 'a');
    spec_helpers.assert.strictEqual(select().value, 'a');
  });
  it('disposes on unmount', () => {
    let disposeSpy = jasmine.createSpy('dispose');
    let {
      unmount
    } = buildApp({
      onDidChangeWorkDirs: disposableSpy('sub', disposeSpy)
    });
    unmount();
    spec_helpers.assert.strictEqual(disposeSpy.callCount, 1);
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
