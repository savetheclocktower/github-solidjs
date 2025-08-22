const DISABLEMENT = Symbol('disablement');
const ENABLED = Symbol('enabled');
const NO_REASON = Symbol('no-reason');

// TODO: Very… engineered. Too early to say if it's overengineered. But we
// should entertain alternatives.

type Enabled = typeof ENABLED;
type NoReason = typeof NO_REASON;
type Reason = NoReason | string | unknown;
type DisabledWithMessage = { message: string, reason: Reason };

type Disablement = Enabled | DisabledWithMessage;


type EnableableOperationOptions = {
  [DISABLEMENT]?: Disablement
};

function assertIsDisabled(disablement: Disablement): asserts disablement is DisabledWithMessage {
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
export default class EnableableOperation {
  beforeOp: (() => void | Promise<void>) | null;
  afterOp: (() => void | Promise<void>) | null;

  op: () => unknown | Promise<unknown>;

  disablement: Disablement;

  constructor(op: () => unknown, options: EnableableOperationOptions = {}) {
    this.beforeOp = null;
    this.op = op;
    this.afterOp = null;
    this.disablement = options[DISABLEMENT] || ENABLED;
  }

  setToggleState(stateSetter) {
    this.beforeOp = () => stateSetter(true);
    this.afterOp = () => stateSetter(false);
  }

  toggleState(component, stateKey) {
    this.beforeOp = () => {
      component.setState(prevState => {
        return !prevState[stateKey] ? { [stateKey]: true } : {};
      });
    };

    this.afterOp = () => {
      return new Promise(resolve => {
        component.setState(prevState => {
          return prevState[stateKey] ? { [stateKey]: false } : {};
        }, resolve);
      });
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

  disable(reason: Reason = NO_REASON, message = 'disabled') {
    if (!this.isEnabled()) {
      assertIsDisabled(this.disablement);
      if (
        this.disablement.reason === reason &&
        this.disablement.message === message
      ) {
        return this;
      }
    }

    return new EnableableOperation(this.op, { [DISABLEMENT]: { reason, message } });
  }

  enable() {
    if (this.isEnabled()) {
      return this;
    }

    return new EnableableOperation(this.op, { [DISABLEMENT]: ENABLED });
  }
}
