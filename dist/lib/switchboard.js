'use strict';

var eventKit = require('../event-kit.js');

const EVENT_NAMES = ['UpdateRepository', 'BeginStageOperation', 'FinishStageOperation', 'ChangePatch', 'ScheduleActiveContextUpdate', 'BeginActiveContextUpdate', 'FinishActiveContextUpdate', 'FinishRender', 'FinishContextChangeRender', 'FinishRepositoryRefresh'];
/**
 * Register callbacks and construct `Promise`s to wait for the next occurrence
 * of specific events that occur throughout the data refresh and rendering
 * cycle.
 */
// eslint-disable-next-line @typescript-eslint/no-unsafe-declaration-merging
class Switchboard {
  constructor() {
    this.promises = new Map();
    this.emitter = new eventKit.eventKitExports.Emitter();
  }
  /**
   * Invoke a callback each time that a desired event is observed. Return a
   * Disposable that can be used to unsubscribe from events.
   *
   * In general, you should use the more specific `onDidXyz` methods.
   */
  onDid(eventName, callback) {
    return this.emitter.on(`did-${eventName}`, callback);
  }
  /**
   * Indicate that a named event has been observed, firing any callbacks and
   * resolving any Promises that were created for this event. Optionally
   * provide a payload with more information.
   *
   * In general, you should prefer the more specific `didXyz()` methods.
   */
  did(eventName, payload) {
    this.emitter.emit(`did-${eventName}`, payload);
  }
  /**
   * Retrieve a `Promise` that will be resolved the next time a desired event
   * is observed.
   *
   * In general, you should prefer the more specific `getXyzPromise()` methods.
   */
  getPromise(eventName) {
    const existing = this.promises.get(eventName);
    if (existing !== undefined) {
      return existing;
    }
    const created = new Promise(resolve => {
      const subscription = this.onDid(eventName, payload => {
        subscription.dispose();
        this.promises.delete(eventName);
        resolve(payload);
      });
    });
    this.promises.set(eventName, created);
    return created;
  }
}
// The generated names are computed, which TypeScript can't check, so index
// the prototype as a plain record.
const proto = Switchboard.prototype;
for (const eventName of EVENT_NAMES) {
  proto[`did${eventName}`] = function (payload) {
    this.did(eventName, payload);
  };
  proto[`did${eventName}`].displayName = `did${eventName}`;
  proto[`get${eventName}Promise`] = function () {
    return this.getPromise(eventName);
  };
  proto[`get${eventName}Promise`].displayName = `get${eventName}Promise`;
  proto[`onDid${eventName}`] = function (callback) {
    return this.onDid(eventName, callback);
  };
  proto[`onDid${eventName}`].displayName = `onDid${eventName}`;
}

module.exports = Switchboard;
