import { UNAUTHORIZED, PasswordOutcome } from '../shared/keytar-strategy';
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
    emitter: any;
    checked: Map<unknown, unknown>;
    constructor(Strategy?: null);
    getStrategy(): Promise<LoginStrategy>;
    getToken(account: string): Promise<string | PasswordOutcome>;
    setToken(account: any, token: any): Promise<void>;
    removeToken(account: any): Promise<void>;
    getScopes(host: any, token: any): Promise<string[] | typeof UNAUTHORIZED>;
    didUpdate(): void;
    onDidUpdate(cb: any): any;
    destroy(): void;
}
