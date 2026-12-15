'use strict';

var fs = require('fs');
var path = require('path');
var lib_models_fileSystemChangeObserver = require('../../lib/models/file-system-change-observer.js');
var spec_helpers = require('../helpers.js');
require('atom');
require('../../event-kit.js');
require('../../lib/models/event-logger.js');
require('@electron/remote');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('constants');
require('stream');
require('util');
require('assert');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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
require('../../lib/atom/octicon.js');
require('../../index2.js');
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

describe('FileSystemChangeObserver', function () {
  let observer;
  let changeSpy;
  beforeEach(function () {
    // @ts-ignore
    jasmine.useRealClock();
    changeSpy = jasmine.createSpy('spy');
  });
  function createObserver(repository) {
    observer = new lib_models_fileSystemChangeObserver(repository);
    observer.onDidChange(changeSpy);
    return observer;
  }
  it('emits an event when a project file is modified, created, or deleted', async function () {
    // this.retries(5); // FLAKE
    const workdirPath = await spec_helpers.cloneRepository('three-files');
    const repository = await spec_helpers.buildRepository(workdirPath);
    observer = createObserver(repository);
    await observer.start();
    fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
    changeSpy.reset();
    fs.writeFileSync(path.join(workdirPath, 'new-file.txt'), 'a change\n');
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
    changeSpy.reset();
    fs.unlinkSync(path.join(workdirPath, 'a.txt'));
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
  it('emits an event when a file is staged or unstaged', async function () {
    const workdirPath = await spec_helpers.cloneRepository('three-files');
    const repository = await spec_helpers.buildRepository(workdirPath);
    observer = createObserver(repository);
    await observer.start();
    fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
    await repository.git.exec(['add', 'a.txt']);
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
    changeSpy.reset();
    await repository.git.exec(['reset', 'a.txt']);
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
  it('emits an event when a branch is checked out', async function () {
    const workdirPath = await spec_helpers.cloneRepository('three-files');
    const repository = await spec_helpers.buildRepository(workdirPath);
    observer = createObserver(repository);
    await observer.start();
    await repository.git.exec(['checkout', '-b', 'new-branch']);
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
  it('emits an event when commits are pushed', async function () {
    const {
      localRepoPath
    } = await spec_helpers.setUpLocalAndRemoteRepositories();
    const repository = await spec_helpers.buildRepository(localRepoPath);
    observer = createObserver(repository);
    await observer.start();
    await repository.git.exec(['commit', '--allow-empty', '-m', 'new commit']);
    changeSpy.reset();
    await repository.git.exec(['push', 'origin', 'master']);
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
  it('emits an event when a new tracking branch is added after pushing', async function () {
    const {
      localRepoPath
    } = await spec_helpers.setUpLocalAndRemoteRepositories();
    const repository = await spec_helpers.buildRepository(localRepoPath);
    observer = createObserver(repository);
    await observer.start();
    await repository.git.exec(['checkout', '-b', 'new-branch']);
    changeSpy.reset();
    await repository.git.exec(['push', '--set-upstream', 'origin', 'new-branch']);
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
  it('emits an event when commits have been fetched', async function () {
    const {
      localRepoPath
    } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
      remoteAhead: true
    });
    const repository = await spec_helpers.buildRepository(localRepoPath);
    observer = createObserver(repository);
    await observer.start();
    await repository.git.exec(['fetch', 'origin', 'master']);
    await spec_helpers.waitForCondition(() => changeSpy.callCount > 0);
  });
});
