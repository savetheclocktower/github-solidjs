'use strict';

var lib_helpers = require('../helpers.js');
require('atom');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('./items/changed-file-item.js');
require('./atom/uri-pattern.js');
require('url');
require('./package-config.js');
require('../package-json.js');
require('./items/file-patch-pane-item.js');
require('./atom/base-pane-item.js');
require('../event-kit.js');
require('./models/author.js');

const REFRESH_MAP_PER_UNIQUE_ID = new WeakMap();
class PeriodicRefresher {
  static getRefreshMap(uniqueId) {
    let refreshMap = REFRESH_MAP_PER_UNIQUE_ID.get(uniqueId);
    if (!refreshMap) {
      refreshMap = new Map();
      REFRESH_MAP_PER_UNIQUE_ID.set(uniqueId, refreshMap);
    }
    return refreshMap;
  }
  constructor(uniqueId, options) {
    lib_helpers.autobind(this, 'refreshNow');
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

module.exports = PeriodicRefresher;
