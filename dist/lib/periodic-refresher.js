'use strict';

var lib_gitPromptServer = require('../worker-manager.js');
require('atom');
require('electron');
require('../event-kit.js');
require('path');
require('querystring');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../solid.js');
require('./atom/pane-item.js');
require('../web.js');
require('./items/stub-item.js');
require('./atom/uri-pattern.js');
require('url');
require('../index2.js');
require('./models/model-observer.js');
require('./models/patch/patch-buffer.js');
require('../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('./async-queue.js');
require('net');
require('./models/author.js');
require('./models/patch/file.js');
require('./models/branch.js');
require('../console.js');
require('./models/patch/patch.js');
require('./models/patch/hunk.js');
require('./models/patch/region.js');
require('./models/patch/multi-file-patch.js');
require('./models/operation-states.js');
require('./models/remote.js');
require('./models/endpoint.js');
require('./models/repository-states/cache/keys.js');
require('./atom/octicon.js');
require('../index4.js');
require('./atom/commands.js');
require('./atom/button.js');
require('./views/file-patch-meta-view.js');
require('./atom/keystroke.js');
require('./views/loading-view.js');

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
    lib_gitPromptServer.autobind(this, 'refreshNow');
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
