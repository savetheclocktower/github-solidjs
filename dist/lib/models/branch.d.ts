export interface AbstractBranch {
    getName(): string;
    getShortRef(): string;
    getFullRef(): string;
    getRemoteName(): string;
    getRemoteRef(): string;
    getShortRemoteRef(): string;
    getRefSpec(action: 'PUSH' | 'PULL'): string;
    getSha(): string;
    getUpstream(): AbstractBranch;
    getPush(): AbstractBranch;
    isHead(): boolean;
    isDetached(): boolean;
    isRemoteTracking(): boolean;
    isPresent(): boolean;
    inspect(): string;
}
export default class Branch implements AbstractBranch {
    name: string;
    upstream: AbstractBranch;
    push: AbstractBranch;
    head: boolean;
    attributes: Record<symbol, any> & {
        sha?: string;
    };
    constructor(name: string, upstream?: AbstractBranch, push?: AbstractBranch, head?: boolean, attributes?: Record<symbol | string, any>);
    static createDetached(describe: string): Branch;
    static createRemoteTracking(refName: string, remoteName: string | undefined | null, remoteRef: string | undefined | null): Branch;
    getName(): string;
    getShortRef(): string;
    getFullRef(): string;
    getRemoteName(): any;
    getRemoteRef(): any;
    getShortRemoteRef(): any;
    getRefSpec(action: 'PUSH' | 'PULL'): string;
    getSha(): string;
    getUpstream(): AbstractBranch;
    getPush(): AbstractBranch;
    isHead(): boolean;
    isDetached(): boolean;
    isRemoteTracking(): boolean;
    isPresent(): boolean;
    inspect(): string;
}
export interface AbstractBranch {
    getName(): string;
    getShortRef(): string;
    getFullRef(): string;
    getRemoteName(): string;
    getRemoteRef(): string;
    getShortRemoteRef(): string;
    getRefSpec(action: 'PULL' | 'PUSH'): string;
    getSha(): string;
    getUpstream(): AbstractBranch;
    getPush(): AbstractBranch;
    isHead(): boolean;
    isDetached(): boolean;
    isRemoteTracking(): boolean;
    isPresent(): boolean;
    inspect(): string;
}
export declare const NULL_BRANCH: {
    getName(): string;
    getShortRef(): string;
    getFullRef(): string;
    getSha(): string;
    getUpstream(): AbstractBranch;
    getPush(): AbstractBranch;
    isHead(): false;
    getRemoteName(): string;
    getRemoteRef(): string;
    getShortRemoteRef(): string;
    isDetached(): false;
    isRemoteTracking(): false;
    isPresent(): false;
    getRefSpec(_action: "PUSH" | "PULL"): string;
    inspect(): string;
};
