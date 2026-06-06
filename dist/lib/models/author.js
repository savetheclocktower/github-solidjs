'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

const NEW = Symbol('new');
const NO_REPLY_GITHUB_EMAIL = 'noreply@github.com';
function getFallbackAvatarUrl(email = '') {
  if (!email) return '';
  const match = (email || '').match(/^(\d+)\+[^@]+@users.noreply.github.com$/);
  if (match) {
    return `https://avatars.githubusercontent.com/u/${match[1]}?s=32`;
  } else if (email !== '') {
    return `https://avatars.githubusercontent.com/u/e?email=${encodeURIComponent(email)}&s=32`;
  }
  return '';
}
class Author {
  static createNew(email, fullName) {
    return new this(email, fullName, null, NEW);
  }
  static compare(a, b) {
    if (a.getFullName() < b.getFullName()) return -1;
    if (a.getFullName() > b.getFullName()) return 1;
    return 0;
  }
  constructor(email, fullName, login = null, isNew = null, avatarUrl = null) {
    this.email = email;
    this.fullName = fullName;
    this.login = login;
    this.new = isNew === NEW;
    this.avatarUrl = avatarUrl ?? getFallbackAvatarUrl(email ?? undefined);
  }
  isNoReply() {
    return this.email === NO_REPLY_GITHUB_EMAIL;
  }
  hasLogin() {
    return this.login !== null;
  }
  getEmail() {
    return this.email;
  }
  getAvatarUrl() {
    return this.avatarUrl;
  }
  getFullName() {
    return this.fullName;
  }
  getLogin() {
    return this.login;
  }
  isNew() {
    return this.new;
  }
  isPresent() {
    return true;
  }
  matches(other) {
    return this.getEmail() === other.getEmail();
  }
  isEqual(other) {
    return this.matches(other);
  }
  toString() {
    return `${this.getFullName()} <${this.getEmail()}>${this.hasLogin() ? ` @${this.getLogin()}` : ''}`;
  }
}
const NULL_AUTHOR = Object.freeze({
  getEmail: () => '',
  getAvatarUrl: () => '',
  getFullName: () => '',
  getLogin: () => null,
  isNoReply: () => false,
  hasLogin: () => false,
  isNew: () => false,
  isPresent: () => false,
  matches(other) {
    return other === this;
  },
  isEqual(other) {
    return other === this;
  },
  toString() {
    return 'null author';
  }
});

exports.NO_REPLY_GITHUB_EMAIL = NO_REPLY_GITHUB_EMAIL;
exports.NULL_AUTHOR = NULL_AUTHOR;
exports.default = Author;
