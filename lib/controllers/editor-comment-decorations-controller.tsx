import { Range, TextEditor } from 'atom';
import { For, Show } from 'solid-js';

import Decoration from '../atom/decoration';
import Marker from '../atom/marker';
import { useAtom } from '../atom-environment';

import type { CommentTranslationBundle } from '../models/comment-position';
import { localLineForComment } from '../models/comment-position';
import { Endpoint } from '../models/endpoint';

import ReviewsItem from '../items/reviews-item';

import type { EditorThread } from './comment-decorations-controller';
import CommentGutterDecorationController from './comment-gutter-decoration-controller';

export interface EditorCommentDecorationsControllerProps {
  editor: TextEditor;
  endpoint: Endpoint;
  /** The pull request's base repository. */
  owner: string;
  repo: string;
  number: number;
  workdir: string;
  threads: EditorThread[];
  /** This file's entry in `commentTranslations`; undefined if it has none. */
  translations: CommentTranslationBundle | undefined;
}

/** Highlights and gutter icons for one editor's review comments. */
export default function EditorCommentDecorationsController(
  props: EditorCommentDecorationsControllerProps
) {
  const { workspace } = useAtom();

  const openReviewThread = async (threadId: string) => {
    const item = await workspace.open(
      ReviewsItem.buildURI({
        host: props.endpoint.getHost(),
        owner: props.owner,
        repo: props.repo,
        number: props.number,
        workdir: props.workdir
      }),
      { searchAllPanes: true }
    );
    if (item instanceof ReviewsItem) item.jumpToThread(threadId);
  };

  return (
    <Show when={props.translations}>
      {(translations) => (
        <Show
          when={!translations().removed}
          fallback={
            // The patch was too large to build, so nothing can be placed.
            <Marker
              editor={props.editor}
              exclusive
              invalidate="surround"
              bufferRange={Range.fromObject([
                [0, 0],
                [0, 0]
              ])}
            >
              <Decoration type="block" class="github-EditorComment-omitted">
                <p>
                  This file has review comments, but its patch is too large to
                  load.
                </p>
                <p>
                  Review comments may still be viewed in{' '}
                  <button
                    class="btn"
                    onClick={() => openReviewThread(props.threads[0].threadID)}
                  >
                    the Reviews tab
                  </button>
                  .
                </p>
              </Decoration>
            </Marker>
          }
        >
          <For each={props.threads}>
            {(thread) => {
              // Read once: the marker then follows the user's edits, rather
              // than jumping back if the translations are recomputed.
              const line = localLineForComment(
                thread.rootComment,
                thread.diffSide,
                translations(),
                { applyLocalChanges: true }
              );
              if (line === null) return null;
              const row = line - 1;

              return (
                <>
                  <Marker
                    editor={props.editor}
                    exclusive
                    invalidate="surround"
                    bufferRange={Range.fromObject([
                      [row, 0],
                      [row, Infinity]
                    ])}
                  >
                    <Decoration
                      type="line"
                      class="github-editorCommentHighlight"
                      omitEmptyLastRow={false}
                    />
                  </Marker>
                  <CommentGutterDecorationController
                    editor={props.editor}
                    commentRow={row}
                    threadId={thread.threadID}
                    endpoint={props.endpoint}
                    owner={props.owner}
                    repo={props.repo}
                    number={props.number}
                    workdir={props.workdir}
                  />
                </>
              );
            }}
          </For>
        </Show>
      )}
    </Show>
  );
}
