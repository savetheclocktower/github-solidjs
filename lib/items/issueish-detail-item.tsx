import BasePaneItem, { SerializedPaneItem } from '../atom/base-pane-item';
import URIPattern from '../atom/uri-pattern';

import { PACKAGE_NAME } from '../package-config';

export type OpenFilesTabEvent = {
  changedFilePath: string;
  changedFilePosition: number;
};

export enum SubTab {
  OVERVIEW = 0,
  BUILD_STATUS = 1,
  COMMITS = 2,
  FILES = 3
}

const URI_PATTERN = new URIPattern(
  'atomx-github-solidjs://issueish/{host}/{owner}/{repo}/{issueishNumber}?workdir={workingDirectory}'
);

const param = (value: string | string[] | undefined) =>
  [value ?? ''].flat().join('');

/**
 * An issue or pull request on GitHub. Its view is `IssueishDetailItemView`.
 */
export default class IssueishDetailItem extends BasePaneItem {
  static buildURI({
    host,
    owner,
    repo,
    number,
    workdir
  }: {
    host: string;
    owner: string;
    repo: string;
    number: number;
    workdir?: string | null;
  }) {
    return (
      'atomx-github-solidjs://issueish/' +
      encodeURIComponent(host) +
      '/' +
      encodeURIComponent(owner) +
      '/' +
      encodeURIComponent(repo) +
      '/' +
      encodeURIComponent(number) +
      '?workdir=' +
      (workdir ? encodeURIComponent(workdir) : '')
    );
  }

  static matches(uri: string) {
    return URI_PATTERN.matches(uri).ok();
  }

  selectedTab: SubTab = SubTab.OVERVIEW;

  readonly host: string;
  readonly owner: string;
  readonly repo: string;
  readonly issueishNumber: number;
  /** May be empty if the issueish isn't associated with a local repo. */
  readonly workingDirectory: string;

  private title: string;

  constructor(uri: string, selectedTab?: SubTab) {
    super(uri);
    let match = URI_PATTERN.matches(uri);
    if (!match.ok()) {
      throw new Error(`Invalid IssueishDetailItem URI: ${uri}`);
    }
    let params = match.getParams();
    this.host = param(params.host);
    this.owner = param(params.owner);
    this.repo = param(params.repo);
    if (selectedTab && selectedTab in SubTab) this.selectedTab = selectedTab;
    this.issueishNumber = Number(param(params.issueishNumber));
    this.workingDirectory = param(params.workingDirectory);
    this.title = `${this.owner}/${this.repo}#${this.issueishNumber}`;
  }

  // PULSAR PANE ITEM INTERFACE
  // ==========================

  getTitle() {
    return this.title;
  }

  copy() {
    return new IssueishDetailItem(this.uri, this.selectedTab);
  }

  serialize(): SerializedPaneItem {
    return {
      deserializer: `${PACKAGE_NAME}:PaneItem`,
      uri: this.uri,
      selectedTab: this.selectedTab
    };
  }

  getWorkingDirectory() {
    return this.workingDirectory;
  }

  // NAVIGATION
  // ==========

  /**
   * Switches the view to its Files tab, scrolled to the given file and
   * position. Called by the Reviews pane.
   */
  openFilesTab(event: OpenFilesTabEvent) {
    this.emitter.emit('did-request-files-tab', event);
  }

  /** For the view, which owns the selected tab. */
  onDidRequestFilesTab(callback: (event: OpenFilesTabEvent) => unknown) {
    return this.emitter.on('did-request-files-tab', callback);
  }

  // REPORTED BY THE VIEW
  // ====================

  /** Called by the view once it knows the issueish's actual title. */
  setTitle(title: string) {
    if (title === this.title) return;
    this.title = title;
    this.didChangeTitle();
  }

  setSelectedTab(newTab: SubTab) {
    this.selectedTab = newTab;
  }
}
