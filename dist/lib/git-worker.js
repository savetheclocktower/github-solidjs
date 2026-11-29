'use strict';

var require$$0 = require('child_process');
var path = require('path');
var lib_helpers = require('../helpers.js');
require('atom');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('./items/changed-file-item.js');
require('./atom/uri-pattern.js');
require('url');
require('./package-config.js');
require('../package-json.js');
require('./items/file-patch-pane-item.js');
require('./atom/base-pane-item.js');
require('../event-kit.js');
require('./models/author.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

/** Restarts allowed within {@link CRASH_WINDOW_MS} before giving up. */
const MAX_RECENT_CRASHES = 3;
const CRASH_WINDOW_MS = 60 * 1000;
/**
 * Runs `git` commands in a separate Node process, so that spawning them
 * doesn't block Pulsar's UI thread.
 *
 * The worker (`worker/node-worker.js`) is started on first use. If it exits
 * unexpectedly, the commands it was running are rejected (not retried: a
 * write like `commit` may already have happened) and a new worker starts on
 * the next request. If it can't be started, or keeps crashing, the worker is
 * marked unavailable and callers should run `git` themselves.
 */
class GitWorker {
  constructor() {
    this.child = null;
    this.unavailable = false;
    this.destroyed = false;
    this.nextId = 0;
    this.pending = new Map();
    this.recentCrashes = [];
  }
  static getInstance() {
    this.instance ?? (this.instance = new GitWorker());
    return this.instance;
  }
  /** Stops the worker, if one is running. Called on package deactivation. */
  static reset() {
    this.instance?.destroy();
    this.instance = null;
  }
  /** Whether requests should go to the worker at all. */
  isAvailable() {
    return !this.destroyed && !this.unavailable;
  }
  request({
    args,
    workingDir,
    options
  }) {
    let id = this.nextId++;
    let operation;
    let promise = new Promise((resolve, reject) => {
      operation = {
        resolve,
        reject,
        startTime: performance.now(),
        cancelWaiters: []
      };
    });
    this.pending.set(id, operation);
    try {
      this.send({
        type: 'git-exec',
        id,
        args,
        workingDir,
        options: serializableOptions(options)
      });
    } catch (err) {
      this.settle(id)?.reject(err);
    }
    let cancel = () => {
      let current = this.pending.get(id);
      // Already finished; nothing to cancel.
      if (!current || !this.child) return Promise.resolve();
      return new Promise(resolve => {
        current.cancelWaiters.push(resolve);
        // Settling the operation also counts as confirmation.
        promise.then(() => resolve(), () => resolve());
        this.send({
          type: 'git-cancel',
          id
        });
      });
    };
    return {
      promise,
      cancel
    };
  }
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    let child = this.child;
    this.child = null;
    this.rejectAll(new Error('The git worker was shut down'));
    child?.removeAllListeners();
    // Closing the channel makes the worker kill its commands and exit.
    if (child?.connected) child.disconnect();
  }
  send(message) {
    if (this.destroyed) throw new Error('The git worker was shut down');
    this.ensureStarted().send(message);
  }
  ensureStarted() {
    if (this.child) return this.child;
    let child = require$$0.fork(path__namespace.join(lib_helpers.getPackageRoot(), 'worker', 'node-worker.js'), [], {
      // Run Pulsar's Electron binary as plain Node, as Pulsar's own
      // `WatcherTask` does.
      env: {
        ...process.env,
        ELECTRON_RUN_AS_NODE: '1',
        ELECTRON_NO_ATTACH_CONSOLE: '1'
      },
      silent: true,
      // Not in `ForkOptions`' type, but passed through to `spawn`; keeps a
      // console window from flashing up on Windows.
      windowsHide: true
    });
    let started = false;
    child.on('spawn', () => started = true);
    child.on('message', message => this.handleMessage(message));
    child.on('error', err => {
      if (this.child !== child) return;
      if (!started) {
        // The worker can't run here at all; let callers run git directly.
        console.error('[git worker] Unable to start; running git inline.', err);
        this.unavailable = true;
      }
      this.handleExit(child, err);
    });
    child.on('exit', (code, signal) => {
      if (this.child !== child) return;
      this.handleExit(child, new Error(`The git worker exited unexpectedly (${signal ?? `code ${code}`})`));
    });
    // `silent` pipes the worker's output here instead of to the terminal.
    child.stderr?.on('data', data => console.error('[git worker]', String(data).trimEnd()));
    this.child = child;
    return child;
  }
  handleExit(child, error) {
    child.removeAllListeners();
    this.child = null;
    this.rejectAll(error);
    let now = Date.now();
    this.recentCrashes = this.recentCrashes.filter(time => now - time < CRASH_WINDOW_MS).concat(now);
    if (this.recentCrashes.length > MAX_RECENT_CRASHES) {
      console.error('[git worker] Crashed repeatedly; running git inline from now on.');
      this.unavailable = true;
    }
  }
  handleMessage(message) {
    switch (message.type) {
      case 'git-data':
        {
          let operation = this.settle(message.id);
          if (!operation) return;
          let {
            timing,
            ...result
          } = message.result;
          let elapsed = performance.now() - operation.startTime;
          operation.resolve({
            ...result,
            timing: {
              ...timing,
              ipcTime: elapsed - timing.spawnTime - timing.execTime
            }
          });
          break;
        }
      case 'git-error':
        {
          let operation = this.settle(message.id);
          if (!operation) return;
          let {
            message: text,
            stack,
            ...details
          } = message.error;
          // Same shape as a rejection from `GitProcess.exec` itself, so `exec`
          // handles both alike (e.g. `signal` means the command was killed).
          let error = Object.assign(new Error(text), details);
          if (stack) error.stack = stack;
          operation.reject(error);
          break;
        }
      case 'git-cancelled':
        {
          let operation = this.pending.get(message.id);
          operation?.cancelWaiters.splice(0).forEach(resolve => resolve());
          break;
        }
      case 'log':
        console[message.level]('[git worker]', ...message.args);
        break;
    }
  }
  /** Removes an operation from the pending set and returns it. */
  settle(id) {
    let operation = this.pending.get(id);
    this.pending.delete(id);
    operation?.cancelWaiters.splice(0).forEach(resolve => resolve());
    return operation;
  }
  rejectAll(error) {
    for (let id of Array.from(this.pending.keys())) {
      this.settle(id)?.reject(error);
    }
  }
}
GitWorker.instance = null;
/** Drops anything that can't cross a process boundary (e.g. callbacks). */
function serializableOptions(options) {
  return Object.fromEntries(Object.entries(options).filter(([, value]) => typeof value !== 'function'));
}

module.exports = GitWorker;
