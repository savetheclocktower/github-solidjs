'use strict';

var eventKit = require('../../../event-kit-C8-2dERA.js');

class ResolutionProgress {
  constructor() {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.markerCountByPath = new Map();
  }
  didUpdate() {
    this.emitter.emit('did-update');
  }
  onDidUpdate(cb) {
    return this.emitter.on('did-update', cb);
  }
  reportMarkerCount(filePath, count) {
    const previous = this.markerCountByPath.get(filePath);
    this.markerCountByPath.set(filePath, count);
    if (count !== previous) {
      this.didUpdate();
    }
  }
  getRemaining(filePath) {
    return this.markerCountByPath.get(filePath);
  }
  isEmpty() {
    return this.markerCountByPath.size === 0;
  }
}

module.exports = ResolutionProgress;
