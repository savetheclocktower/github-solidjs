import { createHash } from 'crypto';
import { Diff } from 'what-the-diff';
import {
  diffPositionToFilePosition,
  translateLinesGivenDiff
} from '@pulsar-edit/whats-my-line';

import File from './patch/file';
import FilePatch from './patch/file-patch';

/** Where one file's review comments land. */
export interface CommentTranslationBundle {
  /** Diff position → line in the pull request's version of the file. */
  diffToFilePosition: Map<number, number>;
  /** Line in the PR's version → line in the local file; null if no local changes. */
  fileTranslations: Map<number, { newPosition: number }> | null;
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

export const DEFAULT_TRANSLATION_FUNCTIONS: TranslationFunctions = {
  diffPositionToFilePosition,
  translateLinesGivenDiff
};

const EMPTY: CommentTranslationBundle = {
  diffToFilePosition: new Map(),
  fileTranslations: null,
  removed: false,
  digest: null
};

/**
 * Computes one file's translations: from the pull request's diff positions to
 * lines on its head, then (if the file has local changes) to local lines.
 *
 * @param positions The diff positions of the file's root comments.
 * @param filePatch The file's patch in the pull request, if it's still in it.
 * @param localDiffs The diffs from the PR's head to the local file.
 */
export function translateFile(
  positions: Set<number>,
  filePatch: FilePatch | undefined,
  localDiffs: Diff[],
  fns: TranslationFunctions = DEFAULT_TRANSLATION_FUNCTIONS
): CommentTranslationBundle {
  // A file that used to be in the pull request but no longer is.
  if (!filePatch) return EMPTY;

  // Too large to parse, so its positions can't be mapped.
  if (!filePatch.getRenderStatus().isVisible())
    return { ...EMPTY, removed: true };

  const diffToFilePosition = fns.diffPositionToFilePosition(
    positions,
    filePatch.getRawContentPatch()
  );

  const contentDiff = contentChangeDiff(localDiffs);
  if (!contentDiff) return { ...EMPTY, diffToFilePosition };

  const fileTranslations = fns.translateLinesGivenDiff(
    [...diffToFilePosition.values()],
    contentDiff
  );
  const digest = createHash('sha256')
    .update(JSON.stringify([...fileTranslations.entries()]))
    .digest('hex');

  return { diffToFilePosition, fileTranslations, removed: false, digest };
}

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
export function localLineForComment(
  comment: ReviewCommentPosition,
  diffSide: 'LEFT' | 'RIGHT',
  translations: CommentTranslationBundle | undefined,
  { applyLocalChanges }: { applyLocalChanges: boolean }
): number | null {
  // Step 1.
  let line: number | null;
  if (diffSide === 'RIGHT' && comment.line !== null) {
    line = comment.line;
  } else if (comment.position !== null) {
    line = translations?.diffToFilePosition.get(comment.position) ?? null;
  } else {
    line = null;
  }
  if (line === null) return null;

  // Step 2.
  if (!applyLocalChanges || !translations?.fileTranslations) return line;
  return translations.fileTranslations.get(line)?.newPosition ?? null;
}

/**
 * The diff that changes the file's content: a symlink change can add a second
 * diff alongside it.
 */
function contentChangeDiff(diffs: Diff[]): Diff | undefined {
  if (diffs.length <= 1) return diffs[0];
  if (diffs.length === 2) {
    const [first, second] = diffs;
    const firstIsSymlink =
      first.oldMode === File.modes.SYMLINK ||
      first.newMode === File.modes.SYMLINK;
    return firstIsSymlink ? second : first;
  }
  // The original threw here; inside a memo that would take down the view.
  console.warn(
    'Too many diffs for content change; ignoring local changes',
    diffs
  );
  return undefined;
}

/** Whether two bundles would place every comment identically. */
export function sameTranslation(
  a: CommentTranslationBundle,
  b: CommentTranslationBundle
): boolean {
  if (a.removed !== b.removed || a.digest !== b.digest) return false;
  if (a.diffToFilePosition.size !== b.diffToFilePosition.size) return false;
  for (const [position, line] of a.diffToFilePosition) {
    if (b.diffToFilePosition.get(position) !== line) return false;
  }
  return true;
}
