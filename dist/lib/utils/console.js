'use strict';

var tslib_es6 = require('../../tslib.es6.js');

// Logging methods that are enabled when you want them… and not enabled when
// you don't.
var _Console_tag, _Console_color, _Console_enabled, _Console_alwaysLogErrors;
const COLOR_MAP = {
  green: '#2E7D32',
  yellow: '#F9A825',
  blue: '#1565C0',
  magenta: '#D65B85',
  red: '#C62828',
  cyan: '#0097A7'
};
let currentColorIndex = 0;
const COLOR_POOL = ['green', 'yellow', 'blue', 'magenta', 'red', 'cyan'];
class Console {
  constructor(tag = '', {
    color = true,
    enabled = false,
    alwaysLogErrors = false
  } = {}) {
    _Console_tag.set(this, '');
    _Console_color.set(this, null);
    _Console_enabled.set(this, false);
    _Console_alwaysLogErrors.set(this, false);
    tslib_es6.__classPrivateFieldSet(this, _Console_tag, tag, "f");
    if (color) {
      if (typeof color === 'boolean') {
        const colorName = COLOR_POOL[currentColorIndex++ % COLOR_POOL.length];
        tslib_es6.__classPrivateFieldSet(this, _Console_color, COLOR_MAP[colorName], "f");
      } else {
        if (color in COLOR_MAP) {
          tslib_es6.__classPrivateFieldSet(this, _Console_color, COLOR_MAP[color], "f");
        } else {
          tslib_es6.__classPrivateFieldSet(this, _Console_color, color, "f");
        }
      }
    }
    tslib_es6.__classPrivateFieldSet(this, _Console_alwaysLogErrors, alwaysLogErrors, "f");
    tslib_es6.__classPrivateFieldSet(this, _Console_enabled, enabled, "f");
  }
  setEnabled(shouldEnable) {
    tslib_es6.__classPrivateFieldSet(this, _Console_enabled, shouldEnable, "f");
  }
  inlineLog(...args) {
    this.log(...args);
    return true;
  }
  time(rawLabel) {
    if (!tslib_es6.__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    const label = `${tslib_es6.__classPrivateFieldGet(this, _Console_tag, "f")} ${rawLabel}`;
    return console.time(label);
  }
  timeEnd(rawLabel) {
    if (!tslib_es6.__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    const label = `${tslib_es6.__classPrivateFieldGet(this, _Console_tag, "f")} ${rawLabel}`;
    return console.timeEnd(label);
  }
  warn(...args) {
    if (!tslib_es6.__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    return console.warn(...this._formatArgs(args));
  }
  log(...args) {
    if (!tslib_es6.__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    return console.log(...this._formatArgs(args));
  }
  debug(...args) {
    if (!tslib_es6.__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    return console.debug(...this._formatArgs(args));
  }
  error(...args) {
    if (!tslib_es6.__classPrivateFieldGet(this, _Console_enabled, "f") && !tslib_es6.__classPrivateFieldGet(this, _Console_alwaysLogErrors, "f")) return;
    return console.error(...this._formatArgs(args));
  }
  trace(...args) {
    if (!tslib_es6.__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    return console.trace(...this._formatArgs(args));
  }
  _formatArgs(originalArgs) {
    const args = [...originalArgs];
    if (tslib_es6.__classPrivateFieldGet(this, _Console_color, "f")) {
      args.unshift(`color: ${tslib_es6.__classPrivateFieldGet(this, _Console_color, "f")}`);
      args.unshift(`%c${tslib_es6.__classPrivateFieldGet(this, _Console_tag, "f")}`);
    } else {
      args.unshift(tslib_es6.__classPrivateFieldGet(this, _Console_tag, "f"));
    }
    return args;
  }
}
_Console_tag = new WeakMap(), _Console_color = new WeakMap(), _Console_enabled = new WeakMap(), _Console_alwaysLogErrors = new WeakMap();

module.exports = Console;
