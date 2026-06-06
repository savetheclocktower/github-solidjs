'use strict';

/******************************************************************************
Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.
***************************************************************************** */
/* global Reflect, Promise, SuppressedError, Symbol, Iterator */


function __classPrivateFieldGet(receiver, state, kind, f) {
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
    return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
}

function __classPrivateFieldSet(receiver, state, value, kind, f) {
    if (kind === "m") throw new TypeError("Private method is not writable");
    if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
    if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
    return (kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value)), value;
}

typeof SuppressedError === "function" ? SuppressedError : function (error, suppressed, message) {
    var e = new Error(message);
    return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
};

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
    __classPrivateFieldSet(this, _Console_tag, tag, "f");
    if (color) {
      if (typeof color === 'boolean') {
        const colorName = COLOR_POOL[currentColorIndex++ % COLOR_POOL.length];
        __classPrivateFieldSet(this, _Console_color, COLOR_MAP[colorName], "f");
      } else {
        if (color in COLOR_MAP) {
          __classPrivateFieldSet(this, _Console_color, COLOR_MAP[color], "f");
        } else {
          __classPrivateFieldSet(this, _Console_color, color, "f");
        }
      }
    }
    __classPrivateFieldSet(this, _Console_alwaysLogErrors, alwaysLogErrors, "f");
    __classPrivateFieldSet(this, _Console_enabled, enabled, "f");
  }
  setEnabled(shouldEnable) {
    __classPrivateFieldSet(this, _Console_enabled, shouldEnable, "f");
  }
  inlineLog(...args) {
    this.log(...args);
    return true;
  }
  time(rawLabel) {
    if (!__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    const label = `${__classPrivateFieldGet(this, _Console_tag, "f")} ${rawLabel}`;
    return console.time(label);
  }
  timeEnd(rawLabel) {
    if (!__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    const label = `${__classPrivateFieldGet(this, _Console_tag, "f")} ${rawLabel}`;
    return console.timeEnd(label);
  }
  warn(...args) {
    if (!__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    return console.warn(...this._formatArgs(args));
  }
  log(...args) {
    if (!__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    return console.log(...this._formatArgs(args));
  }
  debug(...args) {
    if (!__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    return console.debug(...this._formatArgs(args));
  }
  error(...args) {
    if (!__classPrivateFieldGet(this, _Console_enabled, "f") && !__classPrivateFieldGet(this, _Console_alwaysLogErrors, "f")) return;
    return console.error(...this._formatArgs(args));
  }
  trace(...args) {
    if (!__classPrivateFieldGet(this, _Console_enabled, "f")) return;
    return console.trace(...this._formatArgs(args));
  }
  _formatArgs(originalArgs) {
    const args = [...originalArgs];
    if (__classPrivateFieldGet(this, _Console_color, "f")) {
      args.unshift(`color: ${__classPrivateFieldGet(this, _Console_color, "f")}`);
      args.unshift(`%c${__classPrivateFieldGet(this, _Console_tag, "f")}`);
    } else {
      args.unshift(__classPrivateFieldGet(this, _Console_tag, "f"));
    }
    return args;
  }
}
_Console_tag = new WeakMap(), _Console_color = new WeakMap(), _Console_enabled = new WeakMap(), _Console_alwaysLogErrors = new WeakMap();

exports.Console = Console;
exports.__classPrivateFieldGet = __classPrivateFieldGet;
