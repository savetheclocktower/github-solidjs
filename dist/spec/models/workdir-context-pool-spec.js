'use strict';

var lib_helpers = require('../../helpers.js');
var eventKit = require('../../event-kit.js');
var lib_models_workdirContextPool = require('../../lib/models/workdir-context-pool.js');
var spec_helpers = require('../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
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
require('../../lib/models/author.js');
require('../../compare-sets.js');
require('../../lib/models/workdir-context.js');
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

describe('WorkdirContextPool', () => {
  let pool;
  beforeEach(() => {
    jasmine.useRealClock();
    spyOn(window, 'addEventListener').andCallThrough();
    spyOn(window, 'removeEventListener').andCallThrough();
    spyOn(atom.workspace, 'observeTextEditors').andCallFake(() => new eventKit.eventKitExports.Disposable());
    pool = new lib_models_workdirContextPool({
      window,
      workspace: atom.workspace
    });
  });
  afterEach(() => {
    pool.clear();
  });
  describe('add', () => {
    let workingDirectory;
    beforeEach(async () => {
      workingDirectory = await spec_helpers.cloneRepository('three-files');
    });
    it('adds a WorkdirContext for a new working directory', () => {
      spec_helpers.assert.equal(pool.size(), 0);
      spec_helpers.assert.isFalse(pool.getContext(workingDirectory).isPresent());
      pool.add(workingDirectory);
      spec_helpers.assert.equal(pool.size(), 1);
      spec_helpers.assert.isTrue(pool.getContext(workingDirectory).isPresent());
    });
    it('is a no-op if the working directory already has a context', () => {
      pool.add(workingDirectory);
      spec_helpers.assert.equal(pool.size(), 1);
      const context = pool.getContext(workingDirectory);
      spec_helpers.assert.isTrue(context.isPresent());
      pool.add(workingDirectory);
      spec_helpers.assert.equal(pool.size(), 1);
    });
    it('begins but does not await the asynchronous initialization process', async () => {
      pool.add(workingDirectory);
      const context = pool.getContext(workingDirectory);
      spec_helpers.assert.isTrue(context.getRepository().isLoading());
      spec_helpers.assert.isTrue(context.getResolutionProgress().isEmpty());
      spec_helpers.assert.isFalse(context.getChangeObserver().isStarted());
      await context.getRepositoryStatePromise('Present');
      spec_helpers.assert.isTrue(context.getRepository().isPresent());
    });
  });
  describe('replace', () => {
    it('adds a WorkdirContext if one is absent', () => {
      const directory = lib_helpers.temp.mkdirSync();
      spec_helpers.assert.equal(pool.size(), 0);
      spec_helpers.assert.isFalse(pool.getContext(directory).isPresent());
      pool.replace(directory);
      spec_helpers.assert.equal(pool.size(), 1);
      spec_helpers.assert.isTrue(pool.getContext(directory).isPresent());
    });
    it('removes an existing WorkdirContext if one is present', async () => {
      const directory = await spec_helpers.cloneRepository('three-files');
      pool.add(directory);
      spec_helpers.assert.equal(pool.size(), 1);
      const context = pool.getContext(directory);
      spec_helpers.assert.isTrue(context.isPresent());
      const original = context.getRepository();
      pool.replace(directory);
      spec_helpers.assert.equal(pool.size(), 1);
      spec_helpers.assert.isTrue(pool.getContext(directory).isPresent());
      const replaced = pool.getContext(directory).getRepository();
      spec_helpers.assert.notStrictEqual(original, replaced);
    });
  });
  describe('remove', () => {
    let existingDirectory;
    let existingContext;
    beforeEach(async () => {
      existingDirectory = await spec_helpers.cloneRepository('three-files');
      pool.add(existingDirectory);
      existingContext = pool.getContext(existingDirectory);
    });
    it('removes a WorkdirContext for an existing working directory', () => {
      spec_helpers.assert.equal(pool.size(), 1);
      pool.remove(existingDirectory);
      spec_helpers.assert.isFalse(pool.getContext(existingDirectory).isPresent());
      spec_helpers.assert.equal(pool.size(), 0);
    });
    it('is a no-op if the working directory is not present', () => {
      spec_helpers.assert.equal(pool.size(), 1);
      pool.remove('/nope');
      spec_helpers.assert.equal(pool.size(), 1);
    });
    it('begins but does not await the termination process', () => {
      const repo = existingContext.getRepository();
      spyOn(repo, 'destroy').andCallThrough();
      spec_helpers.assert.isFalse(existingContext.isDestroyed());
      pool.remove(existingDirectory);
      spec_helpers.assert.isTrue(existingContext.isDestroyed());
      spec_helpers.assert.isTrue(repo.destroy.wasCalled);
    });
  });
  describe('set', () => {
    let dir0, dir1, dir2;
    beforeEach(async () => {
      [dir0, dir1, dir2] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
      pool.add(dir0);
      pool.add(dir1);
    });
    it('adds new directories, removes missing ones, and maintains kept ones', () => {
      const context0 = pool.getContext(dir0);
      const context1 = pool.getContext(dir1);
      pool.set(new Set([dir1, dir2]));
      spec_helpers.assert.equal(pool.size(), 2);
      spec_helpers.assert.isFalse(pool.getContext(dir0).isPresent());
      spec_helpers.assert.isTrue(pool.getContext(dir1).isPresent());
      spec_helpers.assert.isTrue(pool.getContext(dir2).isPresent());
      spec_helpers.assert.isTrue(context0.isDestroyed());
      spec_helpers.assert.isFalse(context1.isDestroyed());
    });
  });
  describe('getContext', () => {
    let dir;
    beforeEach(async () => {
      dir = await spec_helpers.cloneRepository('three-files');
      pool.add(dir);
    });
    it('returns a context by directory', () => {
      const context = pool.getContext(dir);
      spec_helpers.assert.isTrue(context.isPresent());
      const repo = context.getRepository();
      spec_helpers.assert.strictEqual(dir, repo.getWorkingDirectoryPath());
    });
    it('returns a null context when missing', () => {
      const context = pool.getContext('/nope');
      spec_helpers.assert.isFalse(context.isPresent());
    });
  });
  describe('getMatchingContext', () => {
    let dirs;
    beforeEach(async () => {
      dirs = await Promise.all([1, 2, 3].map(() => spec_helpers.cloneRepository()));
    });
    async function addRepoRemote(context, name, url) {
      const repo = context.getRepository();
      await repo.getLoadPromise();
      await repo.addRemote(name, url);
    }
    it('returns a single resident context that has a repository with a matching remote', async () => {
      const matchingContext = pool.add(dirs[0]);
      await addRepoRemote(matchingContext, 'upstream', 'git@github.com:atom/github.git');
      const nonMatchingContext0 = pool.add(dirs[1]);
      await addRepoRemote(nonMatchingContext0, 'up', 'git@github.com:atom/atom.git');
      pool.add(dirs[2]);
      spec_helpers.assert.strictEqual(await pool.getMatchingContext('github.com', 'atom', 'github'), matchingContext);
    });
    it('returns a null context when no contexts have suitable repositories', async () => {
      const context0 = pool.add(dirs[0]);
      await addRepoRemote(context0, 'upstream', 'git@github.com:atom/atom.git');
      pool.add(dirs[1]);
      const match = await pool.getMatchingContext('github.com', 'atom', 'github');
      spec_helpers.assert.isFalse(match.isPresent());
    });
    it('returns a null context when more than one context has a suitable repository', async () => {
      const context0 = pool.add(dirs[0]);
      await addRepoRemote(context0, 'upstream', 'git@github.com:atom/github.git');
      const context1 = pool.add(dirs[1]);
      await addRepoRemote(context1, 'upstream', 'git@github.com:atom/github.git');
      pool.add(dirs[2]);
      const match = await pool.getMatchingContext('github.com', 'atom', 'github');
      spec_helpers.assert.isFalse(match.isPresent());
    });
  });
  describe('clear', () => {
    it('removes all resident contexts', async () => {
      const [dir0, dir1, dir2] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
      pool.add(dir0);
      pool.add(dir1);
      pool.add(dir2);
      spec_helpers.assert.equal(pool.size(), 3);
      pool.clear();
      spec_helpers.assert.equal(pool.size(), 0);
      spec_helpers.assert.isFalse(pool.getContext(dir0).isPresent());
      spec_helpers.assert.isFalse(pool.getContext(dir1).isPresent());
      spec_helpers.assert.isFalse(pool.getContext(dir2).isPresent());
    });
  });
  describe('emitter', () => {
    describe('did-change-contexts', () => {
      let dir0, dir1, dir2;
      let emitterSpy;
      function eventAt(index) {
        return emitterSpy.argsForCall[index][0];
      }
      beforeEach(async () => {
        [dir0, dir1, dir2] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
        pool.add(dir0);
        emitterSpy = jasmine.createSpy('did-change-contexts');
        pool.onDidChangePoolContexts(emitterSpy);
      });
      it('emits only once for set', () => {
        pool.set(new Set([dir1, dir2]));
        spec_helpers.assert.equal(emitterSpy.callCount, 1);
        spec_helpers.assert.deepEqual(eventAt(0), {
          added: new Set([dir1, dir2]),
          removed: new Set([dir0])
        });
      });
      it('does not emit for set when no changes are made', () => {
        pool.set(new Set([dir0]));
        spec_helpers.assert.isFalse(emitterSpy.wasCalled);
      });
      it('emits only once for clear', () => {
        pool.clear();
        spec_helpers.assert.equal(emitterSpy.callCount, 1);
        spec_helpers.assert.deepEqual(eventAt(0), {
          removed: new Set([dir0])
        });
      });
      it('does not emit for clear when no changes are made', () => {
        pool.clear();
        emitterSpy.reset();
        pool.clear(); // Should not emit
        spec_helpers.assert.isFalse(emitterSpy.wasCalled);
      });
      it('emits only once for replace', () => {
        pool.replace(dir0);
        spec_helpers.assert.equal(emitterSpy.callCount, 1);
        spec_helpers.assert.deepEqual(eventAt(0), {
          altered: new Set([dir0])
        });
      });
      it('emits for every new add', () => {
        pool.remove(dir0);
        emitterSpy.reset();
        pool.add(dir0);
        pool.add(dir1);
        pool.add(dir2);
        spec_helpers.assert.equal(emitterSpy.callCount, 3);
        spec_helpers.assert.deepEqual(eventAt(0), {
          added: new Set([dir0])
        });
        spec_helpers.assert.deepEqual(eventAt(1), {
          added: new Set([dir1])
        });
        spec_helpers.assert.deepEqual(eventAt(2), {
          added: new Set([dir2])
        });
      });
      it('does not emit for add when a context already exists', () => {
        pool.add(dir0);
        spec_helpers.assert.isFalse(emitterSpy.wasCalled);
      });
      it('emits for every remove', () => {
        pool.add(dir1);
        pool.add(dir2);
        emitterSpy.reset();
        pool.remove(dir0);
        pool.remove(dir1);
        pool.remove(dir2);
        spec_helpers.assert.equal(emitterSpy.callCount, 3);
        spec_helpers.assert.deepEqual(eventAt(0), {
          removed: new Set([dir0])
        });
        spec_helpers.assert.deepEqual(eventAt(1), {
          removed: new Set([dir1])
        });
        spec_helpers.assert.deepEqual(eventAt(2), {
          removed: new Set([dir2])
        });
      });
      it('does not emit for remove when a context did not exist', () => {
        pool.remove(dir1);
        spec_helpers.assert.isFalse(emitterSpy.wasCalled);
      });
    });
  });
  describe('cross-instance cache invalidation', () => {
    it('invalidates a config cache key in different instances when a global setting is changed', async () => {
      const base = String(Date.now());
      const value0 = `${base}-0`;
      const value1 = `${base}-1`;
      const repo0 = pool.add(await spec_helpers.cloneRepository('three-files')).getRepository();
      const repo1 = pool.add(await spec_helpers.cloneRepository('three-files')).getRepository();
      const repo2 = pool.add(lib_helpers.temp.mkdirSync()).getRepository();
      await Promise.all([repo0, repo1, repo2].map(repo => repo.getLoadPromise()));
      const before = await Promise.all([repo0, repo1, repo2].map(repo => repo.getConfig('atomGithub.test')));
      spec_helpers.assert.isFalse(before.includes(value0));
      await repo2.setConfig('atomGithub.test', value0, {
        global: true
      });
      const after = await Promise.all([repo0, repo1, repo2].map(repo => repo.getConfig('atomGithub.test')));
      spec_helpers.assert.deepEqual(after, [value0, value0, value0]);
      await repo0.setConfig('atomGithub.test', value1, {
        global: true
      });
      const final = await Promise.all([repo0, repo1, repo2].map(repo => repo.getConfig('atomGithub.test')));
      spec_helpers.assert.deepEqual(final, [value1, value1, value1]);
    });
  });
});
