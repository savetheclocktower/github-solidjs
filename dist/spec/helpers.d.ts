import { CompositeDisposable, NotificationManager, Workspace } from 'atom';
import { Confirm } from '../lib/app';
import FileSystemChangeObserver from '../lib/models/file-system-change-observer';
import Repository, { RepositoryConstructorOptions } from '../lib/models/repository';
export declare function assertDeepPropertyVals(actual: any, expected: any): void;
export declare function assertEqualSets<T = unknown>(a: Set<T>, b: Set<T>): void;
export declare function assertIsRejected(promise: Promise<unknown>, filter?: RegExp): Promise<void>;
export declare function assertEqualSortedArraysByKey<T extends Record<string, string | number>>(arr1: T[], arr2: T[], key: string): void;
export declare const FAKE_USER: {
    email: string;
    name: string;
};
export declare function cloneRepository(repoName?: string): Promise<string>;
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
export declare const assert: {
    strictEqual(a: any, b: any, _msg?: string): void;
    notStrictEqual(a: any, b: any, _msg?: string): void;
    deepEqual(a: any, b: any, _msg?: string): void;
    notDeepEqual(a: any, b: any, _msg?: string): void;
    deepStrictEqual(a: any, b: any, _msg?: string): void;
    equal(a: any, b: any, _msg?: string): void;
    notEqual(a: any, b: any, _msg?: string): void;
    isTrue(condition: unknown, _msg?: string): void;
    isFalse(condition: unknown, _msg?: string): void;
    isNull(condition: unknown, _msg?: string): void;
    isUndefined(condition: unknown, _msg?: string): void;
    isRejected(promise: Promise<unknown>, filter?: RegExp, _msg?: string): Promise<void>;
    throws(fn: () => unknown, filter?: RegExp): void;
    doesNotThrow(fn: () => unknown): void;
    isAbove(value: number, target: number, _msg?: string): void;
    match(value: string, pattern: RegExp, _msg?: string): void;
    sameMembers<T extends unknown>(a: Array<T>, b: Array<T>, _msg?: string): void;
    lengthOf(iterable: Iterable<unknown>, expectedLength: number, _msg?: string): void;
};
export declare function waitForCondition(condition: () => unknown, description?: string, timeoutMs?: number): Promise<void>;
export declare function wireUpObserver(fixtureName?: string, existingWorkdir?: string | null): Promise<{
    repository: Repository;
    observer: FileSystemChangeObserver;
    subscriptions: CompositeDisposable;
}>;
export declare function expectEvents(repository: Repository, ...suffixes: string[]): Promise<void>;
