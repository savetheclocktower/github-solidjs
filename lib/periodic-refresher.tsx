import { autobind } from './helpers';

const REFRESH_MAP_PER_UNIQUE_ID = new WeakMap<object, Map<string, number>>();

interface PeriodicRefresherOptions {
  interval(): number;
  getCurrentId(): string;
  minimumIntervalPerId: number;
  refresh(): void;
}

export default class PeriodicRefresher<T extends object = object> {
  uniqueId: T;
  options: PeriodicRefresherOptions;

  _refreshesPerId: Map<string, number>;
  _timer?: NodeJS.Timeout;

  static getRefreshMap(uniqueId: object) {
    let refreshMap = REFRESH_MAP_PER_UNIQUE_ID.get(uniqueId);
    if (!refreshMap) {
      refreshMap = new Map();
      REFRESH_MAP_PER_UNIQUE_ID.set(uniqueId, refreshMap);
    }

    return refreshMap;
  }

  constructor(uniqueId: T, options: PeriodicRefresherOptions) {
    autobind(this, 'refreshNow');

    this.uniqueId = uniqueId;
    this.options = options;
    this._refreshesPerId = PeriodicRefresher.getRefreshMap(uniqueId);
  }

  start() {
    if (!this._timer) {
      this._scheduleNext();
    }
  }

  _clearTimer() {
    if (this._timer) {
      clearTimeout(this._timer);
      delete this._timer;
    }
  }

  _scheduleNext() {
    this._timer = setTimeout(this.refreshNow, this.options.interval());
  }

  refreshNow(force = false) {
    const currentId = this.options.getCurrentId();
    const lastRefreshForId = this._refreshesPerId.get(currentId) || 0;
    const delta = performance.now() - lastRefreshForId;
    if (force || delta > this.options.minimumIntervalPerId) {
      this._refreshesPerId.set(currentId, performance.now());
      this.options.refresh();
    }
    // Schedule another refresh if one is already scheduled
    if (this._timer) {
      this._clearTimer();
      this._scheduleNext();
    }
  }

  destroy() {
    this._clearTimer();
  }
}
