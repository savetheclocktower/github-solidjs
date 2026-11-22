/**
 * API endpoint for a GitHub instance — either dotcom or an Enterprise
 * installation.
 */
export declare class Endpoint {
    host: string;
    apiHost: string;
    apiRoute: string;
    constructor(host: string, apiHost: string, apiRouteParts: string[]);
    getRestURI(...parts: string[]): string;
    getGraphQLRoot(): string;
    getRestRoot(): string;
    getHost(): string;
    getLoginAccount(): string;
}
export declare const DOTCOM: Endpoint;
export declare function getEndpoint(host: string): Endpoint;
