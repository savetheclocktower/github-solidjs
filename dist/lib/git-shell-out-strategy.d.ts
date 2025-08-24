import { ChildProcess } from 'child_process';
import { IGitResult } from 'dugite';
import AsyncQueue from './async-queue';
import Author, { AbstractAuthor } from './models/author';
import { MergeResult } from './models/discard-history';
import { RawStatusEntry, RawStatusParseResult, StatusName } from './models/repository-states/state';
import { Marker } from './views/git-timings-view';
import WorkerManager from './worker-manager';
export type SimpleHunk = {
    oldStartLine: number;
    oldLineCount: number;
    newStartLine: number;
    newLineCount: number;
    lines: string[];
    heading?: string;
};
export type SimpleDiff = {
    oldPath: string | null;
    newPath: string | null;
    oldMode: string | null;
    newMode: string | null;
    status: string;
    hunks: SimpleHunk[];
};
export type PlainAuthor = {
    name: string;
    email: string;
};
type Arg = string | boolean | null;
export type StagingStatus = 'staged' | 'unstaged';
type StagingStatusCallback<T> = () => T;
export declare function isStagingStatusCallback<T>(value: any): value is StagingStatusCallback<T>;
export type StagingCallbacks<T = unknown> = Record<StagingStatus, T | (() => T)>;
type GetBranchesRemote = {
    trackingRef?: string;
    remoteName?: string;
    remoteRef?: string;
};
type GetAuthorsResult = Record<string, string>;
type GetBranchesResult = {
    name: string;
    sha: string;
    head: boolean;
    upstream?: GetBranchesRemote;
    push?: GetBranchesRemote;
};
type BeforeRunEvent = {
    args: Arg[];
    opts: ExecuteGitCommandOptions;
};
export type GitShellOutStrategyOptions = {
    parallelism?: number;
    queue?: AsyncQueue;
    prompt?: (query: {
        prompt: unknown;
        includeUsername: boolean;
    }) => Promise<{
        username?: string;
        password: String;
    }>;
    workerManager?: WorkerManager;
};
type GitShellOutStrategyExecOptions = {
    stdin?: string | null;
    useGitPromptServer?: boolean;
    useGpgWrapper?: boolean;
    useGpgAtomPrompt?: boolean;
    writeOperation?: boolean;
    beforeRun?(event: BeforeRunEvent): Promise<BeforeRunEvent>;
};
type ExecuteGitCommandOptions = {
    env: typeof process.env;
    stdin: string;
    stdinEncoding: string;
    processCallback: (child: ChildProcess) => void;
};
export type RawCommit = {
    sha: string;
    author?: Author;
    authorDate?: number;
    messageSubject: string;
    messageBody: string;
    coAuthors?: AbstractAuthor[];
    unbornRef: boolean;
    patch?: SimpleDiff[];
};
/**
 * A shared error class with extra metadata defined.
 */
export declare class GitError extends Error {
    static is(error: any): error is GitError;
    name: string;
    stdErr: string;
    stdOut: string;
    command: string;
    code: number | string;
    path?: string;
    userMessage?: string;
    constructor(message: string, extra: {
        code?: number | string;
        stdErr?: string;
        stdOut?: string;
        command?: string;
    });
}
export declare class LargeRepoError extends Error {
    name: string;
    constructor(message?: string);
}
export default class GitShellOutStrategy {
    static defaultExecArgs: GitShellOutStrategyExecOptions;
    workingDir: string | null;
    commandQueue: AsyncQueue;
    workerManager?: WorkerManager;
    prompt?: (query: {
        prompt: unknown;
        includeUsername: boolean;
    }) => Promise<{
        username?: string;
        password: String;
    }>;
    constructor(workingDir: string | null, options?: GitShellOutStrategyOptions);
    /**
     * Provide an asynchronous callback to be used to request input from the user
     * for git operations.
     *
     * `prompt` must be a callable that accepts a query object `{prompt,
     * includeUsername}` and returns a Promise that either resolves with a result
     * object `{[username], password}` or rejects on cancellation.
     */
    setPromptCallback(prompt: (query: {
        prompt: unknown;
        includeUsername: boolean;
    }) => Promise<{
        username?: string;
        password: String;
    }>): void;
    /**
     * Execute a command and read the output using the embedded Git environment.
     */
    exec(args: Arg[], options?: GitShellOutStrategyExecOptions): Promise<string>;
    gpgExec(args: string[], options: GitShellOutStrategyExecOptions): Promise<string>;
    executeGitCommand(args: Arg[], options: ExecuteGitCommandOptions, marker?: Marker | null): {
        promise: Promise<IGitResult>;
        cancel: () => Promise<void>;
    };
    resolveDotGitDir(): Promise<string | null>;
    init(): Promise<string>;
    /**
     * Staging/Unstaging files and patches and committing
     */
    stageFiles(paths: string[]): Promise<string>;
    unstageFiles(paths: string[], commit?: string): Promise<string>;
    fetchCommitMessageTemplate(): Promise<string | null>;
    stageFileModeChange(fileName: string, newMode: string): Promise<string>;
    stageFileSymlinkChange(fileName: string): Promise<string>;
    applyPatch(patch: string, { index }?: {
        index?: boolean;
    }): Promise<string>;
    commit(rawMessage: string, { allowEmpty, amend, coAuthors, verbatim }?: {
        verbatim?: boolean;
        coAuthors?: AbstractAuthor[];
        amend?: boolean;
        allowEmpty?: boolean;
    }): Promise<string>;
    addCoAuthorsToMessage(message: string, coAuthors?: AbstractAuthor[]): string | Promise<string>;
    /**
     * File Status and Diffs
     */
    getStatusBundle(): Promise<RawStatusParseResult>;
    updateNativePathSepForEntries(entries: RawStatusEntry[]): void;
    diffFileStatus(options?: {
        staged?: boolean;
        target?: string;
    }): Promise<Record<string, StatusName>>;
    getUntrackedFiles(): Promise<string[]>;
    getDiffsForFilePath(filePath: string, { staged, baseCommit }?: {
        staged?: boolean;
        baseCommit?: string;
    }): Promise<SimpleDiff[]>;
    getStagedChangesPatch(): Promise<SimpleDiff[]>;
    /**
     * Miscellaneous getters
     */
    getCommit(ref: string): Promise<RawCommit>;
    getHeadCommit(): Promise<RawCommit>;
    getCommits(options?: {
        max?: number;
        ref?: string;
        includeUnborn?: boolean;
        includePatch?: boolean;
    }): Promise<RawCommit[]>;
    getAuthors(options?: {
        max?: number;
        ref?: string;
    }): Promise<GetAuthorsResult>;
    mergeTrailers(commitMessage: string, trailers: Array<{
        token: string;
        value: string;
    }>): Promise<string>;
    readFileFromIndex(filePath: string): Promise<string>;
    /**
     * Merge
     */
    merge(branchName: string): Promise<string>;
    isMerging(dotGitDir: string): Promise<boolean>;
    abortMerge(): Promise<string>;
    checkoutSide(side: string, paths: string[]): Promise<string> | Promise<void>;
    isRebasing(dotGitDir: string): Promise<boolean>;
    clone(remoteUrl: string, options?: {
        noLocal?: boolean;
        bare?: boolean;
        recursive?: boolean;
        sourceRemoteName?: string;
    }): Promise<string>;
    fetch(remoteName: string, branchName: string): Promise<string>;
    pull(remoteName: string, branchName: string, options?: {
        refSpec?: string;
        ffOnly?: boolean;
    }): Promise<string>;
    push(remoteName: string, branchName: string, options?: {
        refSpec?: string;
        ffOnly?: boolean;
        setUpstream?: boolean;
        force?: boolean;
    }): Promise<string>;
    /**
     * Undo Operations
     */
    reset(type: string, revision?: string): Promise<string>;
    deleteRef(ref: string): Promise<string>;
    /**
     * Branches
     */
    checkout(branchName: string, options?: {
        createNew?: boolean;
        startPoint?: string;
        track?: boolean;
    }): Promise<string>;
    getBranches(): Promise<GetBranchesResult[]>;
    getBranchesWithCommit(sha: string, options?: {
        showLocal?: boolean;
        showRemote?: boolean;
        pattern?: string;
    }): Promise<string[]>;
    checkoutFiles(paths: string[], revision?: string): Promise<string | null>;
    describeHead(): Promise<string>;
    getConfig(option: string | string[], { local }?: {
        local?: boolean;
    }): Promise<string | null>;
    setConfig(option: string, value: string, { replaceAll, global }?: {
        replaceAll?: boolean;
        global?: boolean;
    }): Promise<string>;
    unsetConfig(option: string): Promise<string>;
    getRemotes(): Promise<{
        name: string;
        url: string;
    }[]>;
    addRemote(name: string, url: string): Promise<string>;
    createBlob({ filePath, stdin }?: {
        filePath?: string;
        stdin?: string;
    }): Promise<string | null>;
    expandBlobToFile(absFilePath: string, sha: string): Promise<string>;
    getBlobContents(sha: string): Promise<string>;
    mergeFile(oursPath: string, commonBasePath: string, theirsPath: string, resultPath: string): Promise<MergeResult>;
    writeMergeConflictToIndex(filePath: string, commonBaseSha: string, oursSha: string, theirsSha: string): Promise<string>;
    getFileMode(filePath: string): Promise<string>;
    destroy(): void;
}
export {};
