import { Config } from 'atom';
import { CompositeDisposable, Emitter } from 'event-kit';
import { AbstractAuthor } from './author';
import GithubLoginModel from './github-login-model';
import ModelObserver from './model-observer';
import { AbstractRemote } from './remote';
import RemoteSet from './remote-set';
import Repository from './repository';
export declare const source: {
    PENDING: symbol;
    GITLOG: symbol;
    GITHUBAPI: symbol;
};
type DataSourceMap = typeof source;
type DataSource = DataSourceMap[keyof DataSourceMap];
declare class GraphQLCache {
    static MAX_AGE_MS: number;
    bySlug: Map<string, {
        ts: number;
        data: unknown;
    }>;
    constructor();
    get<TData = any>(remote: AbstractRemote): TData | null;
    set<TData = any>(remote: AbstractRemote, data: TData): void;
}
export default class UserStore {
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    allUsers: Map<string, AbstractAuthor>;
    excludedUsers: Set<string>;
    subs: CompositeDisposable;
    users: AbstractAuthor[];
    committer: AbstractAuthor;
    last: {
        source?: DataSource;
        repository: Repository | null;
        excludedUsers: Set<string>;
    };
    cache: GraphQLCache;
    repositoryObserver: ModelObserver<Repository, {
        committer: AbstractAuthor;
        authors: AbstractAuthor[];
        remotes: RemoteSet;
    }>;
    loginObserver: ModelObserver<GithubLoginModel>;
    constructor({ repository, login, config }: {
        repository: Repository;
        login?: GithubLoginModel | null;
        config: Config;
    });
    dispose(): void;
    loadUsers(): Promise<void>;
    loadUsersFromGraphQL(remotes: AbstractRemote[]): Promise<void[]>;
    getToken(loginModel: GithubLoginModel | undefined | null, loginAccount: string): Promise<string | typeof import("../shared/keytar-strategy").UNAUTHORIZED | null>;
    loadMentionableUsers(_remote: AbstractRemote): Promise<void>;
    addUsers(users: AbstractAuthor[], nextSource?: DataSource): void;
    finalize(): void;
    setRepository(repository: Repository): void;
    setLoginModel(login: GithubLoginModel): void;
    setCommitter(committer: AbstractAuthor): void;
    didUpdate(): void;
    onDidUpdate(callback: () => unknown): import("event-kit").Disposable;
    getUsers(): AbstractAuthor[];
}
export {};
