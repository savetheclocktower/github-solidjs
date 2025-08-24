'use strict';

var moment = require('../../moment.js');
var lib_models_author = require('../../lib/models/author.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var spec_builder_patch = require('./patch.js');
require('../../_commonjsHelpers.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../solid.js');
require('../../lib/atom/pane-item.js');
require('../../web.js');
require('../../lib/items/stub-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../../lib/views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../../lib/async-queue.js');
require('net');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch.js');
require('../../lib/utils/console.js');
require('../../tslib.es6.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index4.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/atom/keystroke.js');
require('../../lib/models/model-observer.js');

class CommitBuilder {
  constructor() {
    this._multiFileDiff = null;
    this._sha = '0123456789abcdefghij0123456789abcdefghij';
    this._author = new lib_models_author.default('default@email.com', 'Tilde Ann Thurium');
    this._authorDate = moment.moment('2018-11-28T12:00:00', moment.moment.ISO_8601).unix();
    this._coAuthors = [];
    this._messageSubject = 'subject';
    this._messageBody = 'body';
    this._multiFileDiff = null;
  }
  sha(newSha) {
    this._sha = newSha;
    return this;
  }
  addAuthor(newEmail, newName) {
    this._author = new lib_models_author.default(newEmail, newName);
    return this;
  }
  authorDate(timestamp) {
    this._authorDate = timestamp;
    return this;
  }
  messageSubject(subject) {
    this._messageSubject = subject;
    return this;
  }
  messageBody(body) {
    this._messageBody = body;
    return this;
  }
  setMultiFileDiff(block = () => {}) {
    const builder = spec_builder_patch.multiFilePatchBuilder();
    block(builder);
    this._multiFileDiff = builder.build().multiFilePatch;
    return this;
  }
  addCoAuthor(email, name) {
    this._coAuthors.push(new lib_models_author.default(email, name));
    return this;
  }
  build() {
    const commit = new lib_gitPromptServer.Commit({
      sha: this._sha,
      author: this._author,
      authorDate: this._authorDate,
      coAuthors: this._coAuthors,
      messageSubject: this._messageSubject,
      messageBody: this._messageBody
    });
    if (this._multiFileDiff !== null) {
      commit.setMultiFileDiff(this._multiFileDiff);
    }
    return commit;
  }
}
function commitBuilder() {
  return new CommitBuilder();
}

exports.commitBuilder = commitBuilder;
