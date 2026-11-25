import BasePaneItem from '../atom/base-pane-item';

import { PACKAGE_NAME } from '../package-config';

/** The GitHub dock item. Its view is `GithubTabItemView`. */
export default class GithubTabItem extends BasePaneItem {
  static URI = 'atomx-github-solidjs://dock-item/github';

  static buildURI() {
    return GithubTabItem.URI;
  }

  static matches(uri: string) {
    return uri === GithubTabItem.URI;
  }

  private workingDirectory: string | null = null;

  constructor(uri: string = GithubTabItem.URI) {
    super(uri);
    this.element.classList.add('github-GitHub-root');
  }

  // PULSAR PANE ITEM INTERFACE
  // ==========================

  getTitle() {
    return 'GitHub';
  }

  getIconName() {
    return 'octoface';
  }

  getDefaultLocation() {
    return 'right';
  }

  getPreferredWidth() {
    return 400;
  }

  serialize() {
    return { deserializer: `${PACKAGE_NAME}:GithubDockItem`, uri: this.uri };
  }

  copy() {
    return new GithubTabItem(this.uri);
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

  /**
   * Called by `RootController` (via `TabTracker`). The original package did
   * nothing here, either.
   */
  restoreFocus() {}
}
