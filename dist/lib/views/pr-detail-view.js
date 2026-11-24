'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_controllers_prCheckoutController = require('../controllers/pr-checkout-controller.js');
var lib_controllers_prTimelineController = require('../controllers/pr-timeline-controller.js');
var lib_containers_prChangedFilesContainer = require('../containers/pr-changed-files-container.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
var lib_periodicRefresher = require('../periodic-refresher.js');
var lib_views_checkoutButton = require('./checkout-button.js');
var lib_views_githubDotcomMarkdown = require('./github-dotcom-markdown.js');
var lib_views_issueishBadge = require('./issueish-badge.js');
var lib_views_timelineItems_commitsView = require('./timeline-items/commits-view.js');
var lib_views_timelineItems_issueCommentView = require('./timeline-items/issue-comment-view.js');
var lib_views_prCommitsView = require('./pr-commits-view.js');
var lib_views_prStatusesView = require('./pr-statuses-view.js');
var lib_views_queryErrorView = require('./query-error-view.js');
var lib_views_reviewsFooterView = require('./reviews-footer-view.js');
require('../../_commonjsHelpers.js');
require('../mutations/add-reaction.js');
require('../../index3.js');
require('../hooks/use-github-client.js');
require('../../graphql.web.js');
require('../../console.js');
require('../atom-environment.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('fs');
require('atom');
require('../../index.js');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../mutations/remove-reaction.js');
require('./emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('./reaction-picker-view.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('./git-timings-view.js');
require('../worker-manager.js');
require('electron');
require('querystring');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../queries/keys.js');
require('./timeline-items/commit-comment-thread-view.js');
require('./timeline-items/commit-comment-view.js');
require('./timeline-items/cross-referenced-events-view.js');
require('./timeline-items/crossed-referenced-event-view.js');
require('./timeline-items/head-ref-force-pushed-event-view.js');
require('./timeline-items/merged-event-view.js');
require('./timeline-items/commit-view.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('./issueish-link.js');
require('./time-ago.js');
require('../../moment.js');
require('../controllers/multi-file-patch-controller.js');
require('./multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../items/reviews-item.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('./file-patch-header-view.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('./hunk-header-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('./pr-commit-view.js');
require('../../index5.js');
require('../models/build-status.js');
require('../hooks/use-pr-checks.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('./check-run-view.js');
require('./check-suite-view.js');
require('./pr-status-context-view.js');
require('./status-donut-chart.js');
require('./donut-chart.js');

// src/utils/compose-refs.ts
var isRefFn = (ref) => typeof ref === "function";
var setRefs = (refs, node) => {
  for (const ref of refs) {
    if (isRefFn(ref)) {
      ref(node);
    }
  }
};
function composeRefs(...refs) {
  let node = null;
  solid.createEffect(() => {
    setRefs(refs, node);
  });
  return (el) => {
    node = el;
    setRefs(refs, el);
  };
}

// src/utils/create-split-props.ts
var createSplitProps = () => (props, keys) => solid.splitProps(props, keys);

// src/utils/create-context.ts
function getErrorMessage(hook, provider) {
  return `${hook} returned \`undefined\`. Seems you forgot to wrap component within ${provider}`;
}
function createContext(options = {}) {
  const { strict = true, hookName = "useContext", providerName = "Provider", errorMessage, defaultValue } = options;
  const Context = solid.createContext(defaultValue);
  function useContext$1() {
    const context = solid.useContext(Context);
    if (!context && strict) {
      const error = new Error(errorMessage ?? getErrorMessage(hookName, providerName));
      error.name = "ContextError";
      Error.captureStackTrace?.(error, useContext$1);
      throw error;
    }
    return context;
  }
  return [Context.Provider, useContext$1, Context];
}

// src/utils/render-strategy.ts
var [RenderStrategyProvider, useRenderStrategyContext] = createContext({
  hookName: "useRenderStrategyContext",
  providerName: "<RenderStrategyProvider />"
});
var splitRenderStrategyProps = (props) => createSplitProps()(props, ["lazyMount", "unmountOnExit"]);

// src/array.ts
function toArray(v) {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}
var first = (v) => v[0];
var last = (v) => v[v.length - 1];

// src/equal.ts
var isArrayLike = (value) => value?.constructor.name === "Array";
var isArrayEqual = (a, b) => {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (!isEqual(a[i], b[i])) return false;
  }
  return true;
};
var isEqual = (a, b) => {
  if (Object.is(a, b)) return true;
  if (a == null && b != null || a != null && b == null) return false;
  if (typeof a?.isEqual === "function" && typeof b?.isEqual === "function") {
    return a.isEqual(b);
  }
  if (typeof a === "function" && typeof b === "function") {
    return a.toString() === b.toString();
  }
  if (isArrayLike(a) && isArrayLike(b)) {
    return isArrayEqual(Array.from(a), Array.from(b));
  }
  if (!(typeof a === "object") || !(typeof b === "object")) return false;
  const keys = Object.keys(b ?? /* @__PURE__ */ Object.create(null));
  const length = keys.length;
  for (let i = 0; i < length; i++) {
    const hasKey = Reflect.has(a, keys[i]);
    if (!hasKey) return false;
  }
  for (let i = 0; i < length; i++) {
    const key = keys[i];
    if (!isEqual(a[key], b[key])) return false;
  }
  return true;
};
var isArray = (v) => Array.isArray(v);
var isObjectLike = (v) => v != null && typeof v === "object";
var isObject$1 = (v) => isObjectLike(v) && !isArray(v);
var isNumber = (v) => typeof v === "number" && !Number.isNaN(v);
var isString = (v) => typeof v === "string";
var isFunction$1 = (v) => typeof v === "function";
var hasProp = (obj, prop) => Object.prototype.hasOwnProperty.call(obj, prop);
var baseGetTag = (v) => Object.prototype.toString.call(v);
var fnToString = Function.prototype.toString;
var objectCtorString = fnToString.call(Object);
var isPlainObject = (v) => {
  if (!isObjectLike(v) || baseGetTag(v) != "[object Object]" || isFrameworkElement(v)) return false;
  const proto = Object.getPrototypeOf(v);
  if (proto === null) return true;
  const Ctor = hasProp(proto, "constructor") && proto.constructor;
  return typeof Ctor == "function" && Ctor instanceof Ctor && fnToString.call(Ctor) == objectCtorString;
};
var isReactElement = (x) => typeof x === "object" && x !== null && "$$typeof" in x && "props" in x;
var isVueElement = (x) => typeof x === "object" && x !== null && "__v_isVNode" in x;
var isFrameworkElement = (x) => isReactElement(x) || isVueElement(x);
var callAll = (...fns) => (...a) => {
  fns.forEach(function(fn) {
    fn?.(...a);
  });
};

// src/object.ts
function compact(obj) {
  if (!isPlainObject(obj) || obj === void 0) return obj;
  const keys = Reflect.ownKeys(obj).filter((key) => typeof key === "string");
  const filtered = {};
  for (const key of keys) {
    const value = obj[key];
    if (value !== void 0) {
      filtered[key] = compact(value);
    }
  }
  return filtered;
}

// src/warning.ts
function warn(...a) {
  const m = a.length === 1 ? a[0] : a[1];
  const c = a.length === 2 ? a[0] : true;
  if (c && process.env.NODE_ENV !== "production") {
    console.warn(m);
  }
}
function ensure(c, m) {
  if (c == null) throw new Error(m());
}

// src/caret.ts
var noop = () => void 0;
var isObject = (v) => typeof v === "object" && v !== null;
var dataAttr = (guard) => guard ? "" : void 0;

// src/node.ts
var ELEMENT_NODE = 1;
var DOCUMENT_NODE = 9;
var DOCUMENT_FRAGMENT_NODE = 11;
var isHTMLElement = (el) => isObject(el) && el.nodeType === ELEMENT_NODE && typeof el.nodeName === "string";
var isDocument = (el) => isObject(el) && el.nodeType === DOCUMENT_NODE;
var isWindow = (el) => isObject(el) && el === el.window;
var isNode = (el) => isObject(el) && el.nodeType !== void 0;
var isShadowRoot = (el) => isNode(el) && el.nodeType === DOCUMENT_FRAGMENT_NODE && "host" in el;
var isAnchorElement = (el) => !!el?.matches("a[href]");
var isElementVisible = (el) => {
  if (!isHTMLElement(el)) return false;
  return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
};
function contains(parent, child) {
  if (!parent || !child) return false;
  if (!isHTMLElement(parent) || !isHTMLElement(child)) return false;
  const rootNode = child.getRootNode?.();
  if (parent === child) return true;
  if (parent.contains(child)) return true;
  if (rootNode && isShadowRoot(rootNode)) {
    let next = child;
    while (next) {
      if (parent === next) return true;
      next = next.parentNode || next.host;
    }
  }
  return false;
}
function getDocument(el) {
  if (isDocument(el)) return el;
  if (isWindow(el)) return el.document;
  return el?.ownerDocument ?? document;
}
function getWindow(el) {
  if (isShadowRoot(el)) return getWindow(el.host);
  if (isDocument(el)) return el.defaultView ?? window;
  if (isHTMLElement(el)) return el.ownerDocument?.defaultView ?? window;
  return window;
}
function getActiveElement(rootNode) {
  let activeElement = rootNode.activeElement;
  while (activeElement?.shadowRoot) {
    const el = activeElement.shadowRoot.activeElement;
    if (el === activeElement) break;
    else activeElement = el;
  }
  return activeElement;
}

// src/computed-style.ts
var styleCache = /* @__PURE__ */ new WeakMap();
function getComputedStyle(el) {
  if (!styleCache.has(el)) {
    styleCache.set(el, getWindow(el).getComputedStyle(el));
  }
  return styleCache.get(el);
}

// src/platform.ts
var isDom = () => typeof document !== "undefined";
function getPlatform() {
  const agent = navigator.userAgentData;
  return agent?.platform ?? navigator.platform;
}
function getUserAgent() {
  const ua2 = navigator.userAgentData;
  if (ua2 && Array.isArray(ua2.brands)) {
    return ua2.brands.map(({ brand, version }) => `${brand}/${version}`).join(" ");
  }
  return navigator.userAgent;
}
var pt = (v) => isDom() && v.test(getPlatform());
var ua = (v) => isDom() && v.test(getUserAgent());
var vn = (v) => isDom() && v.test(navigator.vendor);
var isIPhone = () => pt(/^iPhone/i);
var isIPad = () => pt(/^iPad/i) || isMac() && navigator.maxTouchPoints > 1;
var isIos = () => isIPhone() || isIPad();
var isApple = () => isMac() || isIos();
var isMac = () => pt(/^Mac/i);
var isSafari = () => isApple() && vn(/apple/i);
var isFirefox = () => ua(/Firefox/i);
function getComposedPath(event) {
  return event.composedPath?.() ?? event.nativeEvent?.composedPath?.();
}
function getEventTarget(event) {
  const composedPath = getComposedPath(event);
  return composedPath?.[0] ?? event.target;
}
var isSelfTarget = (event) => {
  return contains(event.currentTarget, getEventTarget(event));
};
function isOpeningInNewTab(event) {
  const element = event.currentTarget;
  if (!element) return false;
  const validElement = element.matches("a[href], button[type='submit'], input[type='submit']");
  if (!validElement) return false;
  const isMiddleClick = event.button === 1;
  const isModKeyClick = isCtrlOrMetaKey(event);
  return isMiddleClick || isModKeyClick;
}
function isComposingEvent(event) {
  return getNativeEvent(event).isComposing || event.keyCode === 229;
}
function isCtrlOrMetaKey(e) {
  if (isMac()) return e.metaKey;
  return e.ctrlKey;
}
var keyMap = {
  Up: "ArrowUp",
  Down: "ArrowDown",
  Esc: "Escape",
  " ": "Space",
  ",": "Comma",
  Left: "ArrowLeft",
  Right: "ArrowRight"
};
var rtlKeyMap = {
  ArrowLeft: "ArrowRight",
  ArrowRight: "ArrowLeft"
};
function getEventKey(event, options = {}) {
  const { dir = "ltr", orientation = "horizontal" } = options;
  let key = event.key;
  key = keyMap[key] ?? key;
  const isRtl = dir === "rtl" && orientation === "horizontal";
  if (isRtl && key in rtlKeyMap) key = rtlKeyMap[key];
  return key;
}
function getNativeEvent(event) {
  return event.nativeEvent ?? event;
}

// src/tabbable.ts
var isFrame = (el) => isHTMLElement(el) && el.tagName === "IFRAME";
var focusableSelector = "input:not([type='hidden']):not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], iframe, object, embed, area[href], audio[controls], video[controls], [contenteditable]:not([contenteditable='false']), details > summary:first-of-type";
var getFocusables = (container, includeContainer = false) => {
  if (!container) return [];
  const elements = Array.from(container.querySelectorAll(focusableSelector));
  const include = includeContainer == true || includeContainer == "if-empty" && elements.length === 0;
  if (include && isHTMLElement(container) && isFocusable(container)) {
    elements.unshift(container);
  }
  const focusableElements = elements.filter(isFocusable);
  focusableElements.forEach((element, i) => {
    if (isFrame(element) && element.contentDocument) {
      const frameBody = element.contentDocument.body;
      focusableElements.splice(i, 1, ...getFocusables(frameBody));
    }
  });
  return focusableElements;
};
function isFocusable(element) {
  if (!element || element.closest("[inert]")) return false;
  return element.matches(focusableSelector) && isElementVisible(element);
}

// src/raf.ts
function nextTick(fn) {
  const set = /* @__PURE__ */ new Set();
  function raf2(fn2) {
    const id = globalThis.requestAnimationFrame(fn2);
    set.add(() => globalThis.cancelAnimationFrame(id));
  }
  raf2(() => raf2(fn));
  return function cleanup() {
    set.forEach((fn2) => fn2());
  };
}
function raf(fn) {
  let cleanup;
  const id = globalThis.requestAnimationFrame(() => {
    cleanup = fn();
  });
  return () => {
    globalThis.cancelAnimationFrame(id);
    cleanup?.();
  };
}
function queueBeforeEvent(el, type, cb) {
  const cancelTimer = raf(() => {
    el.removeEventListener(type, exec, true);
    cb();
  });
  const exec = () => {
    cancelTimer();
    cb();
  };
  el.addEventListener(type, exec, { once: true, capture: true });
  return cancelTimer;
}

// src/navigate.ts
function clickIfLink(el) {
  const click = () => {
    const win = getWindow(el);
    el.dispatchEvent(new win.MouseEvent("click"));
  };
  if (isFirefox()) {
    queueBeforeEvent(el, "keyup", click);
  } else {
    queueMicrotask(click);
  }
}

// src/query.ts
function queryAll(root, selector) {
  return Array.from(root?.querySelectorAll(selector) ?? []);
}
var defaultItemToId = (v) => v.id;
function itemById(v, id, itemToId = defaultItemToId) {
  return v.find((item) => itemToId(item) === id);
}
function indexOfId(v, id, itemToId = defaultItemToId) {
  const item = itemById(v, id, itemToId);
  return item ? v.indexOf(item) : -1;
}
function nextById(v, id, loop = true) {
  let idx = indexOfId(v, id);
  idx = loop ? (idx + 1) % v.length : Math.min(idx + 1, v.length - 1);
  return v[idx];
}
function prevById(v, id, loop = true) {
  let idx = indexOfId(v, id);
  if (idx === -1) return loop ? v[v.length - 1] : null;
  idx = loop ? (idx - 1 + v.length) % v.length : Math.max(0, idx - 1);
  return v[idx];
}

// src/resize-observer.ts
function trackElementRect(elements, options) {
  const { onEntry, measure, box = "border-box" } = options;
  const elems = (Array.isArray(elements) ? elements : [elements]).filter(isHTMLElement);
  const win = getWindow(elems[0]);
  const trigger = (entries) => {
    const rects = elems.map((el) => measure(el));
    onEntry({ rects, entries });
  };
  trigger([]);
  const obs = new win.ResizeObserver(trigger);
  elems.forEach((el) => obs.observe(el, { box }));
  return () => obs.disconnect();
}
function setStyle(el, style) {
  if (!el) return noop;
  const prev = Object.keys(style).reduce((acc, key) => {
    acc[key] = el.style.getPropertyValue(key);
    return acc;
  }, {});
  Object.assign(el.style, style);
  return () => {
    Object.assign(el.style, prev);
    if (el.style.length === 0) {
      el.removeAttribute("style");
    }
  };
}

// src/merge-props.ts
var clsx = (...args) => args.map((str) => str?.trim?.()).filter(Boolean).join(" ");
var CSS_REGEX = /((?:--)?(?:\w+-?)+)\s*:\s*([^;]*)/g;
var serialize = (style) => {
  const res = {};
  let match;
  while (match = CSS_REGEX.exec(style)) {
    res[match[1]] = match[2];
  }
  return res;
};
var css = (a, b) => {
  if (isString(a)) {
    if (isString(b)) return `${a};${b}`;
    a = serialize(a);
  } else if (isString(b)) {
    b = serialize(b);
  }
  return Object.assign({}, a ?? {}, b ?? {});
};
function mergeProps(...args) {
  let result = {};
  for (let props of args) {
    for (let key in result) {
      if (key.startsWith("on") && typeof result[key] === "function" && typeof props[key] === "function") {
        result[key] = callAll(props[key], result[key]);
        continue;
      }
      if (key === "className" || key === "class") {
        result[key] = clsx(result[key], props[key]);
        continue;
      }
      if (key === "style") {
        result[key] = css(result[key], props[key]);
        continue;
      }
      result[key] = props[key] !== void 0 ? props[key] : result[key];
    }
    for (let key in props) {
      if (result[key] === void 0) {
        result[key] = props[key];
      }
    }
  }
  return result;
}

// src/create-machine.ts
function createGuards() {
  return {
    and: (...guards) => {
      return function andGuard(params) {
        return guards.every((str) => params.guard(str));
      };
    },
    or: (...guards) => {
      return function orGuard(params) {
        return guards.some((str) => params.guard(str));
      };
    },
    not: (guard) => {
      return function notGuard(params) {
        return !params.guard(guard);
      };
    }
  };
}
function createMachine$1(config) {
  return config;
}
function setup() {
  return {
    guards: createGuards(),
    createMachine: (config) => {
      return createMachine$1(config);
    },
    choose: (transitions) => {
      return function chooseFn({ choose }) {
        return choose(transitions)?.actions;
      };
    }
  };
}

// src/types.ts
var MachineStatus = /* @__PURE__ */ ((MachineStatus2) => {
  MachineStatus2["NotStarted"] = "Not Started";
  MachineStatus2["Started"] = "Started";
  MachineStatus2["Stopped"] = "Stopped";
  return MachineStatus2;
})(MachineStatus || {});
var INIT_STATE = "__init__";
function createScope(props) {
  const getRootNode = () => props.getRootNode?.() ?? document;
  const getDoc = () => getDocument(getRootNode());
  const getWin = () => getDoc().defaultView ?? window;
  const getActiveElementFn = () => getActiveElement(getRootNode());
  const isActiveElement = (elem) => elem === getActiveElementFn();
  const getById = (id) => getRootNode().getElementById(id);
  return {
    ...props,
    getRootNode,
    getDoc,
    getWin,
    getActiveElement: getActiveElementFn,
    isActiveElement,
    getById
  };
}

// src/prop-types.ts
function createNormalizer(fn) {
  return new Proxy({}, {
    get(_target, key) {
      if (key === "style")
        return (props) => {
          return fn({ style: props }).style;
        };
      return fn;
    }
  });
}

// src/create-props.ts
var createProps = () => (props) => Array.from(new Set(props));

// src/index.ts
function createBindable(props) {
  const initial = props().value ?? props().defaultValue;
  const eq = props().isEqual ?? Object.is;
  const [value, setValue] = solid.createSignal(initial);
  const controlled = solid.createMemo(() => props().value != void 0);
  const valueRef = { current: value() };
  const prevValue = { current: void 0 };
  solid.createEffect(() => {
    const v = controlled() ? props().value : value();
    prevValue.current = v;
    valueRef.current = v;
  });
  const set = (v) => {
    const prev = prevValue.current;
    const next = isFunction$1(v) ? v(valueRef.current) : v;
    if (props().debug) {
      console.log(`[bindable > ${props().debug}] setValue`, { next, prev });
    }
    if (!controlled()) setValue(next);
    if (!eq(next, prev)) {
      props().onChange?.(next, prev);
    }
  };
  function get() {
    const v = controlled() ? props().value : value;
    return isFunction$1(v) ? v() : v;
  }
  return {
    initial,
    ref: valueRef,
    get,
    set,
    invoke(nextValue, prevValue2) {
      props().onChange?.(nextValue, prevValue2);
    },
    hash(value2) {
      return props().hash?.(value2) ?? String(value2);
    }
  };
}
createBindable.cleanup = (fn) => {
  solid.onCleanup(() => fn());
};
createBindable.ref = (defaultValue) => {
  let value = defaultValue;
  return {
    get: () => value,
    set: (next) => {
      value = next;
    }
  };
};

// src/refs.ts
function createRefs(refs) {
  const ref = { current: refs };
  return {
    get(key) {
      return ref.current[key];
    },
    set(key, value) {
      ref.current[key] = value;
    }
  };
}
function access(v) {
  if (isFunction$1(v)) return v();
  return v;
}
var createTrack = (deps, effect) => {
  let prevDeps = [];
  let isFirstRun = true;
  solid.createEffect(() => {
    if (isFirstRun) {
      prevDeps = deps.map((d) => access(d));
      isFirstRun = false;
      return;
    }
    let changed = false;
    for (let i = 0; i < deps.length; i++) {
      if (!isEqual(prevDeps[i], access(deps[i]))) {
        changed = true;
        break;
      }
    }
    if (changed) {
      prevDeps = deps.map((d) => access(d));
      effect();
    }
  });
};

// src/machine.ts
function useMachine(machine, userProps = {}) {
  const scope = solid.createMemo(() => {
    const { id, ids, getRootNode } = access2(userProps);
    return createScope({ id, ids, getRootNode });
  });
  const debug = (...args) => {
    if (machine.debug) console.log(...args);
  };
  const props = solid.createMemo(
    () => machine.props?.({
      props: compact(access2(userProps)),
      scope: scope()
    }) ?? access2(userProps)
  );
  const prop = createProp(props);
  const context = machine.context?.({
    prop,
    bindable: createBindable,
    get scope() {
      return scope();
    },
    flush,
    getContext() {
      return ctx;
    },
    getComputed() {
      return computed;
    },
    getRefs() {
      return refs;
    },
    getEvent() {
      return getEvent();
    }
  });
  const ctx = {
    get(key) {
      return context?.[key].get();
    },
    set(key, value) {
      context?.[key].set(value);
    },
    initial(key) {
      return context?.[key].initial;
    },
    hash(key) {
      const current = context?.[key].get();
      return context?.[key].hash(current);
    }
  };
  const effects = { current: /* @__PURE__ */ new Map() };
  const transitionRef = { current: null };
  const previousEventRef = { current: null };
  const eventRef = { current: { type: "" } };
  const getEvent = () => solid.mergeProps(eventRef.current, {
    current() {
      return eventRef.current;
    },
    previous() {
      return previousEventRef.current;
    }
  });
  const getState = () => solid.mergeProps(state, {
    matches(...values) {
      const current = state.get();
      return values.includes(current);
    },
    hasTag(tag) {
      const current = state.get();
      return !!machine.states[current]?.tags?.includes(tag);
    }
  });
  const refs = createRefs(machine.refs?.({ prop, context: ctx }) ?? {});
  const getParams = () => ({
    state: getState(),
    context: ctx,
    event: getEvent(),
    prop,
    send,
    action,
    guard,
    track: createTrack,
    refs,
    computed,
    flush,
    get scope() {
      return scope();
    },
    choose
  });
  const action = (keys) => {
    const strs = isFunction$1(keys) ? keys(getParams()) : keys;
    if (!strs) return;
    const fns = strs.map((s) => {
      const fn = machine.implementations?.actions?.[s];
      if (!fn) warn(`[zag-js] No implementation found for action "${JSON.stringify(s)}"`);
      return fn;
    });
    for (const fn of fns) {
      fn?.(getParams());
    }
  };
  const guard = (str) => {
    if (isFunction$1(str)) return str(getParams());
    return machine.implementations?.guards?.[str](getParams());
  };
  const effect = (keys) => {
    const strs = isFunction$1(keys) ? keys(getParams()) : keys;
    if (!strs) return;
    const fns = strs.map((s) => {
      const fn = machine.implementations?.effects?.[s];
      if (!fn) warn(`[zag-js] No implementation found for effect "${JSON.stringify(s)}"`);
      return fn;
    });
    const cleanups = [];
    for (const fn of fns) {
      const cleanup = fn?.(getParams());
      if (cleanup) cleanups.push(cleanup);
    }
    return () => cleanups.forEach((fn) => fn?.());
  };
  const choose = (transitions) => {
    return toArray(transitions).find((t) => {
      let result = !t.guard;
      if (isString(t.guard)) result = !!guard(t.guard);
      else if (isFunction$1(t.guard)) result = t.guard(getParams());
      return result;
    });
  };
  const computed = (key) => {
    ensure(machine.computed, () => `[zag-js] No computed object found on machine`);
    const fn = machine.computed[key];
    return fn({
      context: ctx,
      event: eventRef.current,
      prop,
      refs,
      scope: scope(),
      computed
    });
  };
  const state = createBindable(() => ({
    defaultValue: machine.initialState({ prop }),
    onChange(nextState, prevState) {
      if (prevState) {
        const exitEffects = effects.current.get(prevState);
        exitEffects?.();
        effects.current.delete(prevState);
      }
      if (prevState) {
        action(machine.states[prevState]?.exit);
      }
      action(transitionRef.current?.actions);
      const cleanup = effect(machine.states[nextState]?.effects);
      if (cleanup) effects.current.set(nextState, cleanup);
      if (prevState === INIT_STATE) {
        action(machine.entry);
        const cleanup2 = effect(machine.effects);
        if (cleanup2) effects.current.set(INIT_STATE, cleanup2);
      }
      action(machine.states[nextState]?.entry);
    }
  }));
  let status = MachineStatus.NotStarted;
  solid.onMount(() => {
    const started = status === MachineStatus.Started;
    status = MachineStatus.Started;
    debug(started ? "rehydrating..." : "initializing...");
    state.invoke(state.initial, INIT_STATE);
  });
  solid.onCleanup(() => {
    debug("unmounting...");
    status = MachineStatus.Stopped;
    const fns = effects.current;
    fns.forEach((fn) => fn?.());
    effects.current = /* @__PURE__ */ new Map();
    transitionRef.current = null;
    action(machine.exit);
  });
  const send = (event) => {
    if (status !== MachineStatus.Started) return;
    previousEventRef.current = eventRef.current;
    eventRef.current = event;
    let currentState = state.get();
    const transitions = (
      // @ts-ignore
      machine.states[currentState].on?.[event.type] ?? // @ts-ignore
      machine.on?.[event.type]
    );
    const transition = choose(transitions);
    if (!transition) return;
    transitionRef.current = transition;
    const target = transition.target ?? currentState;
    debug("transition", event.type, transition.target || currentState, `(${transition.actions})`);
    const changed = target !== currentState;
    if (changed) {
      state.set(target);
    } else if (transition.reenter && !changed) {
      state.invoke(currentState, currentState);
    } else {
      action(transition.actions);
    }
  };
  machine.watch?.(getParams());
  return {
    state: getState(),
    send,
    context: ctx,
    prop,
    get scope() {
      return scope();
    },
    refs,
    computed,
    event: getEvent(),
    getStatus: () => status
  };
}
function flush(fn) {
  fn();
}
function access2(value) {
  return isFunction$1(value) ? value() : value;
}
function createProp(value) {
  return function get(key) {
    return value()[key];
  };
}
function mergeProps2(...sources) {
  const target = {};
  for (let i = 0; i < sources.length; i++) {
    let source = sources[i];
    if (typeof source === "function") source = source();
    if (source) {
      const descriptors = Object.getOwnPropertyDescriptors(source);
      for (const key in descriptors) {
        if (key in target) continue;
        Object.defineProperty(target, key, {
          enumerable: true,
          get() {
            let e = {};
            if (key === "style" || key === "class" || key === "className" || key.startsWith("on")) {
              for (let i2 = 0; i2 < sources.length; i2++) {
                let s = sources[i2];
                if (typeof s === "function") s = s();
                e = mergeProps(e, { [key]: (s || {})[key] });
              }
              return e[key];
            }
            for (let i2 = sources.length - 1; i2 >= 0; i2--) {
              let v, s = sources[i2];
              if (typeof s === "function") s = s();
              v = (s || {})[key];
              if (v !== void 0) return v;
            }
          }
        });
      }
    }
  }
  return target;
}
var eventMap = {
  onFocus: "onFocusIn",
  onBlur: "onFocusOut",
  onDoubleClick: "onDblClick",
  onChange: "onInput",
  defaultChecked: "checked",
  defaultValue: "value",
  htmlFor: "for",
  className: "class"
};
var format = (v) => v.startsWith("--") ? v : hyphenateStyleName(v);
function toSolidProp(prop) {
  return prop in eventMap ? eventMap[prop] : prop;
}
var normalizeProps = createNormalizer((props) => {
  const normalized = {};
  for (const key in props) {
    const value = props[key];
    if (key === "readOnly" && value === false) {
      continue;
    }
    if (key === "style" && isObject$1(value)) {
      normalized["style"] = cssify(value);
      continue;
    }
    if (key === "children") {
      if (isString(value)) {
        normalized["textContent"] = value;
      }
      continue;
    }
    normalized[toSolidProp(key)] = value;
  }
  return normalized;
});
function cssify(style) {
  let css = {};
  for (const property in style) {
    const value = style[property];
    if (!isString(value) && !isNumber(value)) continue;
    css[format(property)] = value;
  }
  return css;
}
var uppercasePattern = /[A-Z]/g;
var msPattern = /^ms-/;
function toHyphenLower(match) {
  return "-" + match.toLowerCase();
}
var cache = {};
function hyphenateStyleName(name) {
  if (cache.hasOwnProperty(name)) return cache[name];
  var hName = name.replace(uppercasePattern, toHyphenLower);
  return cache[name] = msPattern.test(hName) ? "-" + hName : hName;
}

// src/components/factory.tsx
var withAsProp = (Component) => {
  const ArkComponent = (props) => {
    const [localProps, parentProps] = solid.splitProps(props, ["asChild"]);
    if (localProps.asChild) {
      const propsFn = (userProps) => {
        const [, restProps] = solid.splitProps(parentProps, ["ref"]);
        return mergeProps2(restProps, userProps);
      };
      return localProps.asChild(propsFn);
    }
    return solid.createComponent(web.Dynamic, solid.mergeProps({
      component: Component
    }, parentProps));
  };
  return ArkComponent;
};
function jsxFactory() {
  const cache = /* @__PURE__ */ new Map();
  return new Proxy(withAsProp, {
    apply(_target, _thisArg, argArray) {
      return withAsProp(argArray[0]);
    },
    get(_, element) {
      const asElement = element;
      if (!cache.has(asElement)) {
        cache.set(asElement, withAsProp(asElement));
      }
      return cache.get(asElement);
    }
  });
}
var ark = jsxFactory();

// src/utils/run-if-fn.ts
var isFunction = (value) => typeof value === "function";
var runIfFn = (valueOrFn, ...args) => isFunction(valueOrFn) ? valueOrFn(...args) : valueOrFn;

// src/presence.connect.ts
function connect$1(service, _normalize) {
  const { state, send, context } = service;
  const present = state.matches("mounted", "unmountSuspended");
  return {
    skip: !context.get("initial"),
    present,
    setNode(node) {
      if (!node) return;
      send({ type: "NODE.SET", node });
    },
    unmount() {
      send({ type: "UNMOUNT" });
    }
  };
}
var machine$1 = createMachine$1({
  props({ props: props2 }) {
    return { ...props2, present: !!props2.present };
  },
  initialState({ prop }) {
    return prop("present") ? "mounted" : "unmounted";
  },
  refs() {
    return {
      node: null,
      styles: null
    };
  },
  context({ bindable }) {
    return {
      unmountAnimationName: bindable(() => ({ defaultValue: null })),
      prevAnimationName: bindable(() => ({ defaultValue: null })),
      present: bindable(() => ({ defaultValue: false })),
      initial: bindable(() => ({
        sync: true,
        defaultValue: false
      }))
    };
  },
  exit: ["clearInitial", "cleanupNode"],
  watch({ track, prop, send }) {
    track([() => prop("present")], () => {
      send({ type: "PRESENCE.CHANGED" });
    });
  },
  on: {
    "NODE.SET": {
      actions: ["setupNode"]
    },
    "PRESENCE.CHANGED": {
      actions: ["setInitial", "syncPresence"]
    }
  },
  states: {
    mounted: {
      on: {
        UNMOUNT: {
          target: "unmounted",
          actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
        },
        "UNMOUNT.SUSPEND": {
          target: "unmountSuspended"
        }
      }
    },
    unmountSuspended: {
      effects: ["trackAnimationEvents"],
      on: {
        MOUNT: {
          target: "mounted",
          actions: ["setPrevAnimationName"]
        },
        UNMOUNT: {
          target: "unmounted",
          actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
        }
      }
    },
    unmounted: {
      on: {
        MOUNT: {
          target: "mounted",
          actions: ["setPrevAnimationName"]
        }
      }
    }
  },
  implementations: {
    actions: {
      setInitial: ({ context }) => {
        if (context.get("initial")) return;
        queueMicrotask(() => {
          context.set("initial", true);
        });
      },
      clearInitial: ({ context }) => {
        context.set("initial", false);
      },
      invokeOnExitComplete: ({ prop }) => {
        prop("onExitComplete")?.();
      },
      setupNode: ({ refs, event }) => {
        if (refs.get("node") === event.node) return;
        refs.set("node", event.node);
        refs.set("styles", getComputedStyle(event.node));
      },
      cleanupNode: ({ refs }) => {
        refs.set("node", null);
        refs.set("styles", null);
      },
      syncPresence: ({ context, refs, send, prop }) => {
        const presentProp = prop("present");
        if (presentProp) {
          return send({ type: "MOUNT", src: "presence.changed" });
        }
        const node = refs.get("node");
        if (!presentProp && node?.ownerDocument.visibilityState === "hidden") {
          return send({ type: "UNMOUNT", src: "visibilitychange" });
        }
        raf(() => {
          const animationName = getAnimationName(refs.get("styles"));
          context.set("unmountAnimationName", animationName);
          if (animationName === "none" || animationName === context.get("prevAnimationName") || refs.get("styles")?.display === "none" || refs.get("styles")?.animationDuration === "0s") {
            send({ type: "UNMOUNT", src: "presence.changed" });
          } else {
            send({ type: "UNMOUNT.SUSPEND" });
          }
        });
      },
      setPrevAnimationName: ({ context, refs }) => {
        raf(() => {
          context.set("prevAnimationName", getAnimationName(refs.get("styles")));
        });
      },
      clearPrevAnimationName: ({ context }) => {
        context.set("prevAnimationName", null);
      }
    },
    effects: {
      trackAnimationEvents: ({ context, refs, send }) => {
        const node = refs.get("node");
        if (!node) return;
        const onStart = (event) => {
          const target = event.composedPath?.()?.[0] ?? event.target;
          if (target === node) {
            context.set("prevAnimationName", getAnimationName(refs.get("styles")));
          }
        };
        const onEnd = (event) => {
          const animationName = getAnimationName(refs.get("styles"));
          const target = getEventTarget(event);
          if (target === node && animationName === context.get("unmountAnimationName")) {
            send({ type: "UNMOUNT", src: "animationend" });
          }
        };
        node.addEventListener("animationstart", onStart);
        node.addEventListener("animationcancel", onEnd);
        node.addEventListener("animationend", onEnd);
        const cleanupStyles = setStyle(node, { animationFillMode: "forwards" });
        return () => {
          node.removeEventListener("animationstart", onStart);
          node.removeEventListener("animationcancel", onEnd);
          node.removeEventListener("animationend", onEnd);
          nextTick(() => cleanupStyles());
        };
      }
    }
  }
});
function getAnimationName(styles) {
  return styles?.animationName || "none";
}
createProps()(["onExitComplete", "present", "immediate"]);

var usePresence = (props) => {
  const [renderStrategyProps, localProps] = splitRenderStrategyProps(runIfFn(props));
  const [wasEverPresent, setWasEverPresent] = solid.createSignal(false);
  const service = useMachine(machine$1, props);
  const api = solid.createMemo(() => connect$1(service));
  solid.createEffect(() => {
    const present = api().present;
    if (present) setWasEverPresent(true);
  });
  return solid.createMemo(() => ({
    unmounted: !api().present && !wasEverPresent() && renderStrategyProps.lazyMount || renderStrategyProps.unmountOnExit && !api().present && wasEverPresent(),
    present: api().present,
    ref: api().setNode,
    presenceProps: {
      hidden: !api().present,
      "data-state": api().skip && localProps.skipAnimationOnMount ? void 0 : localProps.present ? "open" : "closed"
    }
  }));
};

// src/components/presence/use-presence-context.ts
var [PresenceProvider, usePresenceContext] = createContext({
  hookName: "usePresenceContext",
  providerName: "<PresenceProvider />"
});

// src/providers/environment/use-environment-context.ts
var [EnvironmentContextProvider, useEnvironmentContext] = createContext({
  hookName: "useEnvironmentContext",
  providerName: "<EnvironmentProvider />",
  strict: false,
  defaultValue: () => ({
    getRootNode: () => document,
    getDocument: () => document,
    getWindow: () => window
  })
});

// src/providers/locale/use-locale-context.ts
var [LocaleContextProvider, useLocaleContext] = createContext({
  hookName: "useEnvironmentContext",
  providerName: "<EnvironmentProvider />",
  strict: false,
  defaultValue: () => ({ dir: "ltr", locale: "en-US" })
});

var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/create-anatomy.ts
var createAnatomy = (name, parts = []) => ({
  parts: (...values) => {
    if (isEmpty(parts)) {
      return createAnatomy(name, values);
    }
    throw new Error("createAnatomy().parts(...) should only be called once. Did you mean to use .extendWith(...) ?");
  },
  extendWith: (...values) => createAnatomy(name, [...parts, ...values]),
  omit: (...values) => createAnatomy(name, parts.filter((part) => !values.includes(part))),
  rename: (newName) => createAnatomy(newName, parts),
  keys: () => parts,
  build: () => [...new Set(parts)].reduce(
    (prev, part) => Object.assign(prev, {
      [part]: {
        selector: [
          `&[data-scope="${toKebabCase(name)}"][data-part="${toKebabCase(part)}"]`,
          `& [data-scope="${toKebabCase(name)}"][data-part="${toKebabCase(part)}"]`
        ].join(", "),
        attrs: { "data-scope": toKebabCase(name), "data-part": toKebabCase(part) }
      }
    }),
    {}
  )
});
var toKebabCase = (value) => value.replace(/([A-Z])([A-Z])/g, "$1-$2").replace(/([a-z])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase();
var isEmpty = (v) => v.length === 0;

// src/tabs.anatomy.ts
var anatomy = createAnatomy("tabs").parts("root", "list", "trigger", "content", "indicator");
var parts = anatomy.build();
var getRootId = (ctx) => ctx.ids?.root ?? `tabs:${ctx.id}`;
var getListId = (ctx) => ctx.ids?.list ?? `tabs:${ctx.id}:list`;
var getContentId = (ctx, id) => ctx.ids?.content ?? `tabs:${ctx.id}:content-${id}`;
var getTriggerId = (ctx, id) => ctx.ids?.trigger ?? `tabs:${ctx.id}:trigger-${id}`;
var getIndicatorId = (ctx) => ctx.ids?.indicator ?? `tabs:${ctx.id}:indicator`;
var getListEl = (ctx) => ctx.getById(getListId(ctx));
var getContentEl = (ctx, id) => ctx.getById(getContentId(ctx, id));
var getTriggerEl = (ctx, id) => ctx.getById(getTriggerId(ctx, id));
var getIndicatorEl = (ctx) => ctx.getById(getIndicatorId(ctx));
var getElements = (ctx) => {
  const ownerId = CSS.escape(getListId(ctx));
  const selector = `[role=tab][data-ownedby='${ownerId}']:not([disabled])`;
  return queryAll(getListEl(ctx), selector);
};
var getFirstTriggerEl = (ctx) => first(getElements(ctx));
var getLastTriggerEl = (ctx) => last(getElements(ctx));
var getNextTriggerEl = (ctx, opts) => nextById(getElements(ctx), getTriggerId(ctx, opts.value), opts.loopFocus);
var getPrevTriggerEl = (ctx, opts) => prevById(getElements(ctx), getTriggerId(ctx, opts.value), opts.loopFocus);
var getOffsetRect = (el) => {
  return {
    left: el?.offsetLeft ?? 0,
    top: el?.offsetTop ?? 0,
    width: el?.offsetWidth ?? 0,
    height: el?.offsetHeight ?? 0
  };
};
var getRectById = (ctx, id) => {
  const tab = itemById(getElements(ctx), getTriggerId(ctx, id));
  return resolveRect(getOffsetRect(tab));
};
var resolveRect = (rect) => ({
  width: `${rect.width}px`,
  height: `${rect.height}px`,
  left: `${rect.left}px`,
  top: `${rect.top}px`
});

// src/tabs.connect.ts
function connect(service, normalize) {
  const { state, send, context, prop, scope } = service;
  const translations = prop("translations");
  const focused = state.matches("focused");
  const isVertical = prop("orientation") === "vertical";
  const isHorizontal = prop("orientation") === "horizontal";
  const composite = prop("composite");
  function getTriggerState(props2) {
    return {
      selected: context.get("value") === props2.value,
      focused: context.get("focusedValue") === props2.value,
      disabled: !!props2.disabled
    };
  }
  return {
    value: context.get("value"),
    focusedValue: context.get("focusedValue"),
    setValue(value) {
      send({ type: "SET_VALUE", value });
    },
    clearValue() {
      send({ type: "CLEAR_VALUE" });
    },
    setIndicatorRect(value) {
      const id = getTriggerId(scope, value);
      send({ type: "SET_INDICATOR_RECT", id });
    },
    syncTabIndex() {
      send({ type: "SYNC_TAB_INDEX" });
    },
    selectNext(fromValue) {
      send({ type: "TAB_FOCUS", value: fromValue, src: "selectNext" });
      send({ type: "ARROW_NEXT", src: "selectNext" });
    },
    selectPrev(fromValue) {
      send({ type: "TAB_FOCUS", value: fromValue, src: "selectPrev" });
      send({ type: "ARROW_PREV", src: "selectPrev" });
    },
    focus() {
      const value = context.get("value");
      if (!value) return;
      getTriggerEl(scope, value)?.focus();
    },
    getRootProps() {
      return normalize.element({
        ...parts.root.attrs,
        id: getRootId(scope),
        "data-orientation": prop("orientation"),
        "data-focus": dataAttr(focused),
        dir: prop("dir")
      });
    },
    getListProps() {
      return normalize.element({
        ...parts.list.attrs,
        id: getListId(scope),
        role: "tablist",
        dir: prop("dir"),
        "data-focus": dataAttr(focused),
        "aria-orientation": prop("orientation"),
        "data-orientation": prop("orientation"),
        "aria-label": translations?.listLabel,
        onKeyDown(event) {
          if (event.defaultPrevented) return;
          if (!isSelfTarget(event)) return;
          if (isComposingEvent(event)) return;
          const keyMap = {
            ArrowDown() {
              if (isHorizontal) return;
              send({ type: "ARROW_NEXT", key: "ArrowDown" });
            },
            ArrowUp() {
              if (isHorizontal) return;
              send({ type: "ARROW_PREV", key: "ArrowUp" });
            },
            ArrowLeft() {
              if (isVertical) return;
              send({ type: "ARROW_PREV", key: "ArrowLeft" });
            },
            ArrowRight() {
              if (isVertical) return;
              send({ type: "ARROW_NEXT", key: "ArrowRight" });
            },
            Home() {
              send({ type: "HOME" });
            },
            End() {
              send({ type: "END" });
            }
          };
          let key = getEventKey(event, {
            dir: prop("dir"),
            orientation: prop("orientation")
          });
          const exec = keyMap[key];
          if (exec) {
            event.preventDefault();
            exec(event);
            return;
          }
        }
      });
    },
    getTriggerState,
    getTriggerProps(props2) {
      const { value, disabled } = props2;
      const triggerState = getTriggerState(props2);
      return normalize.button({
        ...parts.trigger.attrs,
        role: "tab",
        type: "button",
        disabled,
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
        "data-disabled": dataAttr(disabled),
        "aria-disabled": disabled,
        "data-value": value,
        "aria-selected": triggerState.selected,
        "data-selected": dataAttr(triggerState.selected),
        "data-focus": dataAttr(triggerState.focused),
        "aria-controls": triggerState.selected ? getContentId(scope, value) : void 0,
        "data-ownedby": getListId(scope),
        "data-ssr": dataAttr(context.get("ssr")),
        id: getTriggerId(scope, value),
        tabIndex: triggerState.selected && composite ? 0 : -1,
        onFocus() {
          send({ type: "TAB_FOCUS", value });
        },
        onBlur(event) {
          const target = event.relatedTarget;
          if (target?.getAttribute("role") !== "tab") {
            send({ type: "TAB_BLUR" });
          }
        },
        onClick(event) {
          if (event.defaultPrevented) return;
          if (isOpeningInNewTab(event)) return;
          if (disabled) return;
          if (isSafari()) {
            event.currentTarget.focus();
          }
          send({ type: "TAB_CLICK", value });
        }
      });
    },
    getContentProps(props2) {
      const { value } = props2;
      const selected = context.get("value") === value;
      return normalize.element({
        ...parts.content.attrs,
        dir: prop("dir"),
        id: getContentId(scope, value),
        tabIndex: composite ? 0 : -1,
        "aria-labelledby": getTriggerId(scope, value),
        role: "tabpanel",
        "data-ownedby": getListId(scope),
        "data-selected": dataAttr(selected),
        "data-orientation": prop("orientation"),
        hidden: !selected
      });
    },
    getIndicatorProps() {
      const indicatorRect = context.get("indicatorRect");
      const indicatorTransition = context.get("indicatorTransition");
      return normalize.element({
        id: getIndicatorId(scope),
        ...parts.indicator.attrs,
        dir: prop("dir"),
        "data-orientation": prop("orientation"),
        style: {
          "--transition-property": "left, right, top, bottom, width, height",
          "--left": indicatorRect.left,
          "--top": indicatorRect.top,
          "--width": indicatorRect.width,
          "--height": indicatorRect.height,
          position: "absolute",
          willChange: "var(--transition-property)",
          transitionProperty: "var(--transition-property)",
          transitionDuration: indicatorTransition ? "var(--transition-duration, 150ms)" : "0ms",
          transitionTimingFunction: "var(--transition-timing-function)",
          [isHorizontal ? "left" : "top"]: isHorizontal ? "var(--left)" : "var(--top)"
        }
      });
    }
  };
}
var { createMachine } = setup();
var machine = createMachine({
  props({ props: props2 }) {
    return {
      dir: "ltr",
      orientation: "horizontal",
      activationMode: "automatic",
      loopFocus: true,
      composite: true,
      navigate(details) {
        clickIfLink(details.node);
      },
      defaultValue: null,
      ...props2
    };
  },
  initialState() {
    return "idle";
  },
  context({ prop, bindable }) {
    return {
      value: bindable(() => ({
        defaultValue: prop("defaultValue"),
        value: prop("value"),
        onChange(value) {
          prop("onValueChange")?.({ value });
        }
      })),
      focusedValue: bindable(() => ({
        defaultValue: prop("value") || prop("defaultValue"),
        sync: true,
        onChange(value) {
          prop("onFocusChange")?.({ focusedValue: value });
        }
      })),
      ssr: bindable(() => ({ defaultValue: true })),
      indicatorTransition: bindable(() => ({ defaultValue: false })),
      indicatorRect: bindable(() => ({
        defaultValue: { left: "0px", top: "0px", width: "0px", height: "0px" }
      }))
    };
  },
  watch({ context, prop, track, action }) {
    track([() => context.get("value")], () => {
      action(["allowIndicatorTransition", "syncIndicatorRect", "syncTabIndex", "navigateIfNeeded"]);
    });
    track([() => prop("dir"), () => prop("orientation")], () => {
      action(["syncIndicatorRect"]);
    });
  },
  on: {
    SET_VALUE: {
      actions: ["setValue"]
    },
    CLEAR_VALUE: {
      actions: ["clearValue"]
    },
    SET_INDICATOR_RECT: {
      actions: ["setIndicatorRect"]
    },
    SYNC_TAB_INDEX: {
      actions: ["syncTabIndex"]
    }
  },
  entry: ["syncIndicatorRect", "syncTabIndex", "syncSsr"],
  exit: ["cleanupObserver"],
  states: {
    idle: {
      on: {
        TAB_FOCUS: {
          target: "focused",
          actions: ["setFocusedValue"]
        },
        TAB_CLICK: {
          target: "focused",
          actions: ["setFocusedValue", "setValue"]
        }
      }
    },
    focused: {
      on: {
        TAB_CLICK: {
          actions: ["setFocusedValue", "setValue"]
        },
        ARROW_PREV: [
          {
            guard: "selectOnFocus",
            actions: ["focusPrevTab", "selectFocusedTab"]
          },
          {
            actions: ["focusPrevTab"]
          }
        ],
        ARROW_NEXT: [
          {
            guard: "selectOnFocus",
            actions: ["focusNextTab", "selectFocusedTab"]
          },
          {
            actions: ["focusNextTab"]
          }
        ],
        HOME: [
          {
            guard: "selectOnFocus",
            actions: ["focusFirstTab", "selectFocusedTab"]
          },
          {
            actions: ["focusFirstTab"]
          }
        ],
        END: [
          {
            guard: "selectOnFocus",
            actions: ["focusLastTab", "selectFocusedTab"]
          },
          {
            actions: ["focusLastTab"]
          }
        ],
        TAB_FOCUS: {
          actions: ["setFocusedValue"]
        },
        TAB_BLUR: {
          target: "idle",
          actions: ["clearFocusedValue"]
        }
      }
    }
  },
  implementations: {
    guards: {
      selectOnFocus: ({ prop }) => prop("activationMode") === "automatic"
    },
    actions: {
      selectFocusedTab({ context, prop }) {
        raf(() => {
          const focusedValue = context.get("focusedValue");
          if (!focusedValue) return;
          const nullable = prop("deselectable") && context.get("value") === focusedValue;
          const value = nullable ? null : focusedValue;
          context.set("value", value);
        });
      },
      setFocusedValue({ context, event, flush }) {
        if (event.value == null) return;
        flush(() => {
          context.set("focusedValue", event.value);
        });
      },
      clearFocusedValue({ context }) {
        context.set("focusedValue", null);
      },
      setValue({ context, event, prop }) {
        const nullable = prop("deselectable") && context.get("value") === context.get("focusedValue");
        context.set("value", nullable ? null : event.value);
      },
      clearValue({ context }) {
        context.set("value", null);
      },
      focusFirstTab({ scope }) {
        raf(() => {
          getFirstTriggerEl(scope)?.focus();
        });
      },
      focusLastTab({ scope }) {
        raf(() => {
          getLastTriggerEl(scope)?.focus();
        });
      },
      focusNextTab({ context, prop, scope, event }) {
        const focusedValue = event.value ?? context.get("focusedValue");
        if (!focusedValue) return;
        const triggerEl = getNextTriggerEl(scope, {
          value: focusedValue,
          loopFocus: prop("loopFocus")
        });
        raf(() => {
          if (prop("composite")) {
            triggerEl?.focus();
          } else if (triggerEl?.dataset.value != null) {
            context.set("focusedValue", triggerEl.dataset.value);
          }
        });
      },
      focusPrevTab({ context, prop, scope, event }) {
        const focusedValue = event.value ?? context.get("focusedValue");
        if (!focusedValue) return;
        const triggerEl = getPrevTriggerEl(scope, {
          value: focusedValue,
          loopFocus: prop("loopFocus")
        });
        raf(() => {
          if (prop("composite")) {
            triggerEl?.focus();
          } else if (triggerEl?.dataset.value != null) {
            context.set("focusedValue", triggerEl.dataset.value);
          }
        });
      },
      syncTabIndex({ context, scope }) {
        raf(() => {
          const value = context.get("value");
          if (!value) return;
          const contentEl = getContentEl(scope, value);
          if (!contentEl) return;
          const focusables = getFocusables(contentEl);
          if (focusables.length > 0) {
            contentEl.removeAttribute("tabindex");
          } else {
            contentEl.setAttribute("tabindex", "0");
          }
        });
      },
      cleanupObserver({ refs }) {
        const cleanup = refs.get("indicatorCleanup");
        if (cleanup) cleanup();
      },
      allowIndicatorTransition({ context }) {
        context.set("indicatorTransition", true);
      },
      setIndicatorRect({ context, event, scope }) {
        const value = event.id ?? context.get("value");
        const indicatorEl = getIndicatorEl(scope);
        if (!indicatorEl) return;
        if (!value) {
          context.set("indicatorTransition", false);
          return;
        }
        const triggerEl = getTriggerEl(scope, value);
        if (!triggerEl) return;
        context.set("indicatorRect", getRectById(scope, value));
        nextTick(() => {
          context.set("indicatorTransition", false);
        });
      },
      syncSsr({ context }) {
        context.set("ssr", false);
      },
      syncIndicatorRect({ context, refs, scope }) {
        const cleanup = refs.get("indicatorCleanup");
        if (cleanup) cleanup();
        const value = context.get("value");
        if (!value) {
          context.set("indicatorTransition", false);
          return;
        }
        const triggerEl = getTriggerEl(scope, value);
        const indicatorEl = getIndicatorEl(scope);
        if (!triggerEl || !indicatorEl) return;
        const indicatorCleanup = trackElementRect([triggerEl], {
          measure(el) {
            return getOffsetRect(el);
          },
          onEntry({ rects }) {
            const [rect] = rects;
            context.set("indicatorRect", resolveRect(rect));
          }
        });
        refs.set("indicatorCleanup", indicatorCleanup);
      },
      navigateIfNeeded({ context, prop, scope }) {
        const value = context.get("value");
        if (!value) return;
        const triggerEl = getTriggerEl(scope, value);
        if (isAnchorElement(triggerEl)) {
          prop("navigate")?.({ value, node: triggerEl, href: triggerEl.href });
        }
      }
    }
  }
});
createProps()([
  "activationMode",
  "composite",
  "deselectable",
  "dir",
  "getRootNode",
  "id",
  "ids",
  "loopFocus",
  "navigate",
  "onFocusChange",
  "onValueChange",
  "orientation",
  "translations",
  "value",
  "defaultValue"
]);
createProps()(["disabled", "value"]);
createProps()(["value"]);

// src/components/tabs/use-tabs-context.ts
var [TabsProvider, useTabsContext] = createContext({
  hookName: "useTabsContext",
  providerName: "<TabsProvider />"
});

// src/components/tabs/tab-content.tsx
var TabContent = (props) => {
  const [contentProps, localProps] = createSplitProps()(props, ["value"]);
  const api = useTabsContext();
  const renderStrategyProps = useRenderStrategyContext();
  const presenceApi = usePresence(mergeProps2(renderStrategyProps, () => ({
    present: api().value === contentProps.value,
    immediate: true
  })));
  const mergedProps = mergeProps2(() => api().getContentProps(contentProps), () => presenceApi().presenceProps, localProps);
  return solid.createComponent(PresenceProvider, {
    value: presenceApi,
    get children() {
      return solid.createComponent(solid.Show, {
        get when() {
          return !presenceApi().unmounted;
        },
        get children() {
          return solid.createComponent(ark.div, solid.mergeProps(mergedProps, {
            ref(r$) {
              var _ref$ = composeRefs(presenceApi().ref, props.ref);
              typeof _ref$ === "function" && _ref$(r$);
            }
          }));
        }
      });
    }
  });
};
var TabIndicator = (props) => {
  const api = useTabsContext();
  const mergedProps = mergeProps2(() => api().getIndicatorProps(), props);
  return solid.createComponent(ark.div, mergedProps);
};
var TabList = (props) => {
  const api = useTabsContext();
  const mergedProps = mergeProps2(() => api().getListProps(), props);
  return solid.createComponent(ark.div, mergedProps);
};
var TabTrigger = (props) => {
  const [triggerProps, localProps] = createSplitProps()(props, ["disabled", "value"]);
  const api = useTabsContext();
  const mergedProps = mergeProps2(() => api().getTriggerProps(triggerProps), localProps);
  return solid.createComponent(ark.button, mergedProps);
};

// src/components/tabs/tabs-context.tsx
var TabsContext = (props) => props.children(useTabsContext());
var useTabs = (props) => {
  const id = solid.createUniqueId();
  const locale = useLocaleContext();
  const environment = useEnvironmentContext();
  const machineProps = solid.createMemo(() => ({
    id,
    dir: locale().dir,
    getRootNode: environment().getRootNode,
    ...runIfFn(props)
  }));
  const service = useMachine(machine, machineProps);
  return solid.createMemo(() => connect(service, normalizeProps));
};

// src/components/tabs/tabs-root.tsx
var TabsRoot = (props) => {
  const [renderStrategyProps, tabsProps] = splitRenderStrategyProps(props);
  const [useTabsProps, restProps] = createSplitProps()(tabsProps, ["activationMode", "composite", "defaultValue", "deselectable", "id", "ids", "loopFocus", "navigate", "onFocusChange", "onValueChange", "orientation", "translations", "value"]);
  const api = useTabs(useTabsProps);
  const mergedProps = mergeProps2(() => api().getRootProps(), restProps);
  return solid.createComponent(TabsProvider, {
    value: api,
    get children() {
      return solid.createComponent(RenderStrategyProvider, {
        value: renderStrategyProps,
        get children() {
          return solid.createComponent(ark.div, mergedProps);
        }
      });
    }
  });
};
var TabsRootProvider = (props) => {
  const [renderStrategyProps, tabsProps] = splitRenderStrategyProps(props);
  const [{
    value: tabs2
  }, localprops] = createSplitProps()(tabsProps, ["value"]);
  const mergedProps = mergeProps2(() => tabs2().getRootProps(), localprops);
  return solid.createComponent(TabsProvider, {
    value: tabs2,
    get children() {
      return solid.createComponent(RenderStrategyProvider, {
        value: renderStrategyProps,
        get children() {
          return solid.createComponent(ark.div, mergedProps);
        }
      });
    }
  });
};

// src/components/tabs/tabs.ts
var tabs_exports = {};
__export(tabs_exports, {
  Content: () => TabContent,
  Context: () => TabsContext,
  Indicator: () => TabIndicator,
  List: () => TabList,
  Root: () => TabsRoot,
  RootProvider: () => TabsRootProvider,
  Trigger: () => TabTrigger
});

var _tmpl$$1 = /*#__PURE__*/web.template(`<div class=github-PrTimeline-loadMore><button class="github-PrTimeline-loadMoreButton btn">`),
  _tmpl$2$1 = /*#__PURE__*/web.template(`<div class=github-PrTimeline>`);
const KNOWN_TYPES = new Set(['PullRequestCommit',
// 'PullRequestCommitCommentThread',
'IssueComment'
// 'MergedEvent',
// 'HeadRefForcePushedEvent',
// 'CrossReferencedEvent'
]);
function IssueishTimelineView(props) {
  // Consecutive items of one type render as a group (e.g. "pushed 3 commits").
  const groups = solid.createMemo(() => {
    const result = [];
    for (const edge of props.edges) {
      const node = edge.node;
      if (!node) continue;
      if (!KNOWN_TYPES.has(node.__typename)) {
        console.warn(`Unrecognized timeline event type: ${node.__typename}`);
        continue;
      }
      const last = result[result.length - 1];
      if (last?.type === node.__typename) {
        last.nodes.push(node);
      } else {
        result.push({
          type: node.__typename,
          key: edge.cursor,
          nodes: [node]
        });
      }
    }
    return result;
  });
  return (() => {
    var _el$ = _tmpl$2$1();
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return groups();
      },
      children: group => solid.createComponent(solid.Switch, {
        get children() {
          return [solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'PullRequestCommit';
            },
            get children() {
              return solid.createComponent(lib_views_timelineItems_commitsView.default, {
                get nodes() {
                  return group.nodes;
                },
                get onBranch() {
                  return props.onBranch ?? false;
                },
                get openCommit() {
                  return props.openCommit ?? (() => {});
                }
              });
            }
          }), solid.createComponent(solid.Match, {
            get when() {
              return group.type === 'IssueComment';
            },
            get children() {
              return solid.createComponent(solid.For, {
                get each() {
                  return group.nodes;
                },
                children: item => solid.createComponent(lib_views_timelineItems_issueCommentView.default, {
                  item: item,
                  get switchToIssueish() {
                    return props.switchToIssueish;
                  }
                })
              });
            }
          })];
        }
      })
    }), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.hasMore;
      },
      get children() {
        var _el$2 = _tmpl$$1(),
          _el$3 = _el$2.firstChild;
        _el$3.$$click = () => props.loadMore();
        web.insert(_el$3, solid.createComponent(solid.Show, {
          get when() {
            return props.isLoadingMore;
          },
          fallback: "Load More",
          get children() {
            return solid.createComponent(lib_atom_octicon, {
              icon: "ellipsis"
            });
          }
        }));
        solid.createRenderEffect(() => _el$3.disabled = props.isLoadingMore);
        return _el$2;
      }
    }), null);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

var _tmpl$ = /*#__PURE__*/web.template(`<span class=github-tab-count>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class=github-IssueishDetailView-overview>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-IssueishDetailView-buildStatus>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<div class="github-IssueishDetailView native-key-bindings"><div class=github-IssueishDetailView-container><header class=github-IssueishDetailView-header><div class=github-IssueishDetailView-headerColumn><a class=github-IssueishDetailView-avatar><img class=github-IssueishDetailView-avatarImage></a></div><div class="github-IssueishDetailView-headerColumn is-flexible"><div class="github-IssueishDetailView-headerRow is-fullwidth"><a class=github-IssueishDetailView-title></a></div><div class=github-IssueishDetailView-headerRow><a class=github-IssueishDetailView-headerLink title="open on GitHub.com">/<!>#</a><span class=github-IssueishDetailView-headerStatus></span></div><div class=github-IssueishDetailView-headerRow><span class=github-IssueishDetailView-meta><code class=github-IssueishDetailView-baseRefName></code> ‹ <code class=github-IssueishDetailView-headRefName></code></span></div></div><div class=github-IssueishDetailView-headerColumn>`);
const PR_DETAIL_VIEW_REPOSITORY = lib_graphql_index.graphql(`
  fragment prDetailView_repository on Repository {
    __typename
    id
    name
    owner {
      login
    }
  }
`);
const PR_DETAIL_VIEW_PULL_REQUEST = lib_graphql_index.graphql(`
    fragment prDetailView_pullRequest on PullRequest {
      id
      __typename
      url
      isCrossRepository
      changedFiles
      state
      number
      title
      bodyHTML
      baseRefName
      headRefName
      countedCommits: commits {
        totalCount
      }
      author {
        login
        avatarUrl
        url
      }

      ...prCommitsView_pullRequest
      ...prStatusesView_pullRequest
      # ...prTimelineController_pullRequest
      ...emojiReactionsController_reactable
    }
  `, [lib_views_prCommitsView.PR_COMMITS_VIEW_PULL_REQUEST, lib_views_prStatusesView.PR_STATUSES_VIEW_PULL_REQUEST, lib_controllers_emojiReactionsController.EMOJI_REACTIONS_CONTROLLER_REACTABLE]);
function PullRequestDetailView(props) {
  const reportQueryError = lib_views_queryErrorView.useReportQueryError();
  const refresh = () => props.refresh().catch(err => {
    reportQueryError('Unable to refresh pull request details', err);
  });
  const repo = () => lib_graphql_index.readFragment(PR_DETAIL_VIEW_REPOSITORY, props.repository);
  const pr = () => lib_graphql_index.readFragment(PR_DETAIL_VIEW_PULL_REQUEST, props.pullRequest);
  const author = () => pr().author || lib_helpers.GHOST_USER;
  const onBranch = () => props.checkoutOperation.why() === lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT;
  // Auto-refresh is disabled for now until pagination is handled.
  let refresher = new lib_periodicRefresher(PullRequestDetailView, {
    interval: () => 5 * 60 * 1000,
    getCurrentId: () => pr().id,
    refresh,
    minimumIntervalPerId: 2 * 60 * 1000
  });
  solid.onCleanup(() => refresher.destroy());
  const timeline = lib_controllers_prTimelineController.usePullRequestTimeline(() => pr().url);
  const handleRefreshClick = event => {
    event.preventDefault();
    refresher?.refreshNow(true);
  };
  const refreshButtonClassNames = () => index.classnames('github-IssueishDetailView-headerRefreshButton', {
    refreshing: props.isRefreshing
  });
  return (() => {
    var _el$ = _tmpl$4(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.firstChild,
      _el$5 = _el$4.firstChild,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$4.nextSibling,
      _el$8 = _el$7.firstChild,
      _el$9 = _el$8.firstChild,
      _el$0 = _el$8.nextSibling,
      _el$1 = _el$0.firstChild,
      _el$10 = _el$1.firstChild,
      _el$12 = _el$10.nextSibling;
      _el$12.nextSibling;
      var _el$13 = _el$1.nextSibling,
      _el$14 = _el$0.nextSibling,
      _el$15 = _el$14.firstChild,
      _el$16 = _el$15.firstChild,
      _el$17 = _el$16.nextSibling,
      _el$18 = _el$17.nextSibling,
      _el$19 = _el$7.nextSibling;
    web.insert(_el$9, () => pr().title);
    web.insert(_el$0, solid.createComponent(lib_views_issueishBadge, {
      "class": "github-IssueishDetailView-headerBadge",
      get type() {
        return pr().__typename;
      },
      get state() {
        return pr().state;
      }
    }), _el$1);
    web.insert(_el$0, solid.createComponent(lib_atom_octicon, {
      icon: "repo-sync",
      get ["class"]() {
        return refreshButtonClassNames();
      },
      onClick: handleRefreshClick
    }), _el$1);
    web.insert(_el$1, () => repo().owner.login, _el$10);
    web.insert(_el$1, () => repo().name, _el$12);
    web.insert(_el$1, () => pr().number, null);
    web.insert(_el$13, solid.createComponent(lib_views_prStatusesView.default, {
      get pullRequest() {
        return pr();
      },
      displayType: "check",
      get switchToIssueish() {
        return props.switchToIssueish;
      }
    }));
    web.insert(_el$16, (() => {
      var _c$ = web.memo(() => !!pr().isCrossRepository);
      return () => _c$() ? `${repo().owner.login}/${pr().baseRefName}` : pr().baseRefName;
    })());
    web.insert(_el$18, (() => {
      var _c$2 = web.memo(() => !!pr().isCrossRepository);
      return () => _c$2() ? `${author().login}/${pr().headRefName}` : pr().headRefName;
    })());
    web.insert(_el$19, solid.createComponent(lib_views_checkoutButton, {
      get checkoutOperation() {
        return props.checkoutOperation;
      },
      classNamePrefix: "github-IssueishDetailView-checkoutButton--",
      "class": "github-IssueishDetailView-checkoutButton"
    }));
    web.insert(_el$2, solid.createComponent(tabs_exports.Root, {
      "class": "github-tabs",
      get value() {
        return lib_items_issueishDetailItem.SubTab[props.selectedTab];
      },
      onValueChange: details => {
        props.onTabSelected(lib_items_issueishDetailItem.SubTab[details.value]);
      },
      get children() {
        return [solid.createComponent(tabs_exports.List, {
          "class": "github-tablist",
          get children() {
            return [solid.createComponent(tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.OVERVIEW];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "info",
                  "class": "github-tab-icon"
                }), "Overview"];
              }
            }), solid.createComponent(tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.BUILD_STATUS];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "checklist",
                  "class": "github-tab-icon"
                }), "Build Status"];
              }
            }), solid.createComponent(tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.COMMITS];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "git-commit",
                  "class": "github-tab-icon"
                }), "Commits", (() => {
                  var _el$20 = _tmpl$();
                  web.insert(_el$20, () => pr().countedCommits?.totalCount ?? '');
                  return _el$20;
                })()];
              }
            }), solid.createComponent(tabs_exports.Trigger, {
              "class": "github-tab",
              get value() {
                return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.FILES];
              },
              get children() {
                return [solid.createComponent(lib_atom_octicon, {
                  icon: "diff",
                  "class": "github-tab-icon"
                }), "Files", (() => {
                  var _el$21 = _tmpl$();
                  web.insert(_el$21, () => pr().changedFiles);
                  return _el$21;
                })()];
              }
            })];
          }
        }), solid.createComponent(tabs_exports.Content, {
          "class": "github-tab-panel",
          get value() {
            return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.OVERVIEW];
          },
          get children() {
            var _el$22 = _tmpl$2();
            web.insert(_el$22, solid.createComponent(lib_views_githubDotcomMarkdown.GithubDotcomMarkdown, {
              get html() {
                return pr().bodyHTML || '<em>No description provided.</em>';
              },
              get switchToIssueish() {
                return props.switchToIssueish;
              }
            }), null);
            web.insert(_el$22, solid.createComponent(lib_controllers_emojiReactionsController.default, {
              get reactable() {
                return pr();
              }
            }), null);
            web.insert(_el$22, solid.createComponent(solid.Show, {
              get when() {
                return timeline.pullRequest();
              },
              children: issueish => solid.createComponent(IssueishTimelineView, {
                get edges() {
                  return timeline.edges();
                },
                get issueish() {
                  return issueish();
                },
                get hasMore() {
                  return timeline.hasMore();
                },
                get isLoadingMore() {
                  return timeline.isLoadingMore();
                },
                get loadMore() {
                  return timeline.loadMore;
                },
                get switchToIssueish() {
                  return props.switchToIssueish;
                },
                get onBranch() {
                  return onBranch();
                },
                get openCommit() {
                  return props.openCommit;
                }
              })
            }), null);
            return _el$22;
          }
        }), solid.createComponent(tabs_exports.Content, {
          "class": "github-tab-panel",
          get value() {
            return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.BUILD_STATUS];
          },
          get children() {
            var _el$23 = _tmpl$3();
            web.insert(_el$23, solid.createComponent(lib_views_prStatusesView.default, {
              get pullRequest() {
                return pr();
              },
              displayType: "full",
              get switchToIssueish() {
                return props.switchToIssueish;
              }
            }));
            return _el$23;
          }
        }), solid.createComponent(tabs_exports.Content, {
          "class": "github-tab-panel",
          get value() {
            return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.COMMITS];
          },
          get children() {
            return solid.createComponent(lib_views_prCommitsView.default, {
              get pullRequest() {
                return pr();
              },
              get onBranch() {
                return onBranch();
              },
              get openCommit() {
                return props.openCommit;
              }
            });
          }
        }), solid.createComponent(tabs_exports.Content, {
          "class": "github-tab-panel github-IssueishDetailView-filesChanged",
          get value() {
            return lib_items_issueishDetailItem.SubTab[lib_items_issueishDetailItem.SubTab.FILES];
          },
          get children() {
            return solid.createComponent(lib_containers_prChangedFilesContainer, {
              get localRepository() {
                return props.localRepository;
              },
              get owner() {
                return repo().owner.login;
              },
              get repo() {
                return repo().name;
              },
              get number() {
                return pr().number;
              },
              get endpoint() {
                return props.endpoint;
              },
              get reviewCommentsLoading() {
                return props.reviewCommentsLoading;
              },
              get reviewCommentThreads() {
                return props.reviewCommentThreads;
              },
              get isRefreshing() {
                return props.isRefreshing;
              },
              get workdirPath() {
                return props.workdirPath;
              },
              get itemType() {
                return props.itemType;
              },
              get refEditor() {
                return props.refEditor;
              },
              get destroy() {
                return props.destroy;
              },
              get initChangedFilePath() {
                return props.initChangedFilePath;
              },
              get initChangedFilePosition() {
                return props.initChangedFilePosition;
              },
              get onOpenFilesTab() {
                return props.onOpenFilesTab;
              }
            });
          }
        })];
      }
    }), null);
    web.insert(_el$2, solid.createComponent(lib_views_reviewsFooterView, {
      get commentsResolved() {
        return props.reviewCommentsResolvedCount;
      },
      get totalComments() {
        return props.reviewCommentsTotalCount;
      },
      get openReviews() {
        return props.openReviews;
      },
      get pullRequestURL() {
        return `${pr().url}/files`;
      }
    }), null);
    solid.createRenderEffect(_p$ => {
      var _v$ = author().url,
        _v$2 = author().avatarUrl,
        _v$3 = author().login,
        _v$4 = author().login,
        _v$5 = pr().url,
        _v$6 = pr().url;
      _v$ !== _p$.e && web.setAttribute(_el$5, "href", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$6, "src", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$6, "title", _p$.a = _v$3);
      _v$4 !== _p$.o && web.setAttribute(_el$6, "alt", _p$.o = _v$4);
      _v$5 !== _p$.i && web.setAttribute(_el$9, "href", _p$.i = _v$5);
      _v$6 !== _p$.n && web.setAttribute(_el$1, "href", _p$.n = _v$6);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined,
      i: undefined,
      n: undefined
    });
    return _el$;
  })();
}

exports.PR_DETAIL_VIEW_PULL_REQUEST = PR_DETAIL_VIEW_PULL_REQUEST;
exports.PR_DETAIL_VIEW_REPOSITORY = PR_DETAIL_VIEW_REPOSITORY;
exports.default = PullRequestDetailView;
