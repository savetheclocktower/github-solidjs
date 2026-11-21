'use strict';

var lib_packageConfig = require('./package-config.js');
var index = require('../index.js');
var path = require('path');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

/**
 * The maximum number of marks within a single `DurationSet`. A `DurationSet`
 * will be automatically finished if this many marks are recorded.
 */
const MAXIMUM_MARKS = 100;
/**
 * Flush all non-active `DurationSet`s to disk each time that this many marks
 * have accumulated.
 */
const PERSIST_INTERVAL = 1000;
/**
 * A sequence of durations measured from a fixed beginning point.
 */
class DurationSet {
  constructor(name) {
    this.marks = [];
    this.markCount = 0;
    this.name = name;
    this.startTimestamp = performance.now();
    if (atom.config.get(lib_packageConfig.configKey('performanceToConsole'))) {
      // eslint-disable-next-line no-console
      console.log('%cbegin %c%s:begin', 'font-weight: bold', 'font-weight: normal; font-style: italic; color: blue', this.name);
    }
    if (atom.config.get(lib_packageConfig.configKey('performanceToProfile'))) {
      // eslint-disable-next-line no-console
      console.profile(this.name);
    }
  }
  mark(eventName) {
    const duration = performance.now() - this.startTimestamp;
    if (atom.config.get(lib_packageConfig.configKey('performanceToConsole'))) {
      // eslint-disable-next-line no-console
      console.log('%cmark %c%s:%s %c%dms', 'font-weight: bold', 'font-weight: normal; font-style: italic; color: blue', this.name, eventName, 'font-style: normal; color: black', duration);
    }
    if (atom.config.get(lib_packageConfig.configKey('performanceToDirectory')) !== '') {
      this.marks.push({
        eventName,
        duration
      });
    }
    this.markCount++;
    if (this.markCount >= MAXIMUM_MARKS) {
      this.finish();
    }
  }
  finish() {
    this.mark('finish');
    if (atom.config.get(lib_packageConfig.configKey('performanceToProfile'))) {
      // eslint-disable-next-line no-console
      console.profileEnd(this.name);
    }
  }
  serialize() {
    return {
      name: this.name,
      markers: this.marks
    };
  }
  getCount() {
    return this.marks.length;
  }
}
let totalMarkCount = 0;
let durationSets = [];
const ACTIVE_SETS = new Map();
function shouldCapture(seriesName, eventName) {
  const anyActive = ['Console', 'Directory', 'Profile'].some(kind => {
    const value = atom.config.get(lib_packageConfig.configKey(`performanceTo${kind}`));
    return value !== '' && value !== false;
  });
  if (!anyActive) {
    return false;
  }
  const mask = new RegExp(atom.config.get(lib_packageConfig.configKey('performanceMask')));
  if (!mask.test(`${seriesName}:${eventName}`)) {
    return false;
  }
  return true;
}
const Yardstick = {
  async save() {
    const destDir = atom.config.get(lib_packageConfig.configKey('performanceToDirectory'));
    if (destDir === '' || destDir === undefined || destDir === null) {
      return;
    }
    const fileName = path__namespace.join(destDir, `performance-${Date.now()}.json`);
    await new Promise((resolve, reject) => {
      index.libExports.ensureDir(destDir, err => err ? reject(err) : resolve());
    });
    const payload = JSON.stringify(durationSets.map(set => set.serialize()));
    await index.libExports.writeFile(fileName, payload, {
      encoding: 'utf8'
    });
    if (atom.config.get(lib_packageConfig.configKey('performanceToConsole'))) {
      // eslint-disable-next-line no-console
      console.log('%csaved %c%d series to %s', 'font-weight: bold', 'font-weight: normal; color: black', durationSets.length, fileName);
    }
    durationSets = [];
  },
  begin(seriesName) {
    if (!shouldCapture(seriesName, 'begin')) {
      return;
    }
    const ds = new DurationSet(seriesName);
    ACTIVE_SETS.set(seriesName, ds);
  },
  mark(seriesName, eventName) {
    if (Array.isArray(seriesName)) {
      for (let item of seriesName) {
        this.mark(item, eventName);
      }
      return;
    }
    if (!shouldCapture(seriesName, eventName)) {
      return;
    }
    const ds = ACTIVE_SETS.get(seriesName);
    ds?.mark(eventName);
  },
  finish(seriesName) {
    if (Array.isArray(seriesName)) {
      for (let item of seriesName) {
        this.finish(item);
      }
      return;
    }
    if (!shouldCapture(seriesName, 'finish')) {
      return;
    }
    const ds = ACTIVE_SETS.get(seriesName);
    if (ds === undefined) {
      return;
    }
    ds.finish();
    durationSets.push(ds);
    ACTIVE_SETS.delete(seriesName);
    totalMarkCount += ds.getCount();
    if (totalMarkCount >= PERSIST_INTERVAL) {
      totalMarkCount = 0;
      this.save();
    }
  },
  async flush() {
    durationSets.push(...ACTIVE_SETS.values());
    ACTIVE_SETS.clear();
    await this.save();
  }
};

module.exports = Yardstick;
