'use strict';

/**
 * Uniformly trigger a refetch of all GraphQL query containers within a scoped
 * hierarchy.
 */
class Refresher {
  constructor() {
    this.retryByKey = new Map();
  }
  setRetryCallback(key, retryCallback) {
    this.retryByKey.set(key, retryCallback);
  }
  trigger() {
    for (const [_, retryCallback] of this.retryByKey) {
      retryCallback();
    }
  }
  deregister(key) {
    this.retryByKey.delete(key);
  }
  dispose() {
    this.retryByKey.clear();
  }
}

module.exports = Refresher;
