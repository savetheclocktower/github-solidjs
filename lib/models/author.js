const NEW = Symbol('new');
export const NO_REPLY_GITHUB_EMAIL = 'noreply@github.com';

function getFallbackAvatarUrl (email = '') {
  const match = (email || '').match(/^(\d+)\+[^@]+@users.noreply.github.com$/);
  if (match) {
    return `https://avatars.githubusercontent.com/u/${match[1]}?s=32`;
  } else if (email !== '') {
    return `https://avatars.githubusercontent.com/u/e?email=${encodeURIComponent(email)}&s=32`;
  }
  return '';
}

export default class Author {
  static createNew(email, fullName) {
    return new this(email, fullName, null, NEW);
  }

  static compare (a, b) {
    if (a.fullName < b.fullName) return -1;
    if (a.fullName > b.fullName) return 1;
    return 0;
  }

  constructor(email, fullName, login = null, isNew = null, avatarUrl = null) {
    this.email = email;
    this.fullName = fullName;
    this.login = login;
    this.new = isNew === NEW;
    this.avatarUrl = avatarUrl ?? getFallbackAvatarUrl(email);
  }

  isNoReply() {
    return this.email === NO_REPLY_GITHUB_EMAIL;
  }

  hasLogin () {
    return this.login !== null;
  }

  getEmail () {
    return this.email;
  }

  getAvatarUrl () {
    return this.avatarUrl;
  }

  getFullName () {
    return this.fullName;
  }

  getLogin () {
    return this.login;
  }

  isNew () {
    return this.new;
  }

  isPresent () {
    return true;
  }

  matches (other) {
    return this.email === other.email;
  }

  toString () {
    return `${this.fullName} <${this.email}>${this.hasLogin ? ` @${this.login}` : ''}`;
  }
}

export const NULL_AUTHOR = Object.freeze({
  email: '',
  avatarUrl: '',
  fullName: '',
  login: null,
  getEmail: () => '',
  getAvatarUrl: () => '',
  getFullName: () => '',
  getLogin: () => null,
  isNoReply: () => false,
  hasLogin: () => false,
  isNew: () => false,
  isPresent: ()=> false,
  matches(other) { return other === this },
  toString() { return 'null author' }
});
