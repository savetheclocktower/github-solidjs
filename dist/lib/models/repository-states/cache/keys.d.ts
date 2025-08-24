import { Cache } from '../present';
export type CacheOrGroupKey = CacheKey | GroupKey;
export interface AbstractCacheKey {
    removeFromCache(cache: Cache): void;
}
export declare class CacheKey implements AbstractCacheKey {
    primary: string;
    groups: string[];
    constructor(primary: string, groups?: string[]);
    getPrimary(): string;
    getGroups(): string[];
    removeFromCache(cache: Cache, withoutGroup?: string | null): void;
    toString(): string;
}
export declare class GroupKey implements AbstractCacheKey {
    group: string;
    constructor(group: string);
    removeFromCache(cache: Cache): void;
    toString(): string;
}
export declare const Keys: {
    statusBundle: CacheKey;
    stagedChanges: CacheKey;
    filePatch: {
        _optKey: ({ staged }: {
            staged?: boolean;
        }) => "s" | "u";
        oneWith: (fileName: string, options: {
            staged?: boolean;
            baseCommit?: string;
        }) => CacheKey;
        eachWithFileOpts: (fileNames: string[], opts: any) => GroupKey[];
        eachNonHeadWithFiles: (fileNames: string[]) => GroupKey[];
        allAgainstNonHead: GroupKey;
        eachWithOpts: (...opts: any[]) => GroupKey[];
        all: GroupKey;
    };
    index: {
        oneWith: (fileName: string) => CacheKey;
        all: GroupKey;
    };
    lastCommit: CacheKey;
    recentCommits: CacheKey;
    authors: CacheKey;
    branches: CacheKey;
    headDescription: CacheKey;
    remotes: CacheKey;
    config: {
        _optKey: (options: {
            local?: boolean;
        }) => "" | "l";
        oneWith: (setting: string, options: any) => CacheKey;
        eachWithSetting: (setting: string) => CacheKey[];
        all: GroupKey;
    };
    blob: {
        oneWith: (sha: string) => CacheKey;
    };
    workdirOperationKeys: (fileNames: string[]) => (CacheKey | GroupKey)[];
    cacheOperationKeys: (fileNames: string[]) => (CacheKey | GroupKey)[];
    headOperationKeys: () => (CacheKey | GroupKey)[];
};
