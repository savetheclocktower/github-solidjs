'use strict';

var web = require('./web.js');
var solid = require('./solid.js');
var index = require('./index2.js');

// src/utils/create-split-props.ts
var createSplitProps = () => (props, keys) => solid.splitProps(props, keys);

// src/array.ts
function toArray(v) {
	if (v == null) return [];
	return Array.isArray(v) ? v : [v];
}
const first = (v) => v[0];
const last = (v) => v[v.length - 1];

// src/equal.ts
const isArrayLike = (value) => value?.constructor.name === "Array";
const isArrayEqual = (a, b) => {
	if (a.length !== b.length) return false;
	for (let i = 0; i < a.length; i++) if (!isEqual$1(a[i], b[i])) return false;
	return true;
};
const isEqual$1 = (a, b) => {
	if (Object.is(a, b)) return true;
	if (a == null && b != null || a != null && b == null) return false;
	if (typeof a?.isEqual === "function" && typeof b?.isEqual === "function") return a.isEqual(b);
	if (typeof a === "function" && typeof b === "function") return a.toString() === b.toString();
	if (isArrayLike(a) && isArrayLike(b)) return isArrayEqual(Array.from(a), Array.from(b));
	if (!(typeof a === "object") || !(typeof b === "object")) return false;
	const keys = Object.keys(b ?? Object.create(null));
	const length = keys.length;
	if (Object.keys(a).length !== length) return false;
	for (let i = 0; i < length; i++) if (!Reflect.has(a, keys[i])) return false;
	for (let i = 0; i < length; i++) {
		const key = keys[i];
		if (!isEqual$1(a[key], b[key])) return false;
	}
	return true;
};

// src/guard.ts
const isArray = (v) => Array.isArray(v);
const isObjectLike = (v) => v != null && typeof v === "object";
const isObject$1 = (v) => isObjectLike(v) && !isArray(v);
const isNumber = (v) => typeof v === "number" && !Number.isNaN(v);
const isString = (v) => typeof v === "string";
const isFunction$1 = (v) => typeof v === "function";
const hasProp = (obj, prop) => Object.prototype.hasOwnProperty.call(obj, prop);
const baseGetTag = (v) => Object.prototype.toString.call(v);
const fnToString = Function.prototype.toString;
const objectCtorString = fnToString.call(Object);
const isPlainObject = (v) => {
	if (!isObjectLike(v) || baseGetTag(v) != "[object Object]" || isFrameworkElement(v)) return false;
	const proto = Object.getPrototypeOf(v);
	if (proto === null) return true;
	const Ctor = hasProp(proto, "constructor") && proto.constructor;
	return typeof Ctor == "function" && Ctor instanceof Ctor && fnToString.call(Ctor) == objectCtorString;
};
const isReactElement = (x) => typeof x === "object" && x !== null && "$$typeof" in x && "props" in x;
const isVueElement = (x) => typeof x === "object" && x !== null && "__v_isVNode" in x;
const isFrameworkElement = (x) => isReactElement(x) || isVueElement(x);

const callAll = (...fns) => (...a) => {
	fns.forEach(function(fn) {
		fn?.(...a);
	});
};

// src/number.ts
const toPx = (v) => typeof v === "number" ? `${v}px` : v;

// src/object.ts
function compact(obj) {
	if (!isPlainObject(obj) || obj === void 0) return obj;
	const keys = Reflect.ownKeys(obj).filter((key) => typeof key === "string");
	const filtered = {};
	for (const key of keys) {
		const value = obj[key];
		if (value !== void 0) filtered[key] = compact(value);
	}
	return filtered;
}

// src/warning.ts
function warn(...a) {
	const m = a.length === 1 ? a[0] : a[1];
	if ((a.length === 2 ? a[0] : true) && process.env.NODE_ENV !== "production") console.warn(m);
}
function invariant(...a) {
	const m = a.length === 1 ? a[0] : a[1];
	if ((a.length === 2 ? a[0] : true) && process.env.NODE_ENV !== "production") throw new Error(m);
}
function ensure(c, m) {
	if (c == null) throw new Error(m());
}

// src/utils/create-context.ts
function getErrorMessage(hook, provider) {
  return `${hook} returned \`undefined\`. Seems you forgot to wrap component within ${provider}`;
}
function createContext(options = {}) {
  const {
    strict = true,
    hookName = "useContext",
    providerName = "Provider",
    errorMessage,
    defaultValue
  } = options;
  const Context = solid.createContext(defaultValue);
  function useContext() {
    const context = solid.useContext(Context);
    if (!context && strict) {
      const error = new Error(errorMessage ?? getErrorMessage(hookName, providerName));
      error.name = "ContextError";
      if (hasProp(Error, "captureStackTrace") && isFunction$1(Error.captureStackTrace)) {
        Error.captureStackTrace(error, useContext);
      }
      throw error;
    }
    return context;
  }
  return [Context.Provider, useContext, Context];
}

// src/utils/render-strategy.ts
var [RenderStrategyProvider, useRenderStrategyContext] = createContext({
  hookName: "useRenderStrategyContext",
  providerName: "<RenderStrategyProvider />"
});
var splitRenderStrategyProps = props => createSplitProps()(props, ["lazyMount", "unmountOnExit"]);

// src/utils/run-if-fn.ts
var isFunction = value => typeof value === "function";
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
			send({
				type: "NODE.SET",
				node
			});
		},
		unmount() {
			send({ type: "UNMOUNT" });
		}
	};
}

// src/merge-props.ts
const clsx = (...args) => args.map((str) => str?.trim?.()).filter(Boolean).join(" ");
const ownedBy = (...args) => Array.from(new Set(clsx(...args).split(/\s+/).filter(Boolean))).join(" ");
const CSS_REGEX = /((?:--)?(?:\w+-?)+)\s*:\s*([\s\S]*)/;
const serialize = (style) => {
	const res = {};
	const add = (declaration) => {
		const match = CSS_REGEX.exec(declaration);
		if (match) res[match[1]] = match[2];
	};
	let start = 0;
	let depth = 0;
	let quote = "";
	let comment = false;
	for (let i = 0; i < style.length; i++) {
		const char = style[i];
		if (comment) {
			if (char === "*" && style[i + 1] === "/") {
				comment = false;
				i++;
			}
		} else if (quote) {
			if (char === "\\") i++;
			if (char === quote) quote = "";
		} else if (char === "\\") i++;
		else if (char === "/" && style[i + 1] === "*") {
			comment = true;
			i++;
		} else if (char === "\"" || char === "'") quote = char;
		else if (char === "(") depth++;
		else if (char === ")" && depth) depth--;
		else if (char === ";" && !depth) {
			add(style.slice(start, i));
			start = i + 1;
		}
	}
	add(style.slice(start));
	return res;
};
const css = (a, b) => {
	if (isString(a)) {
		if (isString(b)) return `${a};${b}`;
		a = serialize(a);
	} else if (isString(b)) b = serialize(b);
	return Object.assign({}, a ?? {}, b ?? {});
};
function mergeProps$1(...args) {
	let result = {};
	for (let props of args) {
		if (!props) continue;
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
			if (key === "data-ownedby") {
				result[key] = ownedBy(result[key], props[key]);
				continue;
			}
			result[key] = props[key] !== void 0 ? props[key] : result[key];
		}
		for (let key in props) if (result[key] === void 0) result[key] = props[key];
		const symbols = Object.getOwnPropertySymbols(props);
		for (let symbol of symbols) result[symbol] = props[symbol];
	}
	return result;
}

// src/replace-tracker.ts
function createReplaceTracker() {
	const newest = /* @__PURE__ */ new Map();
	return {
		claim(key) {
			const token = Symbol(key);
			newest.set(key, token);
			return token;
		},
		isReplaced(key, token) {
			return newest.get(key) !== token;
		}
	};
}

// src/state.ts
const STATE_DELIMITER = ".";
const ABSOLUTE_PREFIX = "#";
const stateIndexCache = /* @__PURE__ */ new WeakMap();
const stateIdIndexCache = /* @__PURE__ */ new WeakMap();
function joinStatePath(parts) {
	return parts.join(STATE_DELIMITER);
}
function isAbsoluteStatePath(value) {
	return value.includes(STATE_DELIMITER);
}
function isExplicitAbsoluteStatePath(value) {
	return value.startsWith(ABSOLUTE_PREFIX);
}
function isChildTarget(value) {
	return value.startsWith(STATE_DELIMITER);
}
function stripAbsolutePrefix(value) {
	return isExplicitAbsoluteStatePath(value) ? value.slice(1) : value;
}
function appendStatePath(base, segment) {
	return base ? `${base}${STATE_DELIMITER}${segment}` : segment;
}
function buildStateIndex(machine) {
	const index = /* @__PURE__ */ new Map();
	const idIndex = /* @__PURE__ */ new Map();
	const visit = (basePath, state) => {
		index.set(basePath, state);
		const stateId = state.id;
		if (stateId) {
			if (idIndex.has(stateId)) invariant(`[zag-js] Duplicate state id: "${stateId}"`);
			idIndex.set(stateId, basePath);
		}
		const childStates = state.states;
		if (!childStates) return;
		ensure(state.initial, () => `[zag-js] Compound state "${basePath}" has child states but no "initial" property`);
		if (!(state.initial in childStates)) invariant(`[zag-js] Compound state "${basePath}" has initial "${String(state.initial)}" which is not a child state`);
		for (const [childKey, childState] of Object.entries(childStates)) {
			if (!childState) continue;
			const childPath = appendStatePath(basePath, childKey);
			visit(childPath, childState);
		}
	};
	for (const [topKey, topState] of Object.entries(machine.states)) {
		if (!topState) continue;
		visit(topKey, topState);
	}
	return {
		index,
		idIndex
	};
}
function ensureStateIndex(machine) {
	const cached = stateIndexCache.get(machine);
	if (cached) return cached;
	const { index, idIndex } = buildStateIndex(machine);
	stateIndexCache.set(machine, index);
	stateIdIndexCache.set(machine, idIndex);
	return index;
}
function getStatePathById(machine, stateId) {
	ensureStateIndex(machine);
	return stateIdIndexCache.get(machine)?.get(stateId);
}
function toSegments(value) {
	if (!value) return [];
	return String(value).split(STATE_DELIMITER).filter(Boolean);
}
function getStateChain(machine, state) {
	if (!state) return [];
	const stateIndex = ensureStateIndex(machine);
	const segments = toSegments(state);
	const chain = [];
	const statePath = [];
	for (const segment of segments) {
		statePath.push(segment);
		const path = joinStatePath(statePath);
		const current = stateIndex.get(path);
		if (!current) break;
		chain.push({
			path,
			state: current
		});
	}
	return chain;
}
function resolveAbsoluteStateValue(machine, value) {
	const stateIndex = ensureStateIndex(machine);
	const segments = toSegments(value);
	if (!segments.length) return value;
	const resolved = [];
	for (const segment of segments) {
		resolved.push(segment);
		const path = joinStatePath(resolved);
		if (!stateIndex.has(path)) return value;
	}
	let resolvedPath = joinStatePath(resolved);
	let current = stateIndex.get(resolvedPath);
	while (current?.initial) {
		const nextPath = `${resolvedPath}${STATE_DELIMITER}${current.initial}`;
		const nextState = stateIndex.get(nextPath);
		if (!nextState) break;
		resolvedPath = nextPath;
		current = nextState;
	}
	return resolvedPath;
}
function hasStatePath(machine, value) {
	return ensureStateIndex(machine).has(value);
}
function resolveStateValue(machine, value, source) {
	const stateValue = String(value);
	if (isExplicitAbsoluteStatePath(stateValue)) {
		const stateId = stripAbsolutePrefix(stateValue);
		const statePath = getStatePathById(machine, stateId);
		ensure(statePath, () => `[zag-js] Unknown state id: "${stateId}"`);
		return resolveAbsoluteStateValue(machine, statePath);
	}
	if (isChildTarget(stateValue) && source) return resolveAbsoluteStateValue(machine, appendStatePath(source, stateValue.slice(1)));
	if (!isAbsoluteStatePath(stateValue) && source) {
		const sourceSegments = toSegments(source);
		for (let index = sourceSegments.length - 1; index >= 1; index--) {
			const candidate = appendStatePath(sourceSegments.slice(0, index).join(STATE_DELIMITER), stateValue);
			if (hasStatePath(machine, candidate)) return resolveAbsoluteStateValue(machine, candidate);
		}
		if (hasStatePath(machine, stateValue)) return resolveAbsoluteStateValue(machine, stateValue);
	}
	return resolveAbsoluteStateValue(machine, stateValue);
}
function findTransition(machine, state, eventType) {
	const chain = getStateChain(machine, state);
	for (let index = chain.length - 1; index >= 0; index--) {
		const transition = (chain[index]?.state.on)?.[eventType];
		if (transition) return {
			transitions: transition,
			source: chain[index]?.path
		};
	}
	return {
		transitions: machine.on?.[eventType],
		source: void 0
	};
}
function getExitEnterStates(machine, prevState, nextState, reenter) {
	const prevChain = prevState ? getStateChain(machine, prevState) : [];
	const nextChain = getStateChain(machine, nextState);
	let commonIndex = 0;
	while (commonIndex < prevChain.length && commonIndex < nextChain.length && prevChain[commonIndex]?.path === nextChain[commonIndex]?.path) commonIndex += 1;
	let exiting = prevChain.slice(commonIndex).reverse();
	let entering = nextChain.slice(commonIndex);
	const sameLeaf = prevChain[prevChain.length - 1]?.path === nextChain[nextChain.length - 1]?.path;
	if (reenter && sameLeaf) {
		exiting = prevChain.slice().reverse();
		entering = nextChain;
	}
	return {
		exiting,
		entering
	};
}
function matchesState(current, value) {
	if (!current) return false;
	return current === value || current.startsWith(`${value}${STATE_DELIMITER}`);
}
function hasTag(machine, state, tag) {
	return getStateChain(machine, state).some((item) => item.state.tags?.includes(tag));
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
	ensureStateIndex(config);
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
let MachineStatus = /* @__PURE__ */ function(MachineStatus) {
	MachineStatus["NotStarted"] = "Not Started";
	MachineStatus["Started"] = "Started";
	MachineStatus["Stopped"] = "Stopped";
	return MachineStatus;
}({});
const INIT_STATE = "__init__";

// src/shared.ts
const noop = () => void 0;
const isObject = (v) => typeof v === "object" && v !== null;
const dataAttr = (guard) => guard ? "" : void 0;
const BACKSLASH_RE = /\\/g;
const DOUBLE_QUOTE_RE = /"/g;
const cssesc = (value) => globalThis.CSS?.escape?.(value) ?? value.replace(BACKSLASH_RE, "\\\\").replace(DOUBLE_QUOTE_RE, "\\\"");
const getByOwnerId = (id) => `[data-ownedby~="${cssesc(String(id))}"]`;

// src/node.ts
const ELEMENT_NODE = 1;
const DOCUMENT_NODE = 9;
const DOCUMENT_FRAGMENT_NODE = 11;
const isHTMLElement = (el) => isObject(el) && el.nodeType === ELEMENT_NODE && typeof el.nodeName === "string";
const isDocument = (el) => isObject(el) && el.nodeType === DOCUMENT_NODE;
const isWindow = (el) => isObject(el) && el === el.window;
const isNode = (el) => isObject(el) && el.nodeType !== void 0;
const isShadowRoot = (el) => isNode(el) && el.nodeType === DOCUMENT_FRAGMENT_NODE && "host" in el;
const isAnchorElement = (el) => !!el?.matches("a[href]");
const isElementVisible = (el) => {
	if (!isHTMLElement(el)) return false;
	return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0;
};
function isActiveElement(element) {
	if (!element) return false;
	return getActiveElement(element.getRootNode()) === element;
}
function contains(parent, child) {
	if (!parent || !child) return false;
	if (!isHTMLElement(parent) || !isNode(child)) return false;
	if (isHTMLElement(child) && parent === child) return true;
	if (parent.contains(child)) return true;
	const rootNode = child.getRootNode?.();
	if (rootNode && isShadowRoot(rootNode)) {
		let next = child;
		while (next) {
			if (parent === next) return true;
			next = next.parentNode || next.host;
		}
	}
	const frameEl = child.ownerDocument?.defaultView?.frameElement;
	if (frameEl && child.ownerDocument !== parent.ownerDocument) return contains(parent, frameEl);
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
		if (!el || el === activeElement) break;
		else activeElement = el;
	}
	return activeElement;
}

// src/computed-style.ts
const styleCache = /* @__PURE__ */ new WeakMap();
function getComputedStyle(el) {
	if (!styleCache.has(el)) styleCache.set(el, getWindow(el).getComputedStyle(el));
	return styleCache.get(el);
}

// src/platform.ts
const isDom = () => typeof document !== "undefined";
function getPlatform() {
	return navigator.userAgentData?.platform ?? navigator.platform;
}
const pt = (v) => isDom() && v.test(getPlatform());
const vn = (v) => isDom() && v.test(navigator.vendor);
const IPHONE_REGEX = /^iPhone/i;
const IPAD_REGEX = /^iPad/i;
const MAC_REGEX = /^Mac/i;
const APPLE_VENDOR_REGEX = /apple/i;
const isIPhone = () => pt(IPHONE_REGEX);
const isIPad = () => pt(IPAD_REGEX) || isMac() && navigator.maxTouchPoints > 1;
const isIos = () => isIPhone() || isIPad();
const isApple = () => isMac() || isIos();
const isMac = () => pt(MAC_REGEX);
const isSafari = () => isApple() && vn(APPLE_VENDOR_REGEX);

function getComposedPath(event) {
	return event.composedPath?.() ?? event.nativeEvent?.composedPath?.();
}
function getEventTarget(event) {
	return getComposedPath(event)?.[0] ?? event.target;
}
function isOpeningInNewTab(event) {
	const element = event.currentTarget;
	if (!element) return false;
	if (!element.matches("a[href], button[type='submit'], input[type='submit']")) return false;
	const isMiddleClick = event.button === 1;
	const isModKeyClick = isCtrlOrMetaKey(event);
	return isMiddleClick || isModKeyClick;
}
function isDownloadingEvent(event) {
	const element = event.currentTarget;
	if (!element) return false;
	const localName = element.localName;
	if (!event.altKey) return false;
	if (localName === "a") return true;
	if (localName === "button" && element.type === "submit") return true;
	if (localName === "input" && element.type === "submit") return true;
	return false;
}
function isComposingEvent(event) {
	return getNativeEvent(event).isComposing || event.keyCode === 229;
}
function isCtrlOrMetaKey(e) {
	if (isMac()) return e.metaKey;
	return e.ctrlKey;
}
const keyMap = {
	Up: "ArrowUp",
	Down: "ArrowDown",
	Esc: "Escape",
	" ": "Space",
	",": "Comma",
	Left: "ArrowLeft",
	Right: "ArrowRight"
};
const rtlKeyMap = {
	ArrowLeft: "ArrowRight",
	ArrowRight: "ArrowLeft"
};
function getEventKey(event, options = {}) {
	const { dir = "ltr", orientation = "horizontal" } = options;
	let key = event.key;
	key = keyMap[key] ?? key;
	if (dir === "rtl" && orientation === "horizontal" && key in rtlKeyMap) key = rtlKeyMap[key];
	return key;
}
function getNativeEvent(event) {
	return event.nativeEvent ?? event;
}

// src/tabbable.ts
const isFrame = (el) => isHTMLElement(el) && el.tagName === "IFRAME";
/**
* Helper function to get the shadow root from an element based on the getShadowRoot option
*/
function getShadowRootForNode(element, getShadowRoot) {
	if (!getShadowRoot) return null;
	if (getShadowRoot === true) return element.shadowRoot || null;
	const result = getShadowRoot(element);
	return (result === true ? element.shadowRoot : result) || null;
}
/**
* Helper function to traverse shadow DOMs and collect elements
* Optimized with Map-based position tracking for O(1) lookups
*/
function collectElementsWithShadowDOM(elements, getShadowRoot, filterFn) {
	const allElements = [...elements];
	const toProcess = [...elements];
	const processed = /* @__PURE__ */ new Set();
	const positionMap = /* @__PURE__ */ new Map();
	elements.forEach((el, i) => positionMap.set(el, i));
	let processIndex = 0;
	while (processIndex < toProcess.length) {
		const element = toProcess[processIndex++];
		if (!element || processed.has(element)) continue;
		processed.add(element);
		const shadowRoot = getShadowRootForNode(element, getShadowRoot);
		if (shadowRoot) {
			const shadowElements = Array.from(shadowRoot.querySelectorAll(focusableSelector)).filter(filterFn);
			const hostIndex = positionMap.get(element);
			if (hostIndex !== void 0) {
				const insertPosition = hostIndex + 1;
				allElements.splice(insertPosition, 0, ...shadowElements);
				shadowElements.forEach((el, i) => {
					positionMap.set(el, insertPosition + i);
				});
				for (let i = insertPosition + shadowElements.length; i < allElements.length; i++) positionMap.set(allElements[i], i);
			} else {
				const insertPosition = allElements.length;
				allElements.push(...shadowElements);
				shadowElements.forEach((el, i) => {
					positionMap.set(el, insertPosition + i);
				});
			}
			toProcess.push(...shadowElements);
		}
	}
	return allElements;
}
const focusableSelector = "input:not([type='hidden']):not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], iframe, object, embed, area[href], audio[controls], video[controls], [contenteditable]:not([contenteditable='false']), details > summary:first-of-type";
const getFocusables = (container, options = {}) => {
	if (!container) return [];
	const { includeContainer = false, getShadowRoot } = options;
	const elements = Array.from(container.querySelectorAll(focusableSelector));
	if ((includeContainer == true || includeContainer == "if-empty" && elements.length === 0) && isHTMLElement(container) && isFocusable(container)) elements.unshift(container);
	const focusableElements = [];
	for (const element of elements) {
		if (!isFocusable(element)) continue;
		if (isFrame(element) && element.contentDocument) {
			const frameBody = element.contentDocument.body;
			focusableElements.push(...getFocusables(frameBody, { getShadowRoot }));
			continue;
		}
		focusableElements.push(element);
	}
	if (getShadowRoot) return collectElementsWithShadowDOM(focusableElements, getShadowRoot, isFocusable);
	return focusableElements;
};
function isFocusable(element) {
	if (!isHTMLElement(element) || element.closest("[inert]")) return false;
	return element.matches(focusableSelector) && isElementVisible(element);
}

// \0@oxc-project+runtime@0.159.0/helpers/esm/typeof.js
function _typeof(o) {
	"@babel/helpers - typeof";
	return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
		return typeof o;
	} : function(o) {
		return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
	}, _typeof(o);
}

// \0@oxc-project+runtime@0.159.0/helpers/esm/toPrimitive.js
function toPrimitive(t, e) {
	if ("object" != _typeof(t) || !t) return t;
	var r;
	if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) {
		var i = r.call(t, e);
		if ("object" != _typeof(i)) return i;
		throw new TypeError("@@toPrimitive must return a primitive value.");
	}
	return ("string" === e ? String : Number)(t);
}

// \0@oxc-project+runtime@0.159.0/helpers/esm/toPropertyKey.js
function toPropertyKey(t) {
	var i = toPrimitive(t, "string");
	return "symbol" == _typeof(i) ? i : i + "";
}

// \0@oxc-project+runtime@0.159.0/helpers/esm/defineProperty.js
function _defineProperty(e, r, t) {
	return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
		value: t,
		enumerable: true,
		configurable: true,
		writable: true
	}) : e[r] = t, e;
}

// src/raf.ts
var AnimationFrame = class AnimationFrame {
	constructor() {
		_defineProperty(this, "id", null);
		_defineProperty(this, "fn_cleanup", void 0);
		_defineProperty(this, "cleanup", () => {
			this.cancel();
		});
	}
	static create() {
		return new AnimationFrame();
	}
	request(fn) {
		this.cancel();
		this.id = globalThis.requestAnimationFrame(() => {
			this.id = null;
			this.fn_cleanup = fn?.();
		});
	}
	cancel() {
		if (this.id !== null) {
			globalThis.cancelAnimationFrame(this.id);
			this.id = null;
		}
		this.fn_cleanup?.();
		this.fn_cleanup = void 0;
	}
	isActive() {
		return this.id !== null;
	}
};
function raf(fn) {
	const frame = AnimationFrame.create();
	frame.request(fn);
	return frame.cleanup;
}
function nextTick(fn) {
	const set = /* @__PURE__ */ new Set();
	function raf(fn) {
		const id = globalThis.requestAnimationFrame(fn);
		set.add(() => globalThis.cancelAnimationFrame(id));
	}
	raf(() => raf(fn));
	return function cleanup() {
		set.forEach((fn) => fn());
	};
}

// src/query.ts
function queryAll(root, selector) {
	return Array.from(root?.querySelectorAll(selector) ?? []);
}
const defaultItemToId = (v) => v.id;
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
function createSharedResizeObserver(options) {
	const listeners = /* @__PURE__ */ new WeakMap();
	let observer;
	const entries = /* @__PURE__ */ new WeakMap();
	const getObserver = (win) => {
		if (observer) return observer;
		observer = new win.ResizeObserver((observedEntries) => {
			for (const entry of observedEntries) {
				entries.set(entry.target, entry);
				const elementListeners = listeners.get(entry.target);
				if (elementListeners) for (const listener of elementListeners) listener(entry);
			}
		});
		return observer;
	};
	const observe = (element, listener) => {
		const win = getWindow(element);
		if (typeof win.ResizeObserver !== "function") return noop;
		let elementListeners = listeners.get(element) || /* @__PURE__ */ new Set();
		elementListeners.add(listener);
		listeners.set(element, elementListeners);
		getObserver(win).observe(element, options);
		return () => {
			const elementListeners = listeners.get(element);
			if (!elementListeners) return;
			elementListeners.delete(listener);
			if (elementListeners.size === 0) {
				listeners.delete(element);
				getObserver(win).unobserve(element);
			}
		};
	};
	const unobserve = (element) => {
		listeners.delete(element);
		observer?.unobserve(element);
	};
	return {
		observe,
		unobserve
	};
}
const resizeObserverBorderBox = /* @__PURE__ */ createSharedResizeObserver({ box: "border-box" });

function setStyle(el, style) {
	if (!el) return noop;
	const prev = Object.keys(style).reduce((acc, key) => {
		acc[key] = el.style.getPropertyValue(key);
		return acc;
	}, {});
	if (isEqual(prev, style)) return noop;
	Object.assign(el.style, style);
	return () => {
		Object.assign(el.style, prev);
		if (el.style.length === 0) el.removeAttribute("style");
	};
}
function isEqual(a, b) {
	return Object.keys(a).every((key) => a[key] === b[key]);
}

// src/scope.ts
function createScope(props) {
	const getRootNode = () => props.getRootNode?.() ?? document;
	const getDoc = () => getDocument(getRootNode());
	const getWin = () => getDoc().defaultView ?? window;
	const getActiveElementFn = () => getActiveElement(getRootNode());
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

// src/presence.machine.ts
const machine$1 = createMachine$1({
	props({ props }) {
		return {
			...props,
			present: !!props.present
		};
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
	exit: ["cleanupNode"],
	watch({ track, prop, send }) {
		track([() => prop("present")], () => {
			send({ type: "PRESENCE.CHANGED" });
		});
	},
	on: {
		"NODE.SET": { actions: ["setupNode"] },
		"PRESENCE.CHANGED": { actions: ["setInitial", "syncPresence"] }
	},
	states: {
		mounted: {
			effects: ["trackEnterAnimation"],
			on: {
				UNMOUNT: {
					target: "unmounted",
					actions: ["clearPrevAnimationName", "invokeOnExitComplete"]
				},
				"UNMOUNT.SUSPEND": { target: "unmountSuspended" }
			}
		},
		unmountSuspended: {
			effects: ["trackExitAnimation"],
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
		unmounted: { on: { MOUNT: {
			target: "mounted",
			actions: ["setPrevAnimationName"]
		} } }
	},
	implementations: {
		actions: {
			setInitial: ({ context }) => {
				if (context.get("initial")) return;
				queueMicrotask(() => {
					context.set("initial", true);
				});
			},
			invokeOnExitComplete: ({ prop, refs }) => {
				prop("onExitComplete")?.();
				const node = refs.get("node");
				if (!node) return;
				const event = new (getWindow(node)).CustomEvent("exitcomplete", { bubbles: false });
				node.dispatchEvent(event);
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
				if (presentProp) return send({
					type: "MOUNT",
					src: "presence.changed"
				});
				const node = refs.get("node");
				if (!presentProp && node?.ownerDocument.visibilityState === "hidden") return send({
					type: "UNMOUNT",
					src: "visibilitychange"
				});
				raf(() => {
					if (prop("present")) return;
					const animationName = getAnimationName(refs.get("styles"));
					context.set("unmountAnimationName", animationName);
					if (animationName === "none" || animationName === context.get("prevAnimationName") || refs.get("styles")?.display === "none" || refs.get("styles")?.animationDuration === "0s" || !hasRunningAnimation(refs.get("node"), animationName)) send({
						type: "UNMOUNT",
						src: "presence.changed"
					});
					else send({ type: "UNMOUNT.SUSPEND" });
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
			trackEnterAnimation: ({ context, refs, prop }) => {
				if (!prop("onEnterComplete") || !context.get("initial")) return;
				let cancel;
				const track = () => {
					cancel = raf(() => {
						const node = refs.get("node");
						if (!node || !node.isConnected) {
							track();
							return;
						}
						const styles = getComputedStyle(node);
						if (getAnimationName(styles) === "none" || styles.display === "none" || styles.animationDuration === "0s") {
							prop("onEnterComplete")?.();
							return;
						}
						const onEnd = (event) => {
							if (getEventTarget(event) !== node || !prop("present")) return;
							node.removeEventListener("animationend", onEnd);
							prop("onEnterComplete")?.();
						};
						node.addEventListener("animationend", onEnd);
						return () => {
							node.removeEventListener("animationend", onEnd);
						};
					});
				};
				track();
				return () => cancel?.();
			},
			trackExitAnimation: ({ context, refs, send, prop }) => {
				const node = refs.get("node");
				if (!node) return;
				const onStart = (event) => {
					if ((event.composedPath?.()?.[0] ?? event.target) === node) context.set("prevAnimationName", getAnimationName(refs.get("styles")));
				};
				const onEnd = (event) => {
					const animationName = getAnimationName(refs.get("styles"));
					if (getEventTarget(event) === node && animationName === context.get("unmountAnimationName") && !prop("present")) send({
						type: "UNMOUNT",
						src: "animationend"
					});
				};
				const onCancel = (event) => {
					if (getEventTarget(event) === node && !prop("present") && !hasRunningCssAnimation(node)) send({
						type: "UNMOUNT",
						src: "animationcancel"
					});
				};
				node.addEventListener("animationstart", onStart);
				node.addEventListener("animationcancel", onCancel);
				node.addEventListener("animationend", onEnd);
				const cleanupStyles = setStyle(node, { animationFillMode: "forwards" });
				return () => {
					node.removeEventListener("animationstart", onStart);
					node.removeEventListener("animationcancel", onCancel);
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
function hasRunningCssAnimation(node) {
	if (typeof node.getAnimations !== "function") return false;
	return node.getAnimations().some((animation) => "animationName" in animation && animation.playState === "running");
}
function hasRunningAnimation(node, animationName) {
	if (!node || typeof node.getAnimations !== "function") return true;
	const names = animationName.split(",").map((name) => name.trim());
	return node.getAnimations().some((animation) => {
		const name = animation.animationName;
		return animation.playState === "running" && (name == null || names.includes(name));
	});
}

// src/prop-types.ts
function createNormalizer(fn) {
	return new Proxy({}, { get(_target, key) {
		if (key === "style") return (props) => {
			return fn({ style: props }).style;
		};
		return fn;
	} });
}

// src/bindable.ts
function createBindable(props) {
	const initial = props().value ?? props().defaultValue;
	const eq = props().isEqual ?? Object.is;
	const [value, setValue] = solid.createSignal(initial);
	const controlled = solid.createMemo(() => props().value !== void 0);
	const valueRef = { current: value() };
	solid.createEffect(() => {
		const v = controlled() ? props().value : value();
		valueRef.current = v;
	});
	const set = (v) => {
		const prev = solid.untrack(() => controlled() ? props().value : value());
		const next = isFunction$1(v) ? v(prev) : v;
		if (props().debug) console.log(`[bindable > ${props().debug}] setValue`, {
			next,
			prev
		});
		if (!controlled()) setValue(next);
		if (!eq(next, prev)) props().onChange?.(next, prev);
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
		invoke(nextValue, prevValue) {
			props().onChange?.(nextValue, prevValue);
		},
		hash(value) {
			return props().hash?.(value) ?? String(value);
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

// src/track.ts
function access$1(v) {
	if (isFunction$1(v)) return v();
	return v;
}
const createTrack = (deps, effect) => {
	let prevDeps = solid.untrack(() => deps.map((d) => access$1(d)));
	solid.createEffect(() => {
		const nextDeps = deps.map((d) => access$1(d));
		if (nextDeps.some((dep, i) => !isEqual$1(prevDeps[i], dep))) {
			prevDeps = nextDeps;
			effect();
		}
	});
};

// src/machine.ts
function useMachine(machine, userProps = {}) {
	const scope = solid.createMemo(() => {
		const { id, ids, getRootNode } = access(userProps);
		return createScope({
			id,
			ids,
			getRootNode
		});
	});
	const debug = (...args) => {
		if (machine.debug) console.log(...args);
	};
	const prop = createProp(solid.createMemo(() => machine.props?.({
		props: compact(access(userProps)),
		scope: scope()
	}) ?? access(userProps)));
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
			return values.some((value) => matchesState(current, value));
		},
		hasTag(tag) {
			const current = state.get();
			return hasTag(machine, current, tag);
		}
	});
	const refs = createRefs(machine.refs?.({
		prop,
		context: ctx
	}) ?? {});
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
		for (const fn of fns) fn?.(getParams());
	};
	const guard = (str) => {
		if (isFunction$1(str)) return str(getParams());
		const fn = machine.implementations?.guards?.[str];
		if (!fn) warn(`[zag-js] No implementation found for guard "${JSON.stringify(str)}"`);
		return fn?.(getParams());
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
		return (0, machine.computed[key])({
			context: ctx,
			event: eventRef.current,
			prop,
			refs,
			scope: scope(),
			computed
		});
	};
	const state = createBindable(() => ({
		defaultValue: resolveStateValue(machine, machine.initialState({ prop })),
		onChange(nextState, prevState) {
			const { exiting, entering } = getExitEnterStates(machine, prevState, nextState, transitionRef.current?.reenter);
			exiting.forEach((item) => {
				effects.current.get(item.path)?.();
				effects.current.delete(item.path);
			});
			exiting.forEach((item) => {
				action(item.state?.exit);
			});
			action(transitionRef.current?.actions);
			entering.forEach((item) => {
				const cleanup = effect(item.state?.effects);
				if (cleanup) {
					const existing = effects.current.get(item.path);
					effects.current.set(item.path, existing ? callAll(existing, cleanup) : cleanup);
				}
			});
			if (prevState === INIT_STATE) {
				action(machine.entry);
				const cleanup = effect(machine.effects);
				if (cleanup) {
					const existing = effects.current.get(INIT_STATE);
					effects.current.set(INIT_STATE, existing ? callAll(existing, cleanup) : cleanup);
				}
			}
			entering.forEach((item) => {
				action(item.state?.entry);
			});
		}
	}));
	let status = MachineStatus.NotStarted;
	solid.onCleanup(() => {
		if (status !== MachineStatus.Started) return;
		debug("unmounting...");
		status = MachineStatus.Stopped;
		effects.current.forEach((fn) => fn?.());
		effects.current = /* @__PURE__ */ new Map();
		transitionRef.current = null;
		action(machine.exit);
	});
	const replaceTracker = createReplaceTracker();
	const send = (event) => {
		const key = event.replaces;
		const token = key ? replaceTracker.claim(key) : void 0;
		queueMicrotask(() => {
			if (key && token && replaceTracker.isReplaced(key, token)) return;
			if (status !== MachineStatus.Started) return;
			previousEventRef.current = eventRef.current;
			eventRef.current = event;
			let currentState = solid.untrack(() => state.get());
			const { transitions, source } = findTransition(machine, currentState, event.type);
			const transition = choose(transitions);
			if (!transition) return;
			transitionRef.current = transition;
			const target = resolveStateValue(machine, transition.target ?? currentState, source);
			debug("transition", event.type, transition.target || currentState, `(${transition.actions})`);
			if (target !== currentState) state.set(target);
			else if (transition.reenter) state.invoke(currentState, currentState);
			else action(transition.actions);
		});
	};
	machine.watch?.(getParams());
	solid.onMount(() => {
		const started = status === MachineStatus.Started;
		status = MachineStatus.Started;
		debug(started ? "rehydrating..." : "initializing...");
		state.invoke(state.initial, INIT_STATE);
	});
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
function access(value) {
	return isFunction$1(value) ? value() : value;
}
function createProp(value) {
	return function get(key) {
		return value()[key];
	};
}

// src/merge-props.ts
function mergeProps(...sources) {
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
						if (key === "style" || key === "class" || key === "className" || key === "data-ownedby" || key.startsWith("on")) {
							for (let i = 0; i < sources.length; i++) {
								let s = sources[i];
								if (typeof s === "function") s = s();
								e = mergeProps$1(e, { [key]: (s || {})[key] });
							}
							return e[key];
						}
						for (let i = sources.length - 1; i >= 0; i--) {
							let v, s = sources[i];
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

// src/normalize-props.ts
const eventMap = {
	onFocus: "onFocusIn",
	onBlur: "onFocusOut",
	onDoubleClick: "onDblClick",
	onChange: "onInput",
	defaultChecked: "checked",
	defaultValue: "value",
	htmlFor: "for",
	className: "class"
};
const format = (v) => v.startsWith("--") ? v : hyphenateStyleName(v);
function toSolidProp(prop) {
	return prop in eventMap ? eventMap[prop] : prop;
}
const normalizeProps = createNormalizer((props) => {
	const normalized = {};
	for (const key in props) {
		const value = props[key];
		if (key === "readOnly" && value === false) continue;
		if (key === "style" && isObject$1(value)) {
			normalized["style"] = cssify(value);
			continue;
		}
		if (key === "children") {
			if (isString(value)) normalized["textContent"] = value;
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
const uppercasePattern = /[A-Z]/g;
const msPattern = /^ms-/;
function toHyphenLower(match) {
	return "-" + match.toLowerCase();
}
const cache = {};
function hyphenateStyleName(name) {
	if (cache.hasOwnProperty(name)) return cache[name];
	const hName = name.replace(uppercasePattern, toHyphenLower);
	return cache[name] = msPattern.test(hName) ? "-" + hName : hName;
}

var usePresence = props => {
  const [renderStrategyProps, localProps] = splitRenderStrategyProps(runIfFn(props));
  const [wasEverPresent, setWasEverPresent] = solid.createSignal(false);
  const service = useMachine(machine$1, props);
  const api = solid.createMemo(() => connect$1(service));
  solid.createEffect(() => {
    const present = api().present;
    if (present) setWasEverPresent(true);
  });
  const setNode = node => {
    if (!node) return;
    service.send({
      type: "NODE.SET",
      node
    });
  };
  return solid.createMemo(() => ({
    unmounted: !api().present && !wasEverPresent() && renderStrategyProps.lazyMount || renderStrategyProps.unmountOnExit && !api().present && wasEverPresent(),
    present: api().present,
    ref: setNode,
    presenceProps: {
      hidden: !api().present,
      "data-state": api().skip && localProps.skipAnimationOnMount ? void 0 : localProps.present ? "open" : "closed"
    }
  }));
};

// src/utils/compose-refs.ts
var isRefFn = ref => typeof ref === "function";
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
  return el => {
    node = el;
    setRefs(refs, el);
  };
}

var withAsProp = Component => {
  const ArkComponent = props => {
    const [localProps, parentProps] = solid.splitProps(props, ["asChild"]);
    if (localProps.asChild) {
      const propsFn = userProps => {
        const [, restProps] = solid.splitProps(parentProps, ["ref"]);
        return mergeProps(restProps, userProps);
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
  const cache = /* @__PURE__ */new Map();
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

// src/components/presence/use-presence-context.ts
var [PresenceProvider] = createContext({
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
  defaultValue: () => ({
    dir: "ltr",
    locale: "en-US"
  })
});

var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all) __defProp(target, name, {
    get: all[name],
    enumerable: true
  });
};

// src/create-anatomy.ts
const createAnatomy = (name, parts = []) => ({
	parts: (...values) => {
		if (isEmpty(parts)) return createAnatomy(name, values);
		throw new Error("createAnatomy().parts(...) should only be called once. Did you mean to use .extendWith(...) ?");
	},
	extendWith: (...values) => createAnatomy(name, [...parts, ...values]),
	omit: (...values) => createAnatomy(name, parts.filter((part) => !values.includes(part))),
	rename: (newName) => createAnatomy(newName, parts),
	keys: () => parts,
	build: () => [...new Set(parts)].reduce((prev, part) => Object.assign(prev, { [part]: {
		selector: [`&[data-scope="${toKebabCase(name)}"][data-part="${toKebabCase(part)}"]`, `& [data-scope="${toKebabCase(name)}"][data-part="${toKebabCase(part)}"]`].join(", "),
		attrs: {
			"data-scope": toKebabCase(name),
			"data-part": toKebabCase(part)
		}
	} }), {})
});
const toKebabCase = (value) => value.replace(/([A-Z])([A-Z])/g, "$1-$2").replace(/([a-z])([A-Z])/g, "$1-$2").replace(/[\s_]+/g, "-").toLowerCase();
const isEmpty = (v) => v.length === 0;

// src/tabs.anatomy.ts
const anatomy = createAnatomy("tabs").parts("root", "list", "trigger", "content", "indicator");
const parts = anatomy.build();

// src/tabs.dom.ts
const getRootId = (ctx) => ctx.ids?.root ?? `tabs:${ctx.id}`;
const getListId = (ctx) => ctx.ids?.list ?? `tabs:${ctx.id}:list`;
const getContentId = (ctx, value) => ctx.ids?.content?.(value) ?? `tabs:${ctx.id}:content-${value}`;
const getTriggerId = (ctx, value) => ctx.ids?.trigger?.(value) ?? `tabs:${ctx.id}:trigger-${value}`;
const getIndicatorId = (ctx) => ctx.ids?.indicator ?? `tabs:${ctx.id}:indicator`;
const getListEl = (ctx) => ctx.getById(getListId(ctx));
const getContentEl = (ctx, value) => ctx.getById(getContentId(ctx, value));
const getTriggerEl = (ctx, value) => value != null ? ctx.getById(getTriggerId(ctx, value)) : null;
const getIndicatorEl = (ctx) => ctx.getById(getIndicatorId(ctx));
const getElements = (ctx) => {
	const selector = `[role=tab]${getByOwnerId(getListId(ctx))}:not([disabled])`;
	return queryAll(getListEl(ctx), selector);
};
const getFirstTriggerEl = (ctx) => first(getElements(ctx));
const getLastTriggerEl = (ctx) => last(getElements(ctx));
const getNextTriggerEl = (ctx, opts) => nextById(getElements(ctx), getTriggerId(ctx, opts.value), opts.loopFocus);
const getPrevTriggerEl = (ctx, opts) => prevById(getElements(ctx), getTriggerId(ctx, opts.value), opts.loopFocus);
const getOffsetRect = (el) => ({
	x: el?.offsetLeft ?? 0,
	y: el?.offsetTop ?? 0,
	width: el?.offsetWidth ?? 0,
	height: el?.offsetHeight ?? 0
});
const getRectByValue = (ctx, value) => {
	const tab = itemById(getElements(ctx), getTriggerId(ctx, value));
	return getOffsetRect(tab);
};

// src/tabs.connect.ts
function connect(service, normalize) {
	const { state, send, context, prop, scope } = service;
	const translations = prop("translations");
	const focused = state.matches("focused");
	const isVertical = prop("orientation") === "vertical";
	const isHorizontal = prop("orientation") === "horizontal";
	const composite = prop("composite");
	function sendKeyboardEvent(type, key) {
		send({
			type,
			key,
			src: "keyboard"
		});
	}
	function getTriggerState(props) {
		return {
			selected: context.get("value") === props.value,
			focused: context.get("focusedValue") === props.value,
			disabled: !!props.disabled
		};
	}
	return {
		value: context.get("value"),
		focusedValue: context.get("focusedValue"),
		setValue(value) {
			send({
				type: "SET_VALUE",
				value
			});
		},
		clearValue() {
			send({ type: "CLEAR_VALUE" });
		},
		setIndicatorRect(value) {
			const id = getTriggerId(scope, value);
			send({
				type: "SET_INDICATOR_RECT",
				id
			});
		},
		syncTabIndex() {
			send({ type: "SYNC_TAB_INDEX" });
		},
		selectNext(fromValue) {
			send({
				type: "TAB_FOCUS",
				value: fromValue,
				src: "selectNext"
			});
			send({
				type: "ARROW_NEXT",
				src: "selectNext"
			});
		},
		selectPrev(fromValue) {
			send({
				type: "TAB_FOCUS",
				value: fromValue,
				src: "selectPrev"
			});
			send({
				type: "ARROW_PREV",
				src: "selectPrev"
			});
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
					if (isComposingEvent(event)) return;
					if (!contains(event.currentTarget, getEventTarget(event))) return;
					const exec = {
						ArrowDown() {
							if (isHorizontal) return;
							sendKeyboardEvent("ARROW_NEXT", "ArrowDown");
						},
						ArrowUp() {
							if (isHorizontal) return;
							sendKeyboardEvent("ARROW_PREV", "ArrowUp");
						},
						ArrowLeft() {
							if (isVertical) return;
							sendKeyboardEvent("ARROW_PREV", "ArrowLeft");
						},
						ArrowRight() {
							if (isVertical) return;
							sendKeyboardEvent("ARROW_NEXT", "ArrowRight");
						},
						Home() {
							sendKeyboardEvent("HOME");
						},
						End() {
							sendKeyboardEvent("END");
						}
					}[getEventKey(event, {
						dir: prop("dir"),
						orientation: prop("orientation")
					})];
					if (exec) {
						event.preventDefault();
						exec(event);
						return;
					}
				}
			});
		},
		getTriggerState,
		getTriggerProps(props) {
			const { value, disabled } = props;
			const triggerState = getTriggerState(props);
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
					send({
						type: "TAB_FOCUS",
						value
					});
				},
				onBlur(event) {
					if (event.relatedTarget?.getAttribute("role") !== "tab") send({ type: "TAB_BLUR" });
				},
				onClick(event) {
					if (event.defaultPrevented) return;
					if (isDownloadingEvent(event)) return;
					if (isOpeningInNewTab(event)) return;
					if (event.shiftKey && isAnchorElement(event.currentTarget)) return;
					if (disabled) return;
					if (isSafari()) event.currentTarget.focus();
					const node = event.currentTarget;
					if (prop("navigate") != null && isAnchorElement(node)) event.preventDefault();
					send({
						type: "TAB_CLICK",
						value
					});
				}
			});
		},
		getContentProps(props) {
			const { value } = props;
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
			const rect = context.get("indicatorRect");
			const animateIndicator = context.get("animateIndicator");
			return normalize.element({
				id: getIndicatorId(scope),
				...parts.indicator.attrs,
				dir: prop("dir"),
				"data-orientation": prop("orientation"),
				hidden: isRectEmpty(rect),
				onTransitionEnd(event) {
					if (getEventTarget(event) !== event.currentTarget) return;
					send({ type: "INDICATOR_TRANSITION_END" });
				},
				style: {
					"--transition-property": "left, right, top, bottom, width, height",
					"--left": toPx(rect?.x),
					"--top": toPx(rect?.y),
					"--width": toPx(rect?.width),
					"--height": toPx(rect?.height),
					position: "absolute",
					willChange: animateIndicator ? "var(--transition-property)" : "auto",
					transitionProperty: animateIndicator ? "var(--transition-property)" : "none",
					transitionDuration: animateIndicator ? "var(--transition-duration, 150ms)" : "0ms",
					transitionTimingFunction: "var(--transition-timing-function)",
					[isHorizontal ? "left" : "top"]: isHorizontal ? "var(--left)" : "var(--top)"
				}
			});
		}
	};
}
const isRectEmpty = (rect) => rect == null || rect.width === 0 && rect.height === 0 && rect.x === 0 && rect.y === 0;

// src/tabs.machine.ts
const { createMachine } = setup();
const machine = createMachine({
	props({ props }) {
		return {
			dir: "ltr",
			orientation: "horizontal",
			activationMode: "automatic",
			loopFocus: true,
			composite: true,
			defaultValue: null,
			...props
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
			indicatorRect: bindable(() => ({ defaultValue: null })),
			animateIndicator: bindable(() => ({ defaultValue: false }))
		};
	},
	refs() {
		return {
			indicatorCleanup: null,
			prevValue: null,
			focusFrame: AnimationFrame.create()
		};
	},
	watch({ context, prop, track, action }) {
		track([() => context.get("value")], () => {
			action([
				"syncIndicatorAnimation",
				"syncIndicatorRect",
				"syncTabIndex"
			]);
		});
		track([() => prop("dir"), () => prop("orientation")], () => {
			action(["syncIndicatorRect"]);
		});
	},
	on: {
		SET_VALUE: { actions: ["setValue"] },
		CLEAR_VALUE: { actions: ["clearValue"] },
		SET_INDICATOR_RECT: { actions: ["setIndicatorRect"] },
		SYNC_TAB_INDEX: { actions: ["syncTabIndex"] },
		INDICATOR_TRANSITION_END: { actions: ["clearIndicatorAnimation"] }
	},
	entry: [
		"syncPrevValue",
		"syncIndicatorRect",
		"syncTabIndex",
		"syncSsr"
	],
	exit: ["cleanupObserver", "cancelFocusFrame"],
	states: {
		idle: { on: {
			TAB_FOCUS: {
				target: "focused",
				actions: ["setFocusedValue"]
			},
			TAB_CLICK: {
				target: "focused",
				actions: [
					"setFocusedValue",
					"setValue",
					"requestNavigation"
				]
			}
		} },
		focused: {
			exit: ["cancelFocusFrame"],
			on: {
				TAB_CLICK: { actions: [
					"setFocusedValue",
					"setValue",
					"requestNavigation"
				] },
				ARROW_PREV: [{
					guard: "selectOnFocus",
					actions: ["focusPrevTab", "selectFocusedTab"]
				}, { actions: ["focusPrevTab"] }],
				ARROW_NEXT: [{
					guard: "selectOnFocus",
					actions: ["focusNextTab", "selectFocusedTab"]
				}, { actions: ["focusNextTab"] }],
				HOME: [{
					guard: "selectOnFocus",
					actions: ["focusFirstTab", "selectFocusedTab"]
				}, { actions: ["focusFirstTab"] }],
				END: [{
					guard: "selectOnFocus",
					actions: ["focusLastTab", "selectFocusedTab"]
				}, { actions: ["focusLastTab"] }],
				TAB_FOCUS: { actions: ["setFocusedValue"] },
				TAB_BLUR: {
					target: "idle",
					actions: ["clearFocusedValue"]
				}
			}
		}
	},
	implementations: {
		guards: { selectOnFocus: ({ prop }) => prop("activationMode") === "automatic" },
		actions: {
			selectFocusedTab({ context, prop, event, scope }) {
				raf(() => {
					const focusedValue = context.get("focusedValue");
					if (!focusedValue) return;
					const value = prop("deselectable") && context.get("value") === focusedValue ? null : focusedValue;
					if (context.get("value") === value) return;
					if (event.src === "keyboard") {
						const triggerEl = getTriggerEl(scope, focusedValue);
						if (isAnchorElement(triggerEl) && prop("navigate") !== null) {
							triggerEl.click();
							return;
						}
					}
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
			focusFirstTab({ scope, refs }) {
				refs.get("focusFrame").request(() => {
					getFirstTriggerEl(scope)?.focus();
				});
			},
			focusLastTab({ scope, refs }) {
				refs.get("focusFrame").request(() => {
					getLastTriggerEl(scope)?.focus();
				});
			},
			focusNextTab({ context, prop, scope, event, refs }) {
				const focusedValue = event.value ?? context.get("focusedValue");
				if (!focusedValue) return;
				const triggerEl = getNextTriggerEl(scope, {
					value: focusedValue,
					loopFocus: prop("loopFocus")
				});
				refs.get("focusFrame").request(() => {
					if (prop("composite")) triggerEl?.focus();
					else if (triggerEl?.dataset.value != null) context.set("focusedValue", triggerEl.dataset.value);
				});
			},
			focusPrevTab({ context, prop, scope, event, refs }) {
				const focusedValue = event.value ?? context.get("focusedValue");
				if (!focusedValue) return;
				const triggerEl = getPrevTriggerEl(scope, {
					value: focusedValue,
					loopFocus: prop("loopFocus")
				});
				refs.get("focusFrame").request(() => {
					if (prop("composite")) triggerEl?.focus();
					else if (triggerEl?.dataset.value != null) context.set("focusedValue", triggerEl.dataset.value);
				});
			},
			syncTabIndex({ context, scope }) {
				raf(() => {
					const value = context.get("value");
					if (!value) return;
					const contentEl = getContentEl(scope, value);
					if (!contentEl) return;
					if (getFocusables(contentEl).length > 0) contentEl.removeAttribute("tabindex");
					else contentEl.setAttribute("tabindex", "0");
				});
			},
			cancelFocusFrame({ refs }) {
				refs.get("focusFrame").cancel();
			},
			cleanupObserver({ refs }) {
				const cleanup = refs.get("indicatorCleanup");
				if (cleanup) cleanup();
			},
			setIndicatorRect({ context, event, scope }) {
				const value = event.id ?? context.get("value");
				if (!getIndicatorEl(scope)) return;
				if (!value) return;
				if (!getTriggerEl(scope, value)) return;
				context.set("indicatorRect", getRectByValue(scope, value));
			},
			syncSsr({ context }) {
				context.set("ssr", false);
			},
			syncPrevValue({ context, refs }) {
				refs.set("prevValue", context.get("value"));
			},
			syncIndicatorAnimation({ context, refs }) {
				const prevValue = refs.get("prevValue");
				const nextValue = context.get("value");
				const animate = prevValue != null && nextValue != null && prevValue !== nextValue;
				context.set("animateIndicator", animate);
				refs.set("prevValue", nextValue);
			},
			clearIndicatorAnimation({ context }) {
				context.set("animateIndicator", false);
			},
			syncIndicatorRect({ context, refs, scope }) {
				const cleanup = refs.get("indicatorCleanup");
				if (cleanup) cleanup();
				if (!getIndicatorEl(scope)) return;
				const exec = () => {
					const triggerEl = getTriggerEl(scope, context.get("value"));
					if (!triggerEl) return;
					const rect = getOffsetRect(triggerEl);
					context.set("indicatorRect", (prev) => isEqual$1(prev, rect) ? prev : rect);
				};
				exec();
				const triggerEls = getElements(scope);
				const listEl = getListEl(scope);
				const indicatorCleanup = callAll(...triggerEls.map((el) => resizeObserverBorderBox.observe(el, exec)), ...listEl ? [resizeObserverBorderBox.observe(listEl, exec)] : []);
				refs.set("indicatorCleanup", indicatorCleanup);
			},
			requestNavigation({ event, prop, scope }) {
				const navigate = prop("navigate");
				if (!navigate || event.value == null) return;
				const node = getTriggerEl(scope, event.value);
				if (!isAnchorElement(node)) return;
				navigate({
					value: event.value,
					node,
					href: node.href
				});
			}
		}
	}
});

// src/components/tabs/use-tabs-context.ts
var [TabsProvider, useTabsContext] = createContext({
  hookName: "useTabsContext",
  providerName: "<TabsProvider />"
});

// src/components/tabs/tab-content.tsx
var TabContent = props => {
  const [contentProps, localProps] = createSplitProps()(props, ["value"]);
  const api = useTabsContext();
  const renderStrategyProps = useRenderStrategyContext();
  const presenceApi = usePresence(mergeProps(renderStrategyProps, () => ({
    present: api().value === contentProps.value,
    immediate: true
  })));
  const mergedProps = mergeProps(() => api().getContentProps(contentProps), () => presenceApi().presenceProps, localProps);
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
var TabIndicator = props => {
  const api = useTabsContext();
  const mergedProps = mergeProps(() => api().getIndicatorProps(), props);
  return solid.createComponent(ark.div, mergedProps);
};
var TabList$1 = props => {
  const api = useTabsContext();
  const mergedProps = mergeProps(() => api().getListProps(), props);
  return solid.createComponent(ark.div, mergedProps);
};
var TabTrigger = props => {
  const [triggerProps, localProps] = createSplitProps()(props, ["disabled", "value"]);
  const api = useTabsContext();
  const mergedProps = mergeProps(() => api().getTriggerProps(triggerProps), localProps);
  return solid.createComponent(ark.button, mergedProps);
};

// src/components/tabs/tabs-context.tsx
var TabsContext = props => props.children(useTabsContext());
var useTabs = props => {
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
var TabsRoot = props => {
  const [renderStrategyProps, tabsProps] = splitRenderStrategyProps(props);
  const [useTabsProps, restProps] = createSplitProps()(tabsProps, ["activationMode", "composite", "defaultValue", "deselectable", "id", "ids", "loopFocus", "navigate", "onFocusChange", "onValueChange", "orientation", "translations", "value"]);
  const api = useTabs(useTabsProps);
  const mergedProps = mergeProps(() => api().getRootProps(), restProps);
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
var TabsRootProvider = props => {
  const [renderStrategyProps, tabsProps] = splitRenderStrategyProps(props);
  const [{
    value: tabs2
  }, localprops] = createSplitProps()(tabsProps, ["value"]);
  const mergedProps = mergeProps(() => tabs2().getRootProps(), localprops);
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
  List: () => TabList$1,
  Root: () => TabsRoot,
  RootProvider: () => TabsRootProvider,
  Trigger: () => TabTrigger
});

var _tmpl$ = /*#__PURE__*/web.template(`<div>`);
/**
 * Returns `props` with its `onKeyDown` and `onKeyUp` handlers renamed to
 * `on:keydown` and `on:keyup`, staying reactive.
 *
 * Solid delegates `onKeyDown` handlers that arrive through spread props to a
 * listener on `document`. In Pulsar they never run: Pulsar's keymap handles
 * every keystroke from its own listener on `document` and stops it there.
 * `on:` is Solid's documented way to attach a handler to its element instead.
 */
function attachKeyHandlersDirectly(props) {
  let [keys, rest] = solid.splitProps(props, ['onKeyDown', 'onKeyUp']);
  return solid.mergeProps(rest, {
    get 'on:keydown'() {
      return keys.onKeyDown;
    },
    get 'on:keyup'() {
      return keys.onKeyUp;
    }
  });
}
/**
 * Ark's `Tabs.List`, adapted to Pulsar.
 *
 * Ark's keyboard navigation (arrows, Home, End) is a key handler on the list,
 * which Ark passes as a spread `onKeyDown`; see `attachKeyHandlersDirectly`.
 * `native-key-bindings` keeps Pulsar from also dispatching `core:move-*` for
 * the arrow keys the list handles.
 */
function TabList(props) {
  let [local, rest] = solid.splitProps(props, ['class']);
  return solid.createComponent(tabs_exports.List, solid.mergeProps(rest, {
    asChild: listProps => (() => {
      var _el$ = _tmpl$();
      web.spread(_el$, solid.mergeProps(() => attachKeyHandlersDirectly(listProps({
        class: index.cx(local.class, 'native-key-bindings')
      }))), false, false);
      return _el$;
    })()
  }));
}

exports.TabList = TabList;
exports.attachKeyHandlersDirectly = attachKeyHandlersDirectly;
exports.tabs_exports = tabs_exports;
