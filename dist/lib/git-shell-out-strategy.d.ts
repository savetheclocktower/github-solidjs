import { ChildProcess } from 'child_process';
import { IGitResult } from 'dugite';
import { Diff } from 'what-the-diff';
import AsyncQueue from './async-queue';
import { type PromptCallback } from './git-prompt-server';
import Author, { AbstractAuthor } from './models/author';
import { CommandConfigEntry } from './models/command-config';
import { MergeResult } from './models/discard-history';
import { RawStatusEntry, StatusName } from './models/repository-states/state';
import type { ObjectFormat } from './object-format';
import { Marker } from './views/git-timings-view';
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
    binary: boolean;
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
    prompt?: PromptCallback;
};
type GitShellOutStrategyExecOptions = {
    stdin?: string | null;
    useGitPromptServer?: boolean;
    useGpgWrapper?: boolean;
    useGpgAtomPrompt?: boolean;
    writeOperation?: boolean;
    beforeRun?(event: BeforeRunEvent): Promise<BeforeRunEvent>;
    /**
     * Kills the git process when aborted. The `exec` promise then rejects with
     * the signal's `reason`.
     */
    signal?: AbortSignal;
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
    patch?: Diff[];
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
/**
 * If `stdErr` says Git refused to work in a repository because another user
 * owns it (and it isn't listed in `safe.directory`), returns that
 * repository's path as Git wrote it; otherwise `null`. Git 2.36 and later say
 * "detected dubious ownership"; 2.35.2 through 2.35.x said "unsafe
 * repository".
 */
export declare function unsafeRepositoryPath(stdErr: string): string | null;
export declare class LargeRepoError extends Error {
    name: string;
    constructor(message?: string);
}
export default class GitShellOutStrategy {
    static defaultExecArgs: GitShellOutStrategyExecOptions;
    workingDir: string | null;
    commandQueue: AsyncQueue;
    prompt?: PromptCallback;
    constructor(workingDir: string | null, options?: GitShellOutStrategyOptions);
    /**
     * Provide an asynchronous callback to be used to request input from the user
     * for git operations.
     *
     * `prompt` must be a callable that accepts a query object `{prompt,
     * includeUsername}` and returns a Promise that either resolves with a result
     * object `{[username], password}` or rejects on cancellation.
     */
    setPromptCallback(prompt: PromptCallback): void;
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
    /**
     * If Git refuses to work in this repository because another user owns it,
     * returns the repository's path as Git reports it (the form to add to
     * `safe.directory`); otherwise `null`. `resolveDotGitDir` can't tell us:
     * `--resolve-git-dir` skips Git's ownership check.
     */
    getUnsafeRepositoryPath(): Promise<string | null>;
    /**
     * The repository's own config settings (including files it includes) that
     * can make Git run a program; see `models/command-config`. Listing config
     * runs nothing, so this is safe in a repository that isn't trusted yet.
     */
    getCommandConfig(): Promise<CommandConfigEntry[]>;
    /**
     * Creates a repository in the working directory. Without `objectFormat`,
     * git chooses the hash algorithm as it would for a bare `git init`.
     */
    init({ objectFormat }?: {
        objectFormat?: ObjectFormat;
    }): Promise<string>;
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
    getStatusBundle(): Promise<import("@pulsar-edit/what-the-status").ParseResult>;
    updateNativePathSepForEntries(entries: RawStatusEntry[]): void;
    diffFileStatus(options?: {
        staged?: boolean;
        target?: string;
    }): Promise<Record<string, StatusName>>;
    getUntrackedFiles(): Promise<string[]>;
    getDiffsForFilePath(filePath: string, { staged, baseCommit }?: {
        staged?: boolean;
        baseCommit?: string;
    }): Promise<Diff[]>;
    getStagedChangesPatch(): Promise<Diff[]>;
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
    checkoutSide(side: string, paths: string[]): Promise<void> | Promise<string>;
    isRebasing(dotGitDir: string): Promise<boolean>;
    clone(remoteUrl: string, options?: {
        noLocal?: boolean;
        bare?: boolean;
        recursive?: boolean;
        sourceRemoteName?: string;
        signal?: AbortSignal;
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
    /**
     * The short name of the branch HEAD points to, or `null` if HEAD is
     * detached. Unlike `getBranches()`, this works on an unborn branch (e.g.,
     * in a freshly initialized repository with no commits yet).
     */
    getSymbolicHead(): Promise<string | null>;
    getConfig(option: string | string[], { local }?: {
        local?: boolean;
    }): Promise<string | null>;
    setConfig(option: string, value: string, { replaceAll, global, add }?: {
        replaceAll?: boolean;
        global?: boolean;
        /** Adds another value to a multi-valued key instead of replacing it. */
        add?: boolean;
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
    /**
     * Writes a file's conflict stages to the index. A missing SHA (e.g., for a
     * deleted side) leaves that stage out.
     */
    writeMergeConflictToIndex(filePath: string, commonBaseSha: string | null | undefined, oursSha: string | null | undefined, theirsSha: string | null | undefined): Promise<string>;
    getFileMode(filePath: string): Promise<string>;
    destroy(): void;
}
export {};
