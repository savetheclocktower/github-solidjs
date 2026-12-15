'use strict';

var compareSets = require('../../compare-sets.js');
var dedent = require('../../dedent.js');
var index = require('../../index.js');
var _commonjsHelpers = require('../../_commonjsHelpers.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_models_commit = require('../../lib/models/commit.js');
var lib_models_operationStates = require('../../lib/models/operation-states.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_models_trustedRepositoryStore = require('../../lib/models/trusted-repository-store.js');
var lib_models_workspaceChangeObserver = require('../../lib/models/workspace-change-observer.js');
var spec_helpers = require('../helpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../web.js');
require('../../solid.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../index4.js');
require('../../lib/action-pipeline.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../../lib/solid-setup.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/models/file-system-change-observer.js');
require('../utils.js');

var lodash_isequalwith = {exports: {}};

/**
 * lodash (Custom Build) <https://lodash.com/>
 * Build: `lodash modularize exports="npm" -o ./`
 * Copyright jQuery Foundation and other contributors <https://jquery.org/>
 * Released under MIT license <https://lodash.com/license>
 * Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
 * Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
 */
lodash_isequalwith.exports;

var hasRequiredLodash_isequalwith;

function requireLodash_isequalwith () {
	if (hasRequiredLodash_isequalwith) return lodash_isequalwith.exports;
	hasRequiredLodash_isequalwith = 1;
	(function (module, exports) {
		/** Used as the size to enable large array optimizations. */
		var LARGE_ARRAY_SIZE = 200;

		/** Used to stand-in for `undefined` hash values. */
		var HASH_UNDEFINED = '__lodash_hash_undefined__';

		/** Used to compose bitmasks for comparison styles. */
		var UNORDERED_COMPARE_FLAG = 1,
		    PARTIAL_COMPARE_FLAG = 2;

		/** Used as references for various `Number` constants. */
		var MAX_SAFE_INTEGER = 9007199254740991;

		/** `Object#toString` result references. */
		var argsTag = '[object Arguments]',
		    arrayTag = '[object Array]',
		    boolTag = '[object Boolean]',
		    dateTag = '[object Date]',
		    errorTag = '[object Error]',
		    funcTag = '[object Function]',
		    genTag = '[object GeneratorFunction]',
		    mapTag = '[object Map]',
		    numberTag = '[object Number]',
		    objectTag = '[object Object]',
		    promiseTag = '[object Promise]',
		    regexpTag = '[object RegExp]',
		    setTag = '[object Set]',
		    stringTag = '[object String]',
		    symbolTag = '[object Symbol]',
		    weakMapTag = '[object WeakMap]';

		var arrayBufferTag = '[object ArrayBuffer]',
		    dataViewTag = '[object DataView]',
		    float32Tag = '[object Float32Array]',
		    float64Tag = '[object Float64Array]',
		    int8Tag = '[object Int8Array]',
		    int16Tag = '[object Int16Array]',
		    int32Tag = '[object Int32Array]',
		    uint8Tag = '[object Uint8Array]',
		    uint8ClampedTag = '[object Uint8ClampedArray]',
		    uint16Tag = '[object Uint16Array]',
		    uint32Tag = '[object Uint32Array]';

		/**
		 * Used to match `RegExp`
		 * [syntax characters](http://ecma-international.org/ecma-262/7.0/#sec-patterns).
		 */
		var reRegExpChar = /[\\^$.*+?()[\]{}|]/g;

		/** Used to detect host constructors (Safari). */
		var reIsHostCtor = /^\[object .+?Constructor\]$/;

		/** Used to detect unsigned integer values. */
		var reIsUint = /^(?:0|[1-9]\d*)$/;

		/** Used to identify `toStringTag` values of typed arrays. */
		var typedArrayTags = {};
		typedArrayTags[float32Tag] = typedArrayTags[float64Tag] =
		typedArrayTags[int8Tag] = typedArrayTags[int16Tag] =
		typedArrayTags[int32Tag] = typedArrayTags[uint8Tag] =
		typedArrayTags[uint8ClampedTag] = typedArrayTags[uint16Tag] =
		typedArrayTags[uint32Tag] = true;
		typedArrayTags[argsTag] = typedArrayTags[arrayTag] =
		typedArrayTags[arrayBufferTag] = typedArrayTags[boolTag] =
		typedArrayTags[dataViewTag] = typedArrayTags[dateTag] =
		typedArrayTags[errorTag] = typedArrayTags[funcTag] =
		typedArrayTags[mapTag] = typedArrayTags[numberTag] =
		typedArrayTags[objectTag] = typedArrayTags[regexpTag] =
		typedArrayTags[setTag] = typedArrayTags[stringTag] =
		typedArrayTags[weakMapTag] = false;

		/** Detect free variable `global` from Node.js. */
		var freeGlobal = typeof _commonjsHelpers.commonjsGlobal == 'object' && _commonjsHelpers.commonjsGlobal && _commonjsHelpers.commonjsGlobal.Object === Object && _commonjsHelpers.commonjsGlobal;

		/** Detect free variable `self`. */
		var freeSelf = typeof self == 'object' && self && self.Object === Object && self;

		/** Used as a reference to the global object. */
		var root = freeGlobal || freeSelf || Function('return this')();

		/** Detect free variable `exports`. */
		var freeExports = exports && !exports.nodeType && exports;

		/** Detect free variable `module`. */
		var freeModule = freeExports && 'object' == 'object' && module && !module.nodeType && module;

		/** Detect the popular CommonJS extension `module.exports`. */
		var moduleExports = freeModule && freeModule.exports === freeExports;

		/** Detect free variable `process` from Node.js. */
		var freeProcess = moduleExports && freeGlobal.process;

		/** Used to access faster Node.js helpers. */
		var nodeUtil = (function() {
		  try {
		    return freeProcess && freeProcess.binding('util');
		  } catch (e) {}
		}());

		/* Node.js helper references. */
		var nodeIsTypedArray = nodeUtil && nodeUtil.isTypedArray;

		/**
		 * A specialized version of `_.some` for arrays without support for iteratee
		 * shorthands.
		 *
		 * @private
		 * @param {Array} [array] The array to iterate over.
		 * @param {Function} predicate The function invoked per iteration.
		 * @returns {boolean} Returns `true` if any element passes the predicate check,
		 *  else `false`.
		 */
		function arraySome(array, predicate) {
		  var index = -1,
		      length = array ? array.length : 0;

		  while (++index < length) {
		    if (predicate(array[index], index, array)) {
		      return true;
		    }
		  }
		  return false;
		}

		/**
		 * The base implementation of `_.times` without support for iteratee shorthands
		 * or max array length checks.
		 *
		 * @private
		 * @param {number} n The number of times to invoke `iteratee`.
		 * @param {Function} iteratee The function invoked per iteration.
		 * @returns {Array} Returns the array of results.
		 */
		function baseTimes(n, iteratee) {
		  var index = -1,
		      result = Array(n);

		  while (++index < n) {
		    result[index] = iteratee(index);
		  }
		  return result;
		}

		/**
		 * The base implementation of `_.unary` without support for storing metadata.
		 *
		 * @private
		 * @param {Function} func The function to cap arguments for.
		 * @returns {Function} Returns the new capped function.
		 */
		function baseUnary(func) {
		  return function(value) {
		    return func(value);
		  };
		}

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

		/**
		 * Converts `map` to its key-value pairs.
		 *
		 * @private
		 * @param {Object} map The map to convert.
		 * @returns {Array} Returns the key-value pairs.
		 */
		function mapToArray(map) {
		  var index = -1,
		      result = Array(map.size);

		  map.forEach(function(value, key) {
		    result[++index] = [key, value];
		  });
		  return result;
		}

		/**
		 * Creates a unary function that invokes `func` with its argument transformed.
		 *
		 * @private
		 * @param {Function} func The function to wrap.
		 * @param {Function} transform The argument transform.
		 * @returns {Function} Returns the new function.
		 */
		function overArg(func, transform) {
		  return function(arg) {
		    return func(transform(arg));
		  };
		}

		/**
		 * Converts `set` to an array of its values.
		 *
		 * @private
		 * @param {Object} set The set to convert.
		 * @returns {Array} Returns the values.
		 */
		function setToArray(set) {
		  var index = -1,
		      result = Array(set.size);

		  set.forEach(function(value) {
		    result[++index] = value;
		  });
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
		var Symbol = root.Symbol,
		    Uint8Array = root.Uint8Array,
		    propertyIsEnumerable = objectProto.propertyIsEnumerable,
		    splice = arrayProto.splice;

		/* Built-in method references for those with the same name as other `lodash` methods. */
		var nativeKeys = overArg(Object.keys, Object);

		/* Built-in method references that are verified to be native. */
		var DataView = getNative(root, 'DataView'),
		    Map = getNative(root, 'Map'),
		    Promise = getNative(root, 'Promise'),
		    Set = getNative(root, 'Set'),
		    WeakMap = getNative(root, 'WeakMap'),
		    nativeCreate = getNative(Object, 'create');

		/** Used to detect maps, sets, and weakmaps. */
		var dataViewCtorString = toSource(DataView),
		    mapCtorString = toSource(Map),
		    promiseCtorString = toSource(Promise),
		    setCtorString = toSource(Set),
		    weakMapCtorString = toSource(WeakMap);

		/** Used to convert symbols to primitives and strings. */
		var symbolProto = Symbol ? Symbol.prototype : undefined,
		    symbolValueOf = symbolProto ? symbolProto.valueOf : undefined;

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
		 *
		 * Creates an array cache object to store unique values.
		 *
		 * @private
		 * @constructor
		 * @param {Array} [values] The values to cache.
		 */
		function SetCache(values) {
		  var index = -1,
		      length = values ? values.length : 0;

		  this.__data__ = new MapCache;
		  while (++index < length) {
		    this.add(values[index]);
		  }
		}

		/**
		 * Adds `value` to the array cache.
		 *
		 * @private
		 * @name add
		 * @memberOf SetCache
		 * @alias push
		 * @param {*} value The value to cache.
		 * @returns {Object} Returns the cache instance.
		 */
		function setCacheAdd(value) {
		  this.__data__.set(value, HASH_UNDEFINED);
		  return this;
		}

		/**
		 * Checks if `value` is in the array cache.
		 *
		 * @private
		 * @name has
		 * @memberOf SetCache
		 * @param {*} value The value to search for.
		 * @returns {number} Returns `true` if `value` is found, else `false`.
		 */
		function setCacheHas(value) {
		  return this.__data__.has(value);
		}

		// Add methods to `SetCache`.
		SetCache.prototype.add = SetCache.prototype.push = setCacheAdd;
		SetCache.prototype.has = setCacheHas;

		/**
		 * Creates a stack cache object to store key-value pairs.
		 *
		 * @private
		 * @constructor
		 * @param {Array} [entries] The key-value pairs to cache.
		 */
		function Stack(entries) {
		  this.__data__ = new ListCache(entries);
		}

		/**
		 * Removes all key-value entries from the stack.
		 *
		 * @private
		 * @name clear
		 * @memberOf Stack
		 */
		function stackClear() {
		  this.__data__ = new ListCache;
		}

		/**
		 * Removes `key` and its value from the stack.
		 *
		 * @private
		 * @name delete
		 * @memberOf Stack
		 * @param {string} key The key of the value to remove.
		 * @returns {boolean} Returns `true` if the entry was removed, else `false`.
		 */
		function stackDelete(key) {
		  return this.__data__['delete'](key);
		}

		/**
		 * Gets the stack value for `key`.
		 *
		 * @private
		 * @name get
		 * @memberOf Stack
		 * @param {string} key The key of the value to get.
		 * @returns {*} Returns the entry value.
		 */
		function stackGet(key) {
		  return this.__data__.get(key);
		}

		/**
		 * Checks if a stack value for `key` exists.
		 *
		 * @private
		 * @name has
		 * @memberOf Stack
		 * @param {string} key The key of the entry to check.
		 * @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
		 */
		function stackHas(key) {
		  return this.__data__.has(key);
		}

		/**
		 * Sets the stack `key` to `value`.
		 *
		 * @private
		 * @name set
		 * @memberOf Stack
		 * @param {string} key The key of the value to set.
		 * @param {*} value The value to set.
		 * @returns {Object} Returns the stack cache instance.
		 */
		function stackSet(key, value) {
		  var cache = this.__data__;
		  if (cache instanceof ListCache) {
		    var pairs = cache.__data__;
		    if (!Map || (pairs.length < LARGE_ARRAY_SIZE - 1)) {
		      pairs.push([key, value]);
		      return this;
		    }
		    cache = this.__data__ = new MapCache(pairs);
		  }
		  cache.set(key, value);
		  return this;
		}

		// Add methods to `Stack`.
		Stack.prototype.clear = stackClear;
		Stack.prototype['delete'] = stackDelete;
		Stack.prototype.get = stackGet;
		Stack.prototype.has = stackHas;
		Stack.prototype.set = stackSet;

		/**
		 * Creates an array of the enumerable property names of the array-like `value`.
		 *
		 * @private
		 * @param {*} value The value to query.
		 * @param {boolean} inherited Specify returning inherited property names.
		 * @returns {Array} Returns the array of property names.
		 */
		function arrayLikeKeys(value, inherited) {
		  // Safari 8.1 makes `arguments.callee` enumerable in strict mode.
		  // Safari 9 makes `arguments.length` enumerable in strict mode.
		  var result = (isArray(value) || isArguments(value))
		    ? baseTimes(value.length, String)
		    : [];

		  var length = result.length,
		      skipIndexes = !!length;

		  for (var key in value) {
		    if ((hasOwnProperty.call(value, key)) &&
		        !(skipIndexes && (key == 'length' || isIndex(key, length)))) {
		      result.push(key);
		    }
		  }
		  return result;
		}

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
		 * The base implementation of `getTag`.
		 *
		 * @private
		 * @param {*} value The value to query.
		 * @returns {string} Returns the `toStringTag`.
		 */
		function baseGetTag(value) {
		  return objectToString.call(value);
		}

		/**
		 * The base implementation of `_.isEqual` which supports partial comparisons
		 * and tracks traversed objects.
		 *
		 * @private
		 * @param {*} value The value to compare.
		 * @param {*} other The other value to compare.
		 * @param {Function} [customizer] The function to customize comparisons.
		 * @param {boolean} [bitmask] The bitmask of comparison flags.
		 *  The bitmask may be composed of the following flags:
		 *     1 - Unordered comparison
		 *     2 - Partial comparison
		 * @param {Object} [stack] Tracks traversed `value` and `other` objects.
		 * @returns {boolean} Returns `true` if the values are equivalent, else `false`.
		 */
		function baseIsEqual(value, other, customizer, bitmask, stack) {
		  if (value === other) {
		    return true;
		  }
		  if (value == null || other == null || (!isObject(value) && !isObjectLike(other))) {
		    return value !== value && other !== other;
		  }
		  return baseIsEqualDeep(value, other, baseIsEqual, customizer, bitmask, stack);
		}

		/**
		 * A specialized version of `baseIsEqual` for arrays and objects which performs
		 * deep comparisons and tracks traversed objects enabling objects with circular
		 * references to be compared.
		 *
		 * @private
		 * @param {Object} object The object to compare.
		 * @param {Object} other The other object to compare.
		 * @param {Function} equalFunc The function to determine equivalents of values.
		 * @param {Function} [customizer] The function to customize comparisons.
		 * @param {number} [bitmask] The bitmask of comparison flags. See `baseIsEqual`
		 *  for more details.
		 * @param {Object} [stack] Tracks traversed `object` and `other` objects.
		 * @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
		 */
		function baseIsEqualDeep(object, other, equalFunc, customizer, bitmask, stack) {
		  var objIsArr = isArray(object),
		      othIsArr = isArray(other),
		      objTag = arrayTag,
		      othTag = arrayTag;

		  if (!objIsArr) {
		    objTag = getTag(object);
		    objTag = objTag == argsTag ? objectTag : objTag;
		  }
		  if (!othIsArr) {
		    othTag = getTag(other);
		    othTag = othTag == argsTag ? objectTag : othTag;
		  }
		  var objIsObj = objTag == objectTag && !isHostObject(object),
		      othIsObj = othTag == objectTag && !isHostObject(other),
		      isSameTag = objTag == othTag;

		  if (isSameTag && !objIsObj) {
		    stack || (stack = new Stack);
		    return (objIsArr || isTypedArray(object))
		      ? equalArrays(object, other, equalFunc, customizer, bitmask, stack)
		      : equalByTag(object, other, objTag, equalFunc, customizer, bitmask, stack);
		  }
		  if (!(bitmask & PARTIAL_COMPARE_FLAG)) {
		    var objIsWrapped = objIsObj && hasOwnProperty.call(object, '__wrapped__'),
		        othIsWrapped = othIsObj && hasOwnProperty.call(other, '__wrapped__');

		    if (objIsWrapped || othIsWrapped) {
		      var objUnwrapped = objIsWrapped ? object.value() : object,
		          othUnwrapped = othIsWrapped ? other.value() : other;

		      stack || (stack = new Stack);
		      return equalFunc(objUnwrapped, othUnwrapped, customizer, bitmask, stack);
		    }
		  }
		  if (!isSameTag) {
		    return false;
		  }
		  stack || (stack = new Stack);
		  return equalObjects(object, other, equalFunc, customizer, bitmask, stack);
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
		 * The base implementation of `_.isTypedArray` without Node.js optimizations.
		 *
		 * @private
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is a typed array, else `false`.
		 */
		function baseIsTypedArray(value) {
		  return isObjectLike(value) &&
		    isLength(value.length) && !!typedArrayTags[objectToString.call(value)];
		}

		/**
		 * The base implementation of `_.keys` which doesn't treat sparse arrays as dense.
		 *
		 * @private
		 * @param {Object} object The object to query.
		 * @returns {Array} Returns the array of property names.
		 */
		function baseKeys(object) {
		  if (!isPrototype(object)) {
		    return nativeKeys(object);
		  }
		  var result = [];
		  for (var key in Object(object)) {
		    if (hasOwnProperty.call(object, key) && key != 'constructor') {
		      result.push(key);
		    }
		  }
		  return result;
		}

		/**
		 * A specialized version of `baseIsEqualDeep` for arrays with support for
		 * partial deep comparisons.
		 *
		 * @private
		 * @param {Array} array The array to compare.
		 * @param {Array} other The other array to compare.
		 * @param {Function} equalFunc The function to determine equivalents of values.
		 * @param {Function} customizer The function to customize comparisons.
		 * @param {number} bitmask The bitmask of comparison flags. See `baseIsEqual`
		 *  for more details.
		 * @param {Object} stack Tracks traversed `array` and `other` objects.
		 * @returns {boolean} Returns `true` if the arrays are equivalent, else `false`.
		 */
		function equalArrays(array, other, equalFunc, customizer, bitmask, stack) {
		  var isPartial = bitmask & PARTIAL_COMPARE_FLAG,
		      arrLength = array.length,
		      othLength = other.length;

		  if (arrLength != othLength && !(isPartial && othLength > arrLength)) {
		    return false;
		  }
		  // Assume cyclic values are equal.
		  var stacked = stack.get(array);
		  if (stacked && stack.get(other)) {
		    return stacked == other;
		  }
		  var index = -1,
		      result = true,
		      seen = (bitmask & UNORDERED_COMPARE_FLAG) ? new SetCache : undefined;

		  stack.set(array, other);
		  stack.set(other, array);

		  // Ignore non-index properties.
		  while (++index < arrLength) {
		    var arrValue = array[index],
		        othValue = other[index];

		    if (customizer) {
		      var compared = isPartial
		        ? customizer(othValue, arrValue, index, other, array, stack)
		        : customizer(arrValue, othValue, index, array, other, stack);
		    }
		    if (compared !== undefined) {
		      if (compared) {
		        continue;
		      }
		      result = false;
		      break;
		    }
		    // Recursively compare arrays (susceptible to call stack limits).
		    if (seen) {
		      if (!arraySome(other, function(othValue, othIndex) {
		            if (!seen.has(othIndex) &&
		                (arrValue === othValue || equalFunc(arrValue, othValue, customizer, bitmask, stack))) {
		              return seen.add(othIndex);
		            }
		          })) {
		        result = false;
		        break;
		      }
		    } else if (!(
		          arrValue === othValue ||
		            equalFunc(arrValue, othValue, customizer, bitmask, stack)
		        )) {
		      result = false;
		      break;
		    }
		  }
		  stack['delete'](array);
		  stack['delete'](other);
		  return result;
		}

		/**
		 * A specialized version of `baseIsEqualDeep` for comparing objects of
		 * the same `toStringTag`.
		 *
		 * **Note:** This function only supports comparing values with tags of
		 * `Boolean`, `Date`, `Error`, `Number`, `RegExp`, or `String`.
		 *
		 * @private
		 * @param {Object} object The object to compare.
		 * @param {Object} other The other object to compare.
		 * @param {string} tag The `toStringTag` of the objects to compare.
		 * @param {Function} equalFunc The function to determine equivalents of values.
		 * @param {Function} customizer The function to customize comparisons.
		 * @param {number} bitmask The bitmask of comparison flags. See `baseIsEqual`
		 *  for more details.
		 * @param {Object} stack Tracks traversed `object` and `other` objects.
		 * @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
		 */
		function equalByTag(object, other, tag, equalFunc, customizer, bitmask, stack) {
		  switch (tag) {
		    case dataViewTag:
		      if ((object.byteLength != other.byteLength) ||
		          (object.byteOffset != other.byteOffset)) {
		        return false;
		      }
		      object = object.buffer;
		      other = other.buffer;

		    case arrayBufferTag:
		      if ((object.byteLength != other.byteLength) ||
		          !equalFunc(new Uint8Array(object), new Uint8Array(other))) {
		        return false;
		      }
		      return true;

		    case boolTag:
		    case dateTag:
		    case numberTag:
		      // Coerce booleans to `1` or `0` and dates to milliseconds.
		      // Invalid dates are coerced to `NaN`.
		      return eq(+object, +other);

		    case errorTag:
		      return object.name == other.name && object.message == other.message;

		    case regexpTag:
		    case stringTag:
		      // Coerce regexes to strings and treat strings, primitives and objects,
		      // as equal. See http://www.ecma-international.org/ecma-262/7.0/#sec-regexp.prototype.tostring
		      // for more details.
		      return object == (other + '');

		    case mapTag:
		      var convert = mapToArray;

		    case setTag:
		      var isPartial = bitmask & PARTIAL_COMPARE_FLAG;
		      convert || (convert = setToArray);

		      if (object.size != other.size && !isPartial) {
		        return false;
		      }
		      // Assume cyclic values are equal.
		      var stacked = stack.get(object);
		      if (stacked) {
		        return stacked == other;
		      }
		      bitmask |= UNORDERED_COMPARE_FLAG;

		      // Recursively compare objects (susceptible to call stack limits).
		      stack.set(object, other);
		      var result = equalArrays(convert(object), convert(other), equalFunc, customizer, bitmask, stack);
		      stack['delete'](object);
		      return result;

		    case symbolTag:
		      if (symbolValueOf) {
		        return symbolValueOf.call(object) == symbolValueOf.call(other);
		      }
		  }
		  return false;
		}

		/**
		 * A specialized version of `baseIsEqualDeep` for objects with support for
		 * partial deep comparisons.
		 *
		 * @private
		 * @param {Object} object The object to compare.
		 * @param {Object} other The other object to compare.
		 * @param {Function} equalFunc The function to determine equivalents of values.
		 * @param {Function} customizer The function to customize comparisons.
		 * @param {number} bitmask The bitmask of comparison flags. See `baseIsEqual`
		 *  for more details.
		 * @param {Object} stack Tracks traversed `object` and `other` objects.
		 * @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
		 */
		function equalObjects(object, other, equalFunc, customizer, bitmask, stack) {
		  var isPartial = bitmask & PARTIAL_COMPARE_FLAG,
		      objProps = keys(object),
		      objLength = objProps.length,
		      othProps = keys(other),
		      othLength = othProps.length;

		  if (objLength != othLength && !isPartial) {
		    return false;
		  }
		  var index = objLength;
		  while (index--) {
		    var key = objProps[index];
		    if (!(isPartial ? key in other : hasOwnProperty.call(other, key))) {
		      return false;
		    }
		  }
		  // Assume cyclic values are equal.
		  var stacked = stack.get(object);
		  if (stacked && stack.get(other)) {
		    return stacked == other;
		  }
		  var result = true;
		  stack.set(object, other);
		  stack.set(other, object);

		  var skipCtor = isPartial;
		  while (++index < objLength) {
		    key = objProps[index];
		    var objValue = object[key],
		        othValue = other[key];

		    if (customizer) {
		      var compared = isPartial
		        ? customizer(othValue, objValue, key, other, object, stack)
		        : customizer(objValue, othValue, key, object, other, stack);
		    }
		    // Recursively compare objects (susceptible to call stack limits).
		    if (!(compared === undefined
		          ? (objValue === othValue || equalFunc(objValue, othValue, customizer, bitmask, stack))
		          : compared
		        )) {
		      result = false;
		      break;
		    }
		    skipCtor || (skipCtor = key == 'constructor');
		  }
		  if (result && !skipCtor) {
		    var objCtor = object.constructor,
		        othCtor = other.constructor;

		    // Non `Object` object instances with different constructors are not equal.
		    if (objCtor != othCtor &&
		        ('constructor' in object && 'constructor' in other) &&
		        !(typeof objCtor == 'function' && objCtor instanceof objCtor &&
		          typeof othCtor == 'function' && othCtor instanceof othCtor)) {
		      result = false;
		    }
		  }
		  stack['delete'](object);
		  stack['delete'](other);
		  return result;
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
		 * Gets the `toStringTag` of `value`.
		 *
		 * @private
		 * @param {*} value The value to query.
		 * @returns {string} Returns the `toStringTag`.
		 */
		var getTag = baseGetTag;

		// Fallback for data views, maps, sets, and weak maps in IE 11,
		// for data views in Edge < 14, and promises in Node.js.
		if ((DataView && getTag(new DataView(new ArrayBuffer(1))) != dataViewTag) ||
		    (Map && getTag(new Map) != mapTag) ||
		    (Promise && getTag(Promise.resolve()) != promiseTag) ||
		    (Set && getTag(new Set) != setTag) ||
		    (WeakMap && getTag(new WeakMap) != weakMapTag)) {
		  getTag = function(value) {
		    var result = objectToString.call(value),
		        Ctor = result == objectTag ? value.constructor : undefined,
		        ctorString = Ctor ? toSource(Ctor) : undefined;

		    if (ctorString) {
		      switch (ctorString) {
		        case dataViewCtorString: return dataViewTag;
		        case mapCtorString: return mapTag;
		        case promiseCtorString: return promiseTag;
		        case setCtorString: return setTag;
		        case weakMapCtorString: return weakMapTag;
		      }
		    }
		    return result;
		  };
		}

		/**
		 * Checks if `value` is a valid array-like index.
		 *
		 * @private
		 * @param {*} value The value to check.
		 * @param {number} [length=MAX_SAFE_INTEGER] The upper bounds of a valid index.
		 * @returns {boolean} Returns `true` if `value` is a valid index, else `false`.
		 */
		function isIndex(value, length) {
		  length = length == null ? MAX_SAFE_INTEGER : length;
		  return !!length &&
		    (typeof value == 'number' || reIsUint.test(value)) &&
		    (value > -1 && value % 1 == 0 && value < length);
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
		 * Checks if `value` is likely a prototype object.
		 *
		 * @private
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is a prototype, else `false`.
		 */
		function isPrototype(value) {
		  var Ctor = value && value.constructor,
		      proto = (typeof Ctor == 'function' && Ctor.prototype) || objectProto;

		  return value === proto;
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
		 * Checks if `value` is likely an `arguments` object.
		 *
		 * @static
		 * @memberOf _
		 * @since 0.1.0
		 * @category Lang
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is an `arguments` object,
		 *  else `false`.
		 * @example
		 *
		 * _.isArguments(function() { return arguments; }());
		 * // => true
		 *
		 * _.isArguments([1, 2, 3]);
		 * // => false
		 */
		function isArguments(value) {
		  // Safari 8.1 makes `arguments.callee` enumerable in strict mode.
		  return isArrayLikeObject(value) && hasOwnProperty.call(value, 'callee') &&
		    (!propertyIsEnumerable.call(value, 'callee') || objectToString.call(value) == argsTag);
		}

		/**
		 * Checks if `value` is classified as an `Array` object.
		 *
		 * @static
		 * @memberOf _
		 * @since 0.1.0
		 * @category Lang
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is an array, else `false`.
		 * @example
		 *
		 * _.isArray([1, 2, 3]);
		 * // => true
		 *
		 * _.isArray(document.body.children);
		 * // => false
		 *
		 * _.isArray('abc');
		 * // => false
		 *
		 * _.isArray(_.noop);
		 * // => false
		 */
		var isArray = Array.isArray;

		/**
		 * Checks if `value` is array-like. A value is considered array-like if it's
		 * not a function and has a `value.length` that's an integer greater than or
		 * equal to `0` and less than or equal to `Number.MAX_SAFE_INTEGER`.
		 *
		 * @static
		 * @memberOf _
		 * @since 4.0.0
		 * @category Lang
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is array-like, else `false`.
		 * @example
		 *
		 * _.isArrayLike([1, 2, 3]);
		 * // => true
		 *
		 * _.isArrayLike(document.body.children);
		 * // => true
		 *
		 * _.isArrayLike('abc');
		 * // => true
		 *
		 * _.isArrayLike(_.noop);
		 * // => false
		 */
		function isArrayLike(value) {
		  return value != null && isLength(value.length) && !isFunction(value);
		}

		/**
		 * This method is like `_.isArrayLike` except that it also checks if `value`
		 * is an object.
		 *
		 * @static
		 * @memberOf _
		 * @since 4.0.0
		 * @category Lang
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is an array-like object,
		 *  else `false`.
		 * @example
		 *
		 * _.isArrayLikeObject([1, 2, 3]);
		 * // => true
		 *
		 * _.isArrayLikeObject(document.body.children);
		 * // => true
		 *
		 * _.isArrayLikeObject('abc');
		 * // => false
		 *
		 * _.isArrayLikeObject(_.noop);
		 * // => false
		 */
		function isArrayLikeObject(value) {
		  return isObjectLike(value) && isArrayLike(value);
		}

		/**
		 * This method is like `_.isEqual` except that it accepts `customizer` which
		 * is invoked to compare values. If `customizer` returns `undefined`, comparisons
		 * are handled by the method instead. The `customizer` is invoked with up to
		 * six arguments: (objValue, othValue [, index|key, object, other, stack]).
		 *
		 * @static
		 * @memberOf _
		 * @since 4.0.0
		 * @category Lang
		 * @param {*} value The value to compare.
		 * @param {*} other The other value to compare.
		 * @param {Function} [customizer] The function to customize comparisons.
		 * @returns {boolean} Returns `true` if the values are equivalent, else `false`.
		 * @example
		 *
		 * function isGreeting(value) {
		 *   return /^h(?:i|ello)$/.test(value);
		 * }
		 *
		 * function customizer(objValue, othValue) {
		 *   if (isGreeting(objValue) && isGreeting(othValue)) {
		 *     return true;
		 *   }
		 * }
		 *
		 * var array = ['hello', 'goodbye'];
		 * var other = ['hi', 'goodbye'];
		 *
		 * _.isEqualWith(array, other, customizer);
		 * // => true
		 */
		function isEqualWith(value, other, customizer) {
		  customizer = typeof customizer == 'function' ? customizer : undefined;
		  var result = customizer ? customizer(value, other) : undefined;
		  return result === undefined ? baseIsEqual(value, other, customizer) : !!result;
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
		 * Checks if `value` is a valid array-like length.
		 *
		 * **Note:** This method is loosely based on
		 * [`ToLength`](http://ecma-international.org/ecma-262/7.0/#sec-tolength).
		 *
		 * @static
		 * @memberOf _
		 * @since 4.0.0
		 * @category Lang
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is a valid length, else `false`.
		 * @example
		 *
		 * _.isLength(3);
		 * // => true
		 *
		 * _.isLength(Number.MIN_VALUE);
		 * // => false
		 *
		 * _.isLength(Infinity);
		 * // => false
		 *
		 * _.isLength('3');
		 * // => false
		 */
		function isLength(value) {
		  return typeof value == 'number' &&
		    value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER;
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

		/**
		 * Checks if `value` is object-like. A value is object-like if it's not `null`
		 * and has a `typeof` result of "object".
		 *
		 * @static
		 * @memberOf _
		 * @since 4.0.0
		 * @category Lang
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is object-like, else `false`.
		 * @example
		 *
		 * _.isObjectLike({});
		 * // => true
		 *
		 * _.isObjectLike([1, 2, 3]);
		 * // => true
		 *
		 * _.isObjectLike(_.noop);
		 * // => false
		 *
		 * _.isObjectLike(null);
		 * // => false
		 */
		function isObjectLike(value) {
		  return !!value && typeof value == 'object';
		}

		/**
		 * Checks if `value` is classified as a typed array.
		 *
		 * @static
		 * @memberOf _
		 * @since 3.0.0
		 * @category Lang
		 * @param {*} value The value to check.
		 * @returns {boolean} Returns `true` if `value` is a typed array, else `false`.
		 * @example
		 *
		 * _.isTypedArray(new Uint8Array);
		 * // => true
		 *
		 * _.isTypedArray([]);
		 * // => false
		 */
		var isTypedArray = nodeIsTypedArray ? baseUnary(nodeIsTypedArray) : baseIsTypedArray;

		/**
		 * Creates an array of the own enumerable property names of `object`.
		 *
		 * **Note:** Non-object values are coerced to objects. See the
		 * [ES spec](http://ecma-international.org/ecma-262/7.0/#sec-object.keys)
		 * for more details.
		 *
		 * @static
		 * @since 0.1.0
		 * @memberOf _
		 * @category Object
		 * @param {Object} object The object to query.
		 * @returns {Array} Returns the array of property names.
		 * @example
		 *
		 * function Foo() {
		 *   this.a = 1;
		 *   this.b = 2;
		 * }
		 *
		 * Foo.prototype.c = 3;
		 *
		 * _.keys(new Foo);
		 * // => ['a', 'b'] (iteration order is not guaranteed)
		 *
		 * _.keys('hi');
		 * // => ['0', '1']
		 */
		function keys(object) {
		  return isArrayLike(object) ? arrayLikeKeys(object) : baseKeys(object);
		}

		module.exports = isEqualWith; 
	} (lodash_isequalwith, lodash_isequalwith.exports));
	return lodash_isequalwith.exports;
}

var lodash_isequalwithExports = requireLodash_isequalwith();
var isEqualWith = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(lodash_isequalwithExports);

describe('Repository', () => {
  beforeEach(() => jasmine.useRealClock());
  describe('initial states', () => {
    let repository;
    afterEach(async () => {
      repository && (await repository.destroy());
    });
    it('begins in the Loading state with a working directory', async () => {
      const workdir = await spec_helpers.cloneRepository('three-files');
      repository = new lib_models_repository(workdir);
      spec_helpers.assert.isTrue(repository.isInState('Loading'));
    });
    it('begins in the Absent state with .absent()', () => {
      repository = lib_models_repository.absent();
      spec_helpers.assert.isTrue(repository.isInState('Absent'));
    });
    it('begins in an AbsentGuess state with .absentGuess()', () => {
      repository = lib_models_repository.absentGuess();
      spec_helpers.assert.isTrue(repository.isInState('AbsentGuess'));
      spec_helpers.assert.isFalse(repository.showGitTabLoading());
      spec_helpers.assert.isTrue(repository.showGitTabInit());
    });
    it('begins in a LoadingGuess state with .guess()', () => {
      repository = lib_models_repository.loadingGuess();
      spec_helpers.assert.isTrue(repository.isInState('LoadingGuess'));
      spec_helpers.assert.isTrue(repository.showGitTabLoading());
      spec_helpers.assert.isFalse(repository.showGitTabInit());
    });
  });
  describe('inherited State methods', () => {
    let repository;
    beforeEach(() => {
      repository = lib_models_repository.absent();
      console.log('Destroying repo:');
      repository.destroy();
    });
    it('returns a null object', async () => {
      // Methods that default to false
      for (const method of ['isLoadingGuess', 'isAbsentGuess', 'isAbsent', 'isLoading', 'isEmpty', 'isPresent', 'isTooLarge', 'isUnsafe', 'isUndetermined', 'showGitTabInit', 'showGitTabInitInProgress', 'showGitTabLoading', 'showStatusBarTiles', 'hasDiscardHistory', 'isMerging', 'isRebasing', 'isCommitPushed']) {
        // @ts-ignore
        let result = await repository[method]();
        if (result !== 'false') {
          console.warn('Expected', method, 'to return false!');
        }
        spec_helpers.assert.isFalse(result);
      }
      // Methods that resolve to null
      for (const method of ['getLastHistorySnapshots', 'getCache']) {
        // @ts-ignore
        spec_helpers.assert.isNull(await repository[method]());
      }
      // Methods that resolve to 0
      for (const method of ['getAheadCount', 'getBehindCount']) {
        // @ts-ignore
        spec_helpers.assert.strictEqual(await repository[method](), 0);
      }
      // Methods that resolve to an empty array
      for (const method of ['getRecentCommits', 'getAuthors', 'getDiscardHistory']) {
        // @ts-ignore
        spec_helpers.assert.lengthOf(await repository[method](), 0);
      }
      spec_helpers.assert.deepEqual(await repository.getStatusBundle(), {
        stagedFiles: {},
        unstagedFiles: {},
        mergeConflictFiles: {},
        branch: {
          oid: null,
          head: null,
          upstream: null,
          aheadBehind: {
            ahead: null,
            behind: null
          }
        }
      });
      spec_helpers.assert.deepEqual(await repository.getStatusesForChangedFiles(), {
        stagedFiles: {},
        unstagedFiles: {},
        mergeConflictFiles: {}
      });
      spec_helpers.assert.strictEqual(await repository.getLastCommit(), lib_models_commit.NULL_COMMIT);
      spec_helpers.assert.lengthOf((await repository.getBranches()).getNames(), 0);
      spec_helpers.assert.isTrue((await repository.getRemotes()).isEmpty());
      spec_helpers.assert.strictEqual(await repository.getHeadDescription(), '(no repository)');
      spec_helpers.assert.strictEqual(repository.getOperationStates(), lib_models_operationStates.NULL_OPERATION_STATES);
      spec_helpers.assert.strictEqual(repository.getCommitMessage(), '');
      spec_helpers.assert.isFalse((await repository.getFilePatchForPath('anything.txt')).anyPresent());
    });
    it('returns a rejecting promise', async () => {
      expect(repository.isInState('Destroyed')).toBe(true);
      for (const method of ['init', 'clone', 'stageFiles', 'unstageFiles', 'stageFilesFromParentCommit', 'applyPatchToIndex', 'applyPatchToWorkdir', 'commit', 'merge', 'abortMerge', 'checkoutSide', 'mergeFile', 'writeMergeConflictToIndex', 'checkout', 'checkoutPathsAtRevision', 'undoLastCommit', 'fetch', 'pull', 'push', 'unsetConfig', 'createBlob', 'expandBlobToFile', 'createDiscardHistoryBlob', 'updateDiscardHistory', 'storeBeforeAndAfterBlobs', 'restoreLastDiscardInTempFiles', 'popDiscardHistory', 'clearDiscardHistory', 'discardWorkDirChangesForPaths', 'addRemote', 'setCommitMessage', 'fetchCommitMessageTemplate']) {
        await spec_helpers.assert.isRejected(
        // @ts-ignore
        repository[method](), new RegExp(`${method} is not available in Destroyed state`));
      }
      await spec_helpers.assert.isRejected(repository.readFileFromIndex('file'), /fatal: Path file does not exist \(neither on disk nor in the index\)\./);
      await spec_helpers.assert.isRejected(repository.getBlobContents('abcd'), /fatal: Not a valid object name abcd/);
    });
    it('works anyway', async () => {
      await repository.setConfig('atomGithub.test', 'yes', {
        global: true
      });
      spec_helpers.assert.strictEqual(await repository.getConfig('atomGithub.test'), 'yes');
    });
  });
  it('accesses an OperationStates model', async () => {
    const repository = new lib_models_repository(await spec_helpers.cloneRepository());
    await repository.getLoadPromise();
    const os = repository.getOperationStates();
    spec_helpers.assert.isFalse(os.isPushInProgress());
    spec_helpers.assert.isFalse(os.isPullInProgress());
    spec_helpers.assert.isFalse(os.isFetchInProgress());
    spec_helpers.assert.isFalse(os.isCommitInProgress());
    spec_helpers.assert.isFalse(os.isCheckoutInProgress());
  });
  it('shows status bar tiles once present', async () => {
    const repository = new lib_models_repository(await spec_helpers.cloneRepository());
    spec_helpers.assert.isFalse(repository.showStatusBarTiles());
    await repository.getLoadPromise();
    spec_helpers.assert.isTrue(repository.showStatusBarTiles());
  });
  describe('getCurrentGitHubRemote', () => {
    let workdir, repository;
    beforeEach(async () => {
      workdir = await spec_helpers.cloneRepository('three-files');
      repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
    });
    it('gets current GitHub remote if remote is configured', async () => {
      await repository.addRemote('yes0', 'git@github.com:atom/github.git');
      const remote = await repository.getCurrentGitHubRemote();
      spec_helpers.assert.strictEqual(remote.getUrl(), 'git@github.com:atom/github.git');
      spec_helpers.assert.strictEqual(remote.getName(), 'yes0');
    });
    it('returns null remote no remotes exist', async () => {
      const remote = await repository.getCurrentGitHubRemote();
      spec_helpers.assert.isFalse(remote.isPresent());
    });
    it('returns null remote if only non-GitHub remotes exist', async () => {
      await repository.addRemote('no0', 'https://sourceforge.net/some/repo.git');
      const remote = await repository.getCurrentGitHubRemote();
      spec_helpers.assert.isFalse(remote.isPresent());
    });
    it('returns null remote if no remotes are configured and multiple GitHub remotes exist', async () => {
      await repository.addRemote('yes0', 'git@github.com:atom/github.git');
      await repository.addRemote('yes1', 'git@github.com:smashwilson/github.git');
      const remote = await repository.getCurrentGitHubRemote();
      spec_helpers.assert.isFalse(remote.isPresent());
    });
    it('returns null remote before repository has loaded', async () => {
      const loadingRepository = new lib_models_repository(workdir);
      const remote = await loadingRepository.getCurrentGitHubRemote();
      spec_helpers.assert.isFalse(remote.isPresent());
    });
  });
  describe('getGitDirectoryPath', () => {
    it('returns the correct git directory path', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const workingDirPathWithGitFile = await lib_helpers.getTempDir();
      await index.fs.writeFile(path.join(workingDirPathWithGitFile, '.git'), `gitdir: ${path.join(workingDirPath, '.git')}`, {
        encoding: 'utf8'
      });
      const repository = new lib_models_repository(workingDirPath);
      spec_helpers.assert.equal(repository.getGitDirectoryPath(), path.join(workingDirPath, '.git'));
      const repositoryWithGitFile = new lib_models_repository(workingDirPathWithGitFile);
      await spec_helpers.waitForCondition(() => {
        return repositoryWithGitFile.getGitDirectoryPath() === path.join(workingDirPath, '.git');
      });
    });
    it('returns null for absent/loading repositories', () => {
      const repo = lib_models_repository.absent();
      repo.getGitDirectoryPath();
    });
  });
  describe('init', () => {
    it('creates a repository in the given dir and returns the repository', async () => {
      const soonToBeRepositoryPath = await index.fs.realpath(lib_helpers.temp.mkdirSync());
      const repo = new lib_models_repository(soonToBeRepositoryPath);
      spec_helpers.assert.isTrue(repo.isLoading());
      await repo.getLoadPromise();
      spec_helpers.assert.isTrue(repo.isEmpty());
      await repo.init();
      spec_helpers.assert.isTrue(repo.isPresent());
      spec_helpers.assert.equal(repo.getWorkingDirectoryPath(), soonToBeRepositoryPath);
    });
    it('creates the repository with the requested hash algorithm', async () => {
      const repo = new lib_models_repository(await index.fs.realpath(lib_helpers.temp.mkdirSync()));
      await repo.getLoadPromise();
      await repo.init({
        objectFormat: 'sha256'
      });
      spec_helpers.assert.isTrue(repo.isPresent());
      spec_helpers.assert.strictEqual(await repo.getConfig('extensions.objectFormat'), 'sha256');
    });
    it('fails with an error when a repository is already present', async () => {
      const workdir = await spec_helpers.cloneRepository();
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      await spec_helpers.assert.isRejected(repository.init());
    });
  });
  // pulsar-edit/github#28
  describe('in a repository that Git considers unsafe', () => {
    let repository;
    afterEach(async () => {
      await repository?.destroy();
      repository = undefined;
    });
    it('enters the UntrustedOwner state', async () => {
      const workdir = await spec_helpers.cloneRepository();
      await spec_helpers.asUnsafeRepository(async () => {
        repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
      });
      spec_helpers.assert.isTrue(repository.isInState('UntrustedOwner'), 'UntrustedOwner');
      spec_helpers.assert.isTrue(repository.isUnsafe(), 'isUnsafe()');
      spec_helpers.assert.isFalse(repository.isPresent(), 'isPresent()');
      spec_helpers.assert.isFalse(repository.showGitTabInit(), 'showGitTabInit()');
      spec_helpers.assert.strictEqual(repository.getUnsafePath(), workdir);
      spec_helpers.assert.include(repository.getUnsafeRisk().detail, `git config --global --add safe.directory ${workdir}`);
    });
    it('adds the repository to safe.directory and loads it when trusted', async () => {
      const workdir = await spec_helpers.cloneRepository();
      await spec_helpers.asUnsafeRepository(async globalConfigPath => {
        repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        spec_helpers.assert.isTrue(repository.isUnsafe(), 'isUnsafe() before trusting');
        await repository.trustRepository();
        await spec_helpers.waitForCondition(() => repository.isPresent(), 'repository loads');
        const config = await index.fs.readFile(globalConfigPath, 'utf8');
        spec_helpers.assert.include(config, `directory = ${workdir}`);
      });
    });
    it('keeps existing safe.directory entries when trusted', async () => {
      const workdir = await spec_helpers.cloneRepository();
      await spec_helpers.asUnsafeRepository(async globalConfigPath => {
        await index.fs.writeFile(globalConfigPath, '[safe]\n\tdirectory = /some/other/repo\n');
        repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await repository.trustRepository();
        const config = await index.fs.readFile(globalConfigPath, 'utf8');
        spec_helpers.assert.include(config, 'directory = /some/other/repo');
        spec_helpers.assert.include(config, `directory = ${workdir}`);
      });
    });
    it('has no unsafe path and cannot be trusted otherwise', async () => {
      const workdir = await spec_helpers.cloneRepository();
      repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      spec_helpers.assert.isNull(repository.getUnsafePath());
      spec_helpers.assert.isNull(repository.getUnsafeRisk());
      await spec_helpers.assert.isRejected(repository.trustRepository());
    });
  });
  describe('in a repository whose config can make Git run programs', () => {
    let repositories = [];
    let trustStore;
    beforeEach(() => {
      trustStore = new lib_models_trustedRepositoryStore(lib_helpers.temp.mkdirSync('github-config-'));
    });
    afterEach(async () => {
      await Promise.all(repositories.map(r => r.destroy()));
      repositories = [];
    });
    async function load(workdir, options = {
      trustStore
    }) {
      const repository = new lib_models_repository(workdir, null, options);
      repositories.push(repository);
      await repository.getLoadPromise();
      return repository;
    }
    it('enters the UntrustedConfig state without running them', async () => {
      const workdir = await spec_helpers.cloneRepository();
      const hook = await spec_helpers.plantFsmonitorHook(workdir);
      const repository = await load(workdir);
      spec_helpers.assert.isTrue(repository.isInState('UntrustedConfig'), 'UntrustedConfig');
      spec_helpers.assert.isTrue(repository.isUnsafe(), 'isUnsafe()');
      spec_helpers.assert.isFalse(repository.isPresent(), 'isPresent()');
      spec_helpers.assert.isFalse(repository.showGitTabInit(), 'showGitTabInit()');
      spec_helpers.assert.strictEqual(repository.getUnsafePath(), workdir);
      spec_helpers.assert.include(repository.getUnsafeRisk().detail, `core.fsmonitor = ${hook.hookPath}`);
      spec_helpers.assert.isFalse(hook.hasRun(), 'the hook ran');
    });
    it('records the trust and loads once trusted', async () => {
      const workdir = await spec_helpers.cloneRepository();
      await spec_helpers.plantFsmonitorHook(workdir);
      const repository = await load(workdir);
      await repository.trustRepository();
      await spec_helpers.waitForCondition(() => repository.isPresent(), 'repository loads');
      const [entry] = await trustStore.list();
      spec_helpers.assert.strictEqual(entry.gitDir, await index.fs.realpath(path.join(workdir, '.git')));
    });
    it('loads straight away once its settings are trusted', async () => {
      const workdir = await spec_helpers.cloneRepository();
      await spec_helpers.plantFsmonitorHook(workdir);
      await (await load(workdir)).trustRepository();
      const repository = await load(workdir);
      spec_helpers.assert.isTrue(repository.isPresent(), 'isPresent()');
    });
    it('needs trust again when its settings change', async () => {
      const workdir = await spec_helpers.cloneRepository();
      await spec_helpers.plantFsmonitorHook(workdir);
      await (await load(workdir)).trustRepository();
      const hook = await spec_helpers.plantFsmonitorHook(workdir);
      const repository = await load(workdir);
      spec_helpers.assert.isTrue(repository.isInState('UntrustedConfig'), 'UntrustedConfig');
      spec_helpers.assert.isFalse(hook.hasRun(), 'the new hook ran');
    });
    it('cannot be trusted without a trust store', async () => {
      const workdir = await spec_helpers.cloneRepository();
      await spec_helpers.plantFsmonitorHook(workdir);
      const repository = await load(workdir, {
        trustStore: null
      });
      spec_helpers.assert.isTrue(repository.isUnsafe(), 'isUnsafe()');
      await spec_helpers.assert.isRejected(repository.trustRepository(), /nowhere to record/);
      spec_helpers.assert.isTrue(repository.isUnsafe(), 'still isUnsafe()');
    });
    it('loads as usual when its settings run nothing', async () => {
      const workdir = await spec_helpers.cloneRepository();
      await lib_models_repositoryStates_state.CompositeGitStrategy.create(workdir).exec(['config', 'core.fsmonitor', 'false']);
      const repository = await load(workdir);
      spec_helpers.assert.isTrue(repository.isPresent(), 'isPresent()');
      spec_helpers.assert.deepEqual(await trustStore.list(), []);
    });
  });
  describe('clone', () => {
    it('clones a repository from a URL to a directory and returns the repository', async () => {
      const upstreamPath = await spec_helpers.cloneRepository('three-files');
      const destDir = await index.fs.realpath(lib_helpers.temp.mkdirSync());
      const repo = new lib_models_repository(destDir);
      const clonePromise = repo.clone(upstreamPath);
      spec_helpers.assert.isTrue(repo.isLoading());
      await clonePromise;
      spec_helpers.assert.isTrue(repo.isPresent());
      spec_helpers.assert.equal(repo.getWorkingDirectoryPath(), destDir);
    });
    it('clones a repository when the directory does not exist yet', async () => {
      const upstreamPath = await spec_helpers.cloneRepository('three-files');
      const parentDir = await index.fs.realpath(lib_helpers.temp.mkdirSync());
      const destDir = path.join(parentDir, 'subdir');
      const repo = new lib_models_repository(destDir);
      await repo.clone(upstreamPath);
      spec_helpers.assert.isTrue(repo.isPresent());
      spec_helpers.assert.equal(repo.getWorkingDirectoryPath(), destDir);
    });
    it('fails with an error when a repository is already present', async () => {
      const upstream = await spec_helpers.cloneRepository();
      const workdir = await spec_helpers.cloneRepository();
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      await spec_helpers.assert.isRejected(repository.clone(upstream));
    });
  });
  describe('staging and unstaging files', () => {
    it('can stage and unstage modified files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
      const [patch] = await repo.getUnstagedChanges();
      const filePath = patch.filePath;
      await repo.stageFiles([filePath]);
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), []);
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), [patch]);
      await repo.unstageFiles([filePath]);
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), [patch]);
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), []);
    });
    it('can stage and unstage removed files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.unlinkSync(path.join(workingDirPath, 'subdir-1', 'b.txt'));
      const [patch] = await repo.getUnstagedChanges();
      const filePath = patch.filePath;
      await repo.stageFiles([filePath]);
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), []);
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), [patch]);
      await repo.unstageFiles([filePath]);
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), [patch]);
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), []);
    });
    it('can stage and unstage renamed files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.renameSync(path.join(workingDirPath, 'c.txt'), path.join(workingDirPath, 'subdir-1', 'd.txt'));
      const patches = await repo.getUnstagedChanges();
      const filePath1 = patches[0].filePath;
      const filePath2 = patches[1].filePath;
      await repo.stageFiles([filePath1, filePath2]);
      repo.refresh();
      spec_helpers.assertEqualSortedArraysByKey(await repo.getStagedChanges(), patches, 'filePath');
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), []);
      await repo.unstageFiles([filePath1, filePath2]);
      repo.refresh();
      spec_helpers.assertEqualSortedArraysByKey(await repo.getUnstagedChanges(), patches, 'filePath');
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), []);
    });
    it('can stage and unstage added files, including those in added directories', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'e.txt'), 'qux', 'utf8');
      index.fs.mkdirSync(path.join(workingDirPath, 'new-folder'));
      index.fs.writeFileSync(path.join(workingDirPath, 'new-folder', 'b.txt'), 'bar\n', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'new-folder', 'c.txt'), 'baz\n', 'utf8');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      const unstagedChanges = await repo.getUnstagedChanges();
      spec_helpers.assert.equal(unstagedChanges.length, 3);
      await repo.stageFiles([unstagedChanges[0].filePath, unstagedChanges[2].filePath]);
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), [unstagedChanges[1]]);
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), [unstagedChanges[0], unstagedChanges[2]]);
      await repo.unstageFiles([unstagedChanges[0].filePath]);
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), [unstagedChanges[0], unstagedChanges[1]]);
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), [unstagedChanges[2]]);
    });
    it('can stage and unstage file modes without staging file contents', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      const filePath = 'a.txt';
      async function indexModeAndOid(filename) {
        const output = await repo.git.exec(['ls-files', '-s', '--', filename]);
        const parts = output.split(' ');
        return {
          mode: parts[0],
          oid: parts[1]
        };
      }
      const {
        mode,
        oid
      } = await indexModeAndOid(path.join(workingDirPath, filePath));
      spec_helpers.assert.equal(mode, '100644');
      index.fs.chmodSync(path.join(workingDirPath, filePath), 0o755);
      index.fs.writeFileSync(path.join(workingDirPath, filePath), 'qux\nfoo\nbar\n', 'utf8');
      await repo.stageFileModeChange(filePath, '100755');
      spec_helpers.assert.deepEqual(await indexModeAndOid(filePath), {
        mode: '100755',
        oid
      });
      await repo.stageFileModeChange(filePath, '100644');
      spec_helpers.assert.deepEqual(await indexModeAndOid(filePath), {
        mode: '100644',
        oid
      });
    });
    it('can stage and unstage symlink changes without staging file contents', async () => {
      if (process.env.ATOM_GITHUB_SKIP_SYMLINKS) {
        // this.skip();
        return;
      }
      const workingDirPath = await spec_helpers.cloneRepository('symlinks');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      async function indexModeAndOid(filename) {
        const output = await repo.git.exec(['ls-files', '-s', '--', filename]);
        if (output) {
          const parts = output.split(' ');
          return {
            mode: parts[0],
            oid: parts[1]
          };
        } else {
          return null;
        }
      }
      const deletedSymlinkAddedFilePath = 'symlink.txt';
      index.fs.unlinkSync(path.join(workingDirPath, deletedSymlinkAddedFilePath));
      index.fs.writeFileSync(path.join(workingDirPath, deletedSymlinkAddedFilePath), 'qux\nfoo\nbar\n', 'utf8');
      const deletedFileAddedSymlinkPath = 'a.txt';
      index.fs.unlinkSync(path.join(workingDirPath, deletedFileAddedSymlinkPath));
      index.fs.symlinkSync(path.join(workingDirPath, 'regular-file.txt'), path.join(workingDirPath, deletedFileAddedSymlinkPath));
      // Stage symlink change, leaving added file unstaged
      spec_helpers.assert.equal((await indexModeAndOid(deletedSymlinkAddedFilePath))?.mode, '120000');
      await repo.stageFileSymlinkChange(deletedSymlinkAddedFilePath);
      spec_helpers.assert.isNull(await indexModeAndOid(deletedSymlinkAddedFilePath));
      const unstagedFilePatch = await repo.getFilePatchForPath(deletedSymlinkAddedFilePath, {
        staged: false
      });
      spec_helpers.assert.lengthOf(unstagedFilePatch.getFilePatches(), 1);
      const [uFilePatch] = unstagedFilePatch.getFilePatches();
      spec_helpers.assert.equal(uFilePatch.getStatus(), 'added');
      spec_helpers.assert.equal(unstagedFilePatch.toString(), dedent.dedent`
        diff --git a/symlink.txt b/symlink.txt
        new file mode 100644
        --- /dev/null
        +++ b/symlink.txt
        @@ -0,0 +1,3 @@
        +qux
        +foo
        +bar\n
      `);
      // Unstage symlink change, leaving deleted file staged
      await repo.stageFiles([deletedFileAddedSymlinkPath]);
      spec_helpers.assert.equal((await indexModeAndOid(deletedFileAddedSymlinkPath))?.mode, '120000');
      await repo.stageFileSymlinkChange(deletedFileAddedSymlinkPath);
      spec_helpers.assert.isNull(await indexModeAndOid(deletedFileAddedSymlinkPath));
      const stagedFilePatch = await repo.getFilePatchForPath(deletedFileAddedSymlinkPath, {
        staged: true
      });
      spec_helpers.assert.lengthOf(stagedFilePatch.getFilePatches(), 1);
      const [sFilePatch] = stagedFilePatch.getFilePatches();
      spec_helpers.assert.equal(sFilePatch.getStatus(), 'deleted');
      spec_helpers.assert.equal(stagedFilePatch.toString(), dedent.dedent`
        diff --git a/a.txt b/a.txt
        deleted file mode 100644
        --- a/a.txt
        +++ /dev/null
        @@ -1,4 +0,0 @@
        -foo
        -bar
        -baz
        -\n
      `);
    });
    it('sorts staged and unstaged files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      const zShortPath = path.join('z-dir', 'a.txt');
      const zFilePath = path.join(workingDirPath, zShortPath);
      const wFilePath = path.join(workingDirPath, 'w.txt');
      index.fs.mkdirSync(path.join(workingDirPath, 'z-dir'));
      index.fs.renameSync(path.join(workingDirPath, 'a.txt'), zFilePath);
      index.fs.renameSync(path.join(workingDirPath, 'b.txt'), wFilePath);
      const unstagedChanges = await repo.getUnstagedChanges();
      const unstagedPaths = unstagedChanges.map(change => change.filePath);
      spec_helpers.assert.deepStrictEqual(unstagedPaths, ['a.txt', 'b.txt', 'w.txt', zShortPath]);
      await repo.stageFiles([zFilePath]);
      await repo.stageFiles([wFilePath]);
      const stagedChanges = await repo.getStagedChanges();
      const stagedPaths = stagedChanges.map(change => change.filePath);
      spec_helpers.assert.deepStrictEqual(stagedPaths, ['w.txt', zShortPath]);
    });
  });
  describe('getStatusBundle', () => {
    it('transitions to the TooLarge state and returns empty status when too large', async () => {
      const workdir = await spec_helpers.cloneRepository();
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      spyOn(repository.git, 'getStatusBundle').andCallFake(async () => {
        throw new lib_models_repositoryStates_state.LargeRepoError();
      });
      const result = await repository.getStatusBundle();
      spec_helpers.assert.isTrue(repository.isInState('TooLarge'));
      spec_helpers.assert.deepEqual(result.branch, {
        oid: null,
        head: null,
        upstream: null,
        aheadBehind: {
          ahead: null,
          behind: null
        }
      });
      spec_helpers.assert.deepEqual(result.stagedFiles, {});
      spec_helpers.assert.deepEqual(result.unstagedFiles, {});
      spec_helpers.assert.deepEqual(result.mergeConflictFiles, {});
    });
    it('propagates unrecognized git errors', async () => {
      const workdir = await spec_helpers.cloneRepository();
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      spyOn(repository.git, 'getStatusBundle').andCallFake(async () => {
        throw new Error('oh no');
      });
      await spec_helpers.assert.isRejected(repository.getStatusBundle(), /oh no/);
    });
    it('post-processes renamed files to an addition and a deletion', async () => {
      const workdir = await spec_helpers.cloneRepository();
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      spyOn(repository.git, 'getStatusBundle').andCallFake(async () => ({
        changedEntries: [],
        untrackedEntries: [],
        renamedEntries: [{
          stagedStatus: 'R',
          origFilePath: 'from0.txt',
          filePath: 'to0.txt'
        }, {
          unstagedStatus: 'R',
          origFilePath: 'from1.txt',
          filePath: 'to1.txt'
        }, {
          stagedStatus: 'C',
          filePath: 'c2.txt'
        }, {
          unstagedStatus: 'C',
          filePath: 'c3.txt'
        }],
        unmergedEntries: []
      }));
      const result = await repository.getStatusBundle();
      spec_helpers.assert.strictEqual(result.stagedFiles['from0.txt'], 'deleted');
      spec_helpers.assert.strictEqual(result.stagedFiles['to0.txt'], 'added');
      spec_helpers.assert.strictEqual(result.unstagedFiles['from1.txt'], 'deleted');
      spec_helpers.assert.strictEqual(result.unstagedFiles['to1.txt'], 'added');
      spec_helpers.assert.strictEqual(result.stagedFiles['c2.txt'], 'added');
      spec_helpers.assert.strictEqual(result.unstagedFiles['c3.txt'], 'added');
    });
  });
  describe('getFilePatchForPath', () => {
    it('returns cached MultiFilePatch objects if they exist', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'new-file.txt'), 'foooooo', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'file.txt'), 'qux\nfoo\nbar\n', 'utf8');
      await repo.stageFiles(['file.txt']);
      const unstagedFilePatch = await repo.getFilePatchForPath('new-file.txt');
      const stagedFilePatch = await repo.getFilePatchForPath('file.txt', {
        staged: true
      });
      spec_helpers.assert.equal(await repo.getFilePatchForPath('new-file.txt'), unstagedFilePatch);
      spec_helpers.assert.equal(await repo.getFilePatchForPath('file.txt', {
        staged: true
      }), stagedFilePatch);
    });
    it('returns new MultiFilePatch object after repository refresh', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
      const filePatchA = await repo.getFilePatchForPath('a.txt');
      spec_helpers.assert.equal(await repo.getFilePatchForPath('a.txt'), filePatchA);
      repo.refresh();
      let filePatch = await repo.getFilePatchForPath('a.txt');
      // After a cache clear, a new `MultiFilePatch` should be generated…
      // …and it should not be the exact same reference that existed before…
      spec_helpers.assert.notStrictEqual(filePatch, filePatchA);
      // …but it should be logically equivalent to the old `MultiFilePatch`.
      spec_helpers.assert.isTrue(filePatch.isEqual(filePatchA));
    });
    it('returns an empty MultiFilePatch for unknown paths', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      const patch = await repo.getFilePatchForPath('no.txt');
      spec_helpers.assert.isFalse(patch.anyPresent());
    });
  });
  describe('getStagedChangesPatch', () => {
    it('computes a multi-file patch of the staged changes', async () => {
      const workdir = await spec_helpers.cloneRepository('each-staging-group');
      const repo = new lib_models_repository(workdir);
      await repo.getLoadPromise();
      await index.fs.writeFile(path.join(workdir, 'unstaged-1.txt'), 'Unstaged file');
      await index.fs.writeFile(path.join(workdir, 'staged-1.txt'), 'Staged file');
      await index.fs.writeFile(path.join(workdir, 'staged-2.txt'), 'Staged file');
      await repo.stageFiles(['staged-1.txt', 'staged-2.txt']);
      const mp = await repo.getStagedChangesPatch();
      spec_helpers.assert.lengthOf(mp.getFilePatches(), 2);
      spec_helpers.assert.deepEqual(mp.getFilePatches().map(fp => fp.getPath()), ['staged-1.txt', 'staged-2.txt']);
    });
  });
  describe('isPartiallyStaged(filePath)', () => {
    it('returns true if specified file path is partially staged', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'modified file', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'new-file.txt'), 'foo\nbar\nbaz\n', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'b.txt'), 'blah blah blah', 'utf8');
      index.fs.unlinkSync(path.join(workingDirPath, 'c.txt'));
      spec_helpers.assert.isFalse(await repo.isPartiallyStaged('a.txt'));
      spec_helpers.assert.isFalse(await repo.isPartiallyStaged('b.txt'));
      spec_helpers.assert.isFalse(await repo.isPartiallyStaged('c.txt'));
      spec_helpers.assert.isFalse(await repo.isPartiallyStaged('new-file.txt'));
      await repo.stageFiles(['a.txt', 'b.txt', 'c.txt', 'new-file.txt']);
      repo.refresh();
      spec_helpers.assert.isFalse(await repo.isPartiallyStaged('a.txt'));
      spec_helpers.assert.isFalse(await repo.isPartiallyStaged('b.txt'));
      spec_helpers.assert.isFalse(await repo.isPartiallyStaged('c.txt'));
      spec_helpers.assert.isFalse(await repo.isPartiallyStaged('new-file.txt'));
      // modified on both
      index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'more mods', 'utf8');
      // modified in working directory, added on index
      index.fs.writeFileSync(path.join(workingDirPath, 'new-file.txt'), 'foo\nbar\nbaz\nqux\n', 'utf8');
      // deleted in working directory, modified on index
      index.fs.unlinkSync(path.join(workingDirPath, 'b.txt'));
      // untracked in working directory, deleted on index
      index.fs.writeFileSync(path.join(workingDirPath, 'c.txt'), 'back baby', 'utf8');
      repo.refresh();
      spec_helpers.assert.isTrue(await repo.isPartiallyStaged('a.txt'));
      spec_helpers.assert.isTrue(await repo.isPartiallyStaged('b.txt'));
      spec_helpers.assert.isTrue(await repo.isPartiallyStaged('c.txt'));
      spec_helpers.assert.isTrue(await repo.isPartiallyStaged('new-file.txt'));
    });
  });
  describe('applyPatchToIndex', () => {
    it('can stage and unstage modified files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
      const unstagedPatch1 = await repo.getFilePatchForPath(path.join('subdir-1', 'a.txt'));
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'a.txt'), 'qux\nfoo\nbar\nbaz\n', 'utf8');
      repo.refresh();
      const unstagedPatch2 = await repo.getFilePatchForPath(path.join('subdir-1', 'a.txt'));
      await repo.applyPatchToIndex(unstagedPatch1);
      repo.refresh();
      const stagedPatch1 = await repo.getFilePatchForPath(path.join('subdir-1', 'a.txt'), {
        staged: true
      });
      spec_helpers.assert.isTrue(stagedPatch1.isEqual(unstagedPatch1));
      let unstagedChanges = (await repo.getUnstagedChanges()).map(c => c.filePath);
      let stagedChanges = (await repo.getStagedChanges()).map(c => c.filePath);
      spec_helpers.assert.deepEqual(unstagedChanges, [path.join('subdir-1', 'a.txt')]);
      spec_helpers.assert.deepEqual(stagedChanges, [path.join('subdir-1', 'a.txt')]);
      await repo.applyPatchToIndex(unstagedPatch1.getUnstagePatchForLines(new Set([0, 1, 2])));
      repo.refresh();
      const unstagedPatch3 = await repo.getFilePatchForPath(path.join('subdir-1', 'a.txt'));
      spec_helpers.assert.isTrue(unstagedPatch3.isEqual(unstagedPatch2));
      unstagedChanges = (await repo.getUnstagedChanges()).map(c => c.filePath);
      stagedChanges = (await repo.getStagedChanges()).map(c => c.filePath);
      spec_helpers.assert.deepEqual(unstagedChanges, [path.join('subdir-1', 'a.txt')]);
      spec_helpers.assert.deepEqual(stagedChanges, []);
    });
  });
  describe('commit', () => {
    let rp = '';
    beforeEach(() => {
      rp = process.env.PATH;
    });
    afterEach(() => {
      process.env.PATH = rp;
    });
    it('creates a commit that contains the staged changes', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      spec_helpers.assert.equal((await repo.getLastCommit()).getMessageSubject(), 'Initial commit');
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
      const unstagedPatch1 = await repo.getFilePatchForPath(path.join('subdir-1', 'a.txt'));
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'a.txt'), 'qux\nfoo\nbar\nbaz\n', 'utf8');
      repo.refresh();
      await repo.applyPatchToIndex(unstagedPatch1);
      await repo.commit('Commit 1');
      spec_helpers.assert.equal((await repo.getLastCommit()).getMessageSubject(), 'Commit 1');
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), []);
      const unstagedChanges = await repo.getUnstagedChanges();
      spec_helpers.assert.equal(unstagedChanges.length, 1);
      const unstagedPatch2 = await repo.getFilePatchForPath(path.join('subdir-1', 'a.txt'));
      await repo.applyPatchToIndex(unstagedPatch2);
      await repo.commit('Commit 2');
      spec_helpers.assert.equal((await repo.getLastCommit()).getMessageSubject(), 'Commit 2');
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getStagedChanges(), []);
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), []);
    });
    it('amends the last commit when the amend option is set to true', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      const lastCommit = await repo.git.getHeadCommit();
      const lastCommitParent = await repo.git.getCommit('HEAD~');
      await repo.commit('amend last commit', {
        allowEmpty: true,
        amend: true
      });
      const amendedCommit = await repo.git.getHeadCommit();
      const amendedCommitParent = await repo.git.getCommit('HEAD~');
      spec_helpers.assert.notDeepEqual(lastCommit, amendedCommit);
      spec_helpers.assert.deepEqual(lastCommitParent, amendedCommitParent);
    });
    it('throws an error when there are unmerged files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('merge-conflict');
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
      spec_helpers.assert.equal(await repository.isMerging(), true);
      const mergeBase = await repository.getLastCommit();
      try {
        await repository.commit('Merge Commit');
      } catch (e) {
        spec_helpers.assert.isAbove(e.code, 0);
        spec_helpers.assert.match(e.command, /commit/);
      }
      spec_helpers.assert.equal(await repository.isMerging(), true);
      spec_helpers.assert.equal((await repository.getLastCommit()).getSha(), mergeBase.getSha());
    });
    // it('clears the stored resolution progress');
    it('executes hook scripts with a sane environment', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const scriptDirPath = path.join(lib_helpers.getPackageRoot(), 'spec', 'scripts');
      await index.fs.copy(path.join(scriptDirPath, 'hook.sh'), path.join(workingDirPath, '.git', 'hooks', 'pre-commit'));
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      process.env.PATH = `${scriptDirPath}:${process.env.PATH}`;
      await spec_helpers.assert.isRejected(repo.commit('hmm'), /didirun\.sh did run/);
    });
  });
  describe('getCommit(sha)', () => {
    it('returns the commit information for the provided sha', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      const commit = await repo.getCommit('18920c900bfa6e4844853e7e246607a31c3e2e8c');
      spec_helpers.assert.isTrue(commit.isPresent());
      spec_helpers.assert.strictEqual(commit.getSha(), '18920c900bfa6e4844853e7e246607a31c3e2e8c');
      spec_helpers.assert.strictEqual(commit.getAuthorEmail(), 'kuychaco@github.com');
      spec_helpers.assert.strictEqual(commit.getAuthorDate(), 1471113642);
      spec_helpers.assert.lengthOf(commit.getCoAuthors(), 0);
      spec_helpers.assert.strictEqual(commit.getMessageSubject(), 'second commit');
      spec_helpers.assert.strictEqual(commit.getMessageBody(), '');
    });
  });
  describe('isCommitPushed(sha)', () => {
    it('returns true if SHA is reachable from the upstream ref', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories('multiple-commits');
      const repository = new lib_models_repository(localRepoPath);
      await repository.getLoadPromise();
      const sha = (await repository.getLastCommit()).getSha();
      spec_helpers.assert.isTrue(await repository.isCommitPushed(sha));
    });
    it('returns false if SHA is not reachable from upstream', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories('multiple-commits');
      const repository = new lib_models_repository(localRepoPath);
      await repository.getLoadPromise();
      await repository.git.commit('unpushed', {
        allowEmpty: true
      });
      repository.refresh();
      const sha = (await repository.getLastCommit()).getSha();
      spec_helpers.assert.isFalse(await repository.isCommitPushed(sha));
    });
    it('returns false on a detached HEAD', async () => {
      const workdir = await spec_helpers.cloneRepository('multiple-commits');
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      await repository.checkout('HEAD~2');
      const sha = (await repository.getLastCommit()).getSha();
      spec_helpers.assert.isFalse(await repository.isCommitPushed(sha));
    });
  });
  describe('undoLastCommit()', () => {
    it('performs a soft reset', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.appendFileSync(path.join(workingDirPath, 'file.txt'), 'qqq\n', 'utf8');
      await repo.git.exec(['add', '.']);
      await repo.git.commit('add stuff');
      const parentCommit = await repo.git.getCommit('HEAD~');
      await repo.undoLastCommit();
      const commitAfterReset = await repo.git.getCommit('HEAD');
      spec_helpers.assert.strictEqual(commitAfterReset.sha, parentCommit.sha);
      const fp = await repo.getFilePatchForPath('file.txt', {
        staged: true
      });
      spec_helpers.assert.strictEqual(fp.toString(), dedent.dedent`
          diff --git a/file.txt b/file.txt
          --- a/file.txt
          +++ b/file.txt
          @@ -1,1 +1,2 @@
           three
          +qqq\n
        `);
    });
    it('deletes the HEAD ref when only a single commit is present', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.appendFileSync(path.join(workingDirPath, 'b.txt'), 'qqq\n', 'utf8');
      await repo.git.exec(['add', '.']);
      await repo.undoLastCommit();
      const fp = await repo.getFilePatchForPath('b.txt', {
        staged: true
      });
      spec_helpers.assert.strictEqual(fp.toString(), dedent.dedent`
          diff --git a/b.txt b/b.txt
          new file mode 100644
          --- /dev/null
          +++ b/b.txt
          @@ -0,0 +1,2 @@
          +bar
          +qqq\n
        `);
    });
  });
  describe('fetch(branchName, {remoteName})', () => {
    it('brings commits from the remote and updates remote branch, and does not update branch', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
        remoteAhead: true
      });
      const localRepo = new lib_models_repository(localRepoPath);
      await localRepo.getLoadPromise();
      let remoteHead, localHead;
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('master');
      spec_helpers.assert.equal(remoteHead.messageSubject, 'second commit');
      spec_helpers.assert.equal(localHead.messageSubject, 'second commit');
      await localRepo.fetch('master');
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('master');
      spec_helpers.assert.equal(remoteHead.messageSubject, 'third commit');
      spec_helpers.assert.equal(localHead.messageSubject, 'second commit');
    });
    it('accepts a manually specified refspec and remote', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
        remoteAhead: true
      });
      const localRepo = new lib_models_repository(localRepoPath);
      await localRepo.getLoadPromise();
      let remoteHead, localHead;
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('master');
      spec_helpers.assert.strictEqual(remoteHead.messageSubject, 'second commit');
      spec_helpers.assert.strictEqual(localHead.messageSubject, 'second commit');
      await localRepo.fetch('+refs/heads/master:refs/somewhere/master', {
        remoteName: 'origin'
      });
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('master');
      const fetchHead = await localRepo.git.getCommit('somewhere/master');
      spec_helpers.assert.strictEqual(remoteHead.messageSubject, 'third commit');
      spec_helpers.assert.strictEqual(localHead.messageSubject, 'second commit');
      spec_helpers.assert.strictEqual(fetchHead.messageSubject, 'third commit');
    });
    it('is a noop with neither a manually specified source branch or a tracking branch', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
        remoteAhead: true
      });
      const localRepo = new lib_models_repository(localRepoPath);
      await localRepo.getLoadPromise();
      await localRepo.checkout('branch', {
        createNew: true
      });
      let remoteHead, localHead;
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('branch');
      spec_helpers.assert.strictEqual(remoteHead.messageSubject, 'second commit');
      spec_helpers.assert.strictEqual(localHead.messageSubject, 'second commit');
      spec_helpers.assert.isNull(await localRepo.fetch('branch'));
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('branch');
      spec_helpers.assert.strictEqual(remoteHead.messageSubject, 'second commit');
      spec_helpers.assert.strictEqual(localHead.messageSubject, 'second commit');
    });
  });
  describe('unsetConfig', () => {
    it('unsets a git config option', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      await repository.setConfig('some.key', 'value');
      spec_helpers.assert.strictEqual(await repository.getConfig('some.key'), 'value');
      await repository.unsetConfig('some.key');
      spec_helpers.assert.isNull(await repository.getConfig('some.key'));
    });
  });
  describe('getCurrentBranch()', () => {
    it('returns the checked-out branch', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      const branch = await repository.getCurrentBranch();
      spec_helpers.assert.strictEqual(branch.getName(), 'master');
      spec_helpers.assert.isFalse(branch.isDetached());
    });
    it('returns an unborn branch in a repository with no commits', async () => {
      const workingDirPath = await spec_helpers.initRepository();
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      await repository.git.exec(['symbolic-ref', 'HEAD', 'refs/heads/trunk']);
      const branch = await repository.getCurrentBranch();
      spec_helpers.assert.strictEqual(branch.getName(), 'trunk');
      spec_helpers.assert.isTrue(branch.isHead());
      spec_helpers.assert.isFalse(branch.isDetached());
    });
    it('returns a detached branch when HEAD is detached', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      await repository.git.exec(['checkout', '--detach']);
      const branch = await repository.getCurrentBranch();
      spec_helpers.assert.isTrue(branch.isDetached());
    });
  });
  describe('getCommitter', () => {
    it('returns user name and email if they exist', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      const committer = await repository.getCommitter();
      spec_helpers.assert.isTrue(committer.isPresent());
      spec_helpers.assert.strictEqual(committer.getFullName(), spec_helpers.FAKE_USER.name);
      spec_helpers.assert.strictEqual(committer.getEmail(), spec_helpers.FAKE_USER.email);
    });
    it('returns a null object if user name or email do not exist', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      await repository.git.unsetConfig('user.name');
      await repository.git.unsetConfig('user.email');
      // getting the local config for testing purposes only because we don't
      // want to blow away global config when running tests.
      const committer = await repository.getCommitter({
        local: true
      });
      spec_helpers.assert.isFalse(committer.isPresent());
    });
  });
  describe('getAuthors', () => {
    it('returns user names and emails', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('multiple-commits');
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      await repository.git.exec(['config', 'user.name', 'Mona Lisa']);
      await repository.git.exec(['config', 'user.email', 'mona@lisa.com']);
      await repository.git.commit('Commit from Mona', {
        allowEmpty: true
      });
      await repository.git.exec(['config', 'user.name', 'Hubot']);
      await repository.git.exec(['config', 'user.email', 'hubot@github.com']);
      await repository.git.commit('Commit from Hubot', {
        allowEmpty: true
      });
      await repository.git.exec(['config', 'user.name', 'Me']);
      await repository.git.exec(['config', 'user.email', 'me@github.com']);
      await repository.git.commit('Commit from me', {
        allowEmpty: true
      });
      const authors = await repository.getAuthors({
        max: 3
      });
      // TEMP: I suspect I'm getting 4 because of lack of isolation of the test
      // suite from my own Git settings. I'm showing up as an extra author in
      // this test repo just because I'm the committer on each of these three
      // commits.
      // assert.lengthOf(authors, 3);
      const expected = [['mona@lisa.com', 'Mona Lisa'], ['hubot@github.com', 'Hubot'], ['me@github.com', 'Me']];
      for (const [email, fullName] of expected) {
        spec_helpers.assert.isTrue(authors.some(author => author.getEmail() === email && author.getFullName() === fullName), `getAuthors() output includes ${fullName} <${email}>`);
      }
    });
  });
  describe('getRemotes()', () => {
    it('returns an empty RemoteSet before the repository has loaded', async () => {
      const workdir = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workdir);
      spec_helpers.assert.isTrue(repository.isLoading());
      const remotes = await repository.getRemotes();
      spec_helpers.assert.isTrue(remotes.isEmpty());
    });
    it('returns a RemoteSet that indexes remotes by name', async () => {
      const workdir = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      await repository.setConfig('remote.origin.url', 'git@github.com:smashwilson/atom.git');
      await repository.setConfig('remote.origin.fetch', '+refs/heads/*:refs/remotes/origin/*');
      await repository.setConfig('remote.upstream.url', 'git@github.com:atom/atom.git');
      await repository.setConfig('remote.upstream.fetch', '+refs/heads/*:refs/remotes/upstream/*');
      const remotes = await repository.getRemotes();
      spec_helpers.assert.isFalse(remotes.isEmpty());
      const origin = remotes.withName('origin');
      spec_helpers.assert.strictEqual(origin.getName(), 'origin');
      spec_helpers.assert.strictEqual(origin.getUrl(), 'git@github.com:smashwilson/atom.git');
    });
  });
  describe('addRemote()', () => {
    it('adds a remote to the repository', async () => {
      const workdir = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      spec_helpers.assert.isFalse((await repository.getRemotes()).withName('ccc').isPresent());
      const remote = await repository.addRemote('ccc', 'git@github.com:aaa/bbb');
      spec_helpers.assert.strictEqual(remote.getName(), 'ccc');
      spec_helpers.assert.strictEqual(remote.getSlug(), 'aaa/bbb');
      spec_helpers.assert.isTrue((await repository.getRemotes()).withName('ccc').isPresent());
    });
  });
  describe('pull()', () => {
    it('updates the remote branch and merges into local branch', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
        remoteAhead: true
      });
      const localRepo = new lib_models_repository(localRepoPath);
      await localRepo.getLoadPromise();
      let remoteHead, localHead;
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('master');
      spec_helpers.assert.equal(remoteHead.messageSubject, 'second commit');
      spec_helpers.assert.equal(localHead.messageSubject, 'second commit');
      await localRepo.pull('master');
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('master');
      spec_helpers.assert.equal(remoteHead.messageSubject, 'third commit');
      spec_helpers.assert.equal(localHead.messageSubject, 'third commit');
    });
    it('only performs a fast-forward merge with ffOnly', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
        remoteAhead: true
      });
      const localRepo = new lib_models_repository(localRepoPath);
      await localRepo.getLoadPromise();
      await localRepo.commit('fourth commit', {
        allowEmpty: true
      });
      let remoteHead, localHead;
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('master');
      spec_helpers.assert.equal(remoteHead.messageSubject, 'second commit');
      spec_helpers.assert.equal(localHead.messageSubject, 'fourth commit');
      await spec_helpers.assert.isRejected(localRepo.pull('master', {
        ffOnly: true
      }), /Not possible to fast-forward/);
      remoteHead = await localRepo.git.getCommit('origin/master');
      localHead = await localRepo.git.getCommit('master');
      spec_helpers.assert.equal(remoteHead.messageSubject, 'third commit');
      spec_helpers.assert.equal(localHead.messageSubject, 'fourth commit');
    });
  });
  describe('push()', () => {
    it('sends commits to the remote and updates', async () => {
      const {
        localRepoPath,
        remoteRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories();
      const localRepo = new lib_models_repository(localRepoPath);
      await localRepo.getLoadPromise();
      let localHead, localRemoteHead, remoteHead;
      localHead = await localRepo.git.getCommit('master');
      localRemoteHead = await localRepo.git.getCommit('origin/master');
      spec_helpers.assert.deepEqual(localHead, localRemoteHead);
      await localRepo.commit('fourth commit', {
        allowEmpty: true
      });
      await localRepo.commit('fifth commit', {
        allowEmpty: true
      });
      localHead = await localRepo.git.getCommit('master');
      localRemoteHead = await localRepo.git.getCommit('origin/master');
      remoteHead = await spec_helpers.getHeadCommitOnRemote(remoteRepoPath);
      spec_helpers.assert.notDeepEqual(localHead, remoteHead);
      spec_helpers.assert.equal(remoteHead.messageSubject, 'third commit');
      spec_helpers.assert.deepEqual(remoteHead, localRemoteHead);
      await localRepo.push('master');
      localHead = await localRepo.git.getCommit('master');
      localRemoteHead = await localRepo.git.getCommit('origin/master');
      remoteHead = await spec_helpers.getHeadCommitOnRemote(remoteRepoPath);
      spec_helpers.assert.deepEqual(localHead, remoteHead);
      spec_helpers.assert.equal(remoteHead.messageSubject, 'fifth commit');
      spec_helpers.assert.deepEqual(remoteHead, localRemoteHead);
    });
  });
  describe('getAheadCount(branchName) and getBehindCount(branchName)', () => {
    it('returns the number of commits ahead and behind the remote', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
        remoteAhead: true
      });
      const localRepo = new lib_models_repository(localRepoPath);
      await localRepo.getLoadPromise();
      spec_helpers.assert.equal(await localRepo.getBehindCount('master'), 0);
      spec_helpers.assert.equal(await localRepo.getAheadCount('master'), 0);
      await localRepo.fetch('master');
      spec_helpers.assert.equal(await localRepo.getBehindCount('master'), 1);
      spec_helpers.assert.equal(await localRepo.getAheadCount('master'), 0);
      await localRepo.commit('new commit', {
        allowEmpty: true
      });
      await localRepo.commit('another commit', {
        allowEmpty: true
      });
      spec_helpers.assert.equal(await localRepo.getBehindCount('master'), 1);
      spec_helpers.assert.equal(await localRepo.getAheadCount('master'), 2);
    });
  });
  describe('getRemoteForBranch(branchName)', () => {
    it('returns the remote associated to the supplied branch name', async () => {
      const {
        localRepoPath
      } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
        remoteAhead: true
      });
      const localRepo = new lib_models_repository(localRepoPath);
      await localRepo.getLoadPromise();
      const remote0 = await localRepo.getRemoteForBranch('master');
      spec_helpers.assert.isTrue(remote0.isPresent());
      spec_helpers.assert.equal(remote0.getName(), 'origin');
      await localRepo.git.exec(['remote', 'rename', 'origin', 'foo']);
      localRepo.refresh();
      const remote1 = await localRepo.getRemoteForBranch('master');
      spec_helpers.assert.isTrue(remote1.isPresent());
      spec_helpers.assert.equal(remote1.getName(), 'foo');
      await localRepo.git.exec(['remote', 'rm', 'foo']);
      localRepo.refresh();
      const remote2 = await localRepo.getRemoteForBranch('master');
      spec_helpers.assert.isFalse(remote2.isPresent());
    });
  });
  describe('hasGitHubRemote(host, name, owner)', () => {
    it('returns true if the repo has at least one matching remote', async () => {
      const workdir = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      await repository.addRemote('yes0', 'git@github.com:atom/github.git');
      await repository.addRemote('yes1', 'git@github.com:smashwilson/github.git');
      await repository.addRemote('no0', 'https://sourceforge.net/some/repo.git');
      spec_helpers.assert.isTrue(await repository.hasGitHubRemote('github.com', 'smashwilson', 'github'));
      spec_helpers.assert.isFalse(await repository.hasGitHubRemote('github.com', 'nope', 'no'));
      spec_helpers.assert.isFalse(await repository.hasGitHubRemote('github.com', 'some', 'repo'));
    });
  });
  describe('saveDiscardHistory()', () => {
    let repository;
    beforeEach(async () => {
      const workdir = await spec_helpers.cloneRepository('three-files');
      repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
    });
    it('does nothing on a destroyed repository', async () => {
      spyOn(repository, 'setConfig').andCallThrough();
      repository.destroy();
      await repository.saveDiscardHistory();
      expect(repository.setConfig).not.toHaveBeenCalled();
    });
    it('does nothing if the repository is destroyed after the blob is created', async () => {
      spyOn(repository, 'setConfig').andCallThrough();
      let resolveCreateHistoryBlob = _ => {};
      spyOn(repository, 'createDiscardHistoryBlob').andCallFake(() => new Promise(resolve => {
        resolveCreateHistoryBlob = resolve;
      }));
      const promise = repository.saveDiscardHistory();
      repository.destroy();
      resolveCreateHistoryBlob('nope');
      await promise;
      expect(repository.setConfig).not.toHaveBeenCalled();
    });
    it('creates a blob and saves it in the git config', async () => {
      spec_helpers.assert.isNull(await repository.getConfig('atomGithub.historySha'));
      await repository.saveDiscardHistory();
      spec_helpers.assert.match((await repository.getConfig('atomGithub.historySha')) ?? '', /^[a-z0-9]{40}$/);
    });
  });
  describe('merge conflicts', () => {
    describe('getMergeConflicts()', () => {
      it('returns a promise resolving to an array of MergeConflict objects', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('merge-conflict');
        const repo = new lib_models_repository(workingDirPath);
        await repo.getLoadPromise();
        await spec_helpers.assert.isRejected(repo.git.merge('origin/branch'), /CONFLICT/);
        repo.refresh();
        let mergeConflicts = await repo.getMergeConflicts();
        const expected = [{
          filePath: 'added-to-both.txt',
          status: {
            file: 'modified',
            ours: 'added',
            theirs: 'added'
          }
        }, {
          filePath: 'modified-on-both-ours.txt',
          status: {
            file: 'modified',
            ours: 'modified',
            theirs: 'modified'
          }
        }, {
          filePath: 'modified-on-both-theirs.txt',
          status: {
            file: 'modified',
            ours: 'modified',
            theirs: 'modified'
          }
        }, {
          filePath: 'removed-on-branch.txt',
          status: {
            file: 'equivalent',
            ours: 'modified',
            theirs: 'deleted'
          }
        }, {
          filePath: 'removed-on-master.txt',
          status: {
            file: 'added',
            ours: 'deleted',
            theirs: 'modified'
          }
        }];
        spec_helpers.assertDeepPropertyVals(mergeConflicts, expected);
        index.fs.unlinkSync(path.join(workingDirPath, 'removed-on-branch.txt'));
        repo.refresh();
        mergeConflicts = await repo.getMergeConflicts();
        expected[3].status.file = 'deleted';
        spec_helpers.assertDeepPropertyVals(mergeConflicts, expected);
      });
      it('returns an empty array if the repo has no merge conflicts', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('three-files');
        const repo = new lib_models_repository(workingDirPath);
        await repo.getLoadPromise();
        const mergeConflicts = await repo.getMergeConflicts();
        spec_helpers.assert.deepEqual(mergeConflicts, []);
      });
    });
    describe('stageFiles([path])', () => {
      it('updates the staged changes accordingly', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('merge-conflict');
        const repo = new lib_models_repository(workingDirPath);
        await repo.getLoadPromise();
        await spec_helpers.assert.isRejected(repo.git.merge('origin/branch'));
        repo.refresh();
        const mergeConflictPaths = (await repo.getMergeConflicts()).map(c => c.filePath);
        spec_helpers.assert.deepEqual(mergeConflictPaths, ['added-to-both.txt', 'modified-on-both-ours.txt', 'modified-on-both-theirs.txt', 'removed-on-branch.txt', 'removed-on-master.txt']);
        let stagedFilePatches = await repo.getStagedChanges();
        spec_helpers.assert.deepEqual(stagedFilePatches.map(patch => patch.filePath), []);
        await repo.stageFiles(['added-to-both.txt']);
        repo.refresh();
        stagedFilePatches = await repo.getStagedChanges();
        spec_helpers.assert.deepEqual(stagedFilePatches.map(patch => patch.filePath), ['added-to-both.txt']);
        // choose version of the file on head
        index.fs.writeFileSync(path.join(workingDirPath, 'modified-on-both-ours.txt'), 'master modification\n', 'utf8');
        await repo.stageFiles(['modified-on-both-ours.txt']);
        repo.refresh();
        stagedFilePatches = await repo.getStagedChanges();
        // nothing additional to stage
        spec_helpers.assert.deepEqual(stagedFilePatches.map(patch => patch.filePath), ['added-to-both.txt']);
        // choose version of the file on branch
        index.fs.writeFileSync(path.join(workingDirPath, 'modified-on-both-ours.txt'), 'branch modification\n', 'utf8');
        await repo.stageFiles(['modified-on-both-ours.txt']);
        repo.refresh();
        stagedFilePatches = await repo.getStagedChanges();
        spec_helpers.assert.deepEqual(stagedFilePatches.map(patch => patch.filePath), ['added-to-both.txt', 'modified-on-both-ours.txt']);
        // remove file that was deleted on branch
        index.fs.unlinkSync(path.join(workingDirPath, 'removed-on-branch.txt'));
        await repo.stageFiles(['removed-on-branch.txt']);
        repo.refresh();
        stagedFilePatches = await repo.getStagedChanges();
        spec_helpers.assert.deepEqual(stagedFilePatches.map(patch => patch.filePath), ['added-to-both.txt', 'modified-on-both-ours.txt', 'removed-on-branch.txt']);
        // remove file that was deleted on master
        index.fs.unlinkSync(path.join(workingDirPath, 'removed-on-master.txt'));
        await repo.stageFiles(['removed-on-master.txt']);
        repo.refresh();
        stagedFilePatches = await repo.getStagedChanges();
        // nothing additional to stage
        spec_helpers.assert.deepEqual(stagedFilePatches.map(patch => patch.filePath), ['added-to-both.txt', 'modified-on-both-ours.txt', 'removed-on-branch.txt']);
      });
    });
    describe('pathHasMergeMarkers()', () => {
      it('returns true if and only if the file has merge markers', async () => {
        const workingDirPath = await spec_helpers.cloneRepository('merge-conflict');
        const repo = new lib_models_repository(workingDirPath);
        await repo.getLoadPromise();
        await spec_helpers.assert.isRejected(repo.git.merge('origin/branch'));
        spec_helpers.assert.isTrue(await repo.pathHasMergeMarkers('added-to-both.txt'));
        spec_helpers.assert.isFalse(await repo.pathHasMergeMarkers('removed-on-master.txt'));
        index.fs.writeFileSync(path.join(workingDirPath, 'file-with-chevrons.txt'), dedent.dedent`
          no branch name:
          >>>>>>>
          <<<<<<<

          not enough chevrons:
          >>> HEAD
          <<< branch

          too many chevrons:
          >>>>>>>>> HEAD
          <<<<<<<<< branch

          too many words after chevrons:
          >>>>>>> blah blah blah
          <<<<<<< blah blah blah

          not at line beginning:
          foo >>>>>>> bar
          baz <<<<<<< qux
        `);
        spec_helpers.assert.isFalse(await repo.pathHasMergeMarkers('file-with-chevrons.txt'));
        spec_helpers.assert.isFalse(await repo.pathHasMergeMarkers('nonexistent-file.txt'));
      });
    });
    it('checks out one side or another', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('merge-conflict');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      await spec_helpers.assert.isRejected(repo.git.merge('origin/branch'));
      repo.refresh();
      spec_helpers.assert.isTrue(await repo.pathHasMergeMarkers('modified-on-both-ours.txt'));
      await repo.checkoutSide('ours', ['modified-on-both-ours.txt']);
      spec_helpers.assert.isFalse(await repo.pathHasMergeMarkers('modified-on-both-ours.txt'));
    });
    describe('abortMerge()', () => {
      describe('when the working directory is clean', () => {
        it('resets the index and the working directory to match HEAD', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('merge-conflict-abort');
          const repo = new lib_models_repository(workingDirPath);
          await repo.getLoadPromise();
          await spec_helpers.assert.isRejected(repo.git.merge('origin/spanish'));
          spec_helpers.assert.equal(await repo.isMerging(), true);
          await repo.abortMerge();
          spec_helpers.assert.equal(await repo.isMerging(), false);
        });
      });
      describe('when a dirty file in the working directory is NOT under conflict', () => {
        it('successfully aborts the merge and does not affect the dirty file', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('merge-conflict-abort');
          const repo = new lib_models_repository(workingDirPath);
          await repo.getLoadPromise();
          await spec_helpers.assert.isRejected(repo.git.merge('origin/spanish'));
          index.fs.writeFileSync(path.join(workingDirPath, 'fruit.txt'), 'a change\n');
          spec_helpers.assert.equal(await repo.isMerging(), true);
          await repo.abortMerge();
          spec_helpers.assert.equal(await repo.isMerging(), false);
          spec_helpers.assert.equal((await repo.getStagedChanges()).length, 0);
          spec_helpers.assert.equal((await repo.getUnstagedChanges()).length, 1);
          spec_helpers.assert.equal(index.fs.readFileSync(path.join(workingDirPath, 'fruit.txt'), 'utf-8'), 'a change\n');
        });
      });
      describe('when a dirty file in the working directory is under conflict', () => {
        it('throws an error indicating that the abort could not be completed', async () => {
          const workingDirPath = await spec_helpers.cloneRepository('merge-conflict-abort');
          const repo = new lib_models_repository(workingDirPath);
          await repo.getLoadPromise();
          await spec_helpers.assert.isRejected(repo.git.merge('origin/spanish'));
          index.fs.writeFileSync(path.join(workingDirPath, 'animal.txt'), 'a change\n');
          const stagedChanges = await repo.getStagedChanges();
          const unstagedChanges = await repo.getUnstagedChanges();
          spec_helpers.assert.equal(await repo.isMerging(), true);
          await spec_helpers.assert.isRejected(repo.abortMerge(), /^git merge --abort/);
          spec_helpers.assert.equal(await repo.isMerging(), true);
          spec_helpers.assert.deepEqual(await repo.getStagedChanges(), stagedChanges);
          spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), unstagedChanges);
        });
      });
    });
  });
  describe('getBlobContents(sha)', () => {
    it('returns blob contents for sha', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workingDirPath);
      await repository.getLoadPromise();
      const sha = await repository.createBlob({
        stdin: 'aa\nbb\ncc\n'
      });
      const contents = await repository.getBlobContents(sha);
      spec_helpers.assert.strictEqual(contents, 'aa\nbb\ncc\n');
    });
  });
  describe('discardWorkDirChangesForPaths()', () => {
    it('can discard working directory changes in modified files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'b.txt'), 'qux\nfoo\nbar\n', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'new-file.txt'), 'hello there', 'utf8');
      const unstagedChanges = await repo.getUnstagedChanges();
      spec_helpers.assert.equal(unstagedChanges.length, 3);
      await repo.discardWorkDirChangesForPaths(unstagedChanges.map(c => c.filePath));
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), []);
    });
    it('can discard working directory changes in removed files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.unlinkSync(path.join(workingDirPath, 'subdir-1', 'a.txt'));
      index.fs.unlinkSync(path.join(workingDirPath, 'subdir-1', 'b.txt'));
      const unstagedChanges = await repo.getUnstagedChanges();
      spec_helpers.assert.equal(unstagedChanges.length, 2);
      await repo.discardWorkDirChangesForPaths(unstagedChanges.map(c => c.filePath));
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), []);
    });
    it('can discard working directory changes added files', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'e.txt'), 'qux', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'subdir-1', 'f.txt'), 'qux', 'utf8');
      const unstagedChanges = await repo.getUnstagedChanges();
      spec_helpers.assert.equal(unstagedChanges.length, 2);
      await repo.discardWorkDirChangesForPaths(unstagedChanges.map(c => c.filePath));
      repo.refresh();
      spec_helpers.assert.deepEqual(await repo.getUnstagedChanges(), []);
    });
  });
  describe('storing partial discards of absent files', () => {
    it('discards lines from a deleted file', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.removeSync(path.join(workingDirPath, 'a.txt'));
      let action = jasmine.createSpy('destructiveAction').andCallFake(() => {
        index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'restored\n', 'utf8');
      });
      const snapshots = await repo.storeBeforeAndAfterBlobs(['a.txt'], () => true, action, 'a.txt');
      spec_helpers.assert.isTrue(action.wasCalled);
      spec_helpers.assert.isNull(snapshots.beforeSha);
      spec_helpers.assert.strictEqual(typeof snapshots.afterSha, 'string');
      spec_helpers.assert.isTrue(repo.hasDiscardHistory('a.txt'));
    });
    it('discards every line of an added file', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'new.txt'), 'added\n', 'utf8');
      const snapshots = await repo.storeBeforeAndAfterBlobs(['new.txt'], () => true, () => index.fs.removeSync(path.join(workingDirPath, 'new.txt')), 'new.txt');
      spec_helpers.assert.strictEqual(typeof snapshots.beforeSha, 'string');
      spec_helpers.assert.isNull(snapshots.afterSha);
      spec_helpers.assert.isTrue(repo.hasDiscardHistory('new.txt'));
    });
  });
  describe('maintaining discard history across repository instances', () => {
    it('restores the history', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo1 = new lib_models_repository(workingDirPath);
      await repo1.getLoadPromise();
      index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'qux\nfoo\nbar\n', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'b.txt'), 'woohoo', 'utf8');
      index.fs.writeFileSync(path.join(workingDirPath, 'c.txt'), 'yayeah', 'utf8');
      const isSafe = () => true;
      await repo1.storeBeforeAndAfterBlobs(['a.txt'], isSafe, () => {
        index.fs.writeFileSync(path.join(workingDirPath, 'a.txt'), 'foo\nbar\n', 'utf8');
      }, 'a.txt');
      await repo1.storeBeforeAndAfterBlobs(['b.txt', 'c.txt'], isSafe, () => {
        index.fs.writeFileSync(path.join(workingDirPath, 'b.txt'), 'woot', 'utf8');
        index.fs.writeFileSync(path.join(workingDirPath, 'c.txt'), 'yup', 'utf8');
      });
      const repo1HistorySha = await repo1.createDiscardHistoryBlob();
      const repo2 = new lib_models_repository(workingDirPath);
      await repo2.getLoadPromise();
      const repo2HistorySha = await repo2.createDiscardHistoryBlob();
      spec_helpers.assert.strictEqual(repo2HistorySha, repo1HistorySha);
    });
    it('is resilient to missing history blobs', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo1 = new lib_models_repository(workingDirPath);
      await repo1.getLoadPromise();
      await repo1.setConfig('atomGithub.historySha', '1111111111111111111111111111111111111111');
      // Should not throw
      await repo1.updateDiscardHistory();
      // Also should not throw
      const repo2 = new lib_models_repository(workingDirPath);
      await repo2.getLoadPromise();
    });
    it('passes unexpected git errors to the caller', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      await repo.setConfig('atomGithub.historySha', '1111111111111111111111111111111111111111');
      repo.refresh();
      spyOn(repo.git, 'getBlobContents').andCallFake(async () => {
        throw new Error('oh no');
      });
      await spec_helpers.assert.isRejected(repo.updateDiscardHistory(), /oh no/);
    });
    it('is resilient to malformed history blobs', async () => {
      const workingDirPath = await spec_helpers.cloneRepository('three-files');
      const repo = new lib_models_repository(workingDirPath);
      await repo.getLoadPromise();
      await repo.setConfig('atomGithub.historySha', '1111111111111111111111111111111111111111');
      repo.refresh();
      spyOn(repo.git, 'getBlobContents').andReturn(Promise.resolve('lol not JSON'));
      // Should not throw
      await repo.updateDiscardHistory();
    });
  });
  describe('cache invalidation', () => {
    // These tests do a *lot* of git operations
    // @ts-ignore
    let originalTimeout = jasmine.getEnv().defaultTimeoutInterval;
    const preventDefault = event => event.preventDefault();
    beforeEach(() => {
      window.addEventListener('unhandledrejection', preventDefault);
      // @ts-ignore
      jasmine.getEnv().defaultTimeoutInterval = Math.max(20000, originalTimeout * 2);
    });
    afterEach(() => {
      // @ts-ignore
      jasmine.getEnv().defaultTimeoutInterval = originalTimeout;
      window.removeEventListener('unhandedrejection', preventDefault);
    });
    function filesWithinRepository(repository) {
      const relativePaths = [];
      const descend = async (currentDirectory, relativeBase) => {
        const files = await new Promise((readdirResolve, readdirReject) => {
          return index.fs.readdir(currentDirectory, (err, result) => {
            if (err) {
              readdirReject(err);
            } else {
              readdirResolve(result);
            }
          });
        });
        const stats = await Promise.all(files.map(async file => {
          const stat = await index.fs.stat(path.join(currentDirectory, file));
          return {
            file,
            stat
          };
        }));
        const subdirs = [];
        for (const {
          file,
          stat
        } of stats) {
          if (stat.isFile()) {
            relativePaths.push(path.join(relativeBase, file));
          }
          if (stat.isDirectory() && file !== '.git') {
            subdirs.push(file);
          }
        }
        return Promise.all(subdirs.map(subdir => descend(path.join(currentDirectory, subdir), path.join(relativeBase, subdir))));
      };
      let workdir = repository.getWorkingDirectoryPath();
      return descend(workdir ?? '', '').then(() => relativePaths);
    }
    async function getCacheReaderMethods(options) {
      const repository = options.repository;
      const calls = new Map();
      calls.set('getStatusBundle', () => repository.getStatusBundle());
      calls.set('getHeadDescription', () => repository.getHeadDescription());
      calls.set('getLastCommit', () => repository.getLastCommit());
      calls.set('getRecentCommits', () => repository.getRecentCommits());
      calls.set('getBranches', () => repository.getBranches());
      calls.set('getRemotes', () => repository.getRemotes());
      calls.set('getStagedChangesPatch', () => repository.getStagedChangesPatch());
      const withFile = fileName => {
        calls.set(`getFilePatchForPath {unstaged} ${fileName}`, () => repository.getFilePatchForPath(fileName, {
          staged: false
        }));
        calls.set(`getFilePatchForPath {staged} ${fileName}`, () => repository.getFilePatchForPath(fileName, {
          staged: true
        }));
        calls.set(`getDiffsForFilePath ${fileName}`, () => repository.getDiffsForFilePath(fileName, 'HEAD^'));
        calls.set(`readFileFromIndex ${fileName}`, () => repository.readFileFromIndex(fileName));
      };
      for (const fileName of await filesWithinRepository(options.repository)) {
        withFile(fileName);
      }
      for (const optionName of options.optionNames || []) {
        calls.set(`getConfig ${optionName}`, () => repository.getConfig(optionName));
        calls.set(`getConfig {local} ${optionName}`, () => repository.getConfig(optionName, {
          local: true
        }));
      }
      return calls;
    }
    /**
     * Ensure that the correct cache keys are invalidated by a Repository operation.
     */
    async function assertCorrectInvalidation(options, operation) {
      const methods = await getCacheReaderMethods(options);
      for (const opName of options.skip || []) {
        methods.delete(opName);
      }
      const record = async () => {
        const results = new Map();
        for (const [name, call] of methods) {
          const promise = call();
          results.set(name, promise);
          if (process.platform === 'win32') {
            await promise.catch(() => {});
          }
        }
        return results;
      };
      const invalidatedKeys = (mapA, mapB) => {
        const allKeys = Array.from(mapA.keys());
        spec_helpers.assert.sameMembers(allKeys, Array.from(mapB.keys()));
        return new Set(allKeys.filter(key => mapA.get(key) !== mapB.get(key)));
      };
      const changedKeys = async (mapA, mapB) => {
        const allKeys = Array.from(mapA.keys());
        spec_helpers.assert.sameMembers(allKeys, Array.from(mapB.keys()));
        const syncResults = await Promise.all(allKeys.map(async key => {
          return {
            key,
            aSync: await mapA.get(key)?.catch(e => e),
            bSync: await mapB.get(key)?.catch(e => e)
          };
        }));
        return new Set(syncResults.filter(({
          aSync,
          bSync
        }) => {
          // Recursively compare synchronous results. If an "isEqual" method is defined on any model, defer to
          // its definition of equality.
          return !isEqualWith(aSync, bSync, (a, b) => {
            if (a && a.isEqual) {
              return a.isEqual(b);
            }
            return undefined;
          });
        }).map(({
          key
        }) => key));
      };
      const before = await record();
      await operation();
      const cached = await record();
      // @ts-ignore
      options.repository?.state?.cache?.clear();
      const after = await record();
      const expected = await changedKeys(before, after);
      const actual = invalidatedKeys(before, cached);
      const {
        added,
        removed
      } = compareSets.compareSets(expected, actual);
      if (options.expected) {
        for (const opName of options.expected) {
          added.delete(opName);
        }
      }
      /* eslint-disable no-console */
      if (added.size > 0 && (options.strict || options.verbose)) {
        console.log('These cached method results were invalidated, but should not have been:');
        for (const key of added) {
          console.log(` ${key}:`);
          console.log('  before:', before.get(key));
          console.log('  cached:', cached.get(key));
          console.log('   after:', after.get(key));
        }
      }
      if (removed.size > 0) {
        console.log('These cached method results should have been invalidated, but were not:');
        for (const key of removed) {
          console.log(` ${key}:`);
          console.log('  before:', before.get(key));
          console.log('  cached:', cached.get(key));
          console.log('   after:', after.get(key));
        }
      }
      /* eslint-enable no-console */
      if (options.strict) {
        spec_helpers.assert.isTrue(added.size === 0 && removed.size === 0, 'invalidated different method results');
      } else {
        spec_helpers.assert.isTrue(removed.size === 0, 'bzzzt, inadequate cache busting detected');
      }
    }
    describe('from method calls', () => {
      it('when staging files', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await index.fs.writeFile(path.join(workdir, 'a.txt'), 'bar\nbar-1\n', {
          encoding: 'utf8'
        });
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.stageFiles(['a.txt']);
        });
      });
      it('when unstaging files', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await index.fs.writeFile(path.join(workdir, 'a.txt'), 'bar\nbaz\n', {
          encoding: 'utf8'
        });
        await repository.stageFiles(['a.txt']);
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.unstageFiles(['a.txt']);
        });
      });
      it('when staging files from a parent commit', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await index.fs.writeFile(path.join(workdir, 'a.txt'), 'bar\nbaz\n', {
          encoding: 'utf8'
        });
        await repository.stageFiles(['a.txt']);
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.stageFilesFromParentCommit(['a.txt']);
        });
      });
      it('when applying a patch to the index', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await index.fs.writeFile(path.join(workdir, 'a.txt'), 'foo\nfoo-1\n', {
          encoding: 'utf8'
        });
        const patch = await repository.getFilePatchForPath('a.txt');
        await index.fs.writeFile(path.join(workdir, 'a.txt'), 'foo\nfoo-1\nfoo-2\n', {
          encoding: 'utf8'
        });
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.applyPatchToIndex(patch);
        });
      });
      it('when applying a patch to the working directory', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await index.fs.writeFile(path.join(workdir, 'a.txt'), 'foo\nfoo-1\n', {
          encoding: 'utf8'
        });
        const patch = (await repository.getFilePatchForPath('a.txt')).getUnstagePatchForLines(new Set([0, 1]));
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.applyPatchToWorkdir(patch);
        });
      });
      it('when committing', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await index.fs.writeFile(path.join(workdir, 'b.txt'), 'foo\nfoo-1\nfoo-2\n', {
          encoding: 'utf8'
        });
        await repository.stageFiles(['b.txt']);
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.commit('message');
        });
      });
      it('when merging', async () => {
        const workdir = await spec_helpers.cloneRepository('merge-conflict');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await spec_helpers.assert.isRejected(repository.merge('origin/branch'));
        });
      });
      it('when aborting a merge', async () => {
        const workdir = await spec_helpers.cloneRepository('merge-conflict');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await spec_helpers.assert.isRejected(repository.merge('origin/branch'));
        await repository.stageFiles(['modified-on-both-ours.txt']);
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.abortMerge();
        });
      });
      it('when writing a merge conflict to the index', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        const fullPath = path.join(workdir, 'a.txt');
        await index.fs.writeFile(fullPath, 'qux\nfoo\nbar\n', {
          encoding: 'utf8'
        });
        await repository.git.exec(['update-index', '--chmod=+x', 'a.txt']);
        const commonBaseSha = '7f95a814cbd9b366c5dedb6d812536dfef2fffb7';
        const oursSha = '95d4c5b7b96b3eb0853f586576dc8b5ac54837e0';
        const theirsSha = '5da808cc8998a762ec2761f8be2338617f8f12d9';
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.writeMergeConflictToIndex('a.txt', commonBaseSha, oursSha, theirsSha);
        });
      });
      it('when checking out a revision', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.checkout('HEAD^');
        });
      });
      it('when checking out paths', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.checkoutPathsAtRevision(['b.txt'], 'HEAD^');
        });
      });
      it('when fetching', async () => {
        const {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories();
        const repository = new lib_models_repository(localRepoPath);
        await repository.getLoadPromise();
        await repository.commit('wat', {
          allowEmpty: true
        });
        await repository.commit('huh', {
          allowEmpty: true
        });
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.fetch('master');
        });
      });
      it('when pulling', async () => {
        const {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
          remoteAhead: true
        });
        const repository = new lib_models_repository(localRepoPath);
        await repository.getLoadPromise();
        await index.fs.writeFile(path.join(localRepoPath, 'new-file.txt'), 'one\n', {
          encoding: 'utf8'
        });
        await repository.stageFiles(['new-file.txt']);
        await repository.commit('wat');
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.pull('master');
        });
      });
      it('when pushing', async () => {
        const {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories();
        const repository = new lib_models_repository(localRepoPath);
        await repository.getLoadPromise();
        await index.fs.writeFile(path.join(localRepoPath, 'new-file.txt'), 'one\n', {
          encoding: 'utf8'
        });
        await repository.stageFiles(['new-file.txt']);
        await repository.commit('wat');
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.push('master');
        });
      });
      it('when setting a config option', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        const optionNames = ['core.editor', 'color.ui'];
        await assertCorrectInvalidation({
          repository,
          optionNames
        }, async () => {
          await repository.setConfig('core.editor', 'atom --wait #obvs');
        });
      });
      it('when discarding working directory changes', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await Promise.all([index.fs.writeFile(path.join(workdir, 'a.txt'), 'aaa\n', {
          encoding: 'utf8'
        }), index.fs.writeFile(path.join(workdir, 'c.txt'), 'baz\n', {
          encoding: 'utf8'
        })]);
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await repository.discardWorkDirChangesForPaths(['a.txt', 'c.txt']);
        });
      });
      it('when adding a remote', async () => {
        const workdir = await spec_helpers.cloneRepository('multi-commits-files');
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        const optionNames = ['core.editor', 'remotes.aaa.fetch', 'remotes.aaa.url'];
        await assertCorrectInvalidation({
          repository,
          optionNames
        }, async () => {
          await repository.addRemote('aaa', 'git@github.com:aaa/bbb.git');
        });
      });
    });
    describe('from filesystem events', () => {
      let sub;
      afterEach(() => sub?.dispose());
      it('when staging files', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await index.fs.writeFile(path.join(repository.getWorkingDirectoryPath() ?? '', 'a.txt'), 'boop\n', {
          encoding: 'utf8'
        });
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.stageFiles(['a.txt']);
          await spec_helpers.expectEvents(repository, path.join('.git', 'index'));
        });
      });
      it('when unstaging files', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await index.fs.writeFile(path.join(repository.getWorkingDirectoryPath() ?? '', 'a.txt'), 'boop\n', {
          encoding: 'utf8'
        });
        await repository.git.stageFiles(['a.txt']);
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.unstageFiles(['a.txt']);
          await spec_helpers.expectEvents(repository, path.join('.git', 'index'));
        });
      });
      it('when staging files from a parent commit', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.unstageFiles(['a.txt'], 'HEAD~');
          await spec_helpers.expectEvents(repository, path.join('.git', 'index'));
        });
      });
      it('when applying a patch to the index', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await index.fs.writeFile(path.join(repository.getWorkingDirectoryPath() ?? '', 'a.txt'), 'boop\n', {
          encoding: 'utf8'
        });
        const patch = await repository.getFilePatchForPath('a.txt');
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.applyPatch(patch.toString(), {
            index: true
          });
          await spec_helpers.expectEvents(repository, path.join('.git', 'index'));
        });
      });
      it('when applying a patch to the working directory', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await index.fs.writeFile(path.join(repository.getWorkingDirectoryPath() ?? '', 'a.txt'), 'boop\n', {
          encoding: 'utf8'
        });
        const patch = (await repository.getFilePatchForPath('a.txt')).getUnstagePatchForLines(new Set([0]));
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.applyPatch(patch.toString());
          await spec_helpers.expectEvents(repository, 'a.txt');
        });
      });
      it('when committing', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await index.fs.writeFile(path.join(repository.getWorkingDirectoryPath() ?? '', 'a.txt'), 'boop\n', {
          encoding: 'utf8'
        });
        await repository.stageFiles(['a.txt']);
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.commit('boop your snoot');
          await spec_helpers.expectEvents(repository, path.join('.git', 'index'), path.join('.git', 'refs', 'heads', 'master'));
        });
      });
      it('when merging', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver('merge-conflict');
        sub = subscriptions;
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
          await spec_helpers.expectEvents(repository, path.join('.git', 'index'), 'modified-on-both-ours.txt', path.join('.git', 'MERGE_HEAD'));
        });
      });
      it('when aborting a merge', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver('merge-conflict');
        sub = subscriptions;
        await spec_helpers.assert.isRejected(repository.merge('origin/branch'));
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.abortMerge();
          await spec_helpers.expectEvents(repository, path.join('.git', 'index'), 'modified-on-both-ours.txt', path.join('.git', 'MERGE_HEAD'));
        });
      });
      it('when checking out a revision', async () => {
        // Known flake: https://github.com/atom/github/issues/1958
        // this.retries(5);
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.checkout('HEAD^');
          await spec_helpers.expectEvents(repository, path.join('.git', 'index'), path.join('.git', 'HEAD'), 'b.txt', 'c.txt');
        });
      });
      it('when checking out paths', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.checkoutFiles(['b.txt'], 'HEAD^');
          await spec_helpers.expectEvents(repository, 'b.txt', path.join('.git', 'index'));
        });
      });
      it('when fetching', async () => {
        const {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
          remoteAhead: true
        });
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver(undefined, localRepoPath);
        sub = subscriptions;
        await repository.commit('wat', {
          allowEmpty: true
        });
        await repository.commit('huh', {
          allowEmpty: true
        });
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.fetch('origin', 'master');
          await spec_helpers.expectEvents(repository, path.join('.git', 'refs', 'remotes', 'origin', 'master'));
        });
      });
      it('when pulling', async () => {
        const {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories(undefined, {
          remoteAhead: true
        });
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver(undefined, localRepoPath);
        sub = subscriptions;
        await index.fs.writeFile(path.join(localRepoPath, 'file.txt'), 'one\n', {
          encoding: 'utf8'
        });
        await repository.stageFiles(['file.txt']);
        await repository.commit('wat');
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await spec_helpers.assert.isRejected(repository.git.pull('origin', 'master'));
          await spec_helpers.expectEvents(repository, 'file.txt', path.join('.git', 'refs', 'remotes', 'origin', 'master'), path.join('.git', 'MERGE_HEAD'), path.join('.git', 'index'));
        });
      });
      it('when pushing', async () => {
        const {
          localRepoPath
        } = await spec_helpers.setUpLocalAndRemoteRepositories();
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver(undefined, localRepoPath);
        sub = subscriptions;
        await index.fs.writeFile(path.join(localRepoPath, 'new-file.txt'), 'one\n', {
          encoding: 'utf8'
        });
        await repository.stageFiles(['new-file.txt']);
        await repository.commit('wat');
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await repository.git.push('origin', 'master');
          await spec_helpers.expectEvents(repository, path.join('.git', 'refs', 'remotes', 'origin', 'master'));
        });
      });
      it('when setting a config option', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        const optionNames = ['core.editor', 'color.ui'];
        await assertCorrectInvalidation({
          repository,
          optionNames
        }, async () => {
          await observer.start();
          await repository.git.setConfig('core.editor', 'ed # :trollface:');
          await spec_helpers.expectEvents(repository, path.join('.git', 'config'));
        });
      });
      it('when changing files in the working directory', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await assertCorrectInvalidation({
          repository
        }, async () => {
          await observer.start();
          await index.fs.writeFile(path.join(repository.getWorkingDirectoryPath() ?? '', 'b.txt'), 'new contents\n', {
            encoding: 'utf8'
          });
          await spec_helpers.expectEvents(repository, 'b.txt');
        });
      });
    });
    it('manually invalidates some keys when the WorkspaceChangeObserver indicates the window is focused', async () => {
      const workdir = await spec_helpers.cloneRepository('three-files');
      const repository = new lib_models_repository(workdir);
      await repository.getLoadPromise();
      const readerMethods = await getCacheReaderMethods({
        repository
      });
      function readerValues() {
        return new Map(Array.from(readerMethods.entries(), ([name, call]) => {
          const promise = call();
          if (process.platform === 'win32') {
            promise.catch(() => {});
          }
          return [name, promise];
        }));
      }
      const before = readerValues();
      repository.observeFilesystemChange([{
        special: lib_models_workspaceChangeObserver.FOCUS
      }]);
      const after = readerValues();
      const invalidated = Array.from(readerMethods.keys()).filter(key => before.get(key) !== after.get(key));
      spec_helpers.assert.sameMembers(invalidated, ['getStatusBundle', 'getFilePatchForPath {unstaged} a.txt', 'getFilePatchForPath {unstaged} b.txt', 'getFilePatchForPath {unstaged} c.txt', `getFilePatchForPath {unstaged} ${path.join('subdir-1/a.txt')}`, `getFilePatchForPath {unstaged} ${path.join('subdir-1/b.txt')}`, `getFilePatchForPath {unstaged} ${path.join('subdir-1/c.txt')}`, 'getDiffsForFilePath a.txt', 'getDiffsForFilePath b.txt', 'getDiffsForFilePath c.txt', `getDiffsForFilePath ${path.join('subdir-1/a.txt')}`, `getDiffsForFilePath ${path.join('subdir-1/b.txt')}`, `getDiffsForFilePath ${path.join('subdir-1/c.txt')}`]);
    });
  });
  describe('commit message', () => {
    let sub;
    afterEach(() => sub?.dispose());
    describe('initial state', () => {
      let workdir;
      beforeEach(async () => {
        workdir = await spec_helpers.cloneRepository();
      });
      it('is initialized to the merge message if one is present', async () => {
        await index.fs.writeFile(path.join(workdir, '.git/MERGE_MSG'), 'sup', {
          encoding: 'utf8'
        });
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await spec_helpers.waitForCondition(() => repository.getCommitMessage() === 'sup');
      });
      it('is initialized to the commit message template if one is present', async () => {
        await index.fs.writeFile(path.join(workdir, 'template'), 'hai', {
          encoding: 'utf8'
        });
        await lib_models_repositoryStates_state.CompositeGitStrategy.create(workdir).setConfig('commit.template', path.join(workdir, 'template'));
        const repository = new lib_models_repository(workdir);
        await repository.getLoadPromise();
        await new Promise(resolve => {
          sub = repository.onDidUpdate(() => {
            sub.dispose();
            resolve();
          });
        });
        await spec_helpers.waitForCondition(() => repository.getCommitMessage() === 'hai');
        spec_helpers.assert.strictEqual(repository.getCommitMessage(), 'hai');
      });
    });
    describe('update broadcast', () => {
      it('broadcasts an update when set', async () => {
        const repository = new lib_models_repository(await spec_helpers.cloneRepository());
        await repository.getLoadPromise();
        const didUpdate = jasmine.createSpy('didUpdate');
        sub = repository.onDidUpdate(didUpdate);
        repository.setCommitMessage('new message');
        expect(didUpdate).toHaveBeenCalled();
      });
      it('may suppress the update when set', async () => {
        const repository = new lib_models_repository(await spec_helpers.cloneRepository());
        await repository.getLoadPromise();
        const didUpdate = jasmine.createSpy('didUpdate');
        sub = repository.onDidUpdate(didUpdate);
        repository.setCommitMessage('quietly now', {
          suppressUpdate: true
        });
        expect(didUpdate).not.toHaveBeenCalled();
      });
    });
    describe('updateCommitMessageAfterFileSystemChange', () => {
      it('handles events with no `path` property', async () => {
        const {
          repository
        } = await spec_helpers.wireUpObserver();
        // sometimes we all lose our path in life.
        const eventWithNoPath = {};
        try {
          repository.updateCommitMessageAfterFileSystemChange([eventWithNoPath]);
          // this is a little jank but we want to test that the code does not throw an error
          // and chai's promise assertions did not work when we negated our assertion.
        } catch (e) {
          throw e;
        }
      });
    });
    describe('config commit.template change', () => {
      it('updates commit messages to new template', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await observer.start();
        spec_helpers.assert.strictEqual(repository.getCommitMessage(), '');
        const templatePath = path.join(repository.getWorkingDirectoryPath() ?? '', 'a.txt');
        await repository.git.setConfig('commit.template', templatePath);
        await spec_helpers.expectEvents(repository, path.join('.git', 'config'));
        let template = index.fs.readFileSync(templatePath, 'utf8');
        await spec_helpers.waitForCondition(() => repository.getCommitMessage() === template);
      });
      it('leaves the commit message alone if the template content did not change', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await observer.start();
        const templateOnePath = path.join(repository.getWorkingDirectoryPath() ?? '', 'the-template-0.txt');
        const templateTwoPath = path.join(repository.getWorkingDirectoryPath() ?? '', 'the-template-1.txt');
        const templateContent = 'the same';
        await Promise.all([templateOnePath, templateTwoPath].map(p => index.fs.writeFile(p, templateContent, {
          encoding: 'utf8'
        })));
        await repository.git.setConfig('commit.template', templateOnePath);
        await spec_helpers.expectEvents(repository, path.join('.git', 'config'));
        await spec_helpers.waitForCondition(() => repository.getCommitMessage() === 'the same');
        repository.setCommitMessage('different');
        await repository.git.setConfig('commit.template', templateTwoPath);
        await spec_helpers.expectEvents(repository, path.join('.git', 'config'));
        spec_helpers.assert.strictEqual(repository.getCommitMessage(), 'different');
      });
      it('updates commit message to empty string if commit.template is unset', async () => {
        const {
          repository,
          observer,
          subscriptions
        } = await spec_helpers.wireUpObserver();
        sub = subscriptions;
        await observer.start();
        spec_helpers.assert.strictEqual(repository.getCommitMessage(), '');
        const templatePath = path.join(repository.getWorkingDirectoryPath() ?? '', 'a.txt');
        await repository.git.setConfig('commit.template', templatePath);
        await spec_helpers.expectEvents(repository, path.join('.git', 'config'));
        let template = index.fs.readFileSync(templatePath, 'utf8');
        await spec_helpers.waitForCondition(() => repository.getCommitMessage() === template);
        await repository.git.unsetConfig('commit.template');
        await spec_helpers.expectEvents(repository, path.join('.git', 'config'));
        await spec_helpers.waitForCondition(() => repository.getCommitMessage() === '');
      });
    });
    describe('merge events', () => {
      describe('when commit message is empty', () => {
        it('merge message is set as new commit message', async () => {
          const {
            repository,
            observer,
            subscriptions
          } = await spec_helpers.wireUpObserver('merge-conflict');
          sub = subscriptions;
          await observer.start();
          spec_helpers.assert.strictEqual(repository.getCommitMessage(), '');
          await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
          await spec_helpers.expectEvents(repository, path.join('.git', 'MERGE_HEAD'));
          await spec_helpers.waitForCondition(async () => {
            return repository.getCommitMessage() === (await repository.getMergeMessage());
          });
        });
      });
      describe('when commit message contains unmodified template', () => {
        it('merge message is set as new commit message', async () => {
          const {
            repository,
            observer,
            subscriptions
          } = await spec_helpers.wireUpObserver('merge-conflict');
          sub = subscriptions;
          await observer.start();
          const templatePath = path.join(repository.getWorkingDirectoryPath() ?? '', 'added-to-both.txt');
          const templateText = index.fs.readFileSync(templatePath, 'utf8');
          await repository.git.setConfig('commit.template', templatePath);
          await spec_helpers.expectEvents(repository, path.join('.git', 'config'));
          await spec_helpers.waitForCondition(() => repository.getCommitMessage() === templateText);
          await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
          await spec_helpers.expectEvents(repository, path.join('.git', 'MERGE_HEAD'));
          await spec_helpers.waitForCondition(async () => {
            return repository.getCommitMessage() === (await repository.getMergeMessage());
          });
        });
      });
      describe('when commit message is "dirty"', () => {
        it('leaves commit message as is', async () => {
          const {
            repository,
            observer,
            subscriptions
          } = await spec_helpers.wireUpObserver('merge-conflict');
          sub = subscriptions;
          await observer.start();
          const dirtyMessage = 'foo bar baz';
          repository.setCommitMessage(dirtyMessage);
          await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
          await spec_helpers.expectEvents(repository, path.join('.git', 'MERGE_HEAD'));
          spec_helpers.assert.strictEqual(repository.getCommitMessage(), dirtyMessage);
        });
      });
      describe('when merge is aborted', () => {
        it('merge message gets cleared', async () => {
          const {
            repository,
            observer,
            subscriptions
          } = await spec_helpers.wireUpObserver('merge-conflict');
          sub = subscriptions;
          await observer.start();
          await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
          await spec_helpers.expectEvents(repository, path.join('.git', 'MERGE_HEAD'));
          await spec_helpers.waitForCondition(async () => {
            return repository.getCommitMessage() === (await repository.getMergeMessage());
          });
          await repository.abortMerge();
          await spec_helpers.expectEvents(repository, path.join('.git', 'MERGE_HEAD'));
          spec_helpers.assert.strictEqual(repository.getCommitMessage(), '');
        });
        describe('when commit message template is present', () => {
          it('sets template as commit message', async () => {
            const {
              repository,
              observer,
              subscriptions
            } = await spec_helpers.wireUpObserver('merge-conflict');
            sub = subscriptions;
            await observer.start();
            const templatePath = path.join(repository.getWorkingDirectoryPath() ?? '', 'added-to-both.txt');
            const templateText = index.fs.readFileSync(templatePath, 'utf8');
            await repository.git.setConfig('commit.template', templatePath);
            await spec_helpers.expectEvents(repository, path.join('.git', 'config'));
            await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
            await spec_helpers.expectEvents(repository, path.join('.git', 'MERGE_HEAD'));
            await spec_helpers.waitForCondition(async () => {
              return repository.getCommitMessage() === (await repository.getMergeMessage());
            });
            await repository.abortMerge();
            await spec_helpers.expectEvents(repository, path.join('.git', 'MERGE_HEAD'));
            await spec_helpers.waitForCondition(() => {
              let cm = repository.getCommitMessage();
              return cm === templateText;
            });
          });
        });
      });
    });
  });
});
