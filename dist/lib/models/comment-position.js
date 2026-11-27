'use strict';

var crypto = require('crypto');
var whatsMyLine = require('@pulsar-edit/whats-my-line');
var lib_models_patch_file = require('./patch/file.js');

const DEFAULT_TRANSLATION_FUNCTIONS = {
  diffPositionToFilePosition: whatsMyLine.diffPositionToFilePosition,
  translateLinesGivenDiff: whatsMyLine.translateLinesGivenDiff
};
const EMPTY = {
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
function translateFile(positions, filePatch, localDiffs, fns = DEFAULT_TRANSLATION_FUNCTIONS) {
  // A file that used to be in the pull request but no longer is.
  if (!filePatch) return EMPTY;
  // Too large to parse, so its positions can't be mapped.
  if (!filePatch.getRenderStatus().isVisible()) return {
    ...EMPTY,
    removed: true
  };
  const diffToFilePosition = fns.diffPositionToFilePosition(positions, filePatch.getRawContentPatch());
  const contentDiff = contentChangeDiff(localDiffs);
  if (!contentDiff) return {
    ...EMPTY,
    diffToFilePosition
  };
  const fileTranslations = fns.translateLinesGivenDiff([...diffToFilePosition.values()], contentDiff);
  const digest = crypto.createHash('sha256').update(JSON.stringify([...fileTranslations.entries()])).digest('hex');
  return {
    diffToFilePosition,
    fileTranslations,
    removed: false,
    digest
  };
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
function localLineForComment(comment, diffSide, translations, {
  applyLocalChanges
}) {
  // Step 1.
  let line;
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
function contentChangeDiff(diffs) {
  if (diffs.length <= 1) return diffs[0];
  if (diffs.length === 2) {
    const [first, second] = diffs;
    const firstIsSymlink = first.oldMode === lib_models_patch_file.default.modes.SYMLINK || first.newMode === lib_models_patch_file.default.modes.SYMLINK;
    return firstIsSymlink ? second : first;
  }
  // The original threw here; inside a memo that would take down the view.
  console.warn('Too many diffs for content change; ignoring local changes', diffs);
  return undefined;
}
/** Whether two bundles would place every comment identically. */
function sameTranslation(a, b) {
  if (a.removed !== b.removed || a.digest !== b.digest) return false;
  if (a.diffToFilePosition.size !== b.diffToFilePosition.size) return false;
  for (const [position, line] of a.diffToFilePosition) {
    if (b.diffToFilePosition.get(position) !== line) return false;
  }
  return true;
}

exports.DEFAULT_TRANSLATION_FUNCTIONS = DEFAULT_TRANSLATION_FUNCTIONS;
exports.localLineForComment = localLineForComment;
exports.sameTranslation = sameTranslation;
exports.translateFile = translateFile;
