import { SerializedPaneItem } from '../atom/base-pane-item';
import URIPattern from '../atom/uri-pattern';

import { PACKAGE_NAME } from '../package-config';

import FilePatchPaneItem from './file-patch-pane-item';

const URI_PATTERN = new URIPattern(
  'atomx-github-solidjs://commit-preview?workdir={workingDirectory}'
);

/**
 * A diff of all staged changes in a working directory — i.e., what would be
 * committed. Its view is `CommitPreviewItemView`.
 */
export default class CommitPreviewItem extends FilePatchPaneItem {
  static buildURI(workingDirectory: string | null | undefined) {
    return `atomx-github-solidjs://commit-preview?workdir=${encodeURIComponent(
      workingDirectory ?? ''
    )}`;
  }

  static matches(uri: string) {
    return URI_PATTERN.matches(uri).ok();
  }

  readonly workingDirectory: string;

  constructor(uri: string) {
    super(uri);
    let match = URI_PATTERN.matches(uri);
    if (!match.ok()) {
      throw new Error(`Invalid CommitPreviewItem URI: ${uri}`);
    }
    this.workingDirectory = [match.getParams().workingDirectory]
      .flat()
      .join('');
    this.element.classList.add('github-CommitPreview-root');
  }

  // PULSAR PANE ITEM INTERFACE
  // ==========================

  getTitle() {
    return 'Staged Changes';
  }

  getIconName() {
    return 'tasklist';
  }

  copy() {
    return new CommitPreviewItem(this.uri);
  }

  serialize(): SerializedPaneItem {
    return { deserializer: `${PACKAGE_NAME}:PaneItem`, uri: this.uri };
  }

  getWorkingDirectory() {
    return this.workingDirectory;
  }
}
