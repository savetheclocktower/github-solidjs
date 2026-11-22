'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var eventKit = require('../../event-kit.js');
var index = require('../../index4.js');
var lib_packageConfig = require('../package-config.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
var lib_models_author = require('./author.js');
var lib_models_modelObserver = require('./model-observer.js');
require('child_process');
require('fs');

// This is a guess about what a reasonable value is. Can adjust if performance is poor.
const MAX_COMMITS = 5000;
const source = {
  PENDING: Symbol('pending'),
  GITLOG: Symbol('git log'),
  GITHUBAPI: Symbol('github API')
};
class GraphQLCache {
  constructor() {
    this.bySlug = new Map();
    this.bySlug = new Map();
  }
  get(remote) {
    const slug = remote.getSlug();
    if (!slug) {
      throw new Error('Cannot get data for remote without slug');
    }
    const {
      ts,
      data
    } = this.bySlug.get(slug) || {
      ts: -Infinity,
      data: {}
    };
    if (Date.now() - ts > GraphQLCache.MAX_AGE_MS) {
      this.bySlug.delete(slug);
      return null;
    }
    return data;
  }
  set(remote, data) {
    let slug = remote.getSlug();
    if (!slug) {
      throw new Error('Cannot set data for remote without slug');
    }
    this.bySlug.set(slug, {
      ts: Date.now(),
      data
    });
  }
}
// One hour
GraphQLCache.MAX_AGE_MS = 3.6e6;
class UserStore {
  constructor({
    repository,
    login = null,
    config
  }) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    // TODO: [ku 3/2018] Consider using Dexie (indexDB wrapper) like Desktop and
    // persist users across sessions
    this.allUsers = new Map();
    // Keep track of excluded users by email address.
    this.excludedUsers = new Set();
    this.subs = new eventKit.eventKitExports.CompositeDisposable();
    this.users = [];
    this.committer = lib_models_author.NULL_AUTHOR;
    this.cache = new GraphQLCache();
    this.last = {
      source: source.PENDING,
      repository: null,
      excludedUsers: this.excludedUsers
    };
    this.repositoryObserver = new lib_models_modelObserver({
      fetchData: r => index.pProps({
        committer: r.getCommitter(),
        authors: r.getAuthors({
          max: MAX_COMMITS
        }),
        remotes: r.getRemotes()
      }),
      didUpdate: () => this.loadUsers()
    });
    this.repositoryObserver.setActiveModel(repository);
    this.loginObserver = new lib_models_modelObserver({
      didUpdate: () => this.loadUsers()
    });
    this.loginObserver.setActiveModel(login);
    this.subs.add(config.observe(lib_packageConfig.configKey('excludedUsers'), value => {
      this.excludedUsers = new Set((value || '').split(/\s*,\s*/).filter(each => each.length > 0));
      this.loadUsers();
    }));
  }
  dispose() {
    this.subs.dispose();
    this.emitter.dispose();
  }
  async loadUsers() {
    const data = this.repositoryObserver.getActiveModelData();
    if (!data) return;
    this.setCommitter(data.committer);
    const githubRemotes = Array.from(data.remotes).filter(remote => remote.isGithubRepo());
    if (githubRemotes.length > 0) {
      await this.loadUsersFromGraphQL(githubRemotes);
    } else {
      this.addUsers(data.authors, source.GITLOG);
    }
    // If, for whatever reason, no committers can be added, fall back to using
    // git log committers as the last resort.
    if (this.allUsers.size === 0) {
      this.addUsers(data.authors, source.GITLOG);
    }
  }
  loadUsersFromGraphQL(remotes) {
    return Promise.all(Array.from(remotes, remote => this.loadMentionableUsers(remote)));
  }
  async getToken(loginModel, loginAccount) {
    if (!loginModel) {
      return null;
    }
    const token = await loginModel.getToken(loginAccount);
    if (token === lib_shared_keytarStrategy.UNAUTHENTICATED || token === lib_shared_keytarStrategy.INSUFFICIENT || token instanceof Error) {
      return null;
    }
    return token;
  }
  async loadMentionableUsers(_remote) {
    // TODO
    return;
    // const cached = this.cache.get(remote);
    // if (cached !== null) {
    //   this.addUsers(cached, source.GITHUBAPI);
    //   return;
    // }
    //
    // const endpoint = remote.getEndpoint();
    // const token = await this.getToken(
    //   this.loginObserver.getActiveModel(),
    //   endpoint.getLoginAccount()
    // );
    // if (!token) {
    //   return;
    // }
    //
    // // const fetchQuery = RelayNetworkLayerManager.getFetchQuery(endpoint, token);
    //
    // let hasMore = true;
    // let cursor = null;
    // const remoteUsers = [];
    //
    // while (hasMore) {
    //   const response = await fetchQuery(
    //     {
    //       name: 'GetMentionableUsers',
    //       text: `
    //       query GetMentionableUsers($owner: String!, $name: String!, $first: Int!, $after: String) {
    //         repository(owner: $owner, name: $name) {
    //           mentionableUsers(first: $first, after: $after) {
    //             nodes {
    //               login
    //               email
    //               name
    //             }
    //             pageInfo {
    //               hasNextPage
    //               endCursor
    //             }
    //           }
    //         }
    //       }
    //     `
    //     },
    //     {
    //       owner: remote.getOwner(),
    //       name: remote.getRepo(),
    //       first: 100,
    //       after: cursor
    //     }
    //   );
    //
    //   /* istanbul ignore if */
    //   if (response.errors && response.errors.length > 1) {
    //     // eslint-disable-next-line no-console
    //     console.error(
    //       `Error fetching mentionable users:\n${response.errors
    //         .map((e) => e.message)
    //         .join('\n')}`
    //     );
    //   }
    //
    //   if (!response.data || !response.data.repository) {
    //     break;
    //   }
    //
    //   const connection = response.data.repository.mentionableUsers;
    //   const authors = connection.nodes.map((node) => {
    //     if (node.email === '') {
    //       node.email = `${node.login}@users.noreply.github.com`;
    //     }
    //
    //     return new Author(node.email, node.name, node.login);
    //   });
    //   this.addUsers(authors, source.GITHUBAPI);
    //   remoteUsers.push(...authors);
    //
    //   cursor = connection.pageInfo.endCursor;
    //   hasMore = connection.pageInfo.hasNextPage;
    // }
    //
    // this.cache.set(remote, remoteUsers);
  }
  addUsers(users, nextSource) {
    let changed = false;
    if (nextSource !== this.last.source || this.repositoryObserver.getActiveModel() !== this.last.repository || this.excludedUsers !== this.last.excludedUsers) {
      changed = true;
      this.allUsers.clear();
    }
    for (const author of users) {
      let email = author.getEmail();
      if (!email) continue;
      if (!this.allUsers.has(email)) {
        changed = true;
      }
      this.allUsers.set(email, author);
    }
    if (changed) {
      this.finalize();
    }
    this.last.source = nextSource;
    this.last.repository = this.repositoryObserver.getActiveModel();
    this.last.excludedUsers = this.excludedUsers;
  }
  finalize() {
    // TODO: [ku 3/2018] consider sorting based on most recent authors or
    // commit frequency.
    const users = [];
    for (const author of this.allUsers.values()) {
      if (author.isEqual(this.committer)) continue;
      if (author.isNoReply()) continue;
      if (this.excludedUsers.has(author.getEmail() ?? '')) {
        continue;
      }
      users.push(author);
    }
    users.sort(lib_models_author.default.compare);
    this.users = users;
    this.didUpdate();
  }
  setRepository(repository) {
    this.repositoryObserver.setActiveModel(repository);
  }
  setLoginModel(login) {
    this.loginObserver.setActiveModel(login);
  }
  setCommitter(committer) {
    const changed = !this.committer.isEqual(committer);
    this.committer = committer;
    if (changed) {
      this.finalize();
    }
  }
  didUpdate() {
    this.emitter.emit('did-update', this.getUsers());
  }
  onDidUpdate(callback) {
    return this.emitter.on('did-update', callback);
  }
  getUsers() {
    return this.users;
  }
}

exports.default = UserStore;
exports.source = source;
