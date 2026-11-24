import { SerializedPaneItem } from '../atom/base-pane-item';
import URIPattern from '../atom/uri-pattern';

import { PACKAGE_NAME } from '../package-config';

import FilePatchPaneItem from './file-patch-pane-item';

const URI_PATTERN = new URIPattern(
  'atomx-github-solidjs://commit-detail?workdir={workingDirectory}&sha={sha}'
);

/**
 * The details and diff of a single commit. Its view is
 * `CommitDetailItemView`.
 */
export default class CommitDetailItem extends FilePatchPaneItem {
  static buildURI(workingDirectory: string, sha: string) {
    return `atomx-github-solidjs://commit-detail?workdir=${encodeURIComponent(
      workingDirectory
    )}&sha=${encodeURIComponent(sha)}`;
  }

  static matches(uri: string) {
    return URI_PATTERN.matches(uri).ok();
  }

  readonly workingDirectory: string;
  readonly sha: string;

  constructor(uri: string) {
    super(uri);
    let match = URI_PATTERN.matches(uri);
    if (!match.ok()) {
      throw new Error(`Invalid CommitDetailItem URI: ${uri}`);
    }
    let { workingDirectory, sha } = match.getParams();
    this.workingDirectory = [workingDirectory].flat().join('');
    this.sha = [sha].flat().join('');
    this.element.classList.add('github-CommitDetail-root');
  }

  // PULSAR PANE ITEM INTERFACE
  // ==========================

  getTitle() {
    return `Commit: ${this.sha}`;
  }

  getIconName() {
    return 'git-commit';
  }

  copy() {
    return new CommitDetailItem(this.uri);
  }

  serialize(): SerializedPaneItem {
    return { deserializer: `${PACKAGE_NAME}:PaneItem`, uri: this.uri };
  }

  getWorkingDirectory() {
    return this.workingDirectory;
  }

  getSha() {
    return this.sha;
  }
}
