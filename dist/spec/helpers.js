'use strict';

var atom = require('atom');
var index = require('../index-Bd1Ept0Z.js');
var _commonjsHelpers = require('../_commonjsHelpers-Cfy8GtE8.js');
var eventKit = require('../event-kit-C8-2dERA.js');
var path = require('path');
var lib_atom_atomTextEditor = require('../helpers-DimZuspN.js');
var lib_getRepoPipelineManager = require('../lib/get-repo-pipeline-manager.js');
var lib_compositeGitStrategy = require('../git-shell-out-strategy-Chrx3bGS.js');
var lib_models_fileSystemChangeObserver = require('../lib/models/file-system-change-observer.js');
var lib_models_repository = require('../lib/models/repository.js');
var spec_utils = require('./utils.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../solid-z-Hc6QoT.js');
require('../lib/atom/pane-item.js');
require('../web-A_fTijwr.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/items/stub-item.js');
require('../index-Cpnpdtc7.js');
require('../lib/views/loading-view.js');
require('../lib/models/author.js');
require('../index-Br9Te2i6.js');
require('../lib/atom/commands.js');
require('../lib/atom/octicon.js');
require('../lib/atom/button.js');
require('../lib/views/file-patch-meta-view.js');
require('../lib/atom/keystroke.js');
require('../lib/items/commit-detail-item.js');
require('../lib/containers/commit-detail-container.js');
require('../lib/views/observe-model.js');
require('../lib/models/model-observer.js');
require('../lib/controllers/commit-detail-controller.js');
require('../lib/views/commit-detail-view.js');
require('../index-CtnYcQC_.js');
require('../moment-CqgAsJ81.js');
require('../lib/items/issueish-detail-item.js');
require('../lib/models/patch/file.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/action-pipeline.js');
require('../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('../lib/async-queue.js');
require('../lib/git-prompt-server.js');
require('net');
require('../lib/git-temp-dir.js');
require('../lib/views/git-timings-view.js');
require('../lib/worker-manager.js');
require('querystring');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/endpoint.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../lib/models/discard-history.js');
require('../lib/models/discard-history-stores.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/repository-states/too-large.js');

var grim$1 = {exports: {}};

var deprecation$1 = {exports: {}};

var deprecation = deprecation$1.exports;

var hasRequiredDeprecation;

function requireDeprecation () {
	if (hasRequiredDeprecation) return deprecation$1.exports;
	hasRequiredDeprecation = 1;
	(function() {

	  deprecation$1.exports = (function() {
	    Deprecation.getFunctionNameFromCallsite = function(callsite) {};

	    Deprecation.deserialize = function(_arg) {
	      var deprecation, fileName, lineNumber, message, stack, stacks, _i, _len;
	      message = _arg.message, fileName = _arg.fileName, lineNumber = _arg.lineNumber, stacks = _arg.stacks;
	      deprecation = new Deprecation(message, fileName, lineNumber);
	      for (_i = 0, _len = stacks.length; _i < _len; _i++) {
	        stack = stacks[_i];
	        deprecation.addStack(stack, stack.metadata);
	      }
	      return deprecation;
	    };

	    function Deprecation(message, fileName, lineNumber) {
	      this.message = message;
	      this.fileName = fileName;
	      this.lineNumber = lineNumber;
	      this.callCount = 0;
	      this.stackCount = 0;
	      this.stacks = {};
	      this.stackCallCounts = {};
	    }

	    Deprecation.prototype.getFunctionNameFromCallsite = function(callsite) {
	      var _ref, _ref1, _ref2;
	      if (callsite.functionName != null) {
	        return callsite.functionName;
	      }
	      if (callsite.isToplevel()) {
	        return (_ref = callsite.getFunctionName()) != null ? _ref : '<unknown>';
	      } else {
	        if (callsite.isConstructor()) {
	          return "new " + (callsite.getFunctionName());
	        } else if (callsite.getMethodName() && !callsite.getFunctionName()) {
	          return callsite.getMethodName();
	        } else {
	          return "" + (callsite.getTypeName()) + "." + ((_ref1 = (_ref2 = callsite.getMethodName()) != null ? _ref2 : callsite.getFunctionName()) != null ? _ref1 : '<anonymous>');
	        }
	      }
	    };

	    Deprecation.prototype.getLocationFromCallsite = function(callsite) {
	      var column, fileName, line;
	      if (callsite == null) {
	        return "unknown";
	      }
	      if (callsite.location != null) {
	        return callsite.location;
	      }
	      if (callsite.isNative()) {
	        return "native";
	      } else if (callsite.isEval()) {
	        return "eval at " + (this.getLocationFromCallsite(callsite.getEvalOrigin()));
	      } else {
	        fileName = callsite.getFileName();
	        line = callsite.getLineNumber();
	        column = callsite.getColumnNumber();
	        return "" + fileName + ":" + line + ":" + column;
	      }
	    };

	    Deprecation.prototype.getFileNameFromCallSite = function(callsite) {
	      var _ref;
	      return (_ref = callsite.fileName) != null ? _ref : callsite.getFileName();
	    };

	    Deprecation.prototype.getOriginName = function() {
	      return this.originName;
	    };

	    Deprecation.prototype.getMessage = function() {
	      return this.message;
	    };

	    Deprecation.prototype.getStacks = function() {
	      var location, parsedStack, parsedStacks, stack, _ref;
	      parsedStacks = [];
	      _ref = this.stacks;
	      for (location in _ref) {
	        stack = _ref[location];
	        parsedStack = this.parseStack(stack);
	        parsedStack.callCount = this.stackCallCounts[location];
	        parsedStack.metadata = stack.metadata;
	        parsedStacks.push(parsedStack);
	      }
	      return parsedStacks;
	    };

	    Deprecation.prototype.getStackCount = function() {
	      return this.stackCount;
	    };

	    Deprecation.prototype.getCallCount = function() {
	      return this.callCount;
	    };

	    Deprecation.prototype.addStack = function(stack, metadata) {
	      var callerLocation, _base, _base1;
	      if (this.originName == null) {
	        this.originName = this.getFunctionNameFromCallsite(stack[0]);
	      }
	      if (this.fileName == null) {
	        this.fileName = this.getFileNameFromCallSite(stack[0]);
	      }
	      if (this.lineNumber == null) {
	        this.lineNumber = typeof (_base = stack[0]).getLineNumber === "function" ? _base.getLineNumber() : void 0;
	      }
	      this.callCount++;
	      stack.metadata = metadata;
	      callerLocation = this.getLocationFromCallsite(stack[1]);
	      if (this.stacks[callerLocation] == null) {
	        this.stacks[callerLocation] = stack;
	        this.stackCount++;
	      }
	      if ((_base1 = this.stackCallCounts)[callerLocation] == null) {
	        _base1[callerLocation] = 0;
	      }
	      return this.stackCallCounts[callerLocation]++;
	    };

	    Deprecation.prototype.parseStack = function(stack) {
	      return stack.map((function(_this) {
	        return function(callsite) {
	          return {
	            functionName: _this.getFunctionNameFromCallsite(callsite),
	            location: _this.getLocationFromCallsite(callsite),
	            fileName: _this.getFileNameFromCallSite(callsite)
	          };
	        };
	      })(this));
	    };

	    Deprecation.prototype.serialize = function() {
	      return {
	        message: this.getMessage(),
	        lineNumber: this.lineNumber,
	        fileName: this.fileName,
	        stacks: this.getStacks()
	      };
	    };

	    return Deprecation;

	  })();

	}).call(deprecation);
	return deprecation$1.exports;
}

var grim = grim$1.exports;

var hasRequiredGrim;

function requireGrim () {
	if (hasRequiredGrim) return grim$1.exports;
	hasRequiredGrim = 1;
	(function() {
	  var Deprecation, Emitter, getRawStack, grim;

	  Deprecation = requireDeprecation();

	  if (_commonjsHelpers.commonjsGlobal.__grim__ == null) {
	    Emitter = eventKit.requireEventKit().Emitter;
	    grim = _commonjsHelpers.commonjsGlobal.__grim__ = {
	      deprecations: {},
	      emitter: new Emitter,
	      includeDeprecatedAPIs: true,
	      getDeprecations: function() {
	        var deprecation, deprecations, deprecationsByLineNumber, deprecationsByPackage, fileName, lineNumber, packageName, _ref;
	        deprecations = [];
	        _ref = grim.deprecations;
	        for (fileName in _ref) {
	          deprecationsByLineNumber = _ref[fileName];
	          for (lineNumber in deprecationsByLineNumber) {
	            deprecationsByPackage = deprecationsByLineNumber[lineNumber];
	            for (packageName in deprecationsByPackage) {
	              deprecation = deprecationsByPackage[packageName];
	              deprecations.push(deprecation);
	            }
	          }
	        }
	        return deprecations;
	      },
	      getDeprecationsLength: function() {
	        return this.getDeprecations().length;
	      },
	      clearDeprecations: function() {
	        grim.deprecations = {};
	      },
	      logDeprecations: function() {
	        var deprecation, deprecations, _i, _len;
	        deprecations = this.getDeprecations();
	        deprecations.sort(function(a, b) {
	          return b.getCallCount() - a.getCallCount();
	        });
	        console.warn("\nCalls to deprecated functions\n-----------------------------");
	        for (_i = 0, _len = deprecations.length; _i < _len; _i++) {
	          deprecation = deprecations[_i];
	          console.warn("(" + (deprecation.getCallCount()) + ") " + (deprecation.getOriginName()) + " : " + (deprecation.getMessage()), deprecation);
	        }
	      },
	      deprecate: function(message, metadata) {
	        var deprecation, deprecationSite, error, fileName, lineNumber, originalStackTraceLimit, packageName, stack, _base, _base1, _base2, _ref, _ref1;
	        originalStackTraceLimit = Error.stackTraceLimit;
	        try {
	          Error.stackTraceLimit = 7;
	          error = new Error;
	          stack = (_ref = typeof error.getRawStack === "function" ? error.getRawStack() : void 0) != null ? _ref : getRawStack(error);
	          stack = stack.slice(1);
	        } finally {
	          Error.stackTraceLimit = originalStackTraceLimit;
	        }
	        deprecationSite = stack[0];
	        fileName = deprecationSite.getFileName();
	        lineNumber = deprecationSite.getLineNumber();
	        packageName = (_ref1 = metadata != null ? metadata.packageName : void 0) != null ? _ref1 : "";
	        if ((_base = grim.deprecations)[fileName] == null) {
	          _base[fileName] = {};
	        }
	        if ((_base1 = grim.deprecations[fileName])[lineNumber] == null) {
	          _base1[lineNumber] = {};
	        }
	        if ((_base2 = grim.deprecations[fileName][lineNumber])[packageName] == null) {
	          _base2[packageName] = new Deprecation(message);
	        }
	        deprecation = grim.deprecations[fileName][lineNumber][packageName];
	        deprecation.addStack(stack, metadata);
	        grim.emitter.emit("updated", deprecation);
	      },
	      addSerializedDeprecation: function(serializedDeprecation) {
	        var deprecation, fileName, lineNumber, message, packageName, stack, stacks, _base, _base1, _base2, _i, _len, _ref, _ref1, _ref2;
	        deprecation = Deprecation.deserialize(serializedDeprecation);
	        message = deprecation.getMessage();
	        fileName = deprecation.fileName, lineNumber = deprecation.lineNumber;
	        stacks = deprecation.getStacks();
	        packageName = (_ref = (_ref1 = stacks[0]) != null ? (_ref2 = _ref1.metadata) != null ? _ref2.packageName : void 0 : void 0) != null ? _ref : "";
	        if ((_base = grim.deprecations)[fileName] == null) {
	          _base[fileName] = {};
	        }
	        if ((_base1 = grim.deprecations[fileName])[lineNumber] == null) {
	          _base1[lineNumber] = {};
	        }
	        if ((_base2 = grim.deprecations[fileName][lineNumber])[packageName] == null) {
	          _base2[packageName] = new Deprecation(message, fileName, lineNumber);
	        }
	        deprecation = grim.deprecations[fileName][lineNumber][packageName];
	        for (_i = 0, _len = stacks.length; _i < _len; _i++) {
	          stack = stacks[_i];
	          deprecation.addStack(stack, stack.metadata);
	        }
	        grim.emitter.emit("updated", deprecation);
	      },
	      on: function(eventName, callback) {
	        return grim.emitter.on(eventName, callback);
	      }
	    };
	  }

	  getRawStack = function(error) {
	    var originalPrepareStackTrace, result;
	    originalPrepareStackTrace = Error.prepareStackTrace;
	    Error.prepareStackTrace = function(error, stack) {
	      return stack;
	    };
	    Error.captureStackTrace(error, getRawStack);
	    result = error.stack;
	    Error.prepareStackTrace = originalPrepareStackTrace;
	    return result;
	  };

	  grim$1.exports = _commonjsHelpers.commonjsGlobal.__grim__;

	}).call(grim);
	return grim$1.exports;
}

var grimExports = requireGrim();

afterEach(() => {
  // Don't let deprecations result in spec failures.
  grimExports.clearDeprecations();
});
// @ts-ignore
jasmine.DEFAULT_TIMEOUT_INTERVAL = 60000;
// import { Directory } from 'atom';
// import { Emitter, CompositeDisposable, Disposable } from 'event-kit';
// import Repository from '../lib/models/repository';
// import GitShellOutStrategy from '../lib/git-shell-out-strategy';
// import WorkerManager from '../lib/worker-manager';
// import ContextMenuInterceptor from '../lib/context-menu-interceptor';
// import getRepoPipelineManager from '../lib/get-repo-pipeline-manager';
// import { clearRelayExpectations } from '../lib/relay-network-layer-manager';
// import FileSystemChangeObserver from '../lib/models/file-system-change-observer';
// Custom assertions
function assertDeepPropertyVals(actual, expected) {
  function extractObjectSubset(actualValue, expectedValue) {
    if (actualValue !== Object(actualValue)) {
      return actualValue;
    }
    const actualSubsetArray = [];
    const actualSubset = {};
    let actualSubsetTarget = Array.isArray(actualValue) ? actualSubsetArray : actualSubset;
    for (const key of Object.keys(expectedValue)) {
      if (actualValue.hasOwnProperty(key)) {
        actualSubsetTarget[key] = extractObjectSubset(actualValue[key], expectedValue[key]);
      }
    }
    return actualSubsetTarget;
  }
  assert.deepEqual(extractObjectSubset(actual, expected), expected);
}
function assertEqualSets(a, b) {
  // 'Sets are a different size'
  expect(a.size).toBe(b.size);
  a.forEach(item =>
  // 'Sets have different elements'
  expect(b.has(item)).toBe(true));
}
async function assertIsRejected(promise, filter) {
  let didThrow = false;
  let error = null;
  try {
    await promise;
  } catch (err) {
    error = err;
    didThrow = true;
  } finally {
    expect(didThrow).toBe(true);
    if (filter) {
      expect(error?.message).toMatch(filter);
    }
  }
}
function assertEqualSortedArraysByKey(arr1, arr2, key) {
  const sortFn = (a, b) => a[key] < b[key] ? 1 : -1;
  expect(arr1.sort(sortFn)).toEqual(arr2.sort(sortFn));
}
// cloning a repo into a folder and then copying it
// for each subsequent request to clone makes cloning
// 2-3x faster on macOS and 5-10x faster on Windows
const cachedClonedRepos = {};
async function copyCachedRepo(repoName) {
  const workingDirPath = lib_atom_atomTextEditor.temp.mkdirSync('git-fixture-');
  await index.fs.copy(cachedClonedRepos[repoName], workingDirPath);
  return index.fs.realpath(workingDirPath);
}
const FAKE_USER = {
  email: 'nope@nah.com',
  name: 'Someone'
};
let initialPath = __dirname;
while (path.basename(initialPath) !== 'dist') {
  initialPath = path.resolve(initialPath, '..');
}
let specFixturePath = path.resolve(initialPath, '..', 'spec', 'fixtures');
async function cloneRepository(repoName = 'three-files') {
  if (!cachedClonedRepos[repoName]) {
    const cachedPath = lib_atom_atomTextEditor.temp.mkdirSync('git-fixture-cache-');
    const git = new lib_compositeGitStrategy.GitShellOutStrategy(cachedPath);
    await git.clone(path.join(specFixturePath, `repo-${repoName}`, 'dot-git'), {
      noLocal: true
    });
    await git.exec(['config', '--local', 'core.autocrlf', 'false']);
    await git.exec(['config', '--local', 'commit.gpgsign', 'false']);
    await git.exec(['config', '--local', 'user.email', FAKE_USER.email]);
    await git.exec(['config', '--local', 'user.name', FAKE_USER.name]);
    await git.exec(['config', '--local', 'push.default', 'simple']);
    await git.exec(['checkout', '--', '.']); // discard \r in working directory
    cachedClonedRepos[repoName] = cachedPath;
  }
  return copyCachedRepo(repoName);
}
async function sha(directory) {
  const git = new lib_compositeGitStrategy.GitShellOutStrategy(directory);
  const head = await git.getHeadCommit();
  return head.sha;
}
/*
 * Initialize an empty repository at a temporary path.
 */
async function initRepository() {
  const workingDirPath = lib_atom_atomTextEditor.temp.mkdirSync('git-fixture-');
  const git = new lib_compositeGitStrategy.GitShellOutStrategy(workingDirPath);
  await git.exec(['init']);
  await git.exec(['config', '--local', 'user.email', FAKE_USER.email]);
  await git.exec(['config', '--local', 'user.name', FAKE_USER.name]);
  await git.exec(['config', '--local', 'core.autocrlf', 'false']);
  await git.exec(['config', '--local', 'commit.gpgsign', 'false']);
  return index.fs.realpath(workingDirPath);
}
async function setUpLocalAndRemoteRepositories(repoName = 'multiple-commits', options = {}) {
  if (typeof repoName === 'object') {
    options = repoName;
    repoName = 'multiple-commits';
  }
  const baseRepoPath = await cloneRepository(repoName);
  const baseGit = new lib_compositeGitStrategy.GitShellOutStrategy(baseRepoPath);
  // create remote bare repo with all commits
  const remoteRepoPath = lib_atom_atomTextEditor.temp.mkdirSync('git-remote-fixture-');
  const remoteGit = new lib_compositeGitStrategy.GitShellOutStrategy(remoteRepoPath);
  await remoteGit.clone(baseRepoPath, {
    noLocal: true,
    bare: true
  });
  // create local repo with one fewer commit
  if (options.remoteAhead) {
    await baseGit.exec(['reset', 'HEAD~']);
  }
  const localRepoPath = lib_atom_atomTextEditor.temp.mkdirSync('git-local-fixture-');
  const localGit = new lib_compositeGitStrategy.GitShellOutStrategy(localRepoPath);
  await localGit.clone(baseRepoPath, {
    noLocal: true
  });
  await localGit.exec(['remote', 'set-url', 'origin', remoteRepoPath]);
  await localGit.exec(['config', '--local', 'commit.gpgsign', 'false']);
  await localGit.exec(['config', '--local', 'user.email', FAKE_USER.email]);
  await localGit.exec(['config', '--local', 'user.name', FAKE_USER.name]);
  await localGit.exec(['config', '--local', 'pull.rebase', false]);
  return {
    baseRepoPath,
    remoteRepoPath,
    localRepoPath
  };
}
async function getHeadCommitOnRemote(remotePath) {
  const workingDirPath = lib_atom_atomTextEditor.temp.mkdirSync('git-fixture-');
  const git = new lib_compositeGitStrategy.GitShellOutStrategy(workingDirPath);
  await git.clone(remotePath, {
    noLocal: true
  });
  return git.getHeadCommit();
}
async function buildRepository(workingDirPath, options = {}) {
  const repository = new lib_models_repository(workingDirPath, null, options);
  await repository.getLoadPromise();
  // eslint-disable-next-line jasmine/no-global-setup
  afterEach(async () => repository?.destroy());
  return repository;
}
function buildRepositoryWithPipeline(workingDirPath, options) {
  const pipelineManager = lib_getRepoPipelineManager(options);
  return buildRepository(workingDirPath, {
    pipelineManager
  });
}
const assert = {
  strictEqual(a, b, _msg) {
    expect(a).toBe(b);
  },
  notStrictEqual(a, b, _msg) {
    expect(a).not.toBe(b);
  },
  deepEqual(a, b, _msg) {
    // Jasmine's `toEqual` handles equivalency both shallowly and deeply, at
    // least for common data structures.
    expect(a).toEqual(b);
  },
  notDeepEqual(a, b, _msg) {
    expect(a).not.toEqual(b);
  },
  deepStrictEqual(a, b, _msg) {
    // TODO: Good enough?
    expect(a).toEqual(b);
  },
  equal(a, b, _msg) {
    expect(a).toEqual(b);
  },
  notEqual(a, b, _msg) {
    expect(a).not.toEqual(b);
  },
  isTrue(condition, _msg) {
    expect(condition).toBe(true);
  },
  isFalse(condition, _msg) {
    expect(condition).toBe(false);
  },
  isNull(condition, _msg) {
    expect(condition).toBeNull();
  },
  isUndefined(condition, _msg) {
    expect(condition).toBeUndefined();
  },
  isRejected(promise, filter, _msg) {
    return assertIsRejected(promise, filter);
  },
  throws(fn, filter) {
    let didThrow = false;
    let error = null;
    try {
      fn();
    } catch (err) {
      error = err;
      didThrow = true;
    } finally {
      expect(didThrow).toBe(true);
      if (filter) {
        expect(error?.message).toMatch(filter);
      }
    }
  },
  doesNotThrow(fn) {
    let didThrow = false;
    try {
      fn();
    } catch (err) {
      didThrow = true;
    } finally {
      expect(didThrow).toBe(false);
    }
  },
  isAbove(value, target, _msg) {
    expect(value).toBeGreaterThan(target);
  },
  match(value, pattern, _msg) {
    expect(value).toMatch(pattern);
  },
  sameMembers(a, b, _msg) {
    let setA = new Set(a),
      setB = new Set(b);
    assertEqualSets(setA, setB);
  },
  lengthOf(iterable, expectedLength, _msg) {
    expect(Array.from(iterable).length).toBe(expectedLength);
  }
};
async function waitForCondition(condition, description = 'anonymous condition', timeoutMs = 5000) {
  const startTime = Date.now();
  while (true) {
    await spec_utils.wait(100);
    // if condition is sync
    if (condition.constructor.name !== 'AsyncFunction' && condition()) {
      return;
    }
    // if condition is async
    else if (await condition()) {
      return;
    }
    if (Date.now() - startTime > timeoutMs) {
      throw new Error('Timed out waiting on ' + description);
    }
  }
}
// File system event helpers
let observedEvents;
let eventCallback;
let handledEvents = new WeakSet();
async function wireUpObserver(fixtureName = 'multi-commits-files', existingWorkdir = null) {
  observedEvents = [];
  eventCallback = () => {};
  const workdir = existingWorkdir || (await cloneRepository(fixtureName));
  const repository = new lib_models_repository(workdir);
  await repository.getLoadPromise();
  const observer = new lib_models_fileSystemChangeObserver(repository);
  const subscriptions = new atom.CompositeDisposable(new atom.Disposable(async () => {
    await observer.destroy();
    repository.destroy();
  }));
  subscriptions.add(observer.onDidChange(events => {
    observedEvents.push(...events);
    eventCallback();
  }));
  return {
    repository,
    observer,
    subscriptions
  };
}
function expectEvents(repository, ...suffixes) {
  const pending = new Set(suffixes);
  return new Promise((resolve, _reject) => {
    eventCallback = () => {
      const matchingPaths = observedEvents.filter(event => {
        if (handledEvents.has(event)) {
          return false;
        }
        for (const suffix of pending) {
          if (event.path.endsWith(suffix)) {
            pending.delete(suffix);
            return true;
          }
        }
        return false;
      });
      if (matchingPaths.length > 0) {
        repository.observeFilesystemChange(matchingPaths);
        for (let event of matchingPaths) {
          handledEvents.add(event);
        }
      }
      if (pending.size === 0) {
        resolve();
      }
    };
    if (observedEvents.length > 0) {
      eventCallback();
    }
  });
}

exports.FAKE_USER = FAKE_USER;
exports.assert = assert;
exports.assertDeepPropertyVals = assertDeepPropertyVals;
exports.assertEqualSets = assertEqualSets;
exports.assertEqualSortedArraysByKey = assertEqualSortedArraysByKey;
exports.assertIsRejected = assertIsRejected;
exports.buildRepository = buildRepository;
exports.buildRepositoryWithPipeline = buildRepositoryWithPipeline;
exports.cloneRepository = cloneRepository;
exports.expectEvents = expectEvents;
exports.getHeadCommitOnRemote = getHeadCommitOnRemote;
exports.initRepository = initRepository;
exports.setUpLocalAndRemoteRepositories = setUpLocalAndRemoteRepositories;
exports.sha = sha;
exports.waitForCondition = waitForCondition;
exports.wireUpObserver = wireUpObserver;
