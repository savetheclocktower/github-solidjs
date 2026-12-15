'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_helpers = require('../../helpers.js');
var lib_packageConfig = require('../package-config.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('./author.js');
require('./command-config.js');
require('crypto');
require('./patch/file.js');
require('./branch-set.js');
require('./branch.js');
require('./commit.js');
require('./patch/builder.js');
require('../../console.js');
require('./patch/file-patch.js');
require('atom');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./patch/patch-buffer.js');
require('./operation-states.js');
require('./remote-set.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../../solid.js');
require('../atom/octicon.js');
require('../../index2.js');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../package-json.js');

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
      const topLevel = await lib_models_repositoryStates_state.CompositeGitStrategy.create(startDir).exec(['rev-parse', '--show-toplevel']).catch(e => {
        if (!lib_models_repositoryStates_state.GitError.is(e)) throw e;
        if (/this operation must be run in a work tree/.test(e.stdErr)) {
          return null;
        }
        // Git won't work in a repository owned by another user, but names
        // it. Use it, so the repository's state can say what's wrong
        // instead of looking absent.
        const unsafePath = lib_models_repositoryStates_state.unsafeRepositoryPath(e.stdErr);
        if (unsafePath) return unsafePath;
        throw e;
      });
      if (topLevel !== null) {
        return lib_helpers.toNativePathSep(topLevel.trim());
      }
      // Within a gitdir, return the absolute path to the gitdir.
      // Outside of a gitdir or worktree, throw.
      const gitDir = await lib_models_repositoryStates_state.CompositeGitStrategy.create(startDir).exec(['rev-parse', '--absolute-git-dir']);
      return this.revParse(path.resolve(gitDir, '..'));
    } catch (e) {
      if (atom.config.get(lib_packageConfig.configKey('reportCannotLocateWorkspaceError'))) {
        console.error(`Unable to locate git workspace root for ${startPath}. Expected if ${startPath} is not in a git repository.`, e);
      }
      return null;
    }
  }
}

module.exports = WorkdirCache;
