'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var lib_utils_console = require('../../console.js');
var atom = require('atom');
var solid = require('../../solid.js');
var whatTheDiff = require('what-the-diff');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_models_patch_filter = require('../models/patch/filter.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');

var _PullRequestPatchFetcher_instances, _PullRequestPatchFetcher_aborted, _PullRequestPatchFetcher_getDiffUrl, _PullRequestPatchFetcher_buildPatch;
class FetchPatchError extends Error {
  static is(item) {
    return item instanceof FetchPatchError;
  }
  constructor(message, originalError) {
    super(message);
    this.name = 'FetchPatchError';
    this.originalError = originalError;
  }
}
class PullRequestPatchFetcher {
  constructor({
    owner,
    repo,
    number,
    endpoint,
    token,
    largeDiffThreshold
  }) {
    _PullRequestPatchFetcher_instances.add(this);
    this.lastCursor = {
      url: null,
      patch: null,
      etag: null
    };
    this.multiFilePatch = null;
    this.error = null;
    this.result = null;
    this.abortController = new AbortController();
    this.emitter = new atom.Emitter();
    this.owner = owner;
    this.repo = repo;
    this.number = number;
    this.endpoint = endpoint;
    this.token = token;
    this.largeDiffThreshold = largeDiffThreshold;
  }
  setResult(result) {
    let didChange = this.multiFilePatch !== result;
    this.multiFilePatch = result;
    if (didChange) {
      this.emitter.emit('did-update-patch', this.multiFilePatch);
    }
  }
  setNewToken(newToken) {
    this.token = newToken;
  }
  onDidChangeResult(callback) {
    return this.emitter.on('did-update-patch', callback);
  }
  setError(error) {
    let didChange = this.error !== error;
    this.error = error;
    if (didChange) {
      this.emitter.emit('did-emit-error', error);
    }
  }
  onDidEmitError(callback) {
    return this.emitter.on('did-emit-error', callback);
  }
  async fetch(last = this.lastCursor) {
    let url = lib_utils_console.__classPrivateFieldGet(this, _PullRequestPatchFetcher_instances, "m", _PullRequestPatchFetcher_getDiffUrl).call(this);
    this.abortController = new AbortController();
    let response;
    try {
      const headers = {
        Accept: 'application/vnd.github.v3.diff',
        Authorization: `bearer ${this.token}`
      };
      if (url === last.url && last.etag !== null) {
        headers['If-None-Match'] = last.etag;
      }
      response = await fetch(url, {
        headers
      });
    } catch (err) {
      throw new FetchPatchError(`Network error encountered fetching the patch: ${err.message}.`, err);
    }
    if (response.status === 304) {
      // Not modified.
      if (lib_utils_console.__classPrivateFieldGet(this, _PullRequestPatchFetcher_instances, "m", _PullRequestPatchFetcher_aborted).call(this)) return null;
      this.setResult(last.patch);
      this.setError(null);
      this.lastCursor = last;
      return this.multiFilePatch;
    }
    if (!response.ok) {
      throw new FetchPatchError(`Unable to fetch the diff for this pull request: ${response.statusText}.`);
    }
    try {
      let etag = response.headers.get('ETag');
      let rawDiff = await response.text();
      if (lib_utils_console.__classPrivateFieldGet(this, _PullRequestPatchFetcher_instances, "m", _PullRequestPatchFetcher_aborted).call(this)) return null;
      let multiFilePatch = lib_utils_console.__classPrivateFieldGet(this, _PullRequestPatchFetcher_instances, "m", _PullRequestPatchFetcher_buildPatch).call(this, rawDiff);
      this.multiFilePatch = multiFilePatch;
      this.error = null;
      this.lastCursor = {
        url,
        patch: multiFilePatch,
        etag: etag ?? ''
      };
    } catch (err) {
      throw new FetchPatchError('Unable to parse the diff for this pull request.', err);
    }
    return this.multiFilePatch;
  }
}
_PullRequestPatchFetcher_instances = new WeakSet(), _PullRequestPatchFetcher_aborted = function _PullRequestPatchFetcher_aborted() {
  return this.abortController.signal.aborted;
}, _PullRequestPatchFetcher_getDiffUrl = function _PullRequestPatchFetcher_getDiffUrl() {
  return this.endpoint.getRestURI('repos', this.owner, this.repo, 'pulls', String(this.number));
}, _PullRequestPatchFetcher_buildPatch = function _PullRequestPatchFetcher_buildPatch(rawDiff) {
  const {
    filtered,
    removed
  } = lib_models_patch_filter.filter(rawDiff);
  const diffs = whatTheDiff.parse(filtered).map(diff => {
    // diff coming from API will have the defaul git diff prefixes a/ and b/ and use *nix-style / path separators.
    // e.g. a/dir/file1.js and b/dir/file2.js
    // see https://git-scm.com/docs/git-diff#_generating_patches_with_p
    return {
      ...diff,
      newPath: diff.newPath ? lib_gitPromptServer.toNativePathSep(diff.newPath.replace(/^[a|b]\//, '')) : diff.newPath,
      oldPath: diff.oldPath ? lib_gitPromptServer.toNativePathSep(diff.oldPath.replace(/^[a|b]\//, '')) : diff.oldPath
    };
  });
  let options = {
    preserveOriginal: true,
    removed
  };
  if (this.largeDiffThreshold) {
    options.largeDiffThreshold = this.largeDiffThreshold;
  }
  const mfp = lib_gitPromptServer.buildMultiFilePatch(diffs, options);
  return mfp;
};
function PullRequestPatchContainer(props) {
  const [multiFilePatch, setMultiFilePatch] = solid.createSignal(null);
  const [lastCursor, setLastCursor] = solid.createSignal(null);
  const [error, setError] = solid.createSignal(null);
  solid.onMount(() => {
  });
  return props.children(error(), multiFilePatch());
}

exports.PullRequestPatchFetcher = PullRequestPatchFetcher;
exports.default = PullRequestPatchContainer;
