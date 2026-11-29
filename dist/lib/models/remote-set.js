'use strict';

var lib_helpers = require('../../helpers.js');
var lib_models_remote = require('./remote.js');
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
require('./author.js');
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
      lib_helpers.pushAtKey(this.byDotcomRepo, remote.getSlug(), remote);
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
