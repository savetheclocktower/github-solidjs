import { Emitter } from 'event-kit';
import { PasswordOutcome, UNAUTHORIZED } from '../shared/keytar-strategy';
export type Token = string | PasswordOutcome | Error;
export interface LoginStrategy {
    getPassword(name: string, account: string): Promise<string | PasswordOutcome | undefined>;
    replacePassword(service: string, account: string, newPassword: string): unknown;
    deletePassword(service: string, account: string): unknown;
}
export interface LoginStrategyConstructor {
    new (): LoginStrategy;
    isValid(): boolean | Promise<boolean>;
}
export default class GithubLoginModel {
    static REQUIRED_SCOPES: string[];
    static get(): GithubLoginModel;
    _Strategy: LoginStrategyConstructor | null;
    _strategy: LoginStrategy | null;
    emitter: Emitter<{
        [key: string]: any;
    }, {}>;
    checked: Map<string, boolean | PasswordOutcome>;
    constructor(Strategy?: LoginStrategyConstructor | null);
    getStrategy(): Promise<LoginStrategy>;
    getToken(account: string): Promise<string | PasswordOutcome | Error>;
    setToken(account: string, token: string): Promise<void>;
    removeToken(account: string): Promise<void>;
    getScopes(host: string, token: string): Promise<string[] | typeof UNAUTHORIZED>;
    didUpdate(): void;
    onDidUpdate(cb: () => unknown): import("event-kit").Disposable;
    destroy(): void;
}
