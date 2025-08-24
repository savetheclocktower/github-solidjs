'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_gitPromptServer = require('../../worker-manager.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('electron');
require('../../event-kit.js');
require('querystring');
require('os');
require('events');
require('../../solid.js');
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('./author.js');
require('./patch/file.js');
require('./branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');
require('./patch/multi-file-patch.js');
require('./patch/patch-buffer.js');
require('./operation-states.js');
require('./remote.js');
require('./endpoint.js');
require('./repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./model-observer.js');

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
      const topLevel = await lib_gitPromptServer.CompositeGitStrategy.create(startDir).exec(['rev-parse', '--show-toplevel']).catch(e => {
        if (!lib_gitPromptServer.GitError.is(e)) throw e;
        if (/this operation must be run in a work tree/.test(e.stdErr)) {
          return null;
        }
        throw e;
      });
      if (topLevel !== null) {
        return lib_gitPromptServer.toNativePathSep(topLevel.trim());
      }
      // Within a gitdir, return the absolute path to the gitdir.
      // Outside of a gitdir or worktree, throw.
      const gitDir = await lib_gitPromptServer.CompositeGitStrategy.create(startDir).exec(['rev-parse', '--absolute-git-dir']);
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
