'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var remote = require('@electron/remote');
var atom$1 = require('atom');
var index = require('../../index.js');
var _commonjsHelpers = require('../../_commonjsHelpers.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_helpers = require('../../helpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../index2.js');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

/**
 * lodash (Custom Build) <https://lodash.com/>
 * Build: `lodash modularize exports="npm" -o ./`
 * Copyright jQuery Foundation and other contributors <https://jquery.org/>
 * Released under MIT license <https://lodash.com/license>
 * Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
 * Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
 */

var lodash_memoize;
var hasRequiredLodash_memoize;

function requireLodash_memoize () {
	if (hasRequiredLodash_memoize) return lodash_memoize;
	hasRequiredLodash_memoize = 1;
	/** Used as the `TypeError` message for "Functions" methods. */
	var FUNC_ERROR_TEXT = 'Expected a function';

	/** Used to stand-in for `undefined` hash values. */
	var HASH_UNDEFINED = '__lodash_hash_undefined__';

	/** `Object#toString` result references. */
	var funcTag = '[object Function]',
	    genTag = '[object GeneratorFunction]';

	/**
	 * Used to match `RegExp`
	 * [syntax characters](http://ecma-international.org/ecma-262/7.0/#sec-patterns).
	 */
	var reRegExpChar = /[\\^$.*+?()[\]{}|]/g;

	/** Used to detect host constructors (Safari). */
	var reIsHostCtor = /^\[object .+?Constructor\]$/;

	/** Detect free variable `global` from Node.js. */
	var freeGlobal = typeof _commonjsHelpers.commonjsGlobal == 'object' && _commonjsHelpers.commonjsGlobal && _commonjsHelpers.commonjsGlobal.Object === Object && _commonjsHelpers.commonjsGlobal;

	/** Detect free variable `self`. */
	var freeSelf = typeof self == 'object' && self && self.Object === Object && self;

	/** Used as a reference to the global object. */
	var root = freeGlobal || freeSelf || Function('return this')();

	/**
	 * Gets the value at `key` of `object`.
	 *
	 * @private
	 * @param {Object} [object] The object to query.
	 * @param {string} key The key of the property to get.
	 * @returns {*} Returns the property value.
	 */
	function getValue(object, key) {
	  return object == null ? undefined : object[key];
	}

	/**
	 * Checks if `value` is a host object in IE < 9.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a host object, else `false`.
	 */
	function isHostObject(value) {
	  // Many host objects are `Object` objects that can coerce to strings
	  // despite having improperly defined `toString` methods.
	  var result = false;
	  if (value != null && typeof value.toString != 'function') {
	    try {
	      result = !!(value + '');
	    } catch (e) {}
	  }
	  return result;
	}

	/** Used for built-in method references. */
	var arrayProto = Array.prototype,
	    funcProto = Function.prototype,
	    objectProto = Object.prototype;

	/** Used to detect overreaching core-js shims. */
	var coreJsData = root['__core-js_shared__'];

	/** Used to detect methods masquerading as native. */
	var maskSrcKey = (function() {
	  var uid = /[^.]+$/.exec(coreJsData && coreJsData.keys && coreJsData.keys.IE_PROTO || '');
	  return uid ? ('Symbol(src)_1.' + uid) : '';
	}());

	/** Used to resolve the decompiled source of functions. */
	var funcToString = funcProto.toString;

	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;

	/**
	 * Used to resolve the
	 * [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	 * of values.
	 */
	var objectToString = objectProto.toString;

	/** Used to detect if a method is native. */
	var reIsNative = RegExp('^' +
	  funcToString.call(hasOwnProperty).replace(reRegExpChar, '\\$&')
	  .replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, '$1.*?') + '$'
	);

	/** Built-in value references. */
	var splice = arrayProto.splice;

	/* Built-in method references that are verified to be native. */
	var Map = getNative(root, 'Map'),
	    nativeCreate = getNative(Object, 'create');

	/**
	 * Creates a hash object.
	 *
	 * @private
	 * @constructor
	 * @param {Array} [entries] The key-value pairs to cache.
	 */
	function Hash(entries) {
	  var index = -1,
	      length = entries ? entries.length : 0;

	  this.clear();
	  while (++index < length) {
	    var entry = entries[index];
	    this.set(entry[0], entry[1]);
	  }
	}

	/**
	 * Removes all key-value entries from the hash.
	 *
	 * @private
	 * @name clear
	 * @memberOf Hash
	 */
	function hashClear() {
	  this.__data__ = nativeCreate ? nativeCreate(null) : {};
	}

	/**
	 * Removes `key` and its value from the hash.
	 *
	 * @private
	 * @name delete
	 * @memberOf Hash
	 * @param {Object} hash The hash to modify.
	 * @param {string} key The key of the value to remove.
	 * @returns {boolean} Returns `true` if the entry was removed, else `false`.
	 */
	function hashDelete(key) {
	  return this.has(key) && delete this.__data__[key];
	}

	/**
	 * Gets the hash value for `key`.
	 *
	 * @private
	 * @name get
	 * @memberOf Hash
	 * @param {string} key The key of the value to get.
	 * @returns {*} Returns the entry value.
	 */
	function hashGet(key) {
	  var data = this.__data__;
	  if (nativeCreate) {
	    var result = data[key];
	    return result === HASH_UNDEFINED ? undefined : result;
	  }
	  return hasOwnProperty.call(data, key) ? data[key] : undefined;
	}

	/**
	 * Checks if a hash value for `key` exists.
	 *
	 * @private
	 * @name has
	 * @memberOf Hash
	 * @param {string} key The key of the entry to check.
	 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	 */
	function hashHas(key) {
	  var data = this.__data__;
	  return nativeCreate ? data[key] !== undefined : hasOwnProperty.call(data, key);
	}

	/**
	 * Sets the hash `key` to `value`.
	 *
	 * @private
	 * @name set
	 * @memberOf Hash
	 * @param {string} key The key of the value to set.
	 * @param {*} value The value to set.
	 * @returns {Object} Returns the hash instance.
	 */
	function hashSet(key, value) {
	  var data = this.__data__;
	  data[key] = (nativeCreate && value === undefined) ? HASH_UNDEFINED : value;
	  return this;
	}

	// Add methods to `Hash`.
	Hash.prototype.clear = hashClear;
	Hash.prototype['delete'] = hashDelete;
	Hash.prototype.get = hashGet;
	Hash.prototype.has = hashHas;
	Hash.prototype.set = hashSet;

	/**
	 * Creates an list cache object.
	 *
	 * @private
	 * @constructor
	 * @param {Array} [entries] The key-value pairs to cache.
	 */
	function ListCache(entries) {
	  var index = -1,
	      length = entries ? entries.length : 0;

	  this.clear();
	  while (++index < length) {
	    var entry = entries[index];
	    this.set(entry[0], entry[1]);
	  }
	}

	/**
	 * Removes all key-value entries from the list cache.
	 *
	 * @private
	 * @name clear
	 * @memberOf ListCache
	 */
	function listCacheClear() {
	  this.__data__ = [];
	}

	/**
	 * Removes `key` and its value from the list cache.
	 *
	 * @private
	 * @name delete
	 * @memberOf ListCache
	 * @param {string} key The key of the value to remove.
	 * @returns {boolean} Returns `true` if the entry was removed, else `false`.
	 */
	function listCacheDelete(key) {
	  var data = this.__data__,
	      index = assocIndexOf(data, key);

	  if (index < 0) {
	    return false;
	  }
	  var lastIndex = data.length - 1;
	  if (index == lastIndex) {
	    data.pop();
	  } else {
	    splice.call(data, index, 1);
	  }
	  return true;
	}

	/**
	 * Gets the list cache value for `key`.
	 *
	 * @private
	 * @name get
	 * @memberOf ListCache
	 * @param {string} key The key of the value to get.
	 * @returns {*} Returns the entry value.
	 */
	function listCacheGet(key) {
	  var data = this.__data__,
	      index = assocIndexOf(data, key);

	  return index < 0 ? undefined : data[index][1];
	}

	/**
	 * Checks if a list cache value for `key` exists.
	 *
	 * @private
	 * @name has
	 * @memberOf ListCache
	 * @param {string} key The key of the entry to check.
	 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	 */
	function listCacheHas(key) {
	  return assocIndexOf(this.__data__, key) > -1;
	}

	/**
	 * Sets the list cache `key` to `value`.
	 *
	 * @private
	 * @name set
	 * @memberOf ListCache
	 * @param {string} key The key of the value to set.
	 * @param {*} value The value to set.
	 * @returns {Object} Returns the list cache instance.
	 */
	function listCacheSet(key, value) {
	  var data = this.__data__,
	      index = assocIndexOf(data, key);

	  if (index < 0) {
	    data.push([key, value]);
	  } else {
	    data[index][1] = value;
	  }
	  return this;
	}

	// Add methods to `ListCache`.
	ListCache.prototype.clear = listCacheClear;
	ListCache.prototype['delete'] = listCacheDelete;
	ListCache.prototype.get = listCacheGet;
	ListCache.prototype.has = listCacheHas;
	ListCache.prototype.set = listCacheSet;

	/**
	 * Creates a map cache object to store key-value pairs.
	 *
	 * @private
	 * @constructor
	 * @param {Array} [entries] The key-value pairs to cache.
	 */
	function MapCache(entries) {
	  var index = -1,
	      length = entries ? entries.length : 0;

	  this.clear();
	  while (++index < length) {
	    var entry = entries[index];
	    this.set(entry[0], entry[1]);
	  }
	}

	/**
	 * Removes all key-value entries from the map.
	 *
	 * @private
	 * @name clear
	 * @memberOf MapCache
	 */
	function mapCacheClear() {
	  this.__data__ = {
	    'hash': new Hash,
	    'map': new (Map || ListCache),
	    'string': new Hash
	  };
	}

	/**
	 * Removes `key` and its value from the map.
	 *
	 * @private
	 * @name delete
	 * @memberOf MapCache
	 * @param {string} key The key of the value to remove.
	 * @returns {boolean} Returns `true` if the entry was removed, else `false`.
	 */
	function mapCacheDelete(key) {
	  return getMapData(this, key)['delete'](key);
	}

	/**
	 * Gets the map value for `key`.
	 *
	 * @private
	 * @name get
	 * @memberOf MapCache
	 * @param {string} key The key of the value to get.
	 * @returns {*} Returns the entry value.
	 */
	function mapCacheGet(key) {
	  return getMapData(this, key).get(key);
	}

	/**
	 * Checks if a map value for `key` exists.
	 *
	 * @private
	 * @name has
	 * @memberOf MapCache
	 * @param {string} key The key of the entry to check.
	 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	 */
	function mapCacheHas(key) {
	  return getMapData(this, key).has(key);
	}

	/**
	 * Sets the map `key` to `value`.
	 *
	 * @private
	 * @name set
	 * @memberOf MapCache
	 * @param {string} key The key of the value to set.
	 * @param {*} value The value to set.
	 * @returns {Object} Returns the map cache instance.
	 */
	function mapCacheSet(key, value) {
	  getMapData(this, key).set(key, value);
	  return this;
	}

	// Add methods to `MapCache`.
	MapCache.prototype.clear = mapCacheClear;
	MapCache.prototype['delete'] = mapCacheDelete;
	MapCache.prototype.get = mapCacheGet;
	MapCache.prototype.has = mapCacheHas;
	MapCache.prototype.set = mapCacheSet;

	/**
	 * Gets the index at which the `key` is found in `array` of key-value pairs.
	 *
	 * @private
	 * @param {Array} array The array to inspect.
	 * @param {*} key The key to search for.
	 * @returns {number} Returns the index of the matched value, else `-1`.
	 */
	function assocIndexOf(array, key) {
	  var length = array.length;
	  while (length--) {
	    if (eq(array[length][0], key)) {
	      return length;
	    }
	  }
	  return -1;
	}

	/**
	 * The base implementation of `_.isNative` without bad shim checks.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a native function,
	 *  else `false`.
	 */
	function baseIsNative(value) {
	  if (!isObject(value) || isMasked(value)) {
	    return false;
	  }
	  var pattern = (isFunction(value) || isHostObject(value)) ? reIsNative : reIsHostCtor;
	  return pattern.test(toSource(value));
	}

	/**
	 * Gets the data for `map`.
	 *
	 * @private
	 * @param {Object} map The map to query.
	 * @param {string} key The reference key.
	 * @returns {*} Returns the map data.
	 */
	function getMapData(map, key) {
	  var data = map.__data__;
	  return isKeyable(key)
	    ? data[typeof key == 'string' ? 'string' : 'hash']
	    : data.map;
	}

	/**
	 * Gets the native function at `key` of `object`.
	 *
	 * @private
	 * @param {Object} object The object to query.
	 * @param {string} key The key of the method to get.
	 * @returns {*} Returns the function if it's native, else `undefined`.
	 */
	function getNative(object, key) {
	  var value = getValue(object, key);
	  return baseIsNative(value) ? value : undefined;
	}

	/**
	 * Checks if `value` is suitable for use as unique object key.
	 *
	 * @private
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is suitable, else `false`.
	 */
	function isKeyable(value) {
	  var type = typeof value;
	  return (type == 'string' || type == 'number' || type == 'symbol' || type == 'boolean')
	    ? (value !== '__proto__')
	    : (value === null);
	}

	/**
	 * Checks if `func` has its source masked.
	 *
	 * @private
	 * @param {Function} func The function to check.
	 * @returns {boolean} Returns `true` if `func` is masked, else `false`.
	 */
	function isMasked(func) {
	  return !!maskSrcKey && (maskSrcKey in func);
	}

	/**
	 * Converts `func` to its source code.
	 *
	 * @private
	 * @param {Function} func The function to process.
	 * @returns {string} Returns the source code.
	 */
	function toSource(func) {
	  if (func != null) {
	    try {
	      return funcToString.call(func);
	    } catch (e) {}
	    try {
	      return (func + '');
	    } catch (e) {}
	  }
	  return '';
	}

	/**
	 * Creates a function that memoizes the result of `func`. If `resolver` is
	 * provided, it determines the cache key for storing the result based on the
	 * arguments provided to the memoized function. By default, the first argument
	 * provided to the memoized function is used as the map cache key. The `func`
	 * is invoked with the `this` binding of the memoized function.
	 *
	 * **Note:** The cache is exposed as the `cache` property on the memoized
	 * function. Its creation may be customized by replacing the `_.memoize.Cache`
	 * constructor with one whose instances implement the
	 * [`Map`](http://ecma-international.org/ecma-262/7.0/#sec-properties-of-the-map-prototype-object)
	 * method interface of `delete`, `get`, `has`, and `set`.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Function
	 * @param {Function} func The function to have its output memoized.
	 * @param {Function} [resolver] The function to resolve the cache key.
	 * @returns {Function} Returns the new memoized function.
	 * @example
	 *
	 * var object = { 'a': 1, 'b': 2 };
	 * var other = { 'c': 3, 'd': 4 };
	 *
	 * var values = _.memoize(_.values);
	 * values(object);
	 * // => [1, 2]
	 *
	 * values(other);
	 * // => [3, 4]
	 *
	 * object.a = 2;
	 * values(object);
	 * // => [1, 2]
	 *
	 * // Modify the result cache.
	 * values.cache.set(object, ['a', 'b']);
	 * values(object);
	 * // => ['a', 'b']
	 *
	 * // Replace `_.memoize.Cache`.
	 * _.memoize.Cache = WeakMap;
	 */
	function memoize(func, resolver) {
	  if (typeof func != 'function' || (resolver && typeof resolver != 'function')) {
	    throw new TypeError(FUNC_ERROR_TEXT);
	  }
	  var memoized = function() {
	    var args = arguments,
	        key = resolver ? resolver.apply(this, args) : args[0],
	        cache = memoized.cache;

	    if (cache.has(key)) {
	      return cache.get(key);
	    }
	    var result = func.apply(this, args);
	    memoized.cache = cache.set(key, result);
	    return result;
	  };
	  memoized.cache = new (memoize.Cache || MapCache);
	  return memoized;
	}

	// Assign cache to `_.memoize`.
	memoize.Cache = MapCache;

	/**
	 * Performs a
	 * [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
	 * comparison between two values to determine if they are equivalent.
	 *
	 * @static
	 * @memberOf _
	 * @since 4.0.0
	 * @category Lang
	 * @param {*} value The value to compare.
	 * @param {*} other The other value to compare.
	 * @returns {boolean} Returns `true` if the values are equivalent, else `false`.
	 * @example
	 *
	 * var object = { 'a': 1 };
	 * var other = { 'a': 1 };
	 *
	 * _.eq(object, object);
	 * // => true
	 *
	 * _.eq(object, other);
	 * // => false
	 *
	 * _.eq('a', 'a');
	 * // => true
	 *
	 * _.eq('a', Object('a'));
	 * // => false
	 *
	 * _.eq(NaN, NaN);
	 * // => true
	 */
	function eq(value, other) {
	  return value === other || (value !== value && other !== other);
	}

	/**
	 * Checks if `value` is classified as a `Function` object.
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is a function, else `false`.
	 * @example
	 *
	 * _.isFunction(_);
	 * // => true
	 *
	 * _.isFunction(/abc/);
	 * // => false
	 */
	function isFunction(value) {
	  // The use of `Object#toString` avoids issues with the `typeof` operator
	  // in Safari 8-9 which returns 'object' for typed array and other constructors.
	  var tag = isObject(value) ? objectToString.call(value) : '';
	  return tag == funcTag || tag == genTag;
	}

	/**
	 * Checks if `value` is the
	 * [language type](http://www.ecma-international.org/ecma-262/7.0/#sec-ecmascript-language-types)
	 * of `Object`. (e.g. arrays, functions, objects, regexes, `new Number(0)`, and `new String('')`)
	 *
	 * @static
	 * @memberOf _
	 * @since 0.1.0
	 * @category Lang
	 * @param {*} value The value to check.
	 * @returns {boolean} Returns `true` if `value` is an object, else `false`.
	 * @example
	 *
	 * _.isObject({});
	 * // => true
	 *
	 * _.isObject([1, 2, 3]);
	 * // => true
	 *
	 * _.isObject(_.noop);
	 * // => true
	 *
	 * _.isObject(null);
	 * // => false
	 */
	function isObject(value) {
	  var type = typeof value;
	  return !!value && (type == 'object' || type == 'function');
	}

	lodash_memoize = memoize;
	return lodash_memoize;
}

var lodash_memoizeExports = requireLodash_memoize();
var memoize = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(lodash_memoizeExports);

var _tmpl$ = /*#__PURE__*/web.template(`<div><strong><code></code></strong><ul>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li>: <!>ms`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<span class=waterfall-marker-section>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div class=waterfall-scroller><div class=waterfall-container><div class=waterfall-time-markers></div><div class=waterfall-timeline>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<span class=waterfall-time-marker>`),
  _tmpl$7 = /*#__PURE__*/web.template(`<span class=waterfall-timeline-label>ms`),
  _tmpl$8 = /*#__PURE__*/web.template(`<div>`),
  _tmpl$9 = /*#__PURE__*/web.template(`<div class=waterfall-row><span class=waterfall-row-label>`),
  _tmpl$0 = /*#__PURE__*/web.template(`<div class="waterfall-widget inset-panel"><div class=waterfall-header><div class=waterfall-header-text><span class=collapse-toggle></span> event(s) over <!>ms</div><div class=waterfall-header-controls><button class="waterfall-export-button btn btn-sm">Export</button><input type=range class=input-range min=0.1 max=1 step=0.01>`),
  _tmpl$1 = /*#__PURE__*/web.template(`<div class=github-GitTimingsView><div class=github-GitTimingsView-header><button class="import-button btn">Import`);
const {
  dialog
} = remote;
const genArray = memoize(function genArray(interval, count) {
  const arr = [];
  for (let i = 1; i <= count; i++) {
    arr.push(interval * i);
  }
  return arr;
}, (interval, count) => `${interval}:${count}`);
class Marker {
  static deserialize(data) {
    const marker = new Marker(data.label, () => {});
    marker.end = data.end;
    marker.markers = data.markers;
    return marker;
  }
  constructor(label, didUpdate = () => {}) {
    this.end = null;
    this.markers = [];
    this.label = label;
    this.didUpdate = didUpdate;
  }
  getStart() {
    return this.markers.length ? this.markers[0].start : NaN;
  }
  getEnd() {
    return this.end ?? NaN;
  }
  mark(sectionName, start) {
    this.markers.push({
      name: sectionName,
      start: start || performance.now(),
      // TODO
      execTime: 0,
      spawnTime: 0
    });
  }
  finalize() {
    this.end = performance.now();
    this.didUpdate?.();
  }
  getTimings() {
    let result = this.markers.map((timing, idx, ary) => {
      const next = ary[idx + 1];
      const end = next ? next.start : this.getEnd();
      return {
        ...timing,
        end: end ?? undefined
      };
    });
    return result;
  }
  serialize() {
    return {
      label: this.label,
      end: this.end,
      markers: this.markers.slice()
    };
  }
}
function MarkerTooltip(props) {
  let divStyles = {
    textAlign: 'left',
    maxWidth: '300px',
    whiteSpace: 'initial'
  };
  let ulStyles = {
    paddingLeft: '20px',
    marginTop: '10px'
  };
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$2.nextSibling;
    web.style(_el$, divStyles);
    web.insert(_el$3, () => props.marker.label);
    web.style(_el$4, ulStyles);
    web.insert(_el$4, solid.createComponent(solid.For, {
      get each() {
        return props.marker.getTimings();
      },
      children: ({
        name,
        start,
        end
      }) => {
        if (!end) return null;
        let duration = end - start;
        return (() => {
          var _el$5 = _tmpl$2(),
            _el$6 = _el$5.firstChild,
            _el$8 = _el$6.nextSibling;
            _el$8.nextSibling;
          web.insert(_el$5, name, _el$6);
          web.insert(_el$5, () => Math.floor(duration * 100 / 100), _el$8);
          return _el$5;
        })();
      }
    }));
    return _el$;
  })();
}
const COLORS = {
  queued: 'red',
  prepare: 'cyan',
  nexttick: 'yellow',
  execute: 'green',
  ipc: 'pink'
};
function MarkerSpan(props) {
  const [_, others] = solid.splitProps(props, ['marker']);
  let timings = () => props.marker.getTimings();
  let totalTime = () => {
    let end = props.marker.getEnd();
    let start = props.marker.getStart();
    if (end == null || start == null) return -1;
    return end - start;
  };
  let percentages = timings().map(({
    name,
    start,
    end
  }) => {
    let duration = end == null || start == null ? -1 : end - start;
    return {
      // @ts-ignore
      color: COLORS[name],
      percent: duration / totalTime() * 100
    };
  });
  let ref;
  let tooltipDisposable = null;
  let handleMouseOver = () => {
    if (!ref) return;
    let elem = document.createElement('div');
    web.render(() => solid.createComponent(MarkerTooltip, {
      get marker() {
        return props.marker;
      }
    }), elem);
    tooltipDisposable?.dispose();
    tooltipDisposable = atom.tooltips.add(ref, {
      item: elem,
      placement: 'auto bottom',
      trigger: 'manual'
    });
  };
  let closeTooltip = () => {
    tooltipDisposable?.dispose();
    tooltipDisposable && (tooltipDisposable = null);
  };
  let handleMouseOut = () => closeTooltip();
  solid.onCleanup(() => closeTooltip());
  return (() => {
    var _el$9 = _tmpl$3();
    var _ref$ = ref;
    typeof _ref$ === "function" ? web.use(_ref$, _el$9) : ref = _el$9;
    web.spread(_el$9, solid.mergeProps(others, {
      "onMouseOver": handleMouseOver,
      "onMouseOut": handleMouseOut
    }), false, true);
    web.insert(_el$9, solid.createComponent(solid.For, {
      each: percentages,
      children: ({
        color,
        percent
      }) => {
        let style = {
          width: `${percent}%`,
          background: color
        };
        return (() => {
          var _el$0 = _tmpl$4();
          solid.createRenderEffect(_$p => web.style(_el$0, style, _$p));
          return _el$0;
        })();
      }
    }));
    return _el$9;
  })();
}
function Waterfall(props) {
  let state = solid.createMemo(() => {
    let firstMarker = props.markers[0];
    let lastMarker = props.markers[props.markers.length - 1];
    let startTime = firstMarker.getStart() ?? -1;
    let endTime = lastMarker.getEnd() ?? -1;
    let totalDuration = endTime - startTime;
    let timelineMarkInterval = null;
    if (props.zoomFactor <= 0.15) {
      timelineMarkInterval = 1000;
    } else if (props.zoomFactor <= 0.3) {
      timelineMarkInterval = 500;
    } else if (props.zoomFactor <= 0.6) {
      timelineMarkInterval = 250;
    } else {
      timelineMarkInterval = 100;
    }
    const timelineMarks = genArray(timelineMarkInterval, Math.ceil(totalDuration / timelineMarkInterval));
    return {
      firstMarker,
      lastMarker,
      startTime,
      endTime,
      totalDuration,
      timelineMarks
    };
  });
  return (() => {
    var _el$1 = _tmpl$5(),
      _el$10 = _el$1.firstChild,
      _el$11 = _el$10.firstChild,
      _el$12 = _el$11.nextSibling;
    web.insert(_el$11, solid.createComponent(solid.For, {
      get each() {
        return state().timelineMarks;
      },
      children: time => {
        const leftPos = time * props.zoomFactor;
        const style = {
          left: `${leftPos}px`
        };
        return (() => {
          var _el$13 = _tmpl$6();
          web.setAttribute(_el$13, "data-key", `tm:${time}`);
          solid.createRenderEffect(_$p => web.style(_el$13, style, _$p));
          return _el$13;
        })();
      }
    }));
    web.insert(_el$12, solid.createComponent(solid.For, {
      get each() {
        return state().timelineMarks;
      },
      children: time => {
        const leftPos = time * props.zoomFactor;
        const style = {
          left: `${leftPos}px`
        };
        return (() => {
          var _el$14 = _tmpl$7(),
            _el$15 = _el$14.firstChild;
          web.setAttribute(_el$14, "data-key", `tl:${time}`);
          web.insert(_el$14, time, _el$15);
          solid.createRenderEffect(_$p => web.style(_el$14, style, _$p));
          return _el$14;
        })();
      }
    }));
    web.insert(_el$10, solid.createComponent(solid.For, {
      get each() {
        return props.markers;
      },
      children: (marker, i) => {
        if (marker.getStart() === null || marker.getEnd() === null) {
          return (() => {
            var _el$16 = _tmpl$8();
            web.setAttribute(_el$16, "data-key", i);
            return _el$16;
          })();
        }
        let startOffset = marker.getStart() - state().startTime;
        let duration = marker.getEnd() - marker.getStart();
        const markerStyle = {
          left: `calc(${startOffset}px * props.zoomFactor)`,
          width: `calc(${duration} * props.zoomFactor)`
        };
        const spanStyle = {
          paddingLeft: markerStyle.left + markerStyle.width
        };
        return (() => {
          var _el$17 = _tmpl$9(),
            _el$18 = _el$17.firstChild;
          web.insert(_el$18, () => marker.label);
          web.insert(_el$17, solid.createComponent(MarkerSpan, {
            "class": "waterfall-marker",
            style: markerStyle,
            marker: marker
          }), null);
          solid.createRenderEffect(_$p => web.style(_el$18, spanStyle, _$p));
          return _el$17;
        })();
      }
    }), null);
    return _el$1;
  })();
}
function WaterfallWidget(props) {
  let [zoomFactor, setZoomFactor] = solid.createSignal(0.3);
  let [collapsed, setCollapsed] = solid.createSignal(false);
  let firstMarker = () => props.markers[0];
  let lastMarker = () => props.markers[props.markers.length - 1];
  let startTime = () => firstMarker().getStart();
  let endTime = () => lastMarker().getEnd();
  let duration = () => endTime() - startTime();
  const handleZoomFactorChange = event => {
    if (!lib_helpers.eventHasTargetValue(event)) return;
    setZoomFactor(parseFloat(event.target.value));
  };
  const handleCollapseClick = () => setCollapsed(!collapsed());
  const handleExportClick = async event => {
    event.preventDefault();
    const json = JSON.stringify(props.markers.map(m => m.serialize()), null, '  ');
    const buffer = new atom$1.TextBuffer({
      text: json
    });
    const {
      filePath
    } = await dialog.showSaveDialog({
      defaultPath: 'git-timings.json'
    });
    if (!filePath) return;
    buffer.saveAs(filePath);
    buffer.destroy();
  };
  return (() => {
    var _el$19 = _tmpl$0(),
      _el$20 = _el$19.firstChild,
      _el$21 = _el$20.firstChild,
      _el$22 = _el$21.firstChild,
      _el$23 = _el$22.nextSibling,
      _el$25 = _el$23.nextSibling;
      _el$25.nextSibling;
      var _el$26 = _el$21.nextSibling,
      _el$27 = _el$26.firstChild,
      _el$28 = _el$27.nextSibling;
    _el$22.addEventListener("click", handleCollapseClick);
    web.insert(_el$22, () => collapsed() ? '\u25b6' : '\u25bc');
    web.insert(_el$21, () => props.markers.length, _el$23);
    web.insert(_el$21, () => Math.floor(duration()), _el$25);
    _el$27.addEventListener("click", handleExportClick);
    web.insert(_el$26, solid.createComponent(lib_atom_octicon, {
      icon: "search"
    }), _el$28);
    _el$28.addEventListener("change", handleZoomFactorChange);
    web.insert(_el$19, solid.createComponent(solid.Show, {
      get when() {
        return !collapsed();
      },
      get children() {
        return solid.createComponent(Waterfall, {
          get markers() {
            return props.markers;
          },
          get zoomFactor() {
            return zoomFactor();
          }
        });
      }
    }), null);
    solid.createRenderEffect(() => _el$28.value = zoomFactor());
    return _el$19;
  })();
}
function GitTimingsViewComponent() {
  let [key, setKey] = solid.createSignal(0);
  let disposable = GitTimingsView.onDidUpdate(() => setKey(prev => ++prev));
  solid.onCleanup(() => disposable.dispose());
  let groups = () => GitTimingsView.groups;
  const handleImportClick = async event => {
    event.preventDefault();
    const {
      filePaths
    } = await dialog.showOpenDialog({
      properties: ['openFile']
    });
    if (!filePaths.length) {
      return;
    }
    const filename = filePaths[0];
    try {
      const contents = await index.fs.readFile(filename, {
        encoding: 'utf8'
      });
      const data = JSON.parse(contents);
      const restoredMarkers = data.map(item => Marker.deserialize(item));
      GitTimingsView.restoreGroup(restoredMarkers);
    } catch (_err) {
      atom.notifications.addError(`Could not import timings from ${filename}`);
    }
  };
  return (() => {
    var _el$29 = _tmpl$1(),
      _el$30 = _el$29.firstChild,
      _el$31 = _el$30.firstChild;
    _el$31.addEventListener("click", handleImportClick);
    web.insert(_el$29, solid.createComponent(solid.For, {
      get each() {
        return groups();
      },
      children: group => solid.createComponent(WaterfallWidget, {
        get markers() {
          return group.markers;
        }
      })
    }), null);
    solid.createRenderEffect(() => web.setAttribute(_el$29, "data-key", key()));
    return _el$29;
  })();
}
class GitTimingsView {
  // The pane item that shows this data is `GitTimingsItem`.
  static generateMarker(label) {
    let marker = new Marker(label);
    let now = performance.now();
    if (!this.markers || this.lastMarkerTime && Math.abs(now - this.lastMarkerTime) >= 5000) {
      this.groupId++;
      this.markers = [];
      this.groups.unshift({
        id: this.groupId,
        markers: this.markers
      });
      if (this.groups.length > 100) {
        this.groups.pop();
      }
    }
    this.lastMarkerTime = now;
    this.markers.push(marker);
    GitTimingsView.scheduleUpdate();
    return marker;
  }
  static restoreGroup(group) {
    this.groupId++;
    this.groups.unshift({
      id: this.groupId,
      markers: group
    });
    GitTimingsView.scheduleUpdate();
  }
  static scheduleUpdate(immediate = false) {
    if (this.updateTimer) {
      clearTimeout(this.updateTimer);
    }
    this.updateTimer = setTimeout(() => {
      this.updateTimer = null;
      this.emitter.emit('did-update');
    }, immediate ? 0 : 1000);
  }
  static onDidUpdate(callback) {
    return this.emitter.on('did-update', callback);
  }
}
GitTimingsView.markers = null;
GitTimingsView.groups = [];
GitTimingsView.groupId = 0;
GitTimingsView.emitter = new atom$1.Emitter();
GitTimingsView.lastMarkerTime = null;
GitTimingsView.updateTimer = null;
GitTimingsView.View = GitTimingsViewComponent;

exports.Marker = Marker;
exports.default = GitTimingsView;
