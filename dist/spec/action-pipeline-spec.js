'use strict';

var lib_actionPipeline = require('../lib/action-pipeline.js');
var spec_helpers = require('./helpers.js');
require('../lib/solid-setup.js');
require('../web.js');
require('../solid.js');
require('@electron/remote');
require('atom');
require('../dedent.js');
require('electron');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../event-kit.js');
require('../helpers.js');
require('os');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/package-config.js');
require('../package-json.js');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
require('../lib/models/author.js');
require('../lib/get-repo-pipeline-manager.js');
require('../composite-git-strategy.js');
require('../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../lib/git-prompt-server.js');
require('net');
require('../lib/git-temp-dir.js');
require('../lib/git-worker.js');
require('../lib/models/command-config.js');
require('crypto');
require('../lib/models/patch/file.js');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../console.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/endpoint.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/views/git-timings-view.js');
require('../lib/atom/octicon.js');
require('../index2.js');
require('../lib/models/file-system-change-observer.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository.js');
require('../index4.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../discard-history.js');
require('../lib/models/discard-history-stores.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/repository-states/too-large.js');
require('../lib/models/repository-states/untrusted-config.js');
require('../lib/models/repository-states/untrusted.js');
require('../lib/models/repository-states/untrusted-owner.js');
require('./utils.js');

// The pipelines ignore the repository except to hand it to middleware.
const NO_REPOSITORY = null;
describe('ActionPipelineManager', () => {
  it('manages pipelines for a set of actions', () => {
    let actionNames = ['ONE', 'TWO'];
    let manager = new lib_actionPipeline.default({
      actionNames
    });
    spec_helpers.assert.isTrue(!!manager.getPipeline(manager.actionKeys.ONE));
    spec_helpers.assert.isTrue(!!manager.getPipeline(manager.actionKeys.TWO));
    spec_helpers.assert.throws(() => manager.getPipeline(manager.actionKeys.THREE), /not a known action/);
    let pipeline = manager.getPipeline(manager.actionKeys.ONE);
    spec_helpers.assert.strictEqual(manager.actionKeys.ONE, pipeline.actionKey);
  });
});
describe('ActionPipeline', () => {
  let pipeline;
  // Middleware calls `next()` with no arguments, which the pipeline's
  // `NextFn` type can't express; this keeps the tests readable.
  let addMiddleware = (name, fn) => pipeline.addMiddleware(name, fn);
  beforeEach(() => {
    let manager = new lib_actionPipeline.default({
      actionNames: ['TEST_ACTION']
    });
    pipeline = manager.getPipeline(manager.actionKeys.TEST_ACTION);
  });
  it('runs actions with no middleware', async () => {
    let base = (a, b) => Promise.resolve(a + b);
    let result = await pipeline.run(base, NO_REPOSITORY, 1, 2);
    spec_helpers.assert.strictEqual(result, 3);
  });
  it('requires middleware to have a name', () => {
    spec_helpers.assert.throws(() => pipeline.addMiddleware(null, () => null), /must be registered with a unique middleware name/);
  });
  it('only allows a single instance of a given middleware based on name', () => {
    pipeline.addMiddleware('testMiddleware', () => null);
    spec_helpers.assert.throws(() => pipeline.addMiddleware('testMiddleware', () => null), /testMiddleware.*already registered/);
  });
  // Regression: `run`'s `reduceRight` discarded the middleware, so none of it
  // ever ran (e.g. the confirmation before a force push).
  it('registers middleware to run around the function', async () => {
    let capturedArgs = [];
    let capturedResults = [];
    let options = {
      a: 1,
      b: 2
    };
    addMiddleware('testMiddleware1', (next, _repo, opts) => {
      capturedArgs.push([opts.a, opts.b]);
      opts.a = opts.a + 1;
      opts.b = opts.b + 2;
      let result = next();
      capturedResults.push(result);
      return result + 1;
    });
    addMiddleware('testMiddleware2', (next, _repo, opts) => {
      capturedArgs.push([opts.a, opts.b]);
      opts.a += 'a';
      opts.b += 'b';
      let result = next();
      capturedResults.push(result);
      return result + 'c';
    });
    let base = ({
      a,
      b
    }) => `${a}${b}`;
    let result = await pipeline.run(base, NO_REPOSITORY, options);
    spec_helpers.assert.deepEqual(capturedArgs, [[1, 2], [2, 4]]);
    spec_helpers.assert.deepEqual(capturedResults, ['2a4b', '2a4bc']);
    spec_helpers.assert.strictEqual(result, '2a4bc1');
  });
  it('hands the repository to each middleware', () => {
    let repository = {
      fake: true
    };
    let received;
    addMiddleware('spy', (next, repo) => {
      received = repo;
      return next();
    });
    pipeline.run(() => null, repository);
    spec_helpers.assert.strictEqual(received, repository);
  });
});
