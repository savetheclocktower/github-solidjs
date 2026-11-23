import type { Disposable, TextEditor } from 'atom';
import { createEffect, Match, on, Switch } from 'solid-js';

import { Endpoint } from '../models/endpoint';
import Repository from '../models/repository';

import MultiFilePatchController from '../controllers/multi-file-patch-controller';

import type { OpenFilesTabEvent } from '../items/issueish-detail-item';
import type { RefCallback } from '../utils/types';
import ErrorView from '../views/error-view';
import LoadingView from '../views/loading-view';
import type {
  ItemType,
  ReviewCommentThread
} from '../views/multi-file-patch-view';

import { usePullRequestPatch } from './pr-patch-container';

interface PullRequestChangedFilesContainerProps {
  // Which pull request
  owner: string;
  repo: string;
  number: number;
  endpoint: Endpoint;

  // The local repository, as opposed to the pull request's
  localRepository: Repository;
  workdirPath?: string;

  // Review comment threads
  reviewCommentsLoading: boolean;
  reviewCommentThreads: ReviewCommentThread[];

  /** True while the PR detail view refreshes; the diff refetches with it. */
  isRefreshing: boolean;

  // Item context
  itemType: ItemType;
  refEditor?: RefCallback<TextEditor>;
  destroy(): void;

  // For jumping to a file (e.g., from the Reviews pane)
  initChangedFilePath?: string;
  initChangedFilePosition?: number;
  onOpenFilesTab(callback: (event: OpenFilesTabEvent) => unknown): Disposable;
}

/** The PR detail view's "Files" tab: the pull request's diff. */
export default function PullRequestChangedFilesContainer(
  props: PullRequestChangedFilesContainerProps
) {
  const $patch = usePullRequestPatch(() => ({
    owner: props.owner,
    repo: props.repo,
    number: props.number,
    endpoint: props.endpoint
  }));

  // Refetch the diff when the PR detail view refreshes. An unchanged diff
  // comes back as a cheap 304 with the same `MultiFilePatch`, so the view
  // below isn't remounted.
  createEffect(
    on(
      () => props.isRefreshing,
      (refreshing) => {
        if (refreshing) void $patch.refetch();
      },
      { defer: true }
    )
  );

  // No render-status bridge needed: `MultiFilePatchView` reacts to "Load
  // Diff" and collapse/expand itself.
  return (
    <Switch>
      {/* `isPending`, not `isLoading`: also true while there's no token yet. */}
      <Match when={$patch.isPending}>
        <LoadingView />
      </Match>
      <Match when={$patch.isError}>
        <ErrorView
          descriptions={[$patch.error?.message ?? 'Unknown error']}
          retry={() => void $patch.refetch()}
        />
      </Match>
      <Match when={$patch.data}>
        {(multiFilePatch) => (
          <MultiFilePatchController
            {...props}
            multiFilePatch={multiFilePatch()}
            repository={props.localRepository}
          />
        )}
      </Match>
    </Switch>
  );
}
