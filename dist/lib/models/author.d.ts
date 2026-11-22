declare const NEW: unique symbol;
export declare const NO_REPLY_GITHUB_EMAIL = "noreply@github.com";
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
export default class Author {
    static createNew(email: string, fullName: string): Author;
    static compare(a: AbstractAuthor, b: AbstractAuthor): 0 | 1 | -1;
    email: string | null;
    fullName: string;
    login: string | null;
    new: boolean;
    avatarUrl: string;
    constructor(email: string | null, fullName: string, login?: string | null, isNew?: typeof NEW | null, avatarUrl?: string | null);
    isNoReply(): boolean;
    hasLogin(): boolean;
    getEmail(): string | null;
    getAvatarUrl(): string;
    getFullName(): string;
    getLogin(): string | null;
    isNew(): boolean;
    isPresent(): boolean;
    matches(other: AbstractAuthor): boolean;
    isEqual(other: AbstractAuthor): boolean;
    toString(): string;
}
export declare const NULL_AUTHOR: Readonly<{
    getEmail: () => "";
    getAvatarUrl: () => "";
    getFullName: () => "";
    getLogin: () => null;
    isNoReply: () => false;
    hasLogin: () => false;
    isNew: () => false;
    isPresent: () => false;
    matches(other: AbstractAuthor): boolean;
    isEqual(other: AbstractAuthor): boolean;
    toString(): string;
}>;
export {};
