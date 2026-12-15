import '../lib/solid-setup';
import { CompositeDisposable, DisplayMarkerLayer, MarkerLayer, NotificationManager, TextBuffer, Workspace } from 'atom';
import { Confirm } from '../lib/app';
import FileSystemChangeObserver from '../lib/models/file-system-change-observer';
import type FilePatch from '../lib/models/patch/file-patch';
import type Hunk from '../lib/models/patch/hunk';
import Repository, { RepositoryConstructorOptions } from '../lib/models/repository';
export declare function assertDeepPropertyVals(actual: any, expected: any): void;
export declare function assertEqualSets<T = unknown>(a: Set<T>, b: Set<T>): void;
/**
 * Asserts that `promise` rejects. Like chai's `isRejected`, `filter` may be a
 * pattern for the error's message, text the message must contain, or the
 * class the error must be an instance of.
 */
export declare function assertIsRejected(promise: Promise<unknown>, filter?: RegExp | string | (abstract new (...args: any[]) => unknown)): Promise<void>;
export declare function assertEqualSortedArraysByKey<T extends Record<string, string | number>>(arr1: T[], arr2: T[], key: string): void;
export declare const FAKE_USER: {
    email: string;
    name: string;
};
export declare function cloneRepository(repoName?: string): Promise<string>;
/**
 * Runs `fn` with environment variables set (or, for `undefined`, unset),
 * restoring the previous values afterward. Git commands inherit them.
 */
export declare function withEnv<T>(vars: Record<string, string | undefined>, fn: () => Promise<T>): Promise<T>;
/**
 * Runs `fn` as though another user owned every repository, so Git refuses to
 * work in them unless they're listed in `safe.directory`. Git's global config
 * is redirected to a temporary file, so trusting a repository can't touch the
 * user's own; `fn` receives that file's path.
 *
 * System config is ignored too: some machines (CI images, for instance) set
 * `safe.directory = *` there, which would make every repository safe.
 */
export declare function asUnsafeRepository<T>(fn: (globalConfigPath: string) => Promise<T>): Promise<T>;
/**
 * Sets `core.fsmonitor` in the repository at `workdirPath` to a script that
 * only creates a marker file in a temp directory, so that a spec can tell
 * whether Git ran it. (Git runs it on `status`; listing config doesn't.)
 */
export declare function plantFsmonitorHook(workdirPath: string): Promise<{
    hookPath: string;
    hasRun: () => boolean;
}>;
export declare function sha(directory: string): Promise<string>;
export declare function initRepository(): Promise<string>;
export declare function setUpLocalAndRemoteRepositories(repoName?: string, options?: {
    remoteAhead?: boolean;
}): Promise<{
    baseRepoPath: string;
    remoteRepoPath: string;
    localRepoPath: string;
}>;
export declare function getHeadCommitOnRemote(remotePath: string): Promise<import("../lib/git-shell-out-strategy").RawCommit>;
export declare function buildRepository(workingDirPath: string, options?: RepositoryConstructorOptions): Promise<Repository>;
export declare function buildRepositoryWithPipeline(workingDirPath: string, options: {
    confirm: Confirm;
    notifications: NotificationManager;
    workspace: Workspace;
}): Promise<Repository>;
/**
 * Gives each spec in the enclosing `describe` up to `ms` milliseconds,
 * instead of Pulsar's default 5s, for its promise to settle. For specs that
 * run several real git operations.
 */
export declare function useSpecTimeout(ms: number): void;
/**
 * Gives diff views (`MultiFilePatchView`) a real size for the specs in the
 * enclosing `describe`. Specs don't load the package's stylesheets, so
 * without this a diff's editor is 0×0; Pulsar draws it once and then skips
 * every update while it's invisible (e.g., new headers after the patch
 * changes). Render into a sized container, too.
 */
export declare function sizeDiffViews(): void;
export declare const assert: {
    strictEqual(a: any, b: any, msg?: string): void;
    notStrictEqual(a: any, b: any, msg?: string): void;
    deepEqual(a: any, b: any, msg?: string): void;
    notDeepEqual(a: any, b: any, msg?: string): void;
    deepStrictEqual(a: any, b: any, msg?: string): void;
    equal(a: any, b: any, msg?: string): void;
    notEqual(a: any, b: any, msg?: string): void;
    isTrue(condition: unknown, msg?: string): void;
    isFalse(condition: unknown, msg?: string): void;
    isNull(condition: unknown, msg?: string): void;
    isUndefined(condition: unknown, msg?: string): void;
    isNotOk(condition: unknown, msg?: string): void;
    /** Chai's legacy `(actual, expected, message)` form. */
    fail(_actual?: unknown, _expected?: unknown, msg?: string): never;
    /** Asserts that `haystack` has a member deeply equal to `needle`. */
    deepInclude<T>(haystack: Iterable<T>, needle: T, msg?: string): void;
    /**
     * Asserts that `haystack` has `needle` as a member (by `===`), or, for a
     * string, as a substring.
     */
    include<T>(haystack: Iterable<T> | string, needle: T | string, msg?: string): void;
    /** The opposite of `include`. */
    notInclude<T>(haystack: Iterable<T> | string, needle: T | string, msg?: string): void;
    isRejected(promise: Promise<unknown>, filter?: Parameters<typeof assertIsRejected>[1], _msg?: string): Promise<void>;
    throws(fn: () => unknown, filter?: RegExp): void;
    doesNotThrow(fn: () => unknown): void;
    isAbove(value: number, target: number, msg?: string): void;
    match(value: string, pattern: RegExp, msg?: string): void;
    sameMembers<T>(a: Array<T>, b: Array<T>, msg?: string): void;
    /** Same elements, compared deeply, in any order. */
    sameDeepMembers<T>(a: Array<T>, b: Array<T>, msg?: string): void;
    isNotNull(value: unknown, msg?: string): void;
    notMatch(value: string, pattern: RegExp, msg?: string): void;
    isDefined(value: unknown, msg?: string): void;
    lengthOf(iterable: Iterable<unknown>, expectedLength: number, msg?: string): void;
};
/**
 * Whether a spy was ever called with exactly these arguments (compared
 * deeply). Stands in for sinon's `spy.calledWith`.
 */
export declare function calledWith(spy: jasmine.Spy | Function, ...args: unknown[]): boolean;
/** The path to a file under `spec/fixtures`. */
export declare function getFixturePath(...parts: string[]): string;
export declare function waitForCondition(condition: () => unknown, description?: string, timeoutMs?: number): Promise<void>;
export declare function wireUpObserver(fixtureName?: string, existingWorkdir?: string | null): Promise<{
    repository: Repository;
    observer: FileSystemChangeObserver;
    subscriptions: CompositeDisposable;
}>;
export declare function expectEvents(repository: Repository, ...suffixes: string[]): Promise<void>;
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
declare class PatchBufferAssertions {
    private patch;
    private buffer;
    constructor(patch: {
        getHunks(): Hunk[];
    }, buffer: TextBuffer);
    hunk(hunkIndex: number, { startRow, endRow, header, regions }: HunkSpec): void;
    hunks(...specs: HunkSpec[]): void;
}
export declare function assertInPatch(patch: {
    getHunks(): Hunk[];
}, buffer: TextBuffer): PatchBufferAssertions;
export declare function assertInFilePatch(filePatch: FilePatch, buffer: TextBuffer): PatchBufferAssertions;
export declare function assertMarkerRanges(markerLayer: MarkerLayer | DisplayMarkerLayer, ...expectedRanges: unknown[]): void;
/**
 * `dedent` with the original package's `dedent-js` semantics, which its specs
 * were written against: only the first line break and the last one (with its
 * indentation) are removed, so a template ending in a blank line keeps one
 * final newline. Escapes like `\t` are also processed, as in `dedent-js`;
 * `dedent` reads the raw strings, so we hand it the cooked ones as `raw`.
 */
export declare function dedentJs(strings: TemplateStringsArray, ...values: unknown[]): string;
export {};
