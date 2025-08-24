import { LoginStrategy } from '../models/github-login-model';
export declare const UNAUTHENTICATED: unique symbol;
export declare const INSUFFICIENT: unique symbol;
export declare const UNAUTHORIZED: unique symbol;
export type PasswordOutcome = typeof UNAUTHENTICATED | typeof INSUFFICIENT | typeof UNAUTHORIZED;
export declare class KeytarStrategy implements LoginStrategy {
    static get keytar(): any;
    static isValid(): Promise<boolean>;
    getPassword(service: any, account: any): Promise<any>;
    replacePassword(service: any, account: any, password: any): Promise<string>;
    deletePassword(service: any, account: any): any;
}
export declare class SecurityBinaryStrategy implements LoginStrategy {
    static isValid(): boolean;
    getPassword(service: any, account: any): Promise<string | typeof UNAUTHENTICATED>;
    replacePassword(service: string, account: string, newPassword: string): Promise<string>;
    deletePassword(service: any, account: any): Promise<string>;
    exec(securityArgs: any, { binary }?: {
        binary: string;
    }): Promise<string>;
}
export declare class InMemoryStrategy {
    static isValid(): boolean;
    passwordsByService: Map<string, Map<string, string>>;
    constructor();
    getPassword(service: any, account: any): any;
    replacePassword(service: any, account: any, newPassword: any): void;
    deletePassword(service: any, account: any): void;
}
export declare class FileStrategy {
    filePath: string | undefined;
    static isValid(): boolean;
    constructor();
    getPassword(service: string, account: string): Promise<any>;
    replacePassword(service: any, account: any, password: any): Promise<void>;
    deletePassword(service: any, account: any): Promise<void>;
    load(): any;
    save(payload: any): Promise<void>;
    modify(callback: any): Promise<void>;
}
export declare function createStrategy(): Promise<LoginStrategy>;
