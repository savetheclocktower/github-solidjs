import { LoginStrategy } from '../models/github-login-model';
export declare const UNAUTHENTICATED: unique symbol;
export declare const INSUFFICIENT: unique symbol;
export declare const UNAUTHORIZED: unique symbol;
export type PasswordOutcome = typeof UNAUTHENTICATED | typeof INSUFFICIENT | typeof UNAUTHORIZED;
export declare class KeytarStrategy implements LoginStrategy {
    static get keytar(): typeof import('keytar');
    static isValid(): Promise<boolean>;
    getPassword(service: string, account: string): Promise<string | typeof UNAUTHENTICATED>;
    replacePassword(service: string, account: string, password: string): Promise<void>;
    deletePassword(service: string, account: string): Promise<boolean>;
}
export declare class SecurityBinaryStrategy implements LoginStrategy {
    static isValid(): boolean;
    getPassword(service: string, account: string): Promise<string | typeof UNAUTHENTICATED>;
    replacePassword(service: string, account: string, newPassword: string): Promise<string>;
    deletePassword(service: string, account: string): Promise<string>;
    exec(securityArgs: string[], { binary }?: {
        binary: string;
    }): Promise<string>;
}
export declare class InMemoryStrategy {
    static isValid(): boolean;
    passwordsByService: Map<string, Map<string, string>>;
    constructor();
    getPassword(service: string, account: string): any;
    replacePassword(service: string, account: string, newPassword: string): void;
    deletePassword(service: string, account: string): void;
}
export declare class FileStrategy {
    filePath: string | undefined;
    static isValid(): boolean;
    constructor();
    getPassword(service: string, account: string): Promise<any>;
    replacePassword(service: string, account: string, password: string): Promise<void>;
    deletePassword(service: string, account: string): Promise<void>;
    load(): any;
    save(payload: any): Promise<void>;
    modify(callback: (payload: any) => unknown): Promise<void>;
}
export declare function createStrategy(): Promise<LoginStrategy>;
