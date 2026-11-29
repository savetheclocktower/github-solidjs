import {
  Accessor,
  createEffect,
  createMemo,
  createResource,
  createSignal,
  on,
  onCleanup
} from 'solid-js';
import type { Diff } from 'what-the-diff';

import {
  type CommentTranslations,
  DEFAULT_TRANSLATION_FUNCTIONS,
  sameTranslation,
  translateFile,
  type TranslationFunctions
} from '../models/comment-position';
import type MultiFilePatch from '../models/patch/multi-file-patch';
import type Repository from '../models/repository';

import type { RCAGroupedCommentsByThread } from '../accumulators/review-threads-accumulator';
import { toNativePathSep } from '../helpers';

interface UseCommentTranslationsParams {
  localRepository: Accessor<Repository>;
  /** The pull request's patch. */
  multiFilePatch: Accessor<MultiFilePatch>;
  commentThreads: Accessor<RCAGroupedCommentsByThread>;
  /** The pull request's head commit: local files are diffed against it. */
  prCommitSha: Accessor<string>;
  /** For tests. */
  translationFunctions?: TranslationFunctions;
}

/**
 * Where each review comment lands in the local copy of its file. Returns
 * `null` until the local diffs have been read the first time.
 *
 * Recomputes when the threads, the patch, the PR's head, or the local
 * repository change. A file whose placements are unchanged keeps its previous
 * bundle object, so components keyed on it aren't rebuilt.
 */
export function useCommentTranslations(
  params: UseCommentTranslationsParams
): Accessor<CommentTranslations | null> {
  const fns = params.translationFunctions ?? DEFAULT_TRANSLATION_FUNCTIONS;

  // Each file's root-comment diff positions. Outdated comments (no position)
  // are skipped, but their file is still listed.
  const positionsByPath = createMemo(() => {
    const byPath = new Map<string, Set<number>>();
    for (const { comments } of params.commentThreads()) {
      const root = comments[0];
      if (!root) continue;
      const nativeRelPath = toNativePathSep(root.path);
      let positions = byPath.get(nativeRelPath);
      if (!positions) byPath.set(nativeRelPath, (positions = new Set()));
      if (root.position !== null) positions.add(root.position);
    }
    return byPath;
  });

  // The paths as a string, so the diffs are refetched only when the set of
  // files changes, not whenever a thread does. (`\0` can't appear in a path.)
  const pathsKey = createMemo(() =>
    [...positionsByPath().keys()].sort().join('\0')
  );

  // Bumped when the repository updates (saves, checkouts…), to refetch the
  // local diffs.
  const [repoVersion, setRepoVersion] = createSignal(0);
  createEffect(
    on(params.localRepository, (repo) => {
      const sub = repo.onDidUpdate(() => setRepoVersion((v) => v + 1));
      onCleanup(() => sub.dispose());
    })
  );

  const [localDiffs] = createResource(
    () => ({
      repo: params.localRepository(),
      paths: pathsKey(),
      sha: params.prCommitSha(),
      version: repoVersion()
    }),
    async ({ repo, paths, sha }) => {
      const entries = await Promise.all(
        (paths ? paths.split('\0') : []).map(
          async (path) =>
            [
              path,
              await repo.getDiffsForFilePath(path, sha).catch((): Diff[] => [])
            ] as const
        )
      );
      return new Map(entries);
    }
  );

  return createMemo<CommentTranslations | null>((previous) => {
    const diffs = localDiffs();
    if (!diffs) return null;

    const patch = params.multiFilePatch();
    const next: CommentTranslations = new Map();
    for (const [path, positions] of positionsByPath()) {
      // This file's local diffs haven't been read yet (e.g. it just gained
      // comments and the diffs are refetching); place nothing rather than
      // treat it as having no local changes.
      if (!diffs.has(path)) continue;
      const bundle = translateFile(
        positions,
        patch.getPatchForPath(path),
        diffs.get(path) ?? [],
        fns
      );
      const old = previous?.get(path);
      next.set(path, old && sameTranslation(old, bundle) ? old : bundle);
    }
    return next;
  });
}
