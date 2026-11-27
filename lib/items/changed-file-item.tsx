import { TextEditor } from 'atom';
import * as path from 'path';

import { SerializedPaneItem } from '../atom/base-pane-item';
import URIPattern from '../atom/uri-pattern';

import MultiFilePatch from '../models/patch/multi-file-patch';

import { PACKAGE_NAME } from '../package-config';

import FilePatchPaneItem from './file-patch-pane-item';

export type StagingStatus = 'staged' | 'unstaged';

const URI_PATTERN = new URIPattern(
  'atomx-github-solidjs://file-patch/{relPath...}?workdir={workingDirectory}&stagingStatus={stagingStatus}'
);

function isStagingStatus(value: unknown): value is StagingStatus {
  return value === 'staged' || value === 'unstaged';
}

/**
 * A diff of one changed file in a working directory, either staged or
 * unstaged. Its view is `ChangedFileItemView`.
 */
export default class ChangedFileItem extends FilePatchPaneItem {
  static buildURI(
    relPath: string,
    workingDirectory: string,
    stagingStatus: string
  ) {
    return (
      'atomx-github-solidjs://file-patch/' +
      encodeURIComponent(relPath) +
      `?workdir=${encodeURIComponent(workingDirectory)}` +
      `&stagingStatus=${encodeURIComponent(stagingStatus)}`
    );
  }

  static matches(uri: string) {
    let match = URI_PATTERN.matches(uri);
    return match.ok() && isStagingStatus(match.getParams().stagingStatus);
  }

  readonly relPath: string;
  readonly workingDirectory: string;
  readonly stagingStatus: StagingStatus;

  private multiFilePatch: MultiFilePatch | null = null;

  constructor(uri: string) {
    super(uri);
    let match = URI_PATTERN.matches(uri);
    let { relPath, workingDirectory, stagingStatus } = match.getParams();
    if (!match.ok() || !isStagingStatus(stagingStatus)) {
      throw new Error(`Invalid ChangedFileItem URI: ${uri}`);
    }
    this.relPath = path.join(...[relPath].flat());
    this.workingDirectory = [workingDirectory].flat().join('');
    this.stagingStatus = stagingStatus;
  }

  // PULSAR PANE ITEM INTERFACE
  // ==========================

  getTitle() {
    let adjective = this.stagingStatus === 'staged' ? 'Staged' : 'Unstaged';
    return `${adjective} Changes: ${this.relPath}`;
  }

  copy() {
    return new ChangedFileItem(this.uri);
  }

  serialize(): SerializedPaneItem {
    return { deserializer: `${PACKAGE_NAME}:PaneItem`, uri: this.uri };
  }

  // FILE PATCH INFO
  // ===============

  isFilePatchItem() {
    return true;
  }

  getFilePath() {
    return this.relPath;
  }

  getWorkingDirectory() {
    return this.workingDirectory;
  }

  getStagingStatus() {
    return this.stagingStatus;
  }

  /**
   * Whether the diff has no changes left to show. `false` until the patch
   * has loaded.
   */
  isEmpty() {
    return this.multiFilePatch ? !this.multiFilePatch.anyPresent() : false;
  }

  /** Called by the view whenever a new version of the patch has loaded. */
  didLoadPatch(multiFilePatch: MultiFilePatch) {
    this.multiFilePatch = multiFilePatch;
    this.applyPendingDiffLine();
  }

  didEmbedTextEditor(editor: TextEditor) {
    super.didEmbedTextEditor(editor);
    this.applyPendingDiffLine();
  }

  // NAVIGATION
  // ==========

  private pendingDiffLine: number | null = null;

  /**
   * Puts the diff's cursor on the changed or context line nearest
   * `lineNumber` (1-based) of the file, once the diff has loaded and
   * rendered.
   */
  goToDiffLine(lineNumber: number) {
    this.pendingDiffLine = lineNumber;
    this.applyPendingDiffLine();
  }

  private applyPendingDiffLine() {
    let lineNumber = this.pendingDiffLine;
    let editor = this.getEmbeddedTextEditor();
    let multiFilePatch = this.multiFilePatch;
    if (lineNumber === null || !editor || !multiFilePatch) return;
    this.pendingDiffLine = null;

    let row = diffRowNearestLine(multiFilePatch, lineNumber);
    if (row === null) return;
    // Wait a frame, until the view has made its initial selection.
    requestAnimationFrame(() => editor.setCursorBufferPosition([row, 0]));
  }
}

/**
 * The buffer row of the diff whose line in the new version of the file is
 * nearest `lineNumber`, preferring the earlier row on a tie. Null if the diff
 * has no such rows (e.g., a deleted file).
 */
function diffRowNearestLine(multiFilePatch: MultiFilePatch, lineNumber: number) {
  let best: { row: number; distance: number } | null = null;
  for (let filePatch of multiFilePatch.getFilePatches()) {
    for (let hunk of filePatch.getHunks()) {
      for (let row of hunk.getBufferRows()) {
        let newLine = hunk.getNewRowAt(row);
        if (newLine === null) continue;
        let distance = Math.abs(newLine - lineNumber);
        if (!best || distance < best.distance) best = { row, distance };
      }
    }
  }
  return best?.row ?? null;
}
