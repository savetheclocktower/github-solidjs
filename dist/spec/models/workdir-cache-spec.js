'use strict';

var index = require('../../index-Bd1Ept0Z.js');
var path = require('path');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
var lib_models_workdirCache = require('../../lib/models/workdir-cache.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../../lib/atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../event-kit-C8-2dERA.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../../lib/views/loading-view.js');
require('../../lib/models/author.js');
require('../../index-Br9Te2i6.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/octicon.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/views/observe-model.js');
require('../../lib/models/model-observer.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/worker-manager.js');
require('querystring');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../lib/models/discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../utils.js');

describe('WorkdirCache', function () {
  let cache;
  beforeEach(function () {
    cache = new lib_models_workdirCache(5);
  });
  it('defaults to 1000 entries', function () {
    spec_helpers.assert.strictEqual(new lib_models_workdirCache().maxSize, 1000);
  });
  it('finds a workdir that is the given path', async function () {
    const sameDir = await spec_helpers.cloneRepository('three-files');
    const workDir = await cache.find(sameDir);
    spec_helpers.assert.equal(sameDir, workDir);
  });
  it("finds a workdir that's a parent of the given path", async function () {
    const expectedDir = await spec_helpers.cloneRepository('three-files');
    const givenDir = path.join(expectedDir, 'subdir-1');
    const actualDir = await cache.find(givenDir);
    spec_helpers.assert.equal(actualDir, expectedDir);
  });
  it('finds a workdir from within the .git directory', async function () {
    const expectedDir = await spec_helpers.cloneRepository('three-files');
    const givenDir = path.join(expectedDir, '.git/hooks');
    const actualDir = await cache.find(givenDir);
    spec_helpers.assert.strictEqual(actualDir, expectedDir);
  });
  it('finds a workdir from a gitdir file', async function () {
    const repoDir = await spec_helpers.cloneRepository('three-files');
    const expectedDir = await index.fs.realpath(lib_atom_atomTextEditor.temp.mkdirSync());
    index.fs.writeFileSync(path.join(expectedDir, '.git'), `gitdir: ${path.join(repoDir, '.git')}`, 'utf8');
    const actualDir = await cache.find(expectedDir);
    spec_helpers.assert.equal(actualDir, expectedDir);
  });
  it('returns null when a path is not in a git repository', async function () {
    const nonWorkdirPath = lib_atom_atomTextEditor.temp.mkdirSync();
    spec_helpers.assert.isNull(await cache.find(nonWorkdirPath));
  });
  it('returns null when a path does not exist', async function () {
    const nope = path.join(__dirname, 'does', 'not', 'exist', 'no', 'seriously', 'why', 'did', 'you', 'name', 'a', 'directory', 'this');
    spec_helpers.assert.isNull(await cache.find(nope));
  });
  it('understands a file path', async function () {
    const expectedDir = await spec_helpers.cloneRepository('three-files');
    const givenFile = path.join(expectedDir, 'subdir-1', 'b.txt');
    const actualDir = await cache.find(givenFile);
    spec_helpers.assert.equal(actualDir, expectedDir);
  });
  it('caches previously discovered results', async function () {
    const expectedDir = await spec_helpers.cloneRepository('three-files');
    const givenDir = path.join(expectedDir, 'subdir-1');
    // Prime the cache
    await cache.find(givenDir);
    spec_helpers.assert.isTrue(cache.known.has(givenDir));
    spyOn(cache, 'revParse');
    const actualDir = await cache.find(givenDir);
    spec_helpers.assert.equal(actualDir, expectedDir);
    expect(cache.revParse).not.toHaveBeenCalled();
  });
  it('removes all cached entries', async function () {
    const [dir0, dir1] = await Promise.all([spec_helpers.cloneRepository('three-files'), spec_helpers.cloneRepository('three-files')]);
    const pathsToCheck = [dir0, path.join(dir0, 'a.txt'), path.join(dir0, 'subdir-1'), path.join(dir0, 'subdir-1', 'b.txt'), dir1];
    const expectedWorkdirs = [dir0, dir0, dir0, dir0, dir1];
    // Prime the cache
    const initial = await Promise.all(pathsToCheck.map(input => cache.find(input)));
    spec_helpers.assert.deepEqual(initial, expectedWorkdirs);
    // Re-lookup and hit the cache
    spyOn(cache, 'revParse').andCallThrough();
    const relookup = await Promise.all(pathsToCheck.map(input => cache.find(input)));
    spec_helpers.assert.deepEqual(relookup, expectedWorkdirs);
    spec_helpers.assert.equal(cache.revParse.callCount, 0);
    // Clear the cache.
    await cache.invalidate();
    // Re-lookup and miss the cache.
    const after = await Promise.all(pathsToCheck.map(input => cache.find(input)));
    spec_helpers.assert.deepEqual(after, expectedWorkdirs);
    expect(cache.revParse).toHaveBeenCalledWith(dir0);
    expect(cache.revParse).toHaveBeenCalledWith(path.join(dir0, 'a.txt'));
    expect(cache.revParse).toHaveBeenCalledWith(path.join(dir0, 'subdir-1'));
    expect(cache.revParse).toHaveBeenCalledWith(path.join(dir0, 'subdir-1', 'b.txt'));
    expect(cache.revParse).toHaveBeenCalledWith(dir1);
  });
  it('clears the cache when the maximum size is exceeded', async function () {
    const dirs = await Promise.all(Array(6).fill(null, 0, 6).map(() => spec_helpers.cloneRepository('three-files')));
    await Promise.all(dirs.slice(0, 5).map(dir => cache.find(dir)));
    await cache.find(dirs[5]);
    const expectedDir = dirs[2];
    spyOn(cache, 'revParse').andCallThrough();
    const actualDir = await cache.find(expectedDir);
    spec_helpers.assert.strictEqual(actualDir, expectedDir);
    expect(cache.revParse).toHaveBeenCalled();
  });
});
