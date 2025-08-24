import {
  CompositeDisposable,
  Disposable,
  FilesystemChange,
  NotificationManager,
  Workspace
} from 'atom';
import fs from 'fs-extra';
import * as Grim from 'grim';
import path from 'path';
import temp from 'temp';

import getRepoPipelineManager from '../lib/get-repo-pipeline-manager';
import GitShellOutStrategy from '../lib/git-shell-out-strategy';
import FileSystemChangeObserver from '../lib/models/file-system-change-observer';
import Repository, {
  RepositoryConstructorOptions
} from '../lib/models/repository';

import { wait } from './utils';

afterEach(() => {
  // Don't let deprecations result in spec failures.
  Grim.clearDeprecations();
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

export function assertDeepPropertyVals(actual: any, expected: any) {
  function extractObjectSubset(actualValue: any, expectedValue: any) {
    if (actualValue !== Object(actualValue)) {
      return actualValue;
    }
    const actualSubsetArray: any = [];
    const actualSubset: Record<string, any> = {};
    let actualSubsetTarget = Array.isArray(actualValue)
      ? actualSubsetArray
      : actualSubset;
    for (const key of Object.keys(expectedValue)) {
      if (actualValue.hasOwnProperty(key)) {
        actualSubsetTarget[key] = extractObjectSubset(
          actualValue[key],
          expectedValue[key]
        );
      }
    }

    return actualSubsetTarget;
  }

  assert.deepEqual(extractObjectSubset(actual, expected), expected);
}

export function assertEqualSets<T = unknown>(a: Set<T>, b: Set<T>) {
  // 'Sets are a different size'
  expect(a.size).toBe(b.size);
  a.forEach((item) =>
    // 'Sets have different elements'
    expect(b.has(item)).toBe(true)
  );
}

export async function assertIsRejected(
  promise: Promise<unknown>,
  filter?: RegExp
) {
  let didThrow = false;
  let error: any = null;
  try {
    await promise;
  } catch (err: any) {
    error = err;
    didThrow = true;
  } finally {
    expect(didThrow).toBe(true);
    if (filter) {
      expect(error?.message).toMatch(filter);
    }
  }
}

export function assertEqualSortedArraysByKey<
  T extends Record<string, string | number>
>(arr1: T[], arr2: T[], key: string) {
  const sortFn = (a: T, b: T) => (a[key] < b[key] ? 1 : -1);
  expect(arr1.sort(sortFn)).toEqual(arr2.sort(sortFn));
}

// cloning a repo into a folder and then copying it
// for each subsequent request to clone makes cloning
// 2-3x faster on macOS and 5-10x faster on Windows
const cachedClonedRepos: Record<string, string> = {};
async function copyCachedRepo(repoName: string) {
  const workingDirPath = temp.mkdirSync('git-fixture-');
  await fs.copy(cachedClonedRepos[repoName], workingDirPath);
  return fs.realpath(workingDirPath);
}

export const FAKE_USER = {
  email: 'nope@nah.com',
  name: 'Someone'
};

let initialPath = __dirname;
while (path.basename(initialPath) !== 'dist') {
  initialPath = path.resolve(initialPath, '..');
}
let specFixturePath = path.resolve(initialPath, '..', 'spec', 'fixtures');

export async function cloneRepository(repoName = 'three-files') {
  if (!cachedClonedRepos[repoName]) {
    const cachedPath = temp.mkdirSync('git-fixture-cache-');
    const git = new GitShellOutStrategy(cachedPath);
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

export async function sha(directory: string) {
  const git = new GitShellOutStrategy(directory);
  const head = await git.getHeadCommit();
  return head.sha;
}

/*
 * Initialize an empty repository at a temporary path.
 */
export async function initRepository() {
  const workingDirPath = temp.mkdirSync('git-fixture-');
  const git = new GitShellOutStrategy(workingDirPath);
  await git.exec(['init']);
  await git.exec(['config', '--local', 'user.email', FAKE_USER.email]);
  await git.exec(['config', '--local', 'user.name', FAKE_USER.name]);
  await git.exec(['config', '--local', 'core.autocrlf', 'false']);
  await git.exec(['config', '--local', 'commit.gpgsign', 'false']);
  return fs.realpath(workingDirPath);
}

export async function setUpLocalAndRemoteRepositories(
  repoName: string = 'multiple-commits',
  options: { remoteAhead?: boolean } = {}
) {
  if (typeof repoName === 'object') {
    options = repoName;
    repoName = 'multiple-commits';
  }

  const baseRepoPath = await cloneRepository(repoName);
  const baseGit = new GitShellOutStrategy(baseRepoPath);

  // create remote bare repo with all commits
  const remoteRepoPath = temp.mkdirSync('git-remote-fixture-');
  const remoteGit = new GitShellOutStrategy(remoteRepoPath);
  await remoteGit.clone(baseRepoPath, { noLocal: true, bare: true });

  // create local repo with one fewer commit
  if (options.remoteAhead) {
    await baseGit.exec(['reset', 'HEAD~']);
  }
  const localRepoPath = temp.mkdirSync('git-local-fixture-');
  const localGit = new GitShellOutStrategy(localRepoPath);
  await localGit.clone(baseRepoPath, { noLocal: true });
  await localGit.exec(['remote', 'set-url', 'origin', remoteRepoPath]);
  await localGit.exec(['config', '--local', 'commit.gpgsign', 'false']);
  await localGit.exec(['config', '--local', 'user.email', FAKE_USER.email]);
  await localGit.exec(['config', '--local', 'user.name', FAKE_USER.name]);
  await localGit.exec(['config', '--local', 'pull.rebase', false]);
  return { baseRepoPath, remoteRepoPath, localRepoPath };
}

export async function getHeadCommitOnRemote(remotePath: string) {
  const workingDirPath = temp.mkdirSync('git-fixture-');
  const git = new GitShellOutStrategy(workingDirPath);
  await git.clone(remotePath, { noLocal: true });
  return git.getHeadCommit();
}

export async function buildRepository(
  workingDirPath: string,
  options: RepositoryConstructorOptions = {}
) {
  const repository = new Repository(workingDirPath, null, options);
  await repository.getLoadPromise();
  // eslint-disable-next-line jasmine/no-global-setup
  afterEach(async () => repository?.destroy());

  return repository;
}

export function buildRepositoryWithPipeline(
  workingDirPath: string,
  options: {
    confirm: () => number | boolean;
    notifications: NotificationManager;
    workspace: Workspace;
  }
) {
  const pipelineManager = getRepoPipelineManager(options);
  return buildRepository(workingDirPath, { pipelineManager });
}

export const assert = {
  strictEqual(a: any, b: any, _msg?: string) {
    expect(a).toBe(b);
  },
  notStrictEqual(a: any, b: any, _msg?: string) {
    expect(a).not.toBe(b);
  },
  deepEqual(a: any, b: any, _msg?: string) {
    // Jasmine's `toEqual` handles equivalency both shallowly and deeply, at
    // least for common data structures.
    expect(a).toEqual(b);
  },
  notDeepEqual(a: any, b: any, _msg?: string) {
    expect(a).not.toEqual(b);
  },
  deepStrictEqual(a: any, b: any, _msg?: string) {
    // TODO: Good enough?
    expect(a).toEqual(b);
  },
  equal(a: any, b: any, _msg?: string) {
    expect(a).toEqual(b);
  },
  notEqual(a: any, b: any, _msg?: string) {
    expect(a).not.toEqual(b);
  },
  isTrue(condition: unknown, _msg?: string) {
    expect(condition).toBe(true);
  },
  isFalse(condition: unknown, _msg?: string) {
    expect(condition).toBe(false);
  },
  isNull(condition: unknown, _msg?: string) {
    expect(condition).toBeNull();
  },
  isUndefined(condition: unknown, _msg?: string) {
    expect(condition).toBeUndefined();
  },
  isRejected(promise: Promise<unknown>, filter?: RegExp, _msg?: string) {
    return assertIsRejected(promise, filter);
  },
  throws(fn: () => unknown, filter?: RegExp) {
    let didThrow = false;
    let error: any = null;
    try {
      fn();
    } catch (err: any) {
      error = err;
      didThrow = true;
    } finally {
      expect(didThrow).toBe(true);
      if (filter) {
        expect(error?.message).toMatch(filter);
      }
    }
  },
  doesNotThrow(fn: () => unknown) {
    let didThrow = false;
    let error: any = null;
    try {
      fn();
    } catch (err: any) {
      error = err;
      didThrow = true;
    } finally {
      expect(didThrow).toBe(false);
    }
  },
  isAbove(value: number, target: number, _msg?: string) {
    expect(value).toBeGreaterThan(target);
  },
  match(value: string, pattern: RegExp, _msg?: string) {
    expect(value).toMatch(pattern);
  },
  sameMembers<T extends unknown>(a: Array<T>, b: Array<T>, _msg?: string) {
    let setA = new Set<T>(a),
      setB = new Set<T>(b);
    assertEqualSets(setA, setB);
  },
  lengthOf(iterable: Iterable<unknown>, expectedLength: number, _msg?: string) {
    expect(Array.from(iterable).length).toBe(expectedLength);
  }
};

export async function waitForCondition(
  condition: () => unknown,
  description = 'anonymous condition',
  timeoutMs = 5000
) {
  const startTime = Date.now();

  while (true) {
    await wait(100);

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
let observedEvents: FilesystemChange[];
let eventCallback: () => void;
let handledEvents = new WeakSet<FilesystemChange>();

export async function wireUpObserver(
  fixtureName = 'multi-commits-files',
  existingWorkdir: string | null = null
) {
  observedEvents = [];
  eventCallback = () => {};

  const workdir = existingWorkdir || (await cloneRepository(fixtureName));
  const repository = new Repository(workdir);
  await repository.getLoadPromise();

  const observer = new FileSystemChangeObserver(repository);

  const subscriptions = new CompositeDisposable(
    new Disposable(async () => {
      await observer.destroy();
      repository.destroy();
    })
  );

  subscriptions.add(
    observer.onDidChange((events) => {
      observedEvents.push(...events);
      eventCallback();
    })
  );

  return { repository, observer, subscriptions };
}

export function expectEvents(repository: Repository, ...suffixes: string[]) {
  const pending = new Set(suffixes);
  return new Promise<void>((resolve, _reject) => {
    eventCallback = () => {
      const matchingPaths = observedEvents.filter((event) => {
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
