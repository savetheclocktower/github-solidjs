'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var lib_models_author = require('./author.js');
var lib_models_patch_builder = require('./patch/builder.js');
var lib_models_patch_multiFilePatch = require('./patch/multi-file-patch.js');
require('./patch/file.js');
require('./patch/file-patch.js');
require('../../event-kit-C8-2dERA.js');
require('../../helpers-DimZuspN.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../solid-z-Hc6QoT.js');
require('../atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('../../index-Br9Te2i6.js');
require('../atom/commands.js');
require('../atom/octicon.js');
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
require('./patch/patch.js');
require('./patch/hunk.js');
require('./patch/region.js');

const UNBORN = Symbol('unborn');
// Truncation elipsis styles.
const WORD_ELLIPSES = '…';
const NEWLINE_ELLIPSES = '\n…';
const PARAGRAPH_ELLIPSES = '\n\n…';
class Commit {
  static createUnborn() {
    return new Commit({
      unbornRef: UNBORN
    });
  }
  static createFromRaw(rawCommit) {
    let {
      unbornRef,
      ...rest
    } = rawCommit;
    let constructorOptions = {
      ...rest
    };
    if (unbornRef) {
      constructorOptions.unbornRef = UNBORN;
    }
    // if (unbornRef) {
    //   return this.createUnborn();
    // }
    return new Commit(constructorOptions);
  }
  constructor({
    sha,
    author,
    coAuthors,
    authorDate,
    messageSubject,
    messageBody,
    unbornRef,
    patch
  }) {
    this._isUnbornRef = false;
    this.sha = sha;
    this.author = author;
    this.coAuthors = coAuthors ?? [];
    this.authorDate = authorDate;
    this.messageSubject = messageSubject;
    this.messageBody = messageBody;
    this.unbornRef = unbornRef;
    this._isUnbornRef = unbornRef === UNBORN;
    this.multiFileDiff = patch ? lib_models_patch_builder.buildMultiFilePatch(patch) : lib_models_patch_builder.buildMultiFilePatch([]);
  }
  getSha() {
    return this.sha ?? '';
  }
  getAuthor() {
    // TODO: Make `NULL_AUTHOR` agree with `Author`.
    return this.author;
  }
  getAuthorEmail() {
    return this.author?.getEmail() ?? '';
  }
  getAuthorAvatarUrl() {
    return this.author?.getAvatarUrl() ?? '';
  }
  getAuthorName() {
    return this.author?.getFullName() ?? '';
  }
  getAuthorDate() {
    return this.authorDate ?? -1;
  }
  getCoAuthors() {
    return this.coAuthors;
  }
  getMessageSubject() {
    return this.messageSubject ?? '';
  }
  getMessageBody() {
    return this.messageBody ?? '';
  }
  isBodyLong() {
    if ((this.messageBody ?? '').length > Commit.LONG_MESSAGE_THRESHOLD) {
      return true;
    }
    if ((this.getMessageBody().match(/\r?\n/g) || []).length > Commit.NEWLINE_THRESHOLD) {
      return true;
    }
    return false;
  }
  getFullMessage() {
    return `${this.messageSubject}\n\n${this.messageBody}`.trim();
  }
  abbreviatedBody() {
    if (!this.isBodyLong()) return this.getMessageBody();
    let lastNewlineCutoff = null;
    let lastParagraphCutoff = null;
    let lastWordCutoff = null;
    let {
      LONG_MESSAGE_THRESHOLD,
      NEWLINE_THRESHOLD
    } = Commit;
    let searchText = this.getMessageBody().substring(0, LONG_MESSAGE_THRESHOLD);
    let boundaryRx = /\s+/g;
    let result;
    let lineCount = 0;
    while ((result = boundaryRx.exec(searchText)) !== null) {
      const newlineCount = (result[0].match(/\r?\n/g) || []).length;
      lineCount += newlineCount;
      if (lineCount > NEWLINE_THRESHOLD) {
        lastNewlineCutoff = result.index;
        break;
      }
      if (newlineCount < 2 && result.index <= LONG_MESSAGE_THRESHOLD - WORD_ELLIPSES.length) {
        lastWordCutoff = result.index;
      } else if (result.index < LONG_MESSAGE_THRESHOLD - PARAGRAPH_ELLIPSES.length) {
        lastParagraphCutoff = result.index;
      }
    }
    let ELLIPSES = WORD_ELLIPSES;
    let cutoffIndex = LONG_MESSAGE_THRESHOLD - WORD_ELLIPSES.length;
    if (lastNewlineCutoff !== null) {
      ELLIPSES = NEWLINE_ELLIPSES;
      cutoffIndex = lastNewlineCutoff;
    } else if (lastParagraphCutoff !== null) {
      ELLIPSES = PARAGRAPH_ELLIPSES;
      cutoffIndex = lastParagraphCutoff;
    } else if (lastWordCutoff !== null) {
      cutoffIndex = lastWordCutoff;
    }
    return this.getMessageBody().substring(0, cutoffIndex) + ELLIPSES;
  }
  setMultiFileDiff(multiFileDiff) {
    this.multiFileDiff = multiFileDiff;
  }
  getMultiFileDiff() {
    return this.multiFileDiff;
  }
  isUnbornRef() {
    return this._isUnbornRef;
  }
  isPresent() {
    return true;
  }
  isEqual(other) {
    for (let property of Commit.COMPARABLE_METHODS) {
      // @ts-ignore
      if (this[property]() !== other[property]()) return false;
    }
    let ourAuthor = this.getAuthor();
    let theirAuthor = other.getAuthor();
    if (ourAuthor && !theirAuthor) return false;
    if (!ourAuthor && theirAuthor) return false;
    // Author
    if (ourAuthor && theirAuthor) {
      if (ourAuthor.getEmail() !== theirAuthor.getEmail() || ourAuthor.getFullName() !== theirAuthor.getFullName()) {
        return false;
      }
    }
    let ourCoAuthors = this.getCoAuthors();
    let theirCoAuthors = other.getCoAuthors();
    // Co-author array
    if (ourCoAuthors.length !== theirCoAuthors.length) {
      return false;
    }
    for (let i = 0; i < ourCoAuthors.length; i++) {
      const thisCoAuthor = ourCoAuthors[i];
      const otherCoAuthor = theirCoAuthors[i];
      if (thisCoAuthor.getFullName() !== otherCoAuthor.getFullName() || thisCoAuthor.getEmail() !== otherCoAuthor.getEmail()) {
        return false;
      }
    }
    // Multi-file patch
    if (!this.getMultiFileDiff().isEqual(other.getMultiFileDiff())) {
      return false;
    }
    return true;
  }
}
Commit.LONG_MESSAGE_THRESHOLD = 400;
Commit.NEWLINE_THRESHOLD = 5;
Commit.COMPARABLE_METHODS = ['getSha', 'getAuthorDate', 'getMessageSubject', 'getMessageBody', 'isUnbornRef'];
const NULL_COMMIT = Object.freeze({
  isPresent: () => false,
  isBodyLong: () => false,
  getSha: () => '',
  getAuthor: () => lib_models_author.NULL_AUTHOR,
  getAuthorEmail: () => '',
  getAuthorAvatarUrl: () => '',
  getAuthorName: () => '',
  getAuthorDate: () => -1,
  getCoAuthors: () => [],
  getMessageSubject: () => '',
  getMessageBody: () => '',
  getFullMessage: () => '',
  abbreviatedBody: () => '',
  isUnbornRef: () => false,
  isEqual(other) {
    return other === NULL_COMMIT;
  },
  getMultiFileDiff: () => lib_models_patch_multiFilePatch.createNull()
});

exports.NULL_COMMIT = NULL_COMMIT;
exports.default = Commit;
