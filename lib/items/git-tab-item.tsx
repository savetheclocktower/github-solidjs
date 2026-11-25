import { Disposable } from 'event-kit';

import BasePaneItem from '../atom/base-pane-item';

import { FocusableGroup } from '../focusable-group';
import { PACKAGE_NAME } from '../package-config';
import { COMMIT_EDITOR, COMMIT_PREVIEW_BUTTON } from '../views/commit-view';
import { RECENT_COMMIT } from '../views/recent-commits-view';
import { STAGING } from '../views/staging-view';

type StagingStatus = 'staged' | 'unstaged';

/** What the staging view exposes to its {@link GitTabItem}. */
export interface StagingViewHandle {
  /**
   * Selects the given file without opening its diff. Returns whether the
   * file was found.
   */
  quietlySelectItem(filePath: string, stagingStatus: StagingStatus): boolean;
}

/** The Git dock item. Its view is `GitTabItemView`. */
export default class GitTabItem extends BasePaneItem {
  static URI = 'atomx-github-solidjs://dock-item/git';

  static buildURI() {
    return GitTabItem.URI;
  }

  static matches(uri: string) {
    return uri === GitTabItem.URI;
  }

  /**
   * Keyboard focus moves among the staging view, commit view, and recent
   * commits list. Reaching either end does not wrap.
   */
  readonly focusGroup = new FocusableGroup({ wrap: false });

  private workingDirectory: string | null = null;
  private stagingView: StagingViewHandle | null = null;

  constructor(uri: string = GitTabItem.URI) {
    super(uri);
    this.element.classList.add('github-Git-root');
  }

  // PULSAR PANE ITEM INTERFACE
  // ==========================

  getTitle() {
    return 'Git';
  }

  getIconName() {
    return 'git-commit';
  }

  getDefaultLocation() {
    return 'right';
  }

  getPreferredWidth() {
    return 400;
  }

  serialize() {
    return { deserializer: `${PACKAGE_NAME}:GitDockItem`, uri: this.uri };
  }

  copy() {
    return new GitTabItem(this.uri);
  }

  focus() {
    return this.restoreFocus();
  }

  protected didFocusElement() {
    void this.restoreFocus();
  }

  // WORKING DIRECTORY
  // =================
  //
  // When this item is active, the package asks it which repository it's
  // showing (see `pathForPaneItem` in `app.tsx`). Only the view knows, so it
  // reports it here.

  getWorkingDirectory() {
    return this.workingDirectory;
  }

  setWorkingDirectory(workingDirectory: string | null) {
    this.workingDirectory = workingDirectory;
  }

  // FOCUS
  // =====
  //
  // Called by `RootController` (via `TabTracker`).

  restoreFocus() {
    return this.focusGroup.focus(
      this.focusGroup.lastFocusedId ?? STAGING,
      COMMIT_EDITOR
    );
  }

  focusAndSelectCommitPreviewButton() {
    return this.focusGroup.focus(COMMIT_PREVIEW_BUTTON);
  }

  focusAndSelectRecentCommit() {
    return this.focusGroup.focus(RECENT_COMMIT);
  }

  focusAndSelectStagingItem(filePath: string, stagingStatus: StagingStatus) {
    this.quietlySelectItem(filePath, stagingStatus);
    return this.focusGroup.focus(STAGING);
  }

  // STAGING VIEW
  // ============
  //
  // Some requests can only be answered by the staging view, so it registers
  // itself here while it's rendered.

  registerStagingView(handle: StagingViewHandle) {
    this.stagingView = handle;
    return new Disposable(() => {
      if (this.stagingView === handle) this.stagingView = null;
    });
  }

  /** Called by `RootController`. Does nothing if the view isn't rendered. */
  quietlySelectItem(filePath: string, stagingStatus: StagingStatus) {
    return (
      this.stagingView?.quietlySelectItem(filePath, stagingStatus) ?? false
    );
  }
}
