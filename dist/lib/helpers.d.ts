import { TextEditor, Workspace } from 'atom';
import { Ref } from 'solid-js';
import { AbstractPaneItem } from './atom/pane-item';
import { AbstractAuthor } from './models/author';
import Repository from './models/repository';
export declare class RefHolder {
    constructor();
}
export declare function wait(ms: number): Promise<unknown>;
export declare function EMPTY_FUNCTION(): void;
export declare const LINE_ENDING_REGEX: RegExp;
export declare const CO_AUTHOR_REGEX: RegExp;
export declare const PAGE_SIZE = 50;
export declare const PAGINATION_WAIT_TIME_MS = 100;
export declare const CHECK_SUITE_PAGE_SIZE = 10;
export declare const CHECK_RUN_PAGE_SIZE = 20;
export declare const NBSP_CHARACTER = "\u00A0";
export declare const GHOST_USER: {
    login: string;
    avatarUrl: string;
    url: string;
};
export declare const classNameForStatus: {
    added: string;
    deleted: string;
    modified: string;
    typechange: string;
    equivalent: string;
};
export declare function getClassNameForStatus(status: string): string;
export declare const reactionTypeToEmoji: {
    THUMBS_UP: string;
    THUMBS_DOWN: string;
    LAUGH: string;
    HOORAY: string;
    CONFUSED: string;
    HEART: string;
    ROCKET: string;
    EYES: string;
};
export declare function autobind(self: any, ...methods: string[]): void;
export declare function getPackageRoot(): string;
export declare function getAtomAppName(): string;
export declare function getAtomHelperPath(): string;
export declare function getDugitePath(): string;
export declare function getSharedModulePath(relPath: string): any;
export declare function isBinary(data: any): boolean;
/**
 * Takes an array of targets and returns a proxy. The proxy intercepts
 * property accessor calls and returns the value of that property on the
 * first object in `targets` where the target implements that property.
 */
export declare function firstImplementer<TDesiredType = unknown>(...targets: any[]): TDesiredType;
export declare function isValidWorkdir(dir: any): boolean;
export declare function getTempDir(options?: {
    symlinkOk?: boolean;
    dir?: string;
    prefix?: string;
}): Promise<string>;
export declare function fileExists(absoluteFilePath: any): Promise<boolean>;
export declare function isFileExecutable(absoluteFilePath: any): Promise<number>;
export declare function isFileSymlink(absoluteFilePath: any): Promise<boolean>;
export declare function shortenSha(sha: any): any;
/**
 * Apply any platform-specific munging to a path before presenting it as a
 * git environment variable or option.
 *
 * Convert a Windows-style "C:\foo\bar\baz" path to a "/c/foo/bar/baz" UNIX-y
 * path that the sh.exe used to execute git's credential helpers will
 * understand.
 */
export declare function normalizeGitHelperPath(inPath: any): any;
/**
 * On Windows, git commands report paths with / delimiters. Convert them to
 * \-delimited paths so that Atom unifromly treats paths with native path
 * separators.
 */
export declare function toNativePathSep(rawPath: string): string;
/**
 * Convert Windows paths back to /-delimited paths to be presented to git.
 */
export declare function toGitPathSep(rawPath: string | null | undefined): string;
export declare function filePathEndsWith(filePath: string, ...segments: string[]): boolean;
/**
 * Turns an array of things @kuychaco cannot eat
 * into a sentence containing things @kuychaco cannot eat
 *
 * ['toast'] => 'toast'
 * ['toast', 'eggs'] => 'toast and eggs'
 * ['toast', 'eggs', 'cheese'] => 'toast, eggs, and cheese'
 *
 * Oxford comma included because you're wrong, shut up.
 */
export declare function toSentence(array: string[]): string;
export declare function pushAtKey<K, V>(map: Map<K, V[]>, key: K, value: V): void;
export declare function getCommitMessagePath(repository: Repository): string;
export declare function getCommitMessageEditors(repository: Repository, workspace: Workspace): TextEditor[];
export declare function getFilePatchPaneItems({ onlyStaged, empty }: {
    onlyStaged?: boolean;
    empty?: boolean;
} | undefined, workspace: Workspace): AbstractPaneItem[];
export declare function destroyFilePatchPaneItems({ onlyStaged }: {
    onlyStaged?: boolean;
} | undefined, workspace: Workspace): void;
export declare function destroyEmptyFilePatchPaneItems(workspace: Workspace): void;
export declare function extractCoAuthorsAndRawCommitMessage(commitMessage: string): {
    message: string;
    coAuthors: AbstractAuthor[];
};
export declare function equalSets(left: any, right: any): boolean;
export declare function blankLabel(): string;
export declare function renderMarkdown(md: any): any;
export declare function pluralize(count: any, singular: any, plural: any): string;
export declare function pluralizeWord(count: any, singular: any, plural: any): any;
export declare function titleize(str: string): string;
export type ErrorWithCode = Error & {
    code: string | number;
};
export declare function isErrorWithCode(item: unknown): item is ErrorWithCode;
export declare function isTextEditor(item: any): item is TextEditor;
export declare function assignRef<T extends Exclude<unknown, Function>>(ref: Ref<T>, value: T): void;
export declare function debounce<TReturnType extends unknown, TParameters extends unknown[]>(fn: (...args: TParameters) => TReturnType, waitMs: number): (...args: Parameters<typeof fn>) => Promise<TReturnType>;
