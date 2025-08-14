import { buildMultiFilePatch } from './patch';

const UNBORN = Symbol('unborn');

// Truncation elipsis styles
const WORD_ELLIPSES = '...';
const NEWLINE_ELLIPSES = '\n...';
const PARAGRAPH_ELLIPSES = '\n\n...';

export default class Commit {
  static LONG_MESSAGE_THRESHOLD = 400;

  static NEWLINE_THRESHOLD = 5;

  static COMPARABLE_PROPERTIES = Object.freeze([
    'sha',
    'authorDate',
    'messageSubject',
    'messageBody',
    'unbornRef'
  ]);

  static createUnborn() {
    return new Commit({ unbornRef: UNBORN });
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
    this.sha = sha;
    this.author = author;
    this.coAuthors = coAuthors ?? [];
    this.authorDate = authorDate;
    this.messageSubject = messageSubject;
    this.messageBody = messageBody;
    this.unbornRef = unbornRef === UNBORN;

    this.multiFileDiff = patch ? buildMultiFilePatch(patch) : buildMultiFilePatch([]);
  }

  get isBodyLong() {
    if (this.messageBody.length > Commit.LONG_MESSAGE_THRESHOLD) {
      return true;
    }
    if ((this.getMessageBody().match(/\r?\n/g) || []).length > Commit.NEWLINE_THRESHOLD) {
      return true;
    }

    return false;
  }

  get fullMessage () {
    return `${this.messageSubject}\n\n${this.messageBody()}`.trim();
  }

  get abbreviatedBody () {
    if (!this.isBodyLong) return this.messageBody;

    let lastNewlineCutoff = null;
    let lastParagraphCutoff = null;
    let lastWordCutoff = null;

    let { LONG_MESSAGE_THRESHOLD, NEWLINE_THRESHOLD } = Commit;

    let searchText = this.messageBody.substring(0, LONG_MESSAGE_THRESHOLD);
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

    return this.messageBody.substring(0, cutoffIndex) + ELLIPSES;
  }

  get isPresent () {
    return true;
  }

  isEqual (other) {
    for (let property of Commit.COMPARABLE_PROPERTIES) {
      if (this[property] !== other[property]) return false;
    }

    // Author
    if (this.author.email !== other.author.email || this.author.fullName !== other.author.fullName) {
      return false;
    }

    // Co-author array
    if (this.coAuthors.length !== other.coAuthors.length) {
      return false;
    }

    for (let i = 0; i < this.coAuthors.length; i++) {
      const thisCoAuthor = this.coAuthors[i];
      const otherCoAuthor = other.coAuthors[i];

      if (
        thisCoAuthor.fullName !== otherCoAuthor.fullName
        || thisCoAuthor.email !== otherCoAuthor.email
      ) {
        return false;
      }
    }

    // Multi-file patch
    if (!this.multiFileDiff.isEqual(other.multiFileDiff)) {
      return false;
    }

    return true;
  }
}

export const NULL_COMMIT = Object.freeze({
  sha: '',
  messageSubject: '',
  unbornRef: false,
  isPresent: () => false,
  isBodyLong: () => false
});
