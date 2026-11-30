import { TextEditor, Workspace } from 'atom';
import { Accessor, Ref } from 'solid-js';
import { GraphQLEnum } from './graphql/index';
import ChangedFileItem from './items/changed-file-item';
import { AbstractAuthor } from './models/author';
import Repository from './models/repository';
type ReactionContent = GraphQLEnum<'ReactionContent'>;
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
export declare const reactionTypeToEmoji: Record<ReactionContent, string>;
export declare function autobind(self: any, ...methods: string[]): void;
/**
 * The directory containing this package's `package.json` (and its `bin/`,
 * `worker/`, and so on).
 *
 * Found by walking up from this file, because the depth varies: the built
 * file lives in `dist/lib/`, but specs and type checks see `lib/`. (A fixed
 * `path.resolve(__dirname, '..')` pointed at `dist/` in the built package.)
 */
export declare function getPackageRoot(): string;
export declare function getAtomAppName(): string;
export declare function getAtomHelperPath(): string;
export declare function getDugitePath(): string;
export declare function getSharedModulePath(relPath: string): any;
export declare function isBinary(data: string): boolean;
/**
 * Takes an array of targets and returns a proxy. The proxy intercepts
 * property accessor calls and returns the value of that property on the
 * first object in `targets` where the target implements that property.
 */
export declare function firstImplementer<TDesiredType = unknown>(...targets: any[]): TDesiredType;
export declare function isValidWorkdir(dir: string): boolean;
export declare function getTempDir(options?: {
    symlinkOk?: boolean;
    dir?: string;
    prefix?: string;
}): Promise<string>;
export declare function fileExists(absoluteFilePath: string): Promise<boolean>;
export declare function isFileExecutable(absoluteFilePath: string): Promise<number>;
export declare function isFileSymlink(absoluteFilePath: string): Promise<boolean>;
export declare function shortenSha(sha: string): string;
/**
 * Apply any platform-specific munging to a path before presenting it as a
 * git environment variable or option.
 *
 * Convert a Windows-style "C:\foo\bar\baz" path to a "/c/foo/bar/baz" UNIX-y
 * path that the sh.exe used to execute git's credential helpers will
 * understand.
 */
export declare function normalizeGitHelperPath(inPath: string): string;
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
} | undefined, workspace: Workspace): ChangedFileItem[];
export declare function destroyFilePatchPaneItems({ onlyStaged }: {
    onlyStaged?: boolean;
} | undefined, workspace: Workspace): void;
export declare function destroyEmptyFilePatchPaneItems(workspace: Workspace): void;
export declare function extractCoAuthorsAndRawCommitMessage(commitMessage: string): {
    message: string;
    coAuthors: AbstractAuthor[];
};
export declare function equalSets<T>(left: Set<T>, right: Set<T>): boolean;
export declare function blankLabel(): string;
/**
 * Renders Markdown to HTML. The result is NOT sanitized: raw HTML in the
 * Markdown passes through. Insert it only via `sanitizeHTML`.
 */
export declare function renderMarkdown(md: string): string;
/**
 * Sanitizes untrusted HTML (GitHub's rendered HTML, or rendered Markdown) for
 * insertion into the DOM.
 *
 * Pulsar renders with Node integration and no context isolation, so script
 * execution here means code execution on the user's machine. GitHub
 * sanitizes the HTML it sends, but we don't rely on that alone.
 *
 * Returns a `DocumentFragment` rather than a string, so the sanitized tree is
 * exactly what gets inserted: serializing it and parsing it again (e.g. via
 * `innerHTML`) is what mutation XSS exploits.
 */
export declare function sanitizeHTML(html: string): DocumentFragment;
export declare function pluralize(count: number, singular: string, plural: string): string;
export declare function pluralizeWord(count: number, singular: string, plural: string): string;
export declare function titleize(str: string): string;
export type ErrorWithCode = Error & {
    code: string | number;
};
export declare function isErrorWithCode(item: unknown): item is ErrorWithCode;
export declare function isTextEditor(item: any): item is TextEditor;
/**
 * Deliver `value` to a ref prop. Only a function can receive it. For the `ref`
 * prop, Solid's compiler turns a parent's `ref={variable}` into one; any other
 * prop name must be given a function (see `RefCallback`).
 */
export declare function assignRef<T>(ref: Ref<T> | undefined, value: T): void;
/**
 * Combines several ref callbacks into one, for elements that need more than
 * one ref (e.g., a local variable and a `focusStop`).
 */
export declare function mergeRefs<T>(...refs: Array<((value: T) => void) | undefined>): (value: T) => void;
export declare function debounce<TReturnType, TParameters extends unknown[]>(fn: (...args: TParameters) => TReturnType, waitMs: number): (...args: Parameters<typeof fn>) => Promise<TReturnType>;
export declare function eventHasElementTarget(item: Event): item is Event & {
    target: EventTarget & HTMLElement;
};
export declare function eventHasTargetValue(item: Event): item is Event & {
    target: EventTarget & {
        value: string;
    };
};
export declare function last<T>(items: T[]): T | undefined;
export declare function isDisposable(item: any): item is Disposable;
export declare function narrow<A, B extends A>(accessor: Accessor<A>, guard: (v: A) => v is B): B | null;
export {};
