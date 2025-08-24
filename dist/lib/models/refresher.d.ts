type RetryCallback = () => unknown;
/**
 * Uniformly trigger a refetch of all GraphQL query containers within a scoped
 * hierarchy.
 */
export default class Refresher {
    retryByKey: Map<string | symbol, RetryCallback>;
    setRetryCallback(key: string | symbol, retryCallback: RetryCallback): void;
    trigger(): void;
    deregister(key: string | symbol): void;
    dispose(): void;
}
export {};
