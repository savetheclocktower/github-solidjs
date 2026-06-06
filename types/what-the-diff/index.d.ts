declare module 'what-the-diff' {
  // Merge conflict diff.

  /**
   * A "three-way" hunk of the sort seen when Git shows a diff of an unmerged
   * conflict.
   */
  export interface MergeHunk {
    ourStartLine: number;
    ourLineCount: number;
    baseStartLine: number;
    baseLineCount: number;
    theirStartLine: number;
    theirLineCount: number;
    heading: string;
    lines: string[];
  }

  /**
   * A diff representing an unmerged conflict.
   */
  export interface MergeConflictDiff {
    filePath: filePath;
    hunks?: MergeHunk[];
    binary: boolean;
    status: 'unmerged';
    oldPath: never;
    newPath: never;
    oldMode: never;
    newMode: never;
  }

  // Regular diff

  /**
   * A group of differing lines within a larger diff.
   *
   * Git uses various heuristics to determine how to divide a diff into hunks.
   */
  export interface Hunk {
    /** The "old" line number that marks the start of the hunk. */
    oldStartLine: number;
    /**
     * The number of lines that the hunk spans, using "old" line numbers as
     * reference.
     */
    oldLineCount: number;
    /** The "new" line number that marks the start of the hunk. */
    newStartLine: number;
    /**
     * The number of lines that the hunk spans, using "new" line numbers as
     * reference.
     */
    newLineCount: number;
    /**
     * The specific lines of a diff, presented in logical order.
     *
     * Lines that begin with `-` are subtractions — present in the "old" file
     * but not the "new" file. Lines that begin with `+` are additions —
     * present in the "new" file but not the "old" file. Lines that begin with
     * ` ` are unchanged and may occur in between other changed lines within
     * the hunk.
     */
    lines: string[];
    /**
     * A line of text describing the hunk.
     *
     * The purpose of a hunk heading is to give context to the change — for
     * instance, by showing the line of source code that defines the function
     * within which a hunk occurs.
     *
     * Git determines the hunk heading via language-specific pattern-matching;
     * the more common a language is, the more likely it is for Git to be
     * preconfigured to generate useful hunk headers for that language. You can
     * configure your own matchers for more esoteric languages, if need be.
     */
    heading?: string;
  }

  interface BaseDiff {
    oldPath: string | null;
    newPath: string | null;
    oldMode: string | null;
    newMode: string | null;
    status: string;
    hunks: Hunk[];
    binary: boolean;
  }

  type DiffFactory<O, N, S> = BaseDiff & {
    oldPath: O;
    oldMode: O;
    newPath: N;
    newMode: N;
    status: S;
  };

  type DeletedDiff = DiffFactory<string, null, 'deleted'>;
  type AddedDiff = DiffFactory<null, string, 'added'>;
  type ModifiedDiff = DiffFactory<string, string, 'modified'>;

  /**
   * A "regular" diff involving modification, addition, deletion, and/or file
   * mode changes.
   */
  export type RegularDiff = DeletedDiff | AddedDiff | ModifiedDiff;

  /**
   * A diff produced when a file is renamed or copied. Includes old and new
   * paths and a "similarity index." May include file modes.
   */
  export type SimilarityDiff = {
    oldPath: string;
    newPath: string;
    oldMode?: string;
    newMode?: string;
    hunks: Hunk[];
    /**
     * Git's estimation of this file's similarity to the file from which it was
     * judged to be copied or renamed. Expressed as an integer percentage
     * between `0` and `100`.
     *
     * The amount of similarity that must be present before Git considers a
     * file to be a rename/copy is configurable, but is set to 50% by default.
     */
    similarity: number;
    status: 'copied' | 'renamed';
  };

  export type DiffStatus =
    | 'deleted'
    | 'added'
    | 'modified'
    | 'copied'
    | 'renamed'
    | 'unmerged';

  export type Diff = MergeConflictDiff | SimilarityDiff | RegularDiff;

  export function parse(input: string | Buffer): Diff[];
}
