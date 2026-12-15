'use strict';

require('../lib/solid-setup.js');
var remote = require('@electron/remote');
var atom$1 = require('atom');
var dedent = require('../dedent.js');
var electron = require('electron');
var index = require('../index.js');
var _commonjsHelpers = require('../_commonjsHelpers.js');
var eventKit = require('../event-kit.js');
var path = require('path');
var lib_helpers = require('../helpers.js');
var lib_getRepoPipelineManager = require('../lib/get-repo-pipeline-manager.js');
var lib_models_repositoryStates_state = require('../composite-git-strategy.js');
var lib_models_fileSystemChangeObserver = require('../lib/models/file-system-change-observer.js');
var lib_models_repository = require('../lib/models/repository.js');
var spec_utils = require('./utils.js');
require('../web.js');
require('../solid.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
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
require('../lib/action-pipeline.js');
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
require('../lib/models/event-logger.js');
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

// Configure Solid as the package's entry point does (`lib/index.tsx`).
// SPECS MUST NOT OPEN THE BROWSER
// ===============================
// The package opens URLs with `atom.openExternal`. A spec that reaches it
// without spying on it would open a real browser tab, so replace it (and
// Electron's own `shell.openExternal`, in case anything calls that) for the
// whole run: an unspied call rejects with an error naming the URL. Specs that
// expect a URL to open spy on `atom.openExternal` (`spyOn` wraps this
// replacement).
//
// Clicked links take a fourth route: Pulsar's window event handler catches
// every click on an `<a href="http…">` and passes it to
// `atom.applicationDelegate.openExternal`, bypassing `atom.openExternal`. It
// ignores the returned promise, so each guard also fails the current spec
// directly. Specs that click links a component deliberately ignores should
// give them `href="#"`.
for (let [name, target] of [['atom', atom],
// Not in the `atom` type definitions.
['atom.applicationDelegate (a clicked link?)', atom.applicationDelegate], ["electron's shell", electron.shell], ["@electron/remote's shell", remote.shell]]) {
  Object.defineProperty(target, 'openExternal', {
    configurable: true,
    writable: true,
    value: url => {
      let error = new Error(`A spec tried to open ${url} through ${name}; spy on atom.openExternal instead.`);
      jasmine.getEnv().currentSpec?.fail(error);
      return Promise.reject(error);
    }
  });
}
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
/**
 * Asserts that `promise` rejects. Like chai's `isRejected`, `filter` may be a
 * pattern for the error's message, text the message must contain, or the
 * class the error must be an instance of.
 */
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
    if (filter instanceof RegExp) {
      expect(error?.message).toMatch(filter);
    } else if (typeof filter === 'string') {
      expect(error?.message).toContain(filter);
    } else if (filter) {
      expect(error instanceof filter).toBe(true);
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
  const workingDirPath = lib_helpers.temp.mkdirSync('git-fixture-');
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
    const cachedPath = lib_helpers.temp.mkdirSync('git-fixture-cache-');
    const git = new lib_models_repositoryStates_state.GitShellOutStrategy(cachedPath);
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
/**
 * Runs `fn` with environment variables set (or, for `undefined`, unset),
 * restoring the previous values afterward. Git commands inherit them.
 */
async function withEnv(vars, fn) {
  const previous = {};
  for (const [key, value] of Object.entries(vars)) {
    previous[key] = process.env[key];
    if (value === undefined) delete process.env[key];else process.env[key] = value;
  }
  try {
    return await fn();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];else process.env[key] = value;
    }
  }
}
/**
 * Runs `fn` as though another user owned every repository, so Git refuses to
 * work in them unless they're listed in `safe.directory`. Git's global config
 * is redirected to a temporary file, so trusting a repository can't touch the
 * user's own; `fn` receives that file's path.
 *
 * System config is ignored too: some machines (CI images, for instance) set
 * `safe.directory = *` there, which would make every repository safe.
 */
function asUnsafeRepository(fn) {
  const globalConfigPath = path.join(lib_helpers.temp.mkdirSync('git-global-'), 'gitconfig');
  index.fs.writeFileSync(globalConfigPath, '');
  return withEnv({
    GIT_TEST_ASSUME_DIFFERENT_OWNER: '1',
    GIT_CONFIG_GLOBAL: globalConfigPath,
    GIT_CONFIG_NOSYSTEM: '1'
  }, () => fn(globalConfigPath));
}
/**
 * Sets `core.fsmonitor` in the repository at `workdirPath` to a script that
 * only creates a marker file in a temp directory, so that a spec can tell
 * whether Git ran it. (Git runs it on `status`; listing config doesn't.)
 */
async function plantFsmonitorHook(workdirPath) {
  const dir = lib_helpers.temp.mkdirSync('fsmonitor-hook-');
  const marker = path.join(dir, 'ran');
  const hookPath = path.join(dir, 'hook.sh');
  index.fs.writeFileSync(hookPath, `#!/bin/sh\ntouch "${marker}"\nexit 1\n`, {
    mode: 0o755
  });
  await new lib_models_repositoryStates_state.GitShellOutStrategy(workdirPath).exec(['config', 'core.fsmonitor', hookPath]);
  return {
    hookPath,
    hasRun: () => index.fs.existsSync(marker)
  };
}
async function sha(directory) {
  const git = new lib_models_repositoryStates_state.GitShellOutStrategy(directory);
  const head = await git.getHeadCommit();
  return head.sha;
}
/*
 * Initialize an empty repository at a temporary path.
 */
async function initRepository() {
  const workingDirPath = lib_helpers.temp.mkdirSync('git-fixture-');
  const git = new lib_models_repositoryStates_state.GitShellOutStrategy(workingDirPath);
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
  const baseGit = new lib_models_repositoryStates_state.GitShellOutStrategy(baseRepoPath);
  // create remote bare repo with all commits
  const remoteRepoPath = lib_helpers.temp.mkdirSync('git-remote-fixture-');
  const remoteGit = new lib_models_repositoryStates_state.GitShellOutStrategy(remoteRepoPath);
  await remoteGit.clone(baseRepoPath, {
    noLocal: true,
    bare: true
  });
  // create local repo with one fewer commit
  if (options.remoteAhead) {
    await baseGit.exec(['reset', 'HEAD~']);
  }
  const localRepoPath = lib_helpers.temp.mkdirSync('git-local-fixture-');
  const localGit = new lib_models_repositoryStates_state.GitShellOutStrategy(localRepoPath);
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
  const workingDirPath = lib_helpers.temp.mkdirSync('git-fixture-');
  const git = new lib_models_repositoryStates_state.GitShellOutStrategy(workingDirPath);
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
function includes(haystack, needle) {
  // `Array.from` would split a string into characters.
  if (typeof haystack === 'string') return haystack.includes(needle);
  return Array.from(haystack).includes(needle);
}
/**
 * Gives each spec in the enclosing `describe` up to `ms` milliseconds,
 * instead of Pulsar's default 5s, for its promise to settle. For specs that
 * run several real git operations.
 */
function useSpecTimeout(ms) {
  let env = () => jasmine.getEnv();
  let previous;
  // eslint-disable-next-line jasmine/no-global-setup
  beforeEach(() => {
    previous = env().defaultTimeoutInterval;
    env().defaultTimeoutInterval = ms;
  });
  // eslint-disable-next-line jasmine/no-global-setup
  afterEach(() => {
    env().defaultTimeoutInterval = previous;
  });
}
/**
 * Gives diff views (`MultiFilePatchView`) a real size for the specs in the
 * enclosing `describe`. Specs don't load the package's stylesheets, so
 * without this a diff's editor is 0×0; Pulsar draws it once and then skips
 * every update while it's invisible (e.g., new headers after the patch
 * changes). Render into a sized container, too.
 */
function sizeDiffViews() {
  let sheet;
  // eslint-disable-next-line jasmine/no-global-setup
  beforeEach(() => {
    sheet = atom.styles.addStyleSheet('.github-FilePatchView, .github-FilePatchView-container, .github-AtomTextEditor-container ' + '{ display: flex; flex: 1; flex-direction: column; min-width: 0; } ' + '.github-AtomTextEditor-container atom-text-editor { flex: 1; }', {
      sourcePath: 'github-solidjs-spec-diff-sizing'
    });
  });
  // eslint-disable-next-line jasmine/no-global-setup
  afterEach(() => sheet?.dispose());
}
/**
 * Runs `fn`'s expectations, prefixing `msg` to any that fail. Jasmine 1's
 * `expect` takes no message, so this edits the failures it records on the
 * current spec.
 */
function withMessage(msg, fn) {
  let spec = jasmine.getEnv().currentSpec;
  let results = spec?.results?.();
  if (!msg || !results) return fn();
  let before = results.getItems().length;
  try {
    fn();
  } finally {
    for (let item of results.getItems().slice(before)) {
      if (typeof item.passed === 'function' && !item.passed()) {
        item.message = `${msg}: ${item.message}`;
      }
    }
  }
}
const assert = {
  strictEqual(a, b, msg) {
    withMessage(msg, () => {
      expect(a).toBe(b);
    });
  },
  notStrictEqual(a, b, msg) {
    withMessage(msg, () => {
      expect(a).not.toBe(b);
    });
  },
  deepEqual(a, b, msg) {
    withMessage(msg, () => {
      // Jasmine's `toEqual` handles equivalency both shallowly and deeply, at
      // least for common data structures.
      expect(a).toEqual(b);
    });
  },
  notDeepEqual(a, b, msg) {
    withMessage(msg, () => {
      expect(a).not.toEqual(b);
    });
  },
  deepStrictEqual(a, b, msg) {
    withMessage(msg, () => {
      // TODO: Good enough?
      expect(a).toEqual(b);
    });
  },
  equal(a, b, msg) {
    withMessage(msg, () => {
      expect(a).toEqual(b);
    });
  },
  notEqual(a, b, msg) {
    withMessage(msg, () => {
      expect(a).not.toEqual(b);
    });
  },
  isTrue(condition, msg) {
    withMessage(msg, () => {
      expect(condition).toBe(true);
    });
  },
  isFalse(condition, msg) {
    withMessage(msg, () => {
      expect(condition).toBe(false);
    });
  },
  isNull(condition, msg) {
    withMessage(msg, () => {
      expect(condition).toBeNull();
    });
  },
  isUndefined(condition, msg) {
    withMessage(msg, () => {
      expect(condition).toBeUndefined();
    });
  },
  isNotOk(condition, msg) {
    withMessage(msg, () => {
      expect(condition).toBeFalsy();
    });
  },
  /** Chai's legacy `(actual, expected, message)` form. */
  fail(_actual, _expected, msg = 'assert.fail()') {
    throw new Error(msg);
  },
  /** Asserts that `haystack` has a member deeply equal to `needle`. */
  deepInclude(haystack, needle, msg) {
    withMessage(msg, () => {
      expect(Array.from(haystack)).toContain(needle);
    });
  },
  /**
   * Asserts that `haystack` has `needle` as a member (by `===`), or, for a
   * string, as a substring.
   */
  include(haystack, needle, msg) {
    withMessage(msg, () => {
      expect(includes(haystack, needle)).toBe(true);
    });
  },
  /** The opposite of `include`. */
  notInclude(haystack, needle, msg) {
    withMessage(msg, () => {
      expect(includes(haystack, needle)).toBe(false);
    });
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
    } catch (_err) {
      didThrow = true;
    } finally {
      expect(didThrow).toBe(false);
    }
  },
  isAbove(value, target, msg) {
    withMessage(msg, () => {
      expect(value).toBeGreaterThan(target);
    });
  },
  match(value, pattern, msg) {
    withMessage(msg, () => {
      expect(value).toMatch(pattern);
    });
  },
  sameMembers(a, b, msg) {
    withMessage(msg, () => {
      let setA = new Set(a),
        setB = new Set(b);
      assertEqualSets(setA, setB);
    });
  },
  /** Same elements, compared deeply, in any order. */
  sameDeepMembers(a, b, msg) {
    withMessage(msg, () => {
      expect(a.length).toBe(b.length);
      let unmatched = [...b];
      for (let item of a) {
        let index = unmatched.findIndex(other => deepEquals(item, other));
        expect(index).not.toBe(-1);
        if (index !== -1) unmatched.splice(index, 1);
      }
    });
  },
  isNotNull(value, msg) {
    withMessage(msg, () => {
      expect(value).not.toBeNull();
    });
  },
  notMatch(value, pattern, msg) {
    withMessage(msg, () => {
      expect(value).not.toMatch(pattern);
    });
  },
  isDefined(value, msg) {
    withMessage(msg, () => {
      expect(value).not.toBeUndefined();
    });
  },
  lengthOf(iterable, expectedLength, msg) {
    withMessage(msg, () => {
      expect(Array.from(iterable).length).toBe(expectedLength);
    });
  }
};
/** Jasmine's own deep equality, as used by `toEqual`. */
function deepEquals(a, b) {
  return jasmine.getEnv().equals_(a, b);
}
/**
 * Whether a spy was ever called with exactly these arguments (compared
 * deeply). Stands in for sinon's `spy.calledWith`.
 */
function calledWith(spy, ...args) {
  let calls = spy.argsForCall ?? [];
  return calls.some(callArgs => callArgs.length >= args.length && args.every((arg, i) => deepEquals(arg, callArgs[i])));
}
/** The path to a file under `spec/fixtures`. */
function getFixturePath(...parts) {
  return path.join(specFixturePath, ...parts);
}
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
  const subscriptions = new atom$1.CompositeDisposable(new atom$1.Disposable(async () => {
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
/** A region's kind, by the same names the original specs use. */
function regionKind(region) {
  if (region.isAddition()) return 'addition';
  if (region.isDeletion()) return 'deletion';
  if (region.isUnchanged()) return 'unchanged';
  if (region.isNoNewline()) return 'nonewline';
  return 'unknown';
}
class PatchBufferAssertions {
  constructor(patch, buffer) {
    this.patch = patch;
    this.buffer = buffer;
  }
  hunk(hunkIndex, {
    startRow,
    endRow,
    header,
    regions
  }) {
    let hunk = this.patch.getHunks()[hunkIndex];
    assert.isDefined(hunk);
    assert.strictEqual(hunk.getRange().start.row, startRow);
    assert.strictEqual(hunk.getRange().end.row, endRow);
    assert.strictEqual(hunk.getHeader(), header);
    assert.lengthOf(hunk.getRegions(), regions.length);
    for (let i = 0; i < regions.length; i++) {
      let region = hunk.getRegions()[i];
      let spec = regions[i];
      assert.strictEqual(regionKind(region), spec.kind);
      assert.strictEqual(region.toStringIn(this.buffer), spec.string);
      assert.deepEqual(region.getRange().serialize(), spec.range);
    }
  }
  hunks(...specs) {
    assert.lengthOf(this.patch.getHunks(), specs.length);
    for (let i = 0; i < specs.length; i++) {
      this.hunk(i, specs[i]);
    }
  }
}
function assertInPatch(patch, buffer) {
  return new PatchBufferAssertions(patch, buffer);
}
function assertInFilePatch(filePatch, buffer) {
  return assertInPatch(filePatch.getPatch(), buffer);
}
function assertMarkerRanges(markerLayer, ...expectedRanges) {
  let bufferLayer = 'bufferMarkerLayer' in markerLayer ? markerLayer.bufferMarkerLayer : markerLayer;
  let actualRanges = bufferLayer.getMarkers().map(m => m.getRange().serialize());
  assert.deepEqual(actualRanges, expectedRanges);
}
// `dedentJs` hands `dedent` already-cooked strings, so it mustn't unescape
// `\$` and friends a second time.
const dedentUntrimmed = dedent.dedent.withOptions({
  trimWhitespace: false,
  escapeSpecialCharacters: false
});
/**
 * `dedent` with the original package's `dedent-js` semantics, which its specs
 * were written against: only the first line break and the last one (with its
 * indentation) are removed, so a template ending in a blank line keeps one
 * final newline. Escapes like `\t` are also processed, as in `dedent-js`;
 * `dedent` reads the raw strings, so we hand it the cooked ones as `raw`.
 */
function dedentJs(strings, ...values) {
  let cooked = Array.from(strings);
  let template = Object.assign(cooked, {
    raw: cooked
  });
  return dedentUntrimmed(template, ...values).replace(/^\r?\n/, '').replace(/\r?\n[\t ]*$/, '');
}

exports.FAKE_USER = FAKE_USER;
exports.asUnsafeRepository = asUnsafeRepository;
exports.assert = assert;
exports.assertDeepPropertyVals = assertDeepPropertyVals;
exports.assertEqualSets = assertEqualSets;
exports.assertEqualSortedArraysByKey = assertEqualSortedArraysByKey;
exports.assertInFilePatch = assertInFilePatch;
exports.assertInPatch = assertInPatch;
exports.assertIsRejected = assertIsRejected;
exports.assertMarkerRanges = assertMarkerRanges;
exports.buildRepository = buildRepository;
exports.buildRepositoryWithPipeline = buildRepositoryWithPipeline;
exports.calledWith = calledWith;
exports.cloneRepository = cloneRepository;
exports.dedentJs = dedentJs;
exports.expectEvents = expectEvents;
exports.getFixturePath = getFixturePath;
exports.getHeadCommitOnRemote = getHeadCommitOnRemote;
exports.initRepository = initRepository;
exports.plantFsmonitorHook = plantFsmonitorHook;
exports.setUpLocalAndRemoteRepositories = setUpLocalAndRemoteRepositories;
exports.sha = sha;
exports.sizeDiffViews = sizeDiffViews;
exports.useSpecTimeout = useSpecTimeout;
exports.waitForCondition = waitForCondition;
exports.wireUpObserver = wireUpObserver;
exports.withEnv = withEnv;
