import { AbstractAuthor } from './author';
import ModelObserver from './model-observer';
import Remote from './remote';
import GithubLoginModel from './github-login-model';
import Repository from './repository';
import { Config } from 'atom';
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
    get<TData = any>(remote: any): TData | null;
    set<TData = any>(remote: Remote, data: TData): void;
}
export default class UserStore {
    emitter: any;
    allUsers: Map<string, AbstractAuthor>;
    excludedUsers: Set<string>;
    subs: any;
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
        remotes: Remote[];
    }>;
    loginObserver: ModelObserver<GithubLoginModel>;
    constructor({ repository, login, config }: {
        repository: Repository;
        login: GithubLoginModel;
        config: Config;
    });
    dispose(): void;
    loadUsers(): Promise<void>;
    loadUsersFromGraphQL(remotes: any): Promise<void[]>;
    getToken(loginModel: any, loginAccount: any): Promise<any>;
    loadMentionableUsers(remote: any): Promise<void>;
    addUsers(users: AbstractAuthor[], nextSource?: DataSource): void;
    finalize(): void;
    setRepository(repository: any): void;
    setLoginModel(login: any): void;
    setCommitter(committer: any): void;
    didUpdate(): void;
    onDidUpdate(callback: any): any;
    getUsers(): AbstractAuthor[];
}
export {};
