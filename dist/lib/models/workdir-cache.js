'use strict';

var index = require('../../index-Bd1Ept0Z.js');
var path = require('path');
var lib_compositeGitStrategy = require('../../git-shell-out-strategy-Chrx3bGS.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('../../event-kit-C8-2dERA.js');
require('os');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('./author.js');
require('./patch/file.js');
require('../views/git-timings-view.js');
require('../../web-A_fTijwr.js');
require('../../solid-z-Hc6QoT.js');
require('atom');
require('../atom/octicon.js');
require('../../index-Br9Te2i6.js');
require('../worker-manager.js');
require('querystring');
require('events');
require('../atom/pane-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('./model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('./patch/patch-buffer.js');
require('./branch-set.js');
require('./branch.js');
require('./commit.js');
require('./patch/builder.js');
require('./patch/file-patch.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./operation-states.js');
require('./remote-set.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');

/**
 * Locate the nearest git working directory above a given starting point,
 * caching results.
 */
class WorkdirCache {
  constructor(maxSize = 1000) {
    this.known = new Map();
    this.maxSize = maxSize;
  }
  async find(startPath) {
    const cached = this.known.get(startPath);
    if (cached !== undefined) {
      return cached;
    }
    const workDir = await this.revParse(startPath);
    if (this.known.size >= this.maxSize) {
      this.known.clear();
    }
    this.known.set(startPath, workDir);
    return workDir;
  }
  invalidate() {
    this.known.clear();
  }
  async revParse(startPath) {
    try {
      const startDir = (await index.fs.stat(startPath)).isDirectory() ? startPath : path.dirname(startPath);
      // Within a git worktree, return a non-empty string containing the path
      // to the worktree root. Throw if a gitdir, outside of a worktree, or
      // startDir does not exist.
      const topLevel = await lib_compositeGitStrategy.CompositeGitStrategy.create(startDir).exec(['rev-parse', '--show-toplevel']).catch(e => {
        if (!lib_compositeGitStrategy.GitError.is(e)) throw e;
        if (/this operation must be run in a work tree/.test(e.stdErr)) {
          return null;
        }
        throw e;
      });
      if (topLevel !== null) {
        return lib_atom_atomTextEditor.toNativePathSep(topLevel.trim());
      }
      // Within a gitdir, return the absolute path to the gitdir.
      // Outside of a gitdir or worktree, throw.
      const gitDir = await lib_compositeGitStrategy.CompositeGitStrategy.create(startDir).exec(['rev-parse', '--absolute-git-dir']);
      return this.revParse(path.resolve(gitDir, '..'));
    } catch (e) {
      if (atom.config.get('github.reportCannotLocateWorkspaceError')) {
        // eslint-disable-next-line no-console
        console.error(`Unable to locate git workspace root for ${startPath}. Expected if ${startPath} is not in a git repository.`, e);
      }
      return null;
    }
  }
}

module.exports = WorkdirCache;
