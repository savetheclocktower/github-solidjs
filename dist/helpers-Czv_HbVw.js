'use strict';

var atom = require('atom');
var lib_helpers = require('./helpers-BdDvv1e9.js');
var path = require('path');
var lib_actionPipeline = require('./lib/action-pipeline.js');
var lib_compositeGitStrategy = require('./git-shell-out-strategy-VobXdlln.js');
var lib_models_fileSystemChangeObserver = require('./lib/models/file-system-change-observer.js');
var lib_models_repository = require('./lib/models/repository.js');
var spec_utils = require('./spec/utils.js');

// Note: Middleware that catches errors should re-throw the errors so that they
// propogate and other middleware in the pipeline can be made aware of the
// errors. Ultimately, the views are responsible for catching the errors and
// handling them accordingly.
function manager({
  confirm,
  notifications,
  workspace
}) {
  let pipelineManager = new lib_actionPipeline.default({
    actionNames: ['PUSH', 'PULL', 'FETCH', 'COMMIT', 'CHECKOUT', 'ADDREMOTE']
  });
  // PUSH
  // ====
  let pushPipeline = pipelineManager.getPipeline(pipelineManager.actionKeys.PUSH);
  pushPipeline.addMiddleware('confirm-force-push',
  // @ts-ignore
  async (next, _repository, _branchName, options = {}) => {
    if (options.force) {
      let choice = confirm({
        message: 'Are you sure you want to force push?',
        detailedMessage: 'This operation could result in losing data on the remote.',
        buttons: ['Force Push', 'Cancel']
      });
      // @ts-ignore Fix the types
      if (choice !== 0) ; else {
        await next();
      }
    } else {
      await next();
    }
  });
  pushPipeline.addMiddleware('set-push-in-progress',
  // @ts-ignore
  async (next, repository) => {
    repository.getOperationStates().setPushInProgress(true);
    try {
      await next();
    } finally {
      repository.getOperationStates().setPushInProgress(false);
    }
  });
  // @ts-ignore
  pushPipeline.addMiddleware('failed-to-push-error', async next => {
    try {
      const result = await next();
      return result;
    } catch (error) {
      if (error instanceof lib_compositeGitStrategy.GitError) {
        if (/rejected[\s\S]*failed to push/.test(error.stdErr)) {
          notifications.addError('Push rejected', {
            description: 'The tip of your current branch is behind its remote counterpart.' + ' Try pulling before pushing.<br />To force push, hold `cmd` or `ctrl` while clicking.',
            dismissable: true
          });
        } else {
          notifications.addError('Unable to push', {
            detail: error.stdErr,
            dismissable: true
          });
        }
      }
      throw error;
    }
  });
  // PULL
  // ====
  const pullPipeline = pipelineManager.getPipeline(pipelineManager.actionKeys.PULL);
  pullPipeline.addMiddleware('set-pull-in-progress', async (next, repository) => {
    repository.getOperationStates().setPullInProgress(true);
    try {
      await next();
    } finally {
      repository.getOperationStates().setPullInProgress(false);
    }
  });
  pullPipeline.addMiddleware('failed-to-pull-error', async (next, repository) => {
    try {
      const result = await next();
      return result;
    } catch (error) {
      if (error instanceof lib_compositeGitStrategy.GitError) {
        repository.didPullError();
        if (/error: Your local changes to the following files would be overwritten by merge/.test(error.stdErr)) {
          const lines = error.stdErr.split('\n');
          const files = lines.slice(3, lines.length - 3).map(l => `\`${l.trim()}\``).join('\n');
          notifications.addError('Pull aborted', {
            description: 'Local changes to the following would be overwritten by merge:<br/>' + files + '<br/>Please commit your changes or stash them before you merge.',
            dismissable: true
          });
        } else if (/Automatic merge failed; fix conflicts and then commit the result./.test(error.stdOut)) {
          notifications.addWarning('Merge conflicts', {
            description: `Your local changes conflicted with changes made on the remote branch. Resolve the conflicts
              with the Git panel and commit to continue.`,
            dismissable: true
          });
        } else if (/fatal: Not possible to fast-forward, aborting./.test(error.stdErr)) {
          notifications.addWarning('Unmerged changes', {
            description: 'Your local branch has diverged from its remote counterpart.<br/>' + 'Merge or rebase your local work to continue.',
            dismissable: true
          });
        } else {
          notifications.addError('Unable to pull', {
            detail: error.stdErr,
            dismissable: true
          });
        }
      }
      throw error;
    }
  });
  // FETCH
  // =====
  const fetchPipeline = pipelineManager.getPipeline(pipelineManager.actionKeys.FETCH);
  fetchPipeline.addMiddleware('set-fetch-in-progress', async (next, repository) => {
    repository.getOperationStates().setFetchInProgress(true);
    try {
      await next();
    } finally {
      repository.getOperationStates().setFetchInProgress(false);
    }
  });
  fetchPipeline.addMiddleware('failed-to-fetch-error', async next => {
    try {
      const result = await next();
      return result;
    } catch (error) {
      if (error instanceof lib_compositeGitStrategy.GitError) {
        notifications.addError('Unable to fetch', {
          detail: error.stdErr,
          dismissable: true
        });
      }
      throw error;
    }
  });
  // CHECKOUT
  // ========
  const checkoutPipeline = pipelineManager.getPipeline(pipelineManager.actionKeys.CHECKOUT);
  checkoutPipeline.addMiddleware('set-checkout-in-progress', async (next, repository) => {
    repository.getOperationStates().setCheckoutInProgress(true);
    try {
      await next();
    } finally {
      repository.getOperationStates().setCheckoutInProgress(false);
    }
  });
  checkoutPipeline.addMiddleware('failed-to-checkout-error', async (next, _repository, branchName, options) => {
    try {
      const result = await next();
      return result;
    } catch (error) {
      if (error instanceof lib_compositeGitStrategy.GitError) {
        const message = options.createNew ? 'Cannot create branch' : 'Checkout aborted';
        let detail = undefined;
        let description = undefined;
        if (error.stdErr.match(/local changes.*would be overwritten/)) {
          const files = error.stdErr.split(/\r?\n/).filter(l => l.startsWith('\t')).map(l => `\`${l.trim()}\``).join('<br/>');
          description = 'Local changes to the following would be overwritten:<br/>' + files + '<br/>Please commit your changes or stash them.';
        } else if (error.stdErr.match(/branch.*already exists/)) {
          description = `\`${branchName}\` already exists. Choose another branch name.`;
        } else if (error.stdErr.match(/error: you need to resolve your current index first/)) {
          description = 'You must first resolve merge conflicts.';
        }
        if (description === undefined && detail === undefined) {
          detail = error.stdErr;
        }
        notifications.addError(message, {
          description,
          detail,
          dismissable: true
        });
      }
      throw error;
    }
  });
  // COMMIT
  // ======
  const commitPipeline = pipelineManager.getPipeline(pipelineManager.actionKeys.COMMIT);
  commitPipeline.addMiddleware('confirm-commit', async (next, repository) => {
    function confirmCommit() {
      const choice = confirm({
        message: 'One or more text editors for the commit message are unsaved.',
        detailedMessage: 'Do you want to commit and close all open commit message editors?',
        buttons: ['Commit', 'Cancel']
      });
      return choice === 0;
    }
    const commitMessageEditors = lib_helpers.getCommitMessageEditors(repository, workspace);
    if (commitMessageEditors.length > 0) {
      if (!commitMessageEditors.some(e => e.isModified()) || confirmCommit()) {
        await next();
        commitMessageEditors.forEach(editor => editor.destroy());
      }
    } else {
      await next();
    }
  });
  commitPipeline.addMiddleware('clean-up-disk-commit-msg', async (next, repository) => {
    await next();
    try {
      await lib_helpers.libExports.remove(lib_helpers.getCommitMessagePath(repository));
    } catch (error) {
      // do nothing
    }
  });
  commitPipeline.addMiddleware('set-commit-in-progress', async (next, repository) => {
    repository.getOperationStates().setCommitInProgress(true);
    try {
      await next();
    } finally {
      repository.getOperationStates().setCommitInProgress(false);
    }
  });
  commitPipeline.addMiddleware('failed-to-commit-error', async (next, repository) => {
    try {
      const result = await next();
      const template = await repository.fetchCommitMessageTemplate();
      repository.setCommitMessage(template || '');
      lib_helpers.destroyFilePatchPaneItems({
        onlyStaged: true
      }, workspace);
      return result;
    } catch (error) {
      if (error instanceof lib_compositeGitStrategy.GitError) {
        notifications.addError('Unable to commit', {
          detail: error.stdErr,
          dismissable: true
        });
      }
      throw error;
    }
  });
  // ADD REMOTE
  // ==========
  const addRemotePipeline = pipelineManager.getPipeline(pipelineManager.actionKeys.ADDREMOTE);
  addRemotePipeline.addMiddleware('failed-to-add-remote', async (next, _repository, remoteName) => {
    try {
      return await next();
    } catch (error) {
      if (error instanceof lib_compositeGitStrategy.GitError) {
        let detail = error.stdErr;
        if (error.stdErr.match(/^fatal: remote .* already exists\./)) {
          detail = `The repository already contains a remote named ${remoteName}.`;
        }
        notifications.addError('Cannot create remote', {
          detail,
          dismissable: true
        });
      }
      throw error;
    }
  });
  return pipelineManager;
}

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
  const workingDirPath = lib_helpers.temp.mkdirSync('git-fixture-');
  await lib_helpers.fs.copy(cachedClonedRepos[repoName], workingDirPath);
  return lib_helpers.fs.realpath(workingDirPath);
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
  const workingDirPath = lib_helpers.temp.mkdirSync('git-fixture-');
  const git = new lib_compositeGitStrategy.GitShellOutStrategy(workingDirPath);
  await git.exec(['init']);
  await git.exec(['config', '--local', 'user.email', FAKE_USER.email]);
  await git.exec(['config', '--local', 'user.name', FAKE_USER.name]);
  await git.exec(['config', '--local', 'core.autocrlf', 'false']);
  await git.exec(['config', '--local', 'commit.gpgsign', 'false']);
  return lib_helpers.fs.realpath(workingDirPath);
}
async function setUpLocalAndRemoteRepositories(repoName = 'multiple-commits', options = {}) {
  if (typeof repoName === 'object') {
    options = repoName;
    repoName = 'multiple-commits';
  }
  const baseRepoPath = await cloneRepository(repoName);
  const baseGit = new lib_compositeGitStrategy.GitShellOutStrategy(baseRepoPath);
  // create remote bare repo with all commits
  const remoteRepoPath = lib_helpers.temp.mkdirSync('git-remote-fixture-');
  const remoteGit = new lib_compositeGitStrategy.GitShellOutStrategy(remoteRepoPath);
  await remoteGit.clone(baseRepoPath, {
    noLocal: true,
    bare: true
  });
  // create local repo with one fewer commit
  if (options.remoteAhead) {
    await baseGit.exec(['reset', 'HEAD~']);
  }
  const localRepoPath = lib_helpers.temp.mkdirSync('git-local-fixture-');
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
  const workingDirPath = lib_helpers.temp.mkdirSync('git-fixture-');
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
  const pipelineManager = manager(options);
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
exports.manager = manager;
exports.setUpLocalAndRemoteRepositories = setUpLocalAndRemoteRepositories;
exports.sha = sha;
exports.waitForCondition = waitForCondition;
exports.wireUpObserver = wireUpObserver;
