export type ConflictSource = 'ours' | 'theirs' | 'base';
type ConflictSourceActions<T> = Record<ConflictSource | 'default', () => T>;
export declare function assertIsConflictSource(name: string): asserts name is ConflictSource;
export declare class Source {
    name: ConflictSource;
    uiString: string;
    cssClass: string;
    constructor(name: string, uiString: string, cssClass: string);
    when<T>(actions: ConflictSourceActions<T>): T;
    getName(): ConflictSource;
    getCSSClass(): string;
    getBannerCSSClass(): string;
    getBlockCSSClass(): string;
    toUIString(): string;
    toString(): string;
}
export declare const OURS: Source;
export declare const THEIRS: Source;
export declare const BASE: Source;
export {};
