import { Diff } from 'what-the-diff';
import { diffPositionToFilePosition, translateLinesGivenDiff } from '@pulsar-edit/whats-my-line';
import FilePatch from './patch/file-patch';
/** Where one file's review comments land. */
export interface CommentTranslationBundle {
    /** Diff position → line in the pull request's version of the file. */
    diffToFilePosition: Map<number, number>;
    /** Line in the PR's version → line in the local file; null if no local changes. */
    fileTranslations: Map<number, {
        newPosition: number;
    }> | null;
    /** The file's patch was too large to load, so no comment can be placed. */
    removed: boolean;
    /** A hash of `fileTranslations`: equal digests mean equal translations. */
    digest: string | null;
}
/** Comment translations for each file, keyed by native relative path. */
export type CommentTranslations = Map<string, CommentTranslationBundle>;
/** The `whats-my-line` functions, injectable for tests. */
export interface TranslationFunctions {
    diffPositionToFilePosition: typeof diffPositionToFilePosition;
    translateLinesGivenDiff: typeof translateLinesGivenDiff;
}
export declare const DEFAULT_TRANSLATION_FUNCTIONS: TranslationFunctions;
/**
 * Computes one file's translations: from the pull request's diff positions to
 * lines on its head, then (if the file has local changes) to local lines.
 *
 * @param positions The diff positions of the file's root comments.
 * @param filePatch The file's patch in the pull request, if it's still in it.
 * @param localDiffs The diffs from the PR's head to the local file.
 */
export declare function translateFile(positions: Set<number>, filePatch: FilePatch | undefined, localDiffs: Diff[], fns?: TranslationFunctions): CommentTranslationBundle;
interface ReviewCommentPosition {
    position: number | null;
    line: number | null;
}
/**
 * Where a review comment belongs in the local copy of its file (1-based), or
 * null if it can't be placed: it's outdated, its position is unknown, or its
 * line was deleted locally.
 *
 * Two steps:
 *
 * 1. Its line in the pull request's version of the file. GitHub reports this
 *    as `line` for comments on the new side of the diff (`RIGHT`). Comments
 *    on deleted lines (`LEFT`) report a line in the *old* version, so those
 *    use the diff-position mapping, which places them next to the deletion.
 * 2. With `applyLocalChanges`, shift that line by the user's local edits,
 *    which GitHub can't know about. Pass true only when the pull request is
 *    checked out; otherwise the local file isn't that version.
 */
export declare function localLineForComment(comment: ReviewCommentPosition, diffSide: 'LEFT' | 'RIGHT', translations: CommentTranslationBundle | undefined, { applyLocalChanges }: {
    applyLocalChanges: boolean;
}): number | null;
/** Whether two bundles would place every comment identically. */
export declare function sameTranslation(a: CommentTranslationBundle, b: CommentTranslationBundle): boolean;
export {};
