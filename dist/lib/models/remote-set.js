'use strict';

var lib_atom_atomTextEditor = require('../../helpers.js');
var lib_models_remote = require('./remote.js');
require('atom');
require('../../_commonjsHelpers.js');
require('../../index2.js');
require('fs');
require('constants');
require('stream');
require('util');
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
require('./endpoint.js');

class RemoteSet {
  constructor(iterable = []) {
    this.byName = new Map();
    this.byDotcomRepo = new Map();
    this.protocolCount = new Map(); // ??
    for (const remote of iterable) {
      this.add(remote);
    }
  }
  add(remote) {
    this.byName.set(remote.getName(), remote);
    if (remote.isGithubRepo()) {
      lib_atom_atomTextEditor.pushAtKey(this.byDotcomRepo, remote.getSlug(), remote);
    }
    if (remote.getProtocol()) {
      const count = this.protocolCount.get(remote.getProtocol() ?? '') || 0;
      this.protocolCount.set(remote.getProtocol() ?? '', count + 1);
    }
  }
  isEmpty() {
    return this.byName.size === 0;
  }
  size() {
    return this.byName.size;
  }
  withName(name) {
    if (!name) return lib_models_remote.NULL_REMOTE;
    return this.byName.get(name) || lib_models_remote.NULL_REMOTE;
  }
  [Symbol.iterator]() {
    return this.byName.values();
  }
  filter(predicate) {
    return new RemoteSet(Array.from(this).filter(predicate));
  }
  matchingGitHubRepository(owner, name) {
    return this.byDotcomRepo.get(`${owner}/${name}`) || [];
  }
  mostUsedProtocol(choices) {
    let best = choices[0];
    let bestCount = 0;
    for (const protocol of choices) {
      const count = this.protocolCount.get(protocol) || 0;
      if (count > bestCount) {
        bestCount = count;
        best = protocol;
      }
    }
    return best;
  }
}

module.exports = RemoteSet;
