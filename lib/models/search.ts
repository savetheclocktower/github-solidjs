import { AbstractRemote } from './remote';

const NULL = Symbol('null');
const CREATE_ON_EMPTY = Symbol('create on empty');

export default class Search {
  name: string;
  query: string;
  attrs: Record<symbol, unknown>;

  constructor(
    name: string,
    query: string,
    attrs: Record<string, unknown> = {}
  ) {
    this.name = name;
    this.query = query;
    this.attrs = attrs;
  }

  getName() {
    return this.name;
  }

  createQuery() {
    return this.query;
  }

  // A null search has insufficient information to construct a canned query, so
  // it should always return no results.
  isNull() {
    return this.attrs[NULL] || false;
  }

  showCreateOnEmpty() {
    return this.attrs[CREATE_ON_EMPTY] || false;
  }

  getWebURL(remote: AbstractRemote) {
    if (!remote.isGithubRepo()) {
      throw new Error(
        `Attempt to generate web URL for non-GitHub remote ${remote.getName()}`
      );
    }

    return `https://${remote.getDomain()}/search?q=${encodeURIComponent(
      this.createQuery()
    )}`;
  }

  static inRemote(
    remote: AbstractRemote,
    name: string,
    query: string,
    attrs: Record<symbol, string> = {}
  ) {
    if (!remote.isGithubRepo()) {
      return new this(name, '', { ...attrs, [NULL]: true });
    }

    return new this(
      name,
      `repo:${remote.getOwner()}/${remote.getRepo()} ${query.trim()}`,
      attrs
    );
  }
}

export const NULL_SEARCH = new Search('', '', { [NULL]: true });
