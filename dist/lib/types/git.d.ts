import { AbstractAuthor } from '../models/author';
export type SimpleAuthor = {
    name: string;
    email: string;
};
export type GitArg = string | boolean | null;
export type GitStagingStatus = 'staged' | 'unstaged';
export declare const GitStagingStatus: {
    is(value: any): value is GitStagingStatus;
};
export type GitStagingStatusCallback<T> = () => T;
export declare const GitStagingStatusCallback: {
    /** Tests whether a value is a  */
    is<T>(value: any): value is GitStagingStatusCallback<T>;
};
export type GitGetBranchesRemote = {
    trackingRef?: string;
    remoteName?: string;
    remoteRef?: string;
};
export type GetAuthorsResult = Record<string, string>;
export type GetBranchesResult = {
    name: string;
    sha: string;
    head: boolean;
    upstream?: GitGetBranchesRemote;
    push?: GitGetBranchesRemote;
};
export type GitCommit = {
    sha: string;
    author?: AbstractAuthor;
    authorDate?: number;
    messageSubject: string;
    messageBody: string;
    coAuthors?: AbstractAuthor[];
    unbornRef: boolean;
    patch?: GitSimpleDiff[];
};
export type GitSimpleHunk = {
    oldStartLine: number;
    oldLineCount: number;
    newStartLine: number;
    newLineCount: number;
    lines: string[];
    heading?: string;
};
export type GitSimpleDiff = {
    oldPath: string | null;
    newPath: string | null;
    oldMode: string | null;
    newMode: string | null;
    status: string;
    hunks: GitSimpleHunk[];
};
