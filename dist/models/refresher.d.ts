type RetryCallback = () => unknown;
/**
 * Uniformly trigger a refetch of all GraphQL query containers within a scoped
 * hierarchy.
 */
export default class Refresher {
    retryByKey: Map<string, RetryCallback>;
    setRetryCallback(key: any, retryCallback: any): void;
    trigger(): void;
    deregister(key: any): void;
    dispose(): void;
}
export {};
