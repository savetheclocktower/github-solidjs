const NEW = Symbol('new');
export const NO_REPLY_GITHUB_EMAIL = 'noreply@github.com';

export interface AbstractAuthor {
  getEmail(): string | null;
  getAvatarUrl(): string;
  getFullName(): string;
  getLogin(): string | null;
  isNoReply(): boolean;
  hasLogin(): boolean;
  isNew(): boolean;
  isPresent(): boolean;
  isEqual(other: AbstractAuthor): boolean;
  toString(): string;
}

function getFallbackAvatarUrl(email = '') {
  if (!email) return '';

  const match = (email || '').match(/^(\d+)\+[^@]+@users.noreply.github.com$/);
  if (match) {
    return `https://avatars.githubusercontent.com/u/${match[1]}?s=32`;
  } else if (email !== '') {
    return `https://avatars.githubusercontent.com/u/e?email=${encodeURIComponent(
      email
    )}&s=32`;
  }
  return '';
}

export default class Author {
  static createNew(email: string, fullName: string) {
    return new this(email, fullName, null, NEW);
  }

  static compare(a: AbstractAuthor, b: AbstractAuthor) {
    if (a.getFullName() < b.getFullName()) return -1;
    if (a.getFullName() > b.getFullName()) return 1;
    return 0;
  }

  email: string | null;
  fullName: string;
  login: string | null;
  new: boolean;
  avatarUrl: string;

  constructor(
    email: string | null,
    fullName: string,
    login: string | null = null,
    isNew: typeof NEW | null = null,
    avatarUrl: string | null = null
  ) {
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

  matches(other: AbstractAuthor) {
    return this.getEmail() === other.getEmail();
  }

  isEqual(other: AbstractAuthor) {
    return this.matches(other);
  }

  toString() {
    return `${this.getFullName()} <${this.getEmail()}>${
      this.hasLogin() ? ` @${this.getLogin()}` : ''
    }`;
  }
}

export const NULL_AUTHOR = Object.freeze({
  getEmail: () => '',
  getAvatarUrl: () => '',
  getFullName: () => '',
  getLogin: () => null,
  isNoReply: () => false,
  hasLogin: () => false,
  isNew: () => false,
  isPresent: () => false,
  matches(other: AbstractAuthor) {
    return other === this;
  },
  isEqual(other: AbstractAuthor) {
    return other === this;
  },
  toString() {
    return 'null author';
  }
}) satisfies AbstractAuthor;
