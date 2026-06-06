// Types for data structures emitted by the low-level `GitShellOutStrategy`.
// They consist of simple, JSON-serializable raw data that is used as backing
// data for models.
import { AbstractAuthor } from '../models/author';

export type SimpleAuthor = {
  name: string;
  email: string;
};

// Types that are (or can be coerced into) strings for usage as command-line
// arguments.
export type GitArg = string | boolean | null;

export type GitStagingStatus = 'staged' | 'unstaged';
export const GitStagingStatus = {
  is(value: any): value is GitStagingStatus {
    if (typeof value !== 'string') return false;
    return value === 'staged' || value === 'unstaged';
  }
};

export type GitStagingStatusCallback<T> = () => T;
export const GitStagingStatusCallback = {
  /** Tests whether a value is a  */
  is<T>(value: any): value is GitStagingStatusCallback<T> {
    return typeof value === 'function' && value.length === 0;
  }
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

// An "intermediate" type that is mostly raw output, but which hydrates
// committer information into `Author` instances.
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
