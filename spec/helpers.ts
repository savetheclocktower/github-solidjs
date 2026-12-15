// Configure Solid as the package's entry point does (`lib/index.tsx`).
import '../lib/solid-setup';

import { shell as remoteShell } from '@electron/remote';
import {
  CompositeDisposable,
  DisplayMarkerLayer,
  Disposable,
  FilesystemChange,
  MarkerLayer,
  NotificationManager,
  TextBuffer,
  Workspace
} from 'atom';
import dedent from 'dedent';
import { shell as electronShell } from 'electron';
import fs from 'fs-extra';
import * as Grim from 'grim';
import path from 'path';
import temp from 'temp';

import { Confirm } from '../lib/app';
import getRepoPipelineManager from '../lib/get-repo-pipeline-manager';
import GitShellOutStrategy from '../lib/git-shell-out-strategy';
import FileSystemChangeObserver from '../lib/models/file-system-change-observer';
import type FilePatch from '../lib/models/patch/file-patch';
import type Hunk from '../lib/models/patch/hunk';
import type { Region } from '../lib/models/patch/region';
import Repository, {
  RepositoryConstructorOptions
} from '../lib/models/repository';

import { wait } from './utils';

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
for (let [name, target] of [
  ['atom', atom],
  // Not in the `atom` type definitions.
  [
    'atom.applicationDelegate (a clicked link?)',
    (atom as any).applicationDelegate
  ],
  ["electron's shell", electronShell],
  ["@electron/remote's shell", remoteShell]
] as const) {
  Object.defineProperty(target, 'openExternal', {
    configurable: true,
    writable: true,
    value: (url: string) => {
      let error = new Error(
        `A spec tried to open ${url} through ${name}; spy on atom.openExternal instead.`
      );
      (jasmine.getEnv() as any).currentSpec?.fail(error);
      return Promise.reject(error);
    }
  });
}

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

/**
 * Asserts that `promise` rejects. Like chai's `isRejected`, `filter` may be a
 * pattern for the error's message, text the message must contain, or the
 * class the error must be an instance of.
 */
export async function assertIsRejected(
  promise: Promise<unknown>,
  filter?: RegExp | string | (abstract new (...args: any[]) => unknown)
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
    if (filter instanceof RegExp) {
      expect(error?.message).toMatch(filter);
    } else if (typeof filter === 'string') {
      expect(error?.message).toContain(filter);
    } else if (filter) {
      expect(error instanceof filter).toBe(true);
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

/**
 * Runs `fn` with environment variables set (or, for `undefined`, unset),
 * restoring the previous values afterward. Git commands inherit them.
 */
export async function withEnv<T>(
  vars: Record<string, string | undefined>,
  fn: () => Promise<T>
): Promise<T> {
  const previous: Record<string, string | undefined> = {};
  for (const [key, value] of Object.entries(vars)) {
    previous[key] = process.env[key];
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
  try {
    return await fn();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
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
export function asUnsafeRepository<T>(
  fn: (globalConfigPath: string) => Promise<T>
): Promise<T> {
  const globalConfigPath = path.join(
    temp.mkdirSync('git-global-'),
    'gitconfig'
  );
  fs.writeFileSync(globalConfigPath, '');
  return withEnv(
    {
      GIT_TEST_ASSUME_DIFFERENT_OWNER: '1',
      GIT_CONFIG_GLOBAL: globalConfigPath,
      GIT_CONFIG_NOSYSTEM: '1'
    },
    () => fn(globalConfigPath)
  );
}

/**
 * Sets `core.fsmonitor` in the repository at `workdirPath` to a script that
 * only creates a marker file in a temp directory, so that a spec can tell
 * whether Git ran it. (Git runs it on `status`; listing config doesn't.)
 */
export async function plantFsmonitorHook(workdirPath: string) {
  const dir = temp.mkdirSync('fsmonitor-hook-');
  const marker = path.join(dir, 'ran');
  const hookPath = path.join(dir, 'hook.sh');
  fs.writeFileSync(hookPath, `#!/bin/sh\ntouch "${marker}"\nexit 1\n`, {
    mode: 0o755
  });
  await new GitShellOutStrategy(workdirPath).exec([
    'config',
    'core.fsmonitor',
    hookPath
  ]);
  return { hookPath, hasRun: () => fs.existsSync(marker) };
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
    confirm: Confirm;
    notifications: NotificationManager;
    workspace: Workspace;
  }
) {
  const pipelineManager = getRepoPipelineManager(options);
  return buildRepository(workingDirPath, { pipelineManager });
}

function includes<T>(haystack: Iterable<T> | string, needle: T | string) {
  // `Array.from` would split a string into characters.
  if (typeof haystack === 'string') return haystack.includes(needle as string);
  return Array.from(haystack).includes(needle as T);
}

/**
 * Gives each spec in the enclosing `describe` up to `ms` milliseconds,
 * instead of Pulsar's default 5s, for its promise to settle. For specs that
 * run several real git operations.
 */
export function useSpecTimeout(ms: number) {
  let env = () =>
    jasmine.getEnv() as unknown as { defaultTimeoutInterval: number };
  let previous: number;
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
export function sizeDiffViews() {
  let sheet: { dispose(): void } | undefined;
  // eslint-disable-next-line jasmine/no-global-setup
  beforeEach(() => {
    sheet = atom.styles.addStyleSheet(
      '.github-FilePatchView, .github-FilePatchView-container, .github-AtomTextEditor-container ' +
        '{ display: flex; flex: 1; flex-direction: column; min-width: 0; } ' +
        '.github-AtomTextEditor-container atom-text-editor { flex: 1; }',
      { sourcePath: 'github-solidjs-spec-diff-sizing' }
    );
  });
  // eslint-disable-next-line jasmine/no-global-setup
  afterEach(() => sheet?.dispose());
}

/**
 * Runs `fn`'s expectations, prefixing `msg` to any that fail. Jasmine 1's
 * `expect` takes no message, so this edits the failures it records on the
 * current spec.
 */
function withMessage(msg: string | undefined, fn: () => void) {
  let spec = (jasmine.getEnv() as any).currentSpec;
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

export const assert = {
  strictEqual(a: any, b: any, msg?: string) {
    withMessage(msg, () => {
      expect(a).toBe(b);
    });
  },
  notStrictEqual(a: any, b: any, msg?: string) {
    withMessage(msg, () => {
      expect(a).not.toBe(b);
    });
  },
  deepEqual(a: any, b: any, msg?: string) {
    withMessage(msg, () => {
      // Jasmine's `toEqual` handles equivalency both shallowly and deeply, at
      // least for common data structures.
      expect(a).toEqual(b);
    });
  },
  notDeepEqual(a: any, b: any, msg?: string) {
    withMessage(msg, () => {
      expect(a).not.toEqual(b);
    });
  },
  deepStrictEqual(a: any, b: any, msg?: string) {
    withMessage(msg, () => {
      // TODO: Good enough?
      expect(a).toEqual(b);
    });
  },
  equal(a: any, b: any, msg?: string) {
    withMessage(msg, () => {
      expect(a).toEqual(b);
    });
  },
  notEqual(a: any, b: any, msg?: string) {
    withMessage(msg, () => {
      expect(a).not.toEqual(b);
    });
  },
  isTrue(condition: unknown, msg?: string) {
    withMessage(msg, () => {
      expect(condition).toBe(true);
    });
  },
  isFalse(condition: unknown, msg?: string) {
    withMessage(msg, () => {
      expect(condition).toBe(false);
    });
  },
  isNull(condition: unknown, msg?: string) {
    withMessage(msg, () => {
      expect(condition).toBeNull();
    });
  },
  isUndefined(condition: unknown, msg?: string) {
    withMessage(msg, () => {
      expect(condition).toBeUndefined();
    });
  },
  isNotOk(condition: unknown, msg?: string) {
    withMessage(msg, () => {
      expect(condition).toBeFalsy();
    });
  },
  /** Chai's legacy `(actual, expected, message)` form. */
  fail(_actual?: unknown, _expected?: unknown, msg = 'assert.fail()'): never {
    throw new Error(msg);
  },
  /** Asserts that `haystack` has a member deeply equal to `needle`. */
  deepInclude<T>(haystack: Iterable<T>, needle: T, msg?: string) {
    withMessage(msg, () => {
      expect(Array.from(haystack)).toContain(needle);
    });
  },
  /**
   * Asserts that `haystack` has `needle` as a member (by `===`), or, for a
   * string, as a substring.
   */
  include<T>(haystack: Iterable<T> | string, needle: T | string, msg?: string) {
    withMessage(msg, () => {
      expect(includes(haystack, needle)).toBe(true);
    });
  },
  /** The opposite of `include`. */
  notInclude<T>(
    haystack: Iterable<T> | string,
    needle: T | string,
    msg?: string
  ) {
    withMessage(msg, () => {
      expect(includes(haystack, needle)).toBe(false);
    });
  },
  isRejected(
    promise: Promise<unknown>,
    filter?: Parameters<typeof assertIsRejected>[1],
    _msg?: string
  ) {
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
    try {
      fn();
    } catch (_err: any) {
      didThrow = true;
    } finally {
      expect(didThrow).toBe(false);
    }
  },
  isAbove(value: number, target: number, msg?: string) {
    withMessage(msg, () => {
      expect(value).toBeGreaterThan(target);
    });
  },
  match(value: string, pattern: RegExp, msg?: string) {
    withMessage(msg, () => {
      expect(value).toMatch(pattern);
    });
  },
  sameMembers<T>(a: Array<T>, b: Array<T>, msg?: string) {
    withMessage(msg, () => {
      let setA = new Set<T>(a),
        setB = new Set<T>(b);
      assertEqualSets(setA, setB);
    });
  },
  /** Same elements, compared deeply, in any order. */
  sameDeepMembers<T>(a: Array<T>, b: Array<T>, msg?: string) {
    withMessage(msg, () => {
      expect(a.length).toBe(b.length);
      let unmatched = [...b];
      for (let item of a) {
        let index = unmatched.findIndex((other) => deepEquals(item, other));
        expect(index).not.toBe(-1);
        if (index !== -1) unmatched.splice(index, 1);
      }
    });
  },
  isNotNull(value: unknown, msg?: string) {
    withMessage(msg, () => {
      expect(value).not.toBeNull();
    });
  },
  notMatch(value: string, pattern: RegExp, msg?: string) {
    withMessage(msg, () => {
      expect(value).not.toMatch(pattern);
    });
  },
  isDefined(value: unknown, msg?: string) {
    withMessage(msg, () => {
      expect(value).not.toBeUndefined();
    });
  },
  lengthOf(iterable: Iterable<unknown>, expectedLength: number, msg?: string) {
    withMessage(msg, () => {
      expect(Array.from(iterable).length).toBe(expectedLength);
    });
  }
};

/** Jasmine's own deep equality, as used by `toEqual`. */
function deepEquals(a: unknown, b: unknown): boolean {
  return (jasmine.getEnv() as any).equals_(a, b);
}

/**
 * Whether a spy was ever called with exactly these arguments (compared
 * deeply). Stands in for sinon's `spy.calledWith`.
 */
export function calledWith(spy: jasmine.Spy | Function, ...args: unknown[]) {
  let calls: unknown[][] = (spy as jasmine.Spy).argsForCall ?? [];
  return calls.some(
    (callArgs) =>
      callArgs.length >= args.length &&
      args.every((arg, i) => deepEquals(arg, callArgs[i]))
  );
}

/** The path to a file under `spec/fixtures`. */
export function getFixturePath(...parts: string[]) {
  return path.join(specFixturePath, ...parts);
}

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

// Helpers for the patch model specs
// =================================

type RegionSpec = {
  kind: 'addition' | 'deletion' | 'unchanged' | 'nonewline';
  string: string;
  range: [[number, number], [number, number]];
};
type HunkSpec = {
  startRow: number;
  endRow: number;
  header: string;
  regions: RegionSpec[];
};

/** A region's kind, by the same names the original specs use. */
function regionKind(region: Region) {
  if (region.isAddition()) return 'addition';
  if (region.isDeletion()) return 'deletion';
  if (region.isUnchanged()) return 'unchanged';
  if (region.isNoNewline()) return 'nonewline';
  return 'unknown';
}

class PatchBufferAssertions {
  constructor(
    private patch: { getHunks(): Hunk[] },
    private buffer: TextBuffer
  ) {}

  hunk(hunkIndex: number, { startRow, endRow, header, regions }: HunkSpec) {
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

  hunks(...specs: HunkSpec[]) {
    assert.lengthOf(this.patch.getHunks(), specs.length);
    for (let i = 0; i < specs.length; i++) {
      this.hunk(i, specs[i]);
    }
  }
}

export function assertInPatch(
  patch: { getHunks(): Hunk[] },
  buffer: TextBuffer
) {
  return new PatchBufferAssertions(patch, buffer);
}

export function assertInFilePatch(filePatch: FilePatch, buffer: TextBuffer) {
  return assertInPatch(filePatch.getPatch(), buffer);
}

export function assertMarkerRanges(
  markerLayer: MarkerLayer | DisplayMarkerLayer,
  ...expectedRanges: unknown[]
) {
  let bufferLayer =
    'bufferMarkerLayer' in markerLayer
      ? markerLayer.bufferMarkerLayer
      : markerLayer;
  let actualRanges = (bufferLayer as MarkerLayer)
    .getMarkers()
    .map((m) => m.getRange().serialize());
  assert.deepEqual(actualRanges, expectedRanges);
}

// `dedentJs` hands `dedent` already-cooked strings, so it mustn't unescape
// `\$` and friends a second time.
const dedentUntrimmed = dedent.withOptions({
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
export function dedentJs(strings: TemplateStringsArray, ...values: unknown[]) {
  let cooked = Array.from(strings);
  let template = Object.assign(cooked, { raw: cooked });
  return dedentUntrimmed(template, ...values)
    .replace(/^\r?\n/, '')
    .replace(/\r?\n[\t ]*$/, '');
}
