'use strict';

const DISABLEMENT = Symbol('disablement');
const ENABLED = Symbol('enabled');
const NO_REASON = Symbol('no-reason');
function assertIsDisabled(disablement) {
  if (typeof disablement === 'symbol') {
    throw new Error('Not disabled!');
  }
}
/**
 * Track an operation that may be either enabled or disabled with a message and
 * a reason.
 *
 * `EnableableOperation` instances are immutable to aid passing them as React
 * component props; call `.enable()` or `.disable()` to derive a new operation
 * instance with the same callback.
 */
class EnableableOperation {
  constructor(operation, options = {}) {
    this.beforeOp = null;
    this.afterOp = null;
    this.op = operation;
    this.disablement = options[DISABLEMENT] || ENABLED;
  }
  toggleState(setter) {
    this.beforeOp = () => {
      setter(true);
    };
    this.afterOp = () => {
      setter(false);
    };
  }
  isEnabled() {
    return this.disablement === ENABLED;
  }
  async run() {
    if (!this.isEnabled()) {
      assertIsDisabled(this.disablement);
      throw new Error(this.disablement.message);
    }
    if (this.beforeOp) {
      this.beforeOp();
    }
    let result = undefined;
    try {
      result = await this.op();
    } finally {
      if (this.afterOp) {
        await this.afterOp();
      }
    }
    return result;
  }
  getMessage() {
    assertIsDisabled(this.disablement);
    return this.disablement.message;
  }
  why() {
    assertIsDisabled(this.disablement);
    return this.disablement.reason;
  }
  disable(reason = NO_REASON, message = 'disabled') {
    if (!this.isEnabled()) {
      assertIsDisabled(this.disablement);
      if (this.disablement.reason === reason && this.disablement.message === message) {
        return this;
      }
    }
    return new EnableableOperation(this.op, {
      [DISABLEMENT]: {
        reason,
        message
      }
    });
  }
  enable() {
    if (this.isEnabled()) {
      return this;
    }
    return new EnableableOperation(this.op, {
      [DISABLEMENT]: ENABLED
    });
  }
}

module.exports = EnableableOperation;
