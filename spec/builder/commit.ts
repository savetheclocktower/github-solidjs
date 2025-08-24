import moment from 'moment';

import Author, { AbstractAuthor } from '../../lib/models/author';
import Commit from '../../lib/models/commit';
import MultiFilePatch from '../../lib/models/patch/multi-file-patch';

import { MultiFilePatchBuilder, multiFilePatchBuilder } from './patch';

class CommitBuilder {
  _sha: string;
  _author: AbstractAuthor;
  _authorDate: number;
  _coAuthors: AbstractAuthor[];
  _messageSubject: string;
  _messageBody: string;
  _multiFileDiff: MultiFilePatch | null = null;

  constructor() {
    this._sha = '0123456789abcdefghij0123456789abcdefghij';
    this._author = new Author('default@email.com', 'Tilde Ann Thurium');
    this._authorDate = moment('2018-11-28T12:00:00', moment.ISO_8601).unix();
    this._coAuthors = [];
    this._messageSubject = 'subject';
    this._messageBody = 'body';

    this._multiFileDiff = null;
  }

  sha(newSha: string) {
    this._sha = newSha;
    return this;
  }

  addAuthor(newEmail: string, newName: string) {
    this._author = new Author(newEmail, newName);
    return this;
  }

  authorDate(timestamp: number) {
    this._authorDate = timestamp;
    return this;
  }

  messageSubject(subject: string) {
    this._messageSubject = subject;
    return this;
  }

  messageBody(body: string) {
    this._messageBody = body;
    return this;
  }

  setMultiFileDiff(block: (b: MultiFilePatchBuilder) => void = () => {}) {
    const builder = multiFilePatchBuilder();
    block(builder);
    this._multiFileDiff = builder.build().multiFilePatch;
    return this;
  }

  addCoAuthor(email: string, name: string) {
    this._coAuthors.push(new Author(email, name));
    return this;
  }

  build() {
    const commit = new Commit({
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

export function commitBuilder() {
  return new CommitBuilder();
}
