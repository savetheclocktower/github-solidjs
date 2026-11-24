import { createSignal } from 'solid-js';

import BasePaneItem, { SerializedPaneItem } from '../atom/base-pane-item';
import URIPattern from '../atom/uri-pattern';

import { PACKAGE_NAME } from '../package-config';

const URI_PATTERN = new URIPattern(
  'atomx-github-solidjs://reviews/{host}/{owner}/{repo}/{number}?workdir={workdir}'
);

const param = (value: string | string[] | undefined) =>
  [value ?? ''].flat().join('');

/**
 * The review comments on a pull request. Its view is `ReviewsItemView`.
 */
export default class ReviewsItem extends BasePaneItem {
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
    number: string | number;
    workdir?: string | null;
  }) {
    return (
      'atomx-github-solidjs://reviews/' +
      encodeURIComponent(host) +
      '/' +
      encodeURIComponent(owner) +
      '/' +
      encodeURIComponent(repo) +
      '/' +
      encodeURIComponent(number) +
      '?workdir=' +
      encodeURIComponent(workdir || '')
    );
  }

  static matches(uri: string) {
    return URI_PATTERN.matches(uri).ok();
  }

  readonly host: string;
  readonly owner: string;
  readonly repo: string;
  readonly number: number;
  /** May be empty if the pull request isn't associated with a local repo. */
  readonly workdir: string;

  // The review thread to scroll to, if any. A signal so that the view can
  // react to `jumpToThread`.
  private threadIdSignal = createSignal<string | null>(null);

  constructor(uri: string) {
    super(uri);
    let match = URI_PATTERN.matches(uri);
    if (!match.ok()) {
      throw new Error(`Invalid ReviewsItem URI: ${uri}`);
    }
    let params = match.getParams();
    this.host = param(params.host);
    this.owner = param(params.owner);
    this.repo = param(params.repo);
    this.number = parseInt(param(params.number), 10);
    this.workdir = param(params.workdir);
  }

  // PULSAR PANE ITEM INTERFACE
  // ==========================

  getTitle() {
    return `Reviews #${this.number}`;
  }

  getDefaultLocation() {
    return 'right';
  }

  getPreferredWidth() {
    return 400;
  }

  copy() {
    return new ReviewsItem(this.uri);
  }

  serialize(): SerializedPaneItem {
    return { deserializer: `${PACKAGE_NAME}:PaneItem`, uri: this.uri };
  }

  getWorkingDirectory() {
    return this.workdir;
  }

  // NAVIGATION
  // ==========

  /** Scrolls the view to the given review thread. */
  jumpToThread(id: string) {
    let [threadId, setThreadId] = this.threadIdSignal;
    // Jumping to the same thread twice should still scroll, so clear first.
    if (threadId() === id) setThreadId(null);
    setThreadId(id);
  }

  /** For the view: the thread to scroll to, if any. */
  getInitialThreadId() {
    return this.threadIdSignal[0]();
  }
}
