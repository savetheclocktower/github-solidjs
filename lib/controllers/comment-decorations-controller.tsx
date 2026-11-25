import { CompositeDisposable } from 'atom';
import path from 'path';
import { createMemo, For, Show } from 'solid-js';

import Commands, { Command } from '../atom/commands';
import Gutter from '../atom/gutter';
import { useAtom } from '../atom-environment';

import type { CommentTranslations } from '../models/comment-position';
import { Endpoint } from '../models/endpoint';
import { isCheckedOutPullRequest } from '../models/pull-request-checkout';

import type {
  AssociatedPullRequest,
  CommentDecorationsContainerData
} from '../containers/comment-decorations-container';

import type { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { pushAtKey, toNativePathSep } from '../helpers';
import { useModelValue } from '../hooks/use-model-value';
import ReviewsItem from '../items/reviews-item';
import { commandName, COMMENT_ICON_GUTTER } from '../package-config';

import EditorCommentDecorationsController from './editor-comment-decorations-controller';

export interface CommentDecorationsControllerProps {
  endpoint: Endpoint;
  /** The pull request's base repository. */
  owner: string;
  repo: string;
  pullRequest: AssociatedPullRequest;
  repoData: CommentDecorationsContainerData;
  commentThreads: RCAGroupedCommentsByThread;
  commentTranslations: CommentTranslations;
}

/** One thread, as the per-editor controller needs it. */
export interface EditorThread {
  threadID: string;
  rootCommentID: string;
  rootComment: { position: number | null; line: number | null };
  diffSide: 'LEFT' | 'RIGHT';
  /** Key into `commentTranslations`. */
  nativeRelPath: string;
}

export default function CommentDecorationsController(
  props: CommentDecorationsControllerProps
) {
  const { workspace } = useAtom();

  // Pulsar's set of open editors isn't reactive; re-read it when it changes.
  const openEditors = useModelValue(
    () => workspace,
    // Every call to `getTextEditors` produces a new array, but that's fine;
    // the `<For>` loop will match editors by identity.
    (ws) => ws.getTextEditors(),
    (ws, cb) => {
      // There's no one callback that is called whenever the number of editors
      // changes (in either direction), but we can combine two.
      return new CompositeDisposable(
        ws.onDidAddTextEditor(cb),
        ws.onDidDestroyPaneItem(cb)
      );
    }
  );

  // Only decorate if this pull request is what's checked out; otherwise the
  // local files aren't the version the comments were made on.
  const isCheckedOut = createMemo(() =>
    isCheckedOutPullRequest(
      props.repoData.branches,
      props.repoData.remotes,
      props.pullRequest
    )
  );

  const workdir = () => props.repoData.workingDirectoryPath;
  const threadsByPath = createMemo(() => {
    const byPath = new Map<string, EditorThread[]>();
    const dir = workdir();
    if (!dir) return byPath;

    for (const { thread, comments } of props.commentThreads) {
      const root = comments[0];
      if (!root || comments.every((comment) => comment.isMinimized)) continue;

      const nativeRelPath = toNativePathSep(root.path);
      pushAtKey(byPath, path.join(workdir(), nativeRelPath), {
        threadID: thread.id,
        rootCommentID: root.id,
        rootComment: root,
        diffSide: thread.diffSide,
        nativeRelPath
      });
    }
    return byPath;
  });

  const editorsWithThreads = () =>
    openEditors().filter((editor) => {
      const editorPath = editor.getPath();
      return editorPath !== undefined && threadsByPath().has(editorPath);
    });

  const openReviewsTab = () =>
    workspace.open(
      ReviewsItem.buildURI({
        host: props.endpoint.getHost(),
        owner: props.owner,
        repo: props.repo,
        number: props.pullRequest.number,
        workdir: props.repoData.workingDirectoryPath
      }),
      { searchAllPanes: true }
    );

  return (
    <Show when={isCheckedOut()}>
      <Commands target="atom-workspace">
        <Command
          command={commandName('open-reviews-tab')}
          callback={openReviewsTab}
        />
      </Commands>
      <For each={editorsWithThreads()}>
        {(editor) => (
          <>
            <Gutter
              editor={editor}
              name={COMMENT_ICON_GUTTER}
              priority={1}
              class="comment"
              type="decorated"
            />
            <EditorCommentDecorationsController
              editor={editor}
              endpoint={props.endpoint}
              owner={props.owner}
              repo={props.repo}
              number={props.pullRequest.number}
              workdir={props.repoData.workingDirectoryPath!}
              threads={threadsByPath().get(editor.getPath()!)!}
              translations={props.commentTranslations.get(
                threadsByPath().get(editor.getPath()!)![0].nativeRelPath
              )}
            />
          </>
        )}
      </For>
    </Show>
  );
}
