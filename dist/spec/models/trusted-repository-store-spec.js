'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var lib_models_trustedRepositoryStore = require('../../lib/models/trusted-repository-store.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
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
require('crypto');
require('../../lib/solid-setup.js');
require('../../web.js');
require('../../solid.js');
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

describe('TrustedRepositoryStore', function () {
  let configDirPath;
  let gitDir;
  let store;
  beforeEach(async function () {
    configDirPath = lib_helpers.temp.mkdirSync('github-config-');
    // Real paths: on macOS the temp dir is under a symlink (`/var` →
    // `/private/var`), and the store canonicalizes.
    gitDir = await index.fs.realpath(lib_helpers.temp.mkdirSync('github-repo-'));
    store = new lib_models_trustedRepositoryStore(configDirPath);
  });
  function readFile() {
    return index.fs.readJson(store.filePath);
  }
  it('keeps its file under the config directory', function () {
    spec_helpers.assert.strictEqual(store.filePath, path.join(configDirPath, 'github', 'trusted-repositories.json'));
  });
  describe('when there is no file yet', function () {
    it('trusts nothing', async function () {
      spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
      spec_helpers.assert.deepEqual(await store.list(), []);
    });
    it('creates the file (and its directory) on the first write', async function () {
      await store.trust(gitDir, 'abc');
      const data = await readFile();
      spec_helpers.assert.strictEqual(data.version, 1);
      spec_helpers.assert.lengthOf(data.repositories, 1);
    });
  });
  it('trusts a repository with the fingerprint it was trusted with', async function () {
    await store.trust(gitDir, 'abc');
    spec_helpers.assert.isTrue(await store.isTrusted(gitDir, 'abc'));
  });
  it('does not trust a repository whose fingerprint has changed', async function () {
    await store.trust(gitDir, 'abc');
    spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'def'));
  });
  it('does not trust other repositories', async function () {
    const otherGitDir = await index.fs.realpath(lib_helpers.temp.mkdirSync('github-repo-'));
    await store.trust(gitDir, 'abc');
    spec_helpers.assert.isFalse(await store.isTrusted(otherGitDir, 'abc'));
  });
  it('replaces an earlier entry for the same repository', async function () {
    await store.trust(gitDir, 'abc');
    await store.trust(gitDir, 'def');
    const repositories = await store.list();
    spec_helpers.assert.lengthOf(repositories, 1);
    spec_helpers.assert.strictEqual(repositories[0].fingerprint, 'def');
    spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    spec_helpers.assert.isTrue(await store.isTrusted(gitDir, 'def'));
  });
  it('records when trust was granted', async function () {
    // `new Date()`, not `Date.now()`: the spec runner mocks the latter.
    const before = new Date().getTime();
    await store.trust(gitDir, 'abc');
    const [entry] = await store.list();
    const trustedAt = Date.parse(entry.trustedAt);
    const after = new Date().getTime();
    spec_helpers.assert.isTrue(trustedAt >= before, `${entry.trustedAt} is too early`);
    spec_helpers.assert.isTrue(trustedAt <= after, `${entry.trustedAt} is too late`);
  });
  it('revokes trust', async function () {
    await store.trust(gitDir, 'abc');
    await store.revoke(gitDir);
    spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    spec_helpers.assert.deepEqual(await store.list(), []);
  });
  it('treats revoking an untrusted repository as a no-op', async function () {
    await store.revoke(gitDir);
    spec_helpers.assert.deepEqual(await store.list(), []);
  });
  it('revokes trust for a repository that no longer exists', async function () {
    await store.trust(gitDir, 'abc');
    await index.fs.remove(gitDir);
    await store.revoke(gitDir);
    spec_helpers.assert.deepEqual(await store.list(), []);
  });
  it('refuses to trust a path that does not exist', async function () {
    const missing = path.join(gitDir, 'nope');
    await spec_helpers.assertIsRejected(store.trust(missing, 'abc'), /does not exist/);
    spec_helpers.assert.isFalse(await store.isTrusted(missing, 'abc'));
  });
  describe('paths', function () {
    it('stores the real path', async function () {
      const link = path.join(lib_helpers.temp.mkdirSync('github-link-'), 'link');
      await index.fs.symlink(gitDir, link);
      await store.trust(link, 'abc');
      const [entry] = await store.list();
      spec_helpers.assert.strictEqual(entry.gitDir, gitDir);
    });
    it('matches a repository reached through a symlink', async function () {
      const link = path.join(lib_helpers.temp.mkdirSync('github-link-'), 'link');
      await index.fs.symlink(gitDir, link);
      await store.trust(gitDir, 'abc');
      spec_helpers.assert.isTrue(await store.isTrusted(link, 'abc'));
    });
    it('matches a relative path', async function () {
      await store.trust(gitDir, 'abc');
      const relative = path.relative(process.cwd(), gitDir);
      spec_helpers.assert.isTrue(await store.isTrusted(relative, 'abc'));
    });
  });
  describe('writing', function () {
    it('leaves no temporary files behind', async function () {
      await store.trust(gitDir, 'abc');
      await store.trust(gitDir, 'def');
      const files = await index.fs.readdir(path.dirname(store.filePath));
      spec_helpers.assert.deepEqual(files, ['trusted-repositories.json']);
    });
    if (process.platform !== 'win32') {
      it('makes the file readable and writable only by its owner', async function () {
        await store.trust(gitDir, 'abc');
        const {
          mode
        } = await index.fs.stat(store.filePath);
        spec_helpers.assert.strictEqual(mode & 0o777, 0o600);
      });
    }
    it('keeps every change when one store writes several times at once', async function () {
      const otherGitDirs = await Promise.all([1, 2, 3].map(() => index.fs.realpath(lib_helpers.temp.mkdirSync('github-repo-'))));
      await Promise.all([store.trust(gitDir, 'a'), ...otherGitDirs.map((dir, i) => store.trust(dir, `b${i}`))]);
      spec_helpers.assert.lengthOf(await store.list(), 4);
    });
    it('keeps going after a failed write', async function () {
      await spec_helpers.assertIsRejected(store.trust(path.join(gitDir, 'nope'), 'abc'));
      await store.trust(gitDir, 'abc');
      spec_helpers.assert.isTrue(await store.isTrusted(gitDir, 'abc'));
    });
  });
  describe('across windows', function () {
    it('sees trust granted by another store at its next check', async function () {
      const otherStore = new lib_models_trustedRepositoryStore(configDirPath);
      spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
      await otherStore.trust(gitDir, 'abc');
      spec_helpers.assert.isTrue(await store.isTrusted(gitDir, 'abc'));
    });
    it('sees trust revoked by another store at its next check', async function () {
      const otherStore = new lib_models_trustedRepositoryStore(configDirPath);
      await store.trust(gitDir, 'abc');
      await otherStore.revoke(gitDir);
      spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    });
    it("keeps another store's earlier changes when writing", async function () {
      const otherGitDir = await index.fs.realpath(lib_helpers.temp.mkdirSync('github-repo-'));
      const otherStore = new lib_models_trustedRepositoryStore(configDirPath);
      await otherStore.trust(otherGitDir, 'abc');
      await store.trust(gitDir, 'def');
      spec_helpers.assert.lengthOf(await store.list(), 2);
    });
  });
  describe('when the file is corrupt', function () {
    async function writeRaw(contents) {
      await index.fs.mkdirp(path.dirname(store.filePath));
      await index.fs.writeFile(store.filePath, contents, 'utf8');
    }
    const validEntry = () => ({
      gitDir,
      fingerprint: 'abc',
      trustedAt: new Date().toISOString()
    });
    it('trusts nothing when the file is not JSON', async function () {
      await writeRaw('{"version": 1, "repositories": [');
      spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
      spec_helpers.assert.deepEqual(await store.list(), []);
    });
    it('trusts nothing when the file has the wrong shape', async function () {
      await writeRaw(JSON.stringify({
        version: 1,
        repositories: 'nope'
      }));
      spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    });
    it('trusts nothing when any entry has the wrong shape', async function () {
      await writeRaw(JSON.stringify({
        version: 1,
        repositories: [validEntry(), {
          gitDir,
          fingerprint: 123
        }]
      }));
      spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    });
    it('trusts nothing when the file has no version', async function () {
      await writeRaw(JSON.stringify({
        repositories: [validEntry()]
      }));
      spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
    });
    it('moves the corrupt file aside and starts over on the next write', async function () {
      const garbage = 'not json at all';
      await writeRaw(garbage);
      await store.trust(gitDir, 'abc');
      spec_helpers.assert.strictEqual(await index.fs.readFile(`${store.filePath}.corrupt`, 'utf8'), garbage);
      spec_helpers.assert.isTrue(await store.isTrusted(gitDir, 'abc'));
      spec_helpers.assert.lengthOf(await store.list(), 1);
    });
  });
  describe('when the file was written by a newer version', function () {
    let contents;
    beforeEach(async function () {
      contents = JSON.stringify({
        version: 2,
        repositories: [{
          gitDir,
          fingerprint: 'abc',
          trustedAt: new Date().toISOString()
        }]
      });
      await index.fs.mkdirp(path.dirname(store.filePath));
      await index.fs.writeFile(store.filePath, contents, 'utf8');
    });
    it('trusts nothing, even entries that look valid', async function () {
      spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
      spec_helpers.assert.deepEqual(await store.list(), []);
    });
    it('refuses to write, and leaves the file alone', async function () {
      await spec_helpers.assertIsRejected(store.trust(gitDir, 'abc'), /newer version/);
      await spec_helpers.assertIsRejected(store.revoke(gitDir), /newer version/);
      spec_helpers.assert.strictEqual(await index.fs.readFile(store.filePath, 'utf8'), contents);
    });
  });
  if (process.platform !== 'win32' && process.getuid?.() !== 0) {
    describe('when the file cannot be read', function () {
      beforeEach(async function () {
        await store.trust(gitDir, 'abc');
        await index.fs.chmod(store.filePath, 0o000);
        spyOn(console, 'warn');
      });
      afterEach(async function () {
        await index.fs.chmod(store.filePath, 0o600);
      });
      it('trusts nothing, and says why', async function () {
        spec_helpers.assert.isFalse(await store.isTrusted(gitDir, 'abc'));
        expect(console.warn).toHaveBeenCalled();
      });
      it('refuses to write', async function () {
        await spec_helpers.assertIsRejected(store.trust(gitDir, 'def'));
      });
    });
  }
});
