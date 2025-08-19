import yubikiri from 'yubikiri';
import { Emitter, CompositeDisposable } from 'event-kit';

// import RelayNetworkLayerManager from '../relay-network-layer-manager';
import Author, { AbstractAuthor, NULL_AUTHOR } from './author';
import { UNAUTHENTICATED, INSUFFICIENT } from '../shared/keytar-strategy';
import ModelObserver from './model-observer';
import Remote from './remote';
import GithubLoginModel from './github-login-model';
import Repository from './repository';
import { Config } from 'atom';

// This is a guess about what a reasonable value is. Can adjust if performance is poor.
const MAX_COMMITS = 5000;

export const source = {
  PENDING: Symbol('pending'),
  GITLOG: Symbol('git log'),
  GITHUBAPI: Symbol('github API'),
};

type DataSourceMap = typeof source;

type DataSource = DataSourceMap[keyof DataSourceMap];

class GraphQLCache {
  // One hour
  static MAX_AGE_MS = 3.6e6

  bySlug = new Map<string, { ts: number, data: unknown }>();

  constructor() {
    this.bySlug = new Map();
  }

  get<TData = any>(remote): TData | null {
    const slug = remote.getSlug();
    if (!slug) {
      throw new Error('Cannot get data for remote without slug')
    }
    const { ts, data } = this.bySlug.get(slug) || {
      ts: -Infinity,
      data: {},
    };

    if (Date.now() - ts > GraphQLCache.MAX_AGE_MS) {
      this.bySlug.delete(slug);
      return null;
    }

    return data as TData;
  }

  set<TData = any>(remote: Remote, data: TData) {
    let slug = remote.getSlug();
    if (!slug) {
      throw new Error('Cannot set data for remote without slug')
    }
    this.bySlug.set(slug, { ts: Date.now(), data });
  }
}

export default class UserStore {
  emitter = new Emitter();

  // TODO: [ku 3/2018] Consider using Dexie (indexDB wrapper) like Desktop and
  // persist users across sessions
  allUsers = new Map<string, AbstractAuthor>();

  // Keep track of excluded users by email address.
  excludedUsers = new Set<string>;

  subs = new CompositeDisposable();

  users: AbstractAuthor[] = [];
  committer: AbstractAuthor = NULL_AUTHOR;

  last: {
    source: DataSource,
    repository: Repository | null,
    excludedUsers: Set<string>
  }

  cache = new GraphQLCache();

  repositoryObserver: ModelObserver<Repository, {
    committer: AbstractAuthor,
    authors: AbstractAuthor[],
    remotes: Remote[]
  }>
  loginObserver: ModelObserver<GithubLoginModel>

  constructor(
    { repository, login, config }: {
      repository: Repository,
      login: GithubLoginModel,
      config: Config
    }) {
    this.last = {
      source: source.PENDING,
      repository: null,
      excludedUsers: this.excludedUsers,
    };

    this.repositoryObserver = new ModelObserver({
      fetchData: r => yubikiri({
        committer: r.getCommitter(),
        authors: r.getAuthors({ max: MAX_COMMITS }),
        remotes: r.getRemotes(),
      }),
      didUpdate: () => this.loadUsers(),
    });
    this.repositoryObserver.setActiveModel(repository);

    this.loginObserver = new ModelObserver({
      didUpdate: () => this.loadUsers(),
    });
    this.loginObserver.setActiveModel(login);

    this.subs.add(
      config.observe('github.excludedUsers', value => {
        this.excludedUsers = new Set(
          (value || '').split(/\s*,\s*/).filter(each => each.length > 0)
        );
        this.loadUsers();
      }),
    );
  }

  dispose() {
    this.subs.dispose();
    this.emitter.dispose();
  }

  async loadUsers() {
    const data = this.repositoryObserver.getActiveModelData();

    if (!data) return;

    this.setCommitter(data.committer);

    const githubRemotes = Array.from(data.remotes)
      .filter(remote => remote.isGithubRepo());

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
    return Promise.all(
      Array.from(remotes, remote => this.loadMentionableUsers(remote)),
    );
  }

  async getToken(loginModel, loginAccount) {
    if (!loginModel) {
      return null;
    }
    const token = await loginModel.getToken(loginAccount);
    if (token === UNAUTHENTICATED || token === INSUFFICIENT || token instanceof Error) {
      return null;
    }
    return token;
  }

  async loadMentionableUsers(remote) {
    // TODO
    return;
    const cached = this.cache.get(remote);
    if (cached !== null) {
      this.addUsers(cached, source.GITHUBAPI);
      return;
    }

    const endpoint = remote.getEndpoint();
    const token = await this.getToken(this.loginObserver.getActiveModel(), endpoint.getLoginAccount());
    if (!token) {
      return;
    }

    // const fetchQuery = RelayNetworkLayerManager.getFetchQuery(endpoint, token);

    let hasMore = true;
    let cursor = null;
    const remoteUsers = [];

    while (hasMore) {
      const response = await fetchQuery({
        name: 'GetMentionableUsers',
        text: `
          query GetMentionableUsers($owner: String!, $name: String!, $first: Int!, $after: String) {
            repository(owner: $owner, name: $name) {
              mentionableUsers(first: $first, after: $after) {
                nodes {
                  login
                  email
                  name
                }
                pageInfo {
                  hasNextPage
                  endCursor
                }
              }
            }
          }
        `,
      }, {
        owner: remote.getOwner(),
        name: remote.getRepo(),
        first: 100,
        after: cursor,
      });

      /* istanbul ignore if */
      if (response.errors && response.errors.length > 1) {
        // eslint-disable-next-line no-console
        console.error(`Error fetching mentionable users:\n${response.errors.map(e => e.message).join('\n')}`);
      }

      if (!response.data || !response.data.repository) {
        break;
      }

      const connection = response.data.repository.mentionableUsers;
      const authors = connection.nodes.map(node => {
        if (node.email === '') {
          node.email = `${node.login}@users.noreply.github.com`;
        }

        return new Author(node.email, node.name, node.login);
      });
      this.addUsers(authors, source.GITHUBAPI);
      remoteUsers.push(...authors);

      cursor = connection.pageInfo.endCursor;
      hasMore = connection.pageInfo.hasNextPage;
    }

    this.cache.set(remote, remoteUsers);
  }

  addUsers(users: AbstractAuthor[], nextSource: DataSource) {
    let changed = false;

    if (
      nextSource !== this.last.source ||
      this.repositoryObserver.getActiveModel() !== this.last.repository ||
      this.excludedUsers !== this.last.excludedUsers
    ) {
      changed = true;
      this.allUsers.clear();
    }

    for (const author of users) {
      if (!this.allUsers.has(author.getEmail())) {
        changed = true;
      }
      this.allUsers.set(author.getEmail(), author);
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
      if (this.excludedUsers.has(author.getEmail())) {
        continue;
      }

      users.push(author);
    }
    users.sort(Author.compare);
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
