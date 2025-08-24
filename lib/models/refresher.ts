type RetryCallback = () => unknown;

/**
 * Uniformly trigger a refetch of all GraphQL query containers within a scoped
 * hierarchy.
 */
export default class Refresher {
  retryByKey = new Map<string | symbol, RetryCallback>();

  setRetryCallback(key: string | symbol, retryCallback: RetryCallback) {
    this.retryByKey.set(key, retryCallback);
  }

  trigger() {
    for (const [_, retryCallback] of this.retryByKey) {
      retryCallback();
    }
  }

  deregister(key: string | symbol) {
    this.retryByKey.delete(key);
  }

  dispose() {
    this.retryByKey.clear();
  }
}
