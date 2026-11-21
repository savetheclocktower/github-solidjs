'use strict';

var crypto = require('crypto');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var whatsMyLine = require('whats-my-line');
var lib_models_modelObserver = require('../models/model-observer.js');
var lib_models_patch_file = require('../models/patch/file.js');
var lib_helpers = require('../../helpers.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

function CommentPositioningContainer(rawProps) {
  const props = solid.mergeProps({
    translateLinesGivenDiff: whatsMyLine.translateLinesGivenDiff,
    diffPositionToFilePosition: whatsMyLine.diffPositionToFilePosition,
    didTranslate: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  let [commentTranslationsByFile, setCommentTranslationsByFile] = solid.createSignal(new Map());
  let translationsByFile = new Map();
  // let subs = new CompositeDisposable();
  solid.createEffect(solid.on(() => props.commentThreads, commentThreads => {
    let previousPaths = new Set(translationsByFile.keys());
    for (let thread of commentThreads) {
      let relPath = thread.comments[0].path;
      lib_helpers.toNativePathSep(relPath);
      for (let comment of thread.comments) {}
    }
    let changed = false;
    for (let thread of commentThreads) {
      let relPath = thread.comments[0].path;
      let commentPath = lib_helpers.toNativePathSep(relPath);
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
  }));
  // onCleanup(() => subs?.dispose());
  const [repoData, setRepoData] = solid.createSignal(null);
  const commentPaths = () => [...translationsByFile.keys()];
  const fetchRepoData = (localRepository, commentPaths, prCommitSha) => {
    let promises = {};
    for (let commentPath of commentPaths) {
      promises[commentPath] = localRepository.getDiffsForFilePath(commentPath, prCommitSha).catch(() => []);
    }
    return index.pProps(promises);
  };
  let observer = new lib_models_modelObserver({
    fetchData: repo => fetchRepoData(repo, commentPaths(), props.prCommitSha),
    didUpdate: (_, newData) => setRepoData(newData)
  });
  observer.setActiveModel(props.localRepository);
  solid.createEffect(solid.on(repoData, () => {
    if (repoData === null) {
      return props.children(null);
    }
  }));
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return repoData() === null;
        },
        get children() {
          return props.children(null);
        }
      }), solid.createComponent(solid.Match, {
        when: true,
        get children() {
          return props.children(commentTranslationsByFile());
        }
      })];
    }
  });
}
class FileTranslation {
  constructor(relPath) {
    this.rawPositions = new Set();
    this.resolvedPositions = new Set();
    this.diffToFilePosition = new Map();
    this.removed = false;
    this.fileTranslations = null;
    this.digest = null;
    this.last = {
      multiFilePatch: null,
      diffs: null
    };
    this.relPath = relPath;
    this.nativeRelPath = lib_helpers.toNativePathSep(relPath);
  }
  addCommentThread(thread) {
    if (thread.comments.length === 0) {
      throw new Error('No comments for thread');
    }
    this.rawPositions.add(thread.comments[0].position);
  }
  updateIfNecessary(bundle) {
    let {
      multiFilePatch,
      diffs,
      diffPositionFn,
      translatePositionFn
    } = bundle;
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
    this.diffToFilePosition = diffPositionFn(this.rawPositions, filePatch.getRawContentPatch());
    this.removed = false;
    let contentChangeDiff;
    if (diffs.length === 1) {
      contentChangeDiff = diffs[0];
    } else if (diffs.length === 2) {
      let [diff1, diff2] = diffs;
      if (diff1.oldMode === lib_models_patch_file.default.modes.SYMLINK || diff1.newMode === lib_models_patch_file.default.modes.SYMLINK) {
        contentChangeDiff = diff2;
      } else {
        contentChangeDiff = diff1;
      }
    } else {
      throw new Error('Too many diffs for content change');
    }
    if (contentChangeDiff) {
      let filePositions = [...this.diffToFilePosition.values()];
      this.fileTranslations = translatePositionFn(filePositions, contentChangeDiff);
      const hash = crypto.createHash('sha256');
      hash.update(JSON.stringify(Array.from(this.fileTranslations.entries())));
      this.digest = hash.digest('hex');
    } else {
      this.fileTranslations = null;
      this.digest = null;
    }
  }
}

module.exports = CommentPositioningContainer;
