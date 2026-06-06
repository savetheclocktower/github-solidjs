import {
  PullRequestReviewComment,
  PullRequestReviewThread
} from '@octokit/graphql-schema';
import crypto from 'crypto';
import pProps from 'p-props';
import {
  JSX,
  Match,
  Switch,
  createEffect,
  createSignal,
  mergeProps,
  on
} from 'solid-js';
import { Diff } from 'what-the-diff';
import {
  diffPositionToFilePosition,
  translateLinesGivenDiff
} from 'whats-my-line';

import ModelObserver from '../models/model-observer';
import File from '../models/patch/file';
import MultiFilePatch from '../models/patch/multi-file-patch';
import Repository from '../models/repository';

import { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { EMPTY_FUNCTION, toNativePathSep } from '../helpers';

// THINGS I STILL NEED TO UNDERSTAND:
//
// * How does this package position gutter comments that apply to deleted
//   lines?

interface CommentPositioningContainerProps {
  // Local data
  localRepository: Repository;
  multiFilePatch: MultiFilePatch;
  prCommitSha: string;

  // API data
  commentThreads: RCAGroupedCommentsByThread;

  children(translationsByFile: CommentTranslations | null): JSX.Element;

  // For unit test injection
  translateLinesGivenDiff?(): unknown;
  diffPositionToFilePosition?(): unknown;
}

type CommentTranslationBundle = {
  rawPositions: Set<number>;
  diffToFilePosition: Map<number, number>;
  fileTranslations: null | Map<number, { newPosition: number }>;
  digest: string;
};

export type CommentTranslations = Map<string, CommentTranslationBundle>;

export default function CommentPositioningContainer(
  rawProps: CommentPositioningContainerProps
) {
  const props = mergeProps(
    {
      translateLinesGivenDiff,
      diffPositionToFilePosition,
      didTranslate: EMPTY_FUNCTION
    },
    rawProps
  );

  let [commentTranslationsByFile, setCommentTranslationsByFile] = createSignal<
    Map<string, CommentTranslationBundle>
  >(new Map());

  let translationsByFile = new Map();

  // let subs = new CompositeDisposable();

  createEffect(
    on(
      () => props.commentThreads,
      (commentThreads) => {
        let previousPaths = new Set(translationsByFile.keys());

        for (let thread of commentThreads) {
          let relPath = thread.comments[0].path;
          let commentPath = toNativePathSep(relPath);

          let threadLines = {
            comments: []
          };

          for (let comment of thread.comments) {
          }
        }

        let changed = false;
        for (let thread of commentThreads) {
          let relPath = thread.comments[0].path;
          let commentPath = toNativePathSep(relPath);

          let existing = translationsByFile.get(commentPath);
          if (!existing) {
            existing = new FileTranslation(relPath);
            translationsByFile.set(commentPath, existing);
            changed = true;
          }
          existing.addCommentThread(thread);
          previousPaths.delete(commentPath);
        }

        for (let oldPath of previousPaths) {
          translationsByFile.delete(oldPath);
          changed = true;
        }

        if (changed) {
          setCommentTranslationsByFile(translationsByFile);
        }
      }
    )
  );

  // onCleanup(() => subs?.dispose());

  const [repoData, setRepoData] = createSignal<Record<string, Diff[]> | null>(
    null
  );

  const commentPaths = () => [...translationsByFile.keys()];

  const fetchRepoData = (
    localRepository: Repository,
    commentPaths: string[],
    prCommitSha: string
  ) => {
    let promises: Record<string, Promise<Diff[]>> = {};
    for (let commentPath of commentPaths) {
      promises[commentPath] = localRepository
        .getDiffsForFilePath(commentPath, prCommitSha)
        .catch(() => []);
    }
    return pProps(promises);
  };
  let observer = new ModelObserver<Repository, Record<string, Diff[]>>({
    fetchData: (repo: Repository) =>
      fetchRepoData(repo, commentPaths(), props.prCommitSha),
    didUpdate: (_, newData) => setRepoData(newData)
  });
  observer.setActiveModel(props.localRepository);

  createEffect(
    on(repoData, () => {
      if (repoData === null) {
        return props.children(null);
      }
    })
  );

  return (
    <Switch>
      <Match when={repoData() === null}>{props.children(null)}</Match>
      <Match when={true}>{props.children(commentTranslationsByFile())}</Match>
    </Switch>
  );
}

type DiffsByPath = Record<string, Diff[]>;

class FileTranslation {
  relPath: string;
  nativeRelPath: string;

  rawPositions = new Set<number>();
  resolvedPositions = new Set<number>();
  diffToFilePosition = new Map<number, number>();
  removed = false;
  fileTranslations: ReturnType<typeof translateLinesGivenDiff> | null = null;
  digest: string | null = null;

  last: { multiFilePatch: MultiFilePatch | null; diffs: DiffsByPath | null } = {
    multiFilePatch: null,
    diffs: null
  };

  constructor(relPath: string) {
    this.relPath = relPath;
    this.nativeRelPath = toNativePathSep(relPath);
  }

  addCommentThread(thread: {
    thread: PullRequestReviewThread;
    comments: PullRequestReviewComment[];
  }) {
    if (thread.comments.length === 0) {
      throw new Error('No comments for thread');
    }
    this.rawPositions.add(thread.comments[0]!.position!);
  }

  updateIfNecessary(bundle: {
    multiFilePatch: MultiFilePatch;
    diffs: Diff[];
    diffPositionFn: typeof diffPositionToFilePosition;
    translatePositionFn: typeof translateLinesGivenDiff;
  }) {
    let { multiFilePatch, diffs, diffPositionFn, translatePositionFn } = bundle;
    const filePatch = multiFilePatch.getPatchForPath(this.nativeRelPath);

    // Detect comments on files that used to exist in a PR but no longer do.
    // Skip them silently.
    if (!filePatch) {
      this.diffToFilePosition.clear();
      this.removed = false;
      this.fileTranslations = null;
      return;
    }

    // This comment was left on a file that was too large to parse.
    if (!filePatch.getRenderStatus().isVisible()) {
      this.diffToFilePosition = new Map();
      this.removed = true;
      this.fileTranslations = null;

      return;
    }

    // This is the part that we should be able to ignore now that GitHub gives
    // us actual buffer rows.
    this.diffToFilePosition = diffPositionFn(
      this.rawPositions,
      filePatch.getRawContentPatch()
    );
    this.removed = false;

    let contentChangeDiff: Diff;
    if (diffs.length === 1) {
      contentChangeDiff = diffs[0];
    } else if (diffs.length === 2) {
      let [diff1, diff2] = diffs;
      if (
        diff1.oldMode === File.modes.SYMLINK ||
        diff1.newMode === File.modes.SYMLINK
      ) {
        contentChangeDiff = diff2;
      } else {
        contentChangeDiff = diff1;
      }
    } else {
      throw new Error('Too many diffs for content change');
    }

    if (contentChangeDiff) {
      let filePositions = [...this.diffToFilePosition.values()];
      this.fileTranslations = translatePositionFn(
        filePositions,
        contentChangeDiff
      );

      const hash = crypto.createHash('sha256');
      hash.update(JSON.stringify(Array.from(this.fileTranslations.entries())));
      this.digest = hash.digest('hex');
    } else {
      this.fileTranslations = null;
      this.digest = null;
    }
  }
}
