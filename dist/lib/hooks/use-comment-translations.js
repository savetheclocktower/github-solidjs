'use strict';

var solid = require('../../solid.js');
var lib_models_commentPosition = require('../models/comment-position.js');
var lib_helpers = require('../../helpers.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../models/patch/file.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

/**
 * Where each review comment lands in the local copy of its file. Returns
 * `null` until the local diffs have been read the first time.
 *
 * Recomputes when the threads, the patch, the PR's head, or the local
 * repository change. A file whose placements are unchanged keeps its previous
 * bundle object, so components keyed on it aren't rebuilt.
 */
function useCommentTranslations(params) {
  const fns = params.translationFunctions ?? lib_models_commentPosition.DEFAULT_TRANSLATION_FUNCTIONS;
  // Each file's root-comment diff positions. Outdated comments (no position)
  // are skipped, but their file is still listed.
  const positionsByPath = solid.createMemo(() => {
    const byPath = new Map();
    for (const {
      comments
    } of params.commentThreads()) {
      const root = comments[0];
      if (!root) continue;
      const nativeRelPath = lib_helpers.toNativePathSep(root.path);
      let positions = byPath.get(nativeRelPath);
      if (!positions) byPath.set(nativeRelPath, positions = new Set());
      if (root.position !== null) positions.add(root.position);
    }
    return byPath;
  });
  // The paths as a string, so the diffs are refetched only when the set of
  // files changes, not whenever a thread does. (`\0` can't appear in a path.)
  const pathsKey = solid.createMemo(() => [...positionsByPath().keys()].sort().join('\0'));
  // Bumped when the repository updates (saves, checkouts…), to refetch the
  // local diffs.
  const [repoVersion, setRepoVersion] = solid.createSignal(0);
  solid.createEffect(solid.on(params.localRepository, repo => {
    const sub = repo.onDidUpdate(() => setRepoVersion(v => v + 1));
    solid.onCleanup(() => sub.dispose());
  }));
  const [localDiffs] = solid.createResource(() => ({
    repo: params.localRepository(),
    paths: pathsKey(),
    sha: params.prCommitSha(),
    version: repoVersion()
  }), async ({
    repo,
    paths,
    sha
  }) => {
    const entries = await Promise.all((paths ? paths.split('\0') : []).map(async path => [path, await repo.getDiffsForFilePath(path, sha).catch(() => [])]));
    return new Map(entries);
  });
  return solid.createMemo(previous => {
    const diffs = localDiffs();
    if (!diffs) return null;
    const patch = params.multiFilePatch();
    const next = new Map();
    for (const [path, positions] of positionsByPath()) {
      // This file's local diffs haven't been read yet (e.g. it just gained
      // comments and the diffs are refetching); place nothing rather than
      // treat it as having no local changes.
      if (!diffs.has(path)) continue;
      const bundle = lib_models_commentPosition.translateFile(positions, patch.getPatchForPath(path), diffs.get(path) ?? [], fns);
      const old = previous?.get(path);
      next.set(path, old && lib_models_commentPosition.sameTranslation(old, bundle) ? old : bundle);
    }
    return next;
  });
}

exports.useCommentTranslations = useCommentTranslations;
