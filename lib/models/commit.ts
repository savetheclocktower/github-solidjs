import { RawCommit, SimpleDiff } from '../git-shell-out-strategy';

import { AbstractAuthor, NULL_AUTHOR } from './author';
import { buildMultiFilePatch } from './patch';
import MultiFilePatch from './patch/multi-file-patch';

const UNBORN = Symbol('unborn');

// Truncation elipsis styles.
const WORD_ELLIPSES = '…';
const NEWLINE_ELLIPSES = '\n…';
const PARAGRAPH_ELLIPSES = '\n\n…';

export interface AbstractCommit {
  getSha(): string;
  getAuthor(): AbstractAuthor;
  getAuthorEmail(): string;
  getAuthorAvatarUrl(): string;
  getAuthorName(): string;
  getAuthorDate(): number;
  getCoAuthors(): AbstractAuthor[];
  getMessageSubject(): string;
  getMessageBody(): string;
  isBodyLong(): boolean;
  getFullMessage(): string;
  abbreviatedBody(): string;
  isUnbornRef(): boolean;
  isPresent(): boolean;
  isEqual(other: AbstractCommit): boolean;
  getMultiFileDiff(): MultiFilePatch;
}

type CommitConstructorOptions = {
  sha?: string;
  author?: AbstractAuthor;
  coAuthors?: AbstractAuthor[];
  authorDate?: number;
  messageSubject?: string;
  messageBody?: string;
  unbornRef?: typeof UNBORN;
  patch?: SimpleDiff[];
};

export default class Commit implements AbstractCommit {
  static LONG_MESSAGE_THRESHOLD = 400;

  static NEWLINE_THRESHOLD = 5;

  static COMPARABLE_METHODS: Array<keyof AbstractCommit> = [
    'getSha',
    'getAuthorDate',
    'getMessageSubject',
    'getMessageBody',
    'isUnbornRef'
  ];

  static createUnborn() {
    return new Commit({ unbornRef: UNBORN });
  }

  static createFromRaw(rawCommit: RawCommit) {
    let { unbornRef, ...rest } = rawCommit;
    let constructorOptions: CommitConstructorOptions = { ...rest };
    if (unbornRef) {
      constructorOptions.unbornRef = UNBORN;
    }
    // if (unbornRef) {
    //   return this.createUnborn();
    // }
    return new Commit(constructorOptions);
  }

  sha?: string;
  author?: AbstractAuthor;
  coAuthors: AbstractAuthor[];
  authorDate?: number;
  messageSubject?: string;
  messageBody?: string;
  unbornRef?: typeof UNBORN;

  private _isUnbornRef: boolean = false;

  multiFileDiff: MultiFilePatch;

  constructor({
    sha,
    author,
    coAuthors,
    authorDate,
    messageSubject,
    messageBody,
    unbornRef,
    patch
  }: CommitConstructorOptions) {
    this.sha = sha;
    this.author = author;
    this.coAuthors = coAuthors ?? [];
    this.authorDate = authorDate;
    this.messageSubject = messageSubject;
    this.messageBody = messageBody;
    this.unbornRef = unbornRef;
    this._isUnbornRef = unbornRef === UNBORN;

    this.multiFileDiff = patch
      ? buildMultiFilePatch(patch)
      : buildMultiFilePatch([]);
  }

  getSha() {
    return this.sha ?? '';
  }

  getAuthor() {
    // TODO: Make `NULL_AUTHOR` agree with `Author`.
    return this.author!;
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
    if (
      (this.getMessageBody().match(/\r?\n/g) || []).length >
      Commit.NEWLINE_THRESHOLD
    ) {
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

    let { LONG_MESSAGE_THRESHOLD, NEWLINE_THRESHOLD } = Commit;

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

      if (
        newlineCount < 2 &&
        result.index <= LONG_MESSAGE_THRESHOLD - WORD_ELLIPSES.length
      ) {
        lastWordCutoff = result.index;
      } else if (
        result.index <
        LONG_MESSAGE_THRESHOLD - PARAGRAPH_ELLIPSES.length
      ) {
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

  setMultiFileDiff(multiFileDiff: MultiFilePatch) {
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

  isEqual(other: AbstractCommit) {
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
      if (
        ourAuthor.getEmail() !== theirAuthor.getEmail() ||
        ourAuthor.getFullName() !== theirAuthor.getFullName()
      ) {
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

      if (
        thisCoAuthor.getFullName() !== otherCoAuthor.getFullName() ||
        thisCoAuthor.getEmail() !== otherCoAuthor.getEmail()
      ) {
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

export const NULL_COMMIT = Object.freeze({
  isPresent: () => false,
  isBodyLong: () => false,
  getSha: () => '',
  getAuthor: () => NULL_AUTHOR,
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
  isEqual(other: AbstractCommit): boolean {
    return other === NULL_COMMIT;
  },
  getMultiFileDiff: () => MultiFilePatch.createNull()
}) satisfies AbstractCommit;
