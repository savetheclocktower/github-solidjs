'use strict';

var eventKit = require('../event-kit.js');
var lib_switchboard = require('../lib/switchboard.js');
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
require('../lib/action-pipeline.js');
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

describe('Switchboard', () => {
  let switchboard;
  beforeEach(() => {
    switchboard = new lib_switchboard();
  });
  describe('events', () => {
    let sub;
    afterEach(() => {
      sub?.dispose();
    });
    it('synchronously broadcasts events', () => {
      let observed = 0;
      sub = switchboard.onDid('test', () => observed++);
      spec_helpers.assert.equal(observed, 0);
      switchboard.did('test');
      spec_helpers.assert.equal(observed, 1);
    });
  });
  describe('promises', () => {
    it('creates and resolves a Promise for an event', async () => {
      let promise = switchboard.getPromise('testing');
      let payload = {};
      switchboard.did('testing', payload);
      spec_helpers.assert.strictEqual(await promise, payload);
    });
    it('supports multiple consumers of the same Promise', async () => {
      let promise0 = switchboard.getPromise('testing');
      let promise1 = switchboard.getPromise('testing');
      spec_helpers.assert.strictEqual(promise0, promise1);
      let payload = {};
      switchboard.did('testing', payload);
      spec_helpers.assert.strictEqual(await promise0, payload);
      spec_helpers.assert.strictEqual(await promise1, payload);
    });
    it('creates new Promises for repeated events', async () => {
      let promise0 = switchboard.getPromise('testing');
      switchboard.did('testing', 0);
      spec_helpers.assert.equal(await promise0, 0);
      let promise1 = switchboard.getPromise('testing');
      spec_helpers.assert.notStrictEqual(promise1, promise0);
      switchboard.did('testing', 1);
      spec_helpers.assert.equal(await promise1, 1);
    });
    it('"resolves" an event that has no Promise', () => {
      switchboard.did('anybody-there', {});
    });
  });
  // Ensure that all of the `didXyz`, `onDidXyz`, and `getXyzPromise` method
  // triplets are aligned correctly.
  describe('function triplets', () => {
    let baseNames = Object.getOwnPropertyNames(lib_switchboard.prototype).map(methodName => /^did(.+)$/.exec(methodName)).filter(match => match !== null).map(match => match[1]);
    it('generates a triplet for each event', () => {
      spec_helpers.assert.isTrue(baseNames.length > 0);
      spec_helpers.assert.include(baseNames, 'UpdateRepository');
      let methods = switchboard;
      for (let baseName of baseNames) {
        spec_helpers.assert.strictEqual(typeof methods[`onDid${baseName}`], 'function', `onDid${baseName}`);
        spec_helpers.assert.strictEqual(typeof methods[`get${baseName}Promise`], 'function', `get${baseName}Promise`);
      }
    });
    for (let baseName of baseNames) {
      it(`resolves the correct Promise for ${baseName}`, async () => {
        let methods = switchboard;
        let allPromises = [];
        let positiveResults = [];
        let negativeResults = [];
        let positiveResolver = null;
        let negativeResolvers = [];
        let subscriptions = new eventKit.eventKitExports.CompositeDisposable();
        for (let other of baseNames) {
          let results = other === baseName ? positiveResults : negativeResults;
          allPromises.push(methods[`get${other}Promise`]().then(payload => results.push(payload)));
          subscriptions.add(methods[`onDid${other}`](payload => results.push(payload)));
          let resolver = methods[`did${other}`].bind(switchboard);
          if (other === baseName) positiveResolver = resolver;else negativeResolvers.push(resolver);
        }
        positiveResolver('yes');
        negativeResolvers.forEach(resolver => resolver('no'));
        await Promise.all(allPromises);
        subscriptions.dispose();
        spec_helpers.assert.lengthOf(positiveResults, 2);
        spec_helpers.assert.isTrue(positiveResults.every(result => result === 'yes'));
        spec_helpers.assert.lengthOf(negativeResults, (baseNames.length - 1) * 2);
        spec_helpers.assert.isTrue(negativeResults.every(result => result === 'no'));
      });
    }
  });
});
