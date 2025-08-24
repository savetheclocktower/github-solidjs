'use strict';

var util = require('util');
var lib_atom_atomTextEditor = require('../../helpers.js');
var lib_models_branch = require('./branch.js');
require('atom');
require('../../_commonjsHelpers.js');
require('../../index2.js');
require('fs');
require('constants');
require('stream');
require('assert');
require('path');
require('os');
require('events');
require('../../solid.js');
require('../atom/pane-item.js');
require('../../web.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index3.js');
require('../views/loading-view.js');
require('./author.js');
require('../../index4.js');
require('../atom/commands.js');
require('./patch/file.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../atom/button.js');
require('../atom/octicon.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./model-observer.js');
require('./patch/patch-buffer.js');

/**
 * Store and index a set of Branches in a repository.
 */
class BranchSet {
  constructor(all = []) {
    this.all = [];
    this.head = lib_models_branch.NULL_BRANCH;
    this.byUpstreamRef = new Map();
    this.byPushRef = new Map();
    this.all = [];
    this.head = lib_models_branch.NULL_BRANCH;
    this.byUpstreamRef = new Map();
    this.byPushRef = new Map();
    for (const branch of all) {
      this.add(branch);
    }
  }
  add(branch) {
    this.all.push(branch);
    if (branch.isHead()) {
      this.head = branch;
    }
    const u = branch.getUpstream();
    if (u.isPresent() && u.isRemoteTracking()) {
      const k = `${u.getRemoteName()}\0${u.getRemoteRef()}`;
      lib_atom_atomTextEditor.pushAtKey(this.byUpstreamRef, k, branch);
    }
    const p = branch.getPush();
    if (p.isPresent() && p.isRemoteTracking()) {
      const k = `${p.getRemoteName()}\0${p.getRemoteRef()}`;
      lib_atom_atomTextEditor.pushAtKey(this.byPushRef, k, branch);
    }
  }
  getNames() {
    return this.all.map(branch => branch.getName());
  }
  /**
   * Return the HEAD branch, or `NULL_BRANCH` if HEAD is not a branch. This can
   * happen if HEAD is unborn (the repository was just initialized) or if HEAD
   * is detached.
   */
  getHeadBranch() {
    return this.head;
  }
  /**
   * Return an array of {@link Branch}es that would be updated from a given
   * remote ref with a `git pull`. This corresponds with git's notion of an
   * _upstream_ and takes into account the current `branch.remote` setting and
   * `remote.<name>.fetch` refspec.
   */
  getPullTargets(remoteName, remoteRefName) {
    return this.byUpstreamRef.get(`${remoteName}\0${remoteRefName}`) ?? [];
  }
  /**
   * Return an array of {@link Branch}es that will update a given remote ref on
   * an unqualified `git push`. This accounts for the current
   * `branch.pushRemote` setting and `remote.<name>.push` refspec.
   */
  getPushSources(remoteName, remoteRefName) {
    return this.byPushRef.get(`${remoteName}\0${remoteRefName}`) || [];
  }
  inspect(_depth, _options) {
    return `BranchSet {${util.inspect(this.all)}}`;
  }
}

module.exports = BranchSet;
