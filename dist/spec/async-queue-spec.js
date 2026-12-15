'use strict';

var lib_asyncQueue = require('../lib/async-queue.js');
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
require('../lib/action-pipeline.js');
require('../composite-git-strategy.js');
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

/** A task that runs until the test calls `finish`. */
class Task {
  constructor(name, error = false) {
    this.name = name;
    this.error = error;
    this.started = false;
    this.finished = false;
    this.run = () => {
      this.started = true;
      this.finished = false;
      return new Promise((resolve, reject) => {
        this.resolve = resolve;
        this.reject = reject;
      });
    };
    this.finish = () => {
      this.finished = true;
      if (this.error) {
        this.reject(new Error(this.name));
      } else {
        this.resolve(this.name);
      }
    };
  }
}
describe('AsyncQueue', () => {
  beforeEach(() => jasmine.useRealClock());
  it('runs items in parallel up to the set max', async () => {
    let queue = new lib_asyncQueue({
      parallelism: 3
    });
    let tasks = [new Task('task 1'), new Task('task 2', true), new Task('task 3'), new Task('task 4'), new Task('task 5')];
    let results = [false, false, false, false, false];
    let errors = [false, false, false, false, false];
    tasks.forEach((task, i) => {
      queue.push(() => task.run()).then(value => {
        results[i] = value;
      }).catch(err => {
        errors[i] = err;
      });
    });
    spec_helpers.assert.isTrue(tasks[0].started);
    spec_helpers.assert.isTrue(tasks[1].started);
    spec_helpers.assert.isTrue(tasks[2].started);
    spec_helpers.assert.isFalse(tasks[3].started);
    spec_helpers.assert.isFalse(tasks[4].started);
    spec_helpers.assert.isFalse(results[0]);
    tasks[0].finish();
    spec_helpers.assert.isTrue(tasks[0].finished);
    await spec_helpers.waitForCondition(() => results[0] === 'task 1', 'task 1 result');
    spec_helpers.assert.isFalse(tasks[1].finished);
    spec_helpers.assert.isFalse(results[1]);
    spec_helpers.assert.isTrue(tasks[3].started);
    spec_helpers.assert.isFalse(tasks[4].started);
    tasks[1].finish();
    spec_helpers.assert.isTrue(tasks[1].finished);
    spec_helpers.assert.isFalse(tasks[2].finished);
    await spec_helpers.waitForCondition(() => errors[1] && errors[1].message === 'task 2', 'task 2 error');
    spec_helpers.assert.isTrue(tasks[4].started);
  });
  it('runs non-parallelizable tasks serially', async () => {
    let queue = new lib_asyncQueue({
      parallelism: 3
    });
    let tasks = [new Task('task 1'), new Task('task 2'), new Task('task 3'), new Task('task 4'), new Task('task 5'), new Task('task 6')];
    let p0 = queue.push(() => tasks[0].run());
    let p1 = queue.push(() => tasks[1].run());
    let p2 = queue.push(() => tasks[2].run(), {
      parallel: false
    });
    let p3 = queue.push(() => tasks[3].run(), {
      parallel: false
    });
    queue.push(() => tasks[4].run());
    queue.push(() => tasks[5].run());
    spec_helpers.assert.isTrue(tasks[0].started);
    spec_helpers.assert.isTrue(tasks[1].started);
    spec_helpers.assert.isFalse(tasks[2].started); // not parallelizable
    spec_helpers.assert.isFalse(tasks[3].started);
    spec_helpers.assert.isFalse(tasks[4].started);
    spec_helpers.assert.isFalse(tasks[5].started);
    tasks[0].finish();
    await p0;
    spec_helpers.assert.isFalse(tasks[2].started); // still can't be started
    spec_helpers.assert.isFalse(tasks[3].started);
    tasks[1].finish();
    await p1;
    await spec_helpers.waitForCondition(() => tasks[2].started, 'task 3 to start');
    spec_helpers.assert.isFalse(tasks[3].started); // still can't be started
    tasks[2].finish();
    await p2;
    await spec_helpers.waitForCondition(() => tasks[3].started, 'task 4 to start');
    spec_helpers.assert.isFalse(tasks[4].started); // 4 is non-parallelizable, so 5 waits
    tasks[3].finish();
    await p3;
    // Both can start, since they're parallelizable.
    await spec_helpers.waitForCondition(() => tasks[4].started, 'task 5 to start');
    spec_helpers.assert.isTrue(tasks[5].started);
  });
  it('continues to work when tasks throw synchronous errors', async () => {
    let queue = new lib_asyncQueue({
      parallelism: 1
    });
    let p1 = queue.push(() => {
      throw new Error('error thrown from task 1');
    });
    let p2 = queue.push(() => new Promise(res => res(2)));
    await spec_helpers.assert.isRejected(p1);
    spec_helpers.assert.strictEqual(await p2, 2);
  });
});
