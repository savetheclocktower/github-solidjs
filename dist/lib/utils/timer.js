'use strict';

/**
 * A class for setting and clearing a timeout. Handles some of the annoying
 * boilerplate.
 */
class Timer {
  constructor(handler, duration) {
    this.timeout = null;
    /**
     * The arguments waiting to be passed to the function, or `null` ff an
     * execution isn't pending.
     */
    this.pendingArgs = null;
    this.handler = handler;
    this.duration = duration;
  }
  /**
   * Schedules the function to run after the duration specified in the
   * constructor.
   *
   * If it's called again in the interim, the function is rescheduled.
   */
  schedule(...args) {
    this.unschedule();
    this.pendingArgs = args;
    this.timeout = setTimeout((...args) => {
      this.handler(...args);
      this.timeout = null;
      this.pendingArgs = null;
    }, this.duration, ...args);
  }
  /** Whether an action has been scheduled and will run in the future. */
  get isPending() {
    return !!this.timeout;
  }
  /**
   * Unschedules the function from running despite an earlier call to
   * `schedule`.
   *
   * If the function was not scheduled to run, has no effect.
   */
  unschedule() {
    if (!this.timeout) return;
    clearTimeout(this.timeout);
    this.timeout = null;
  }
  /**
   * Replaces the handler that will run at the end of the duration period.
   *
   * The handler can be changed at any point, even if a call to the handler
   * is pending.
   */
  setHandler(newHandler) {}
}

module.exports = Timer;
