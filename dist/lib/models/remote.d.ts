import { Endpoint } from './endpoint';
export interface AbstractRemote {
    getName(): string;
    getUrl(): string | undefined;
    isGithubRepo(): boolean;
    getDomain(): string | null;
    getProtocol(): string | null;
    getOwner(): string | null;
    getRepo(): string | null;
    getNameOr(fallback: string): string;
    getSlug(): string | null;
    getEndpoint(): Endpoint | null;
    getEndpointOrDotcom(): Endpoint;
    isPresent(): boolean;
}
export default class Remote implements AbstractRemote {
    name: string;
    url?: string;
    githubRepo: boolean;
    domain: string | null;
    protocol: string | null;
    owner: string | null;
    repo: string | null;
    constructor(name: string, url?: string);
    getSlug(): string | null;
    getEndpoint(): Endpoint | null;
    getEndpointOrDotcom(): Endpoint;
    isPresent(): boolean;
    getName(): string;
    getNameOr(_fallback: string): string;
    getUrl(): string | undefined;
    isGithubRepo(): boolean;
    getProtocol(): string | null;
    getDomain(): string | null;
    getOwner(): string | null;
    getRepo(): string | null;
}
export declare const NULL_REMOTE: Readonly<{
    getName(): "";
    getUrl(): "";
    isGithubRepo(): false;
    getDomain(): null;
    getProtocol(): null;
    getOwner(): null;
    getRepo(): null;
    getNameOr(fallback: string): string;
    getSlug(): null;
    getEndpoint(): null;
    getEndpointOrDotcom(): Endpoint;
    isPresent(): false;
}>;
