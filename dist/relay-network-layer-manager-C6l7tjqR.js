'use strict';

var util = require('util');
var _commonjsHelpers = require('./_commonjsHelpers-Cfy8GtE8.js');
var moment = require('./moment-CqgAsJ81.js');

function _interopNamespaceDefault(e) {
  var n = Object.create(null);
  if (e) {
    Object.keys(e).forEach(function (k) {
      if (k !== 'default') {
        var d = Object.getOwnPropertyDescriptor(e, k);
        Object.defineProperty(n, k, d.get ? d : {
          enumerable: true,
          get: function () { return e[k]; }
        });
      }
    });
  }
  n.default = e;
  return Object.freeze(n);
}

var util__namespace = /*#__PURE__*/_interopNamespaceDefault(util);

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayConcreteNode_1;
var hasRequiredRelayConcreteNode;

function requireRelayConcreteNode () {
	if (hasRequiredRelayConcreteNode) return RelayConcreteNode_1;
	hasRequiredRelayConcreteNode = 1;

	/**
	 * Represents a common GraphQL request with `text` (or persisted `id`) can be
	 * used to execute it, an `operation` containing information to normalize the
	 * results, and a `fragment` derived from that operation to read the response
	 * data (masking data from child fragments).
	 */

	/**
	 * Contains the `text` (or persisted `id`) required for executing a common
	 * GraphQL request.
	 */
	var RelayConcreteNode = {
	  CONDITION: 'Condition',
	  CLIENT_EXTENSION: 'ClientExtension',
	  DEFER: 'Defer',
	  FRAGMENT: 'Fragment',
	  FRAGMENT_SPREAD: 'FragmentSpread',
	  INLINE_FRAGMENT: 'InlineFragment',
	  LINKED_FIELD: 'LinkedField',
	  LINKED_HANDLE: 'LinkedHandle',
	  LITERAL: 'Literal',
	  LOCAL_ARGUMENT: 'LocalArgument',
	  MODULE_IMPORT: 'ModuleImport',
	  OPERATION: 'Operation',
	  REQUEST: 'Request',
	  ROOT_ARGUMENT: 'RootArgument',
	  SCALAR_FIELD: 'ScalarField',
	  SCALAR_HANDLE: 'ScalarHandle',
	  SPLIT_OPERATION: 'SplitOperation',
	  STREAM: 'Stream',
	  VARIABLE: 'Variable'
	};
	RelayConcreteNode_1 = RelayConcreteNode;
	return RelayConcreteNode_1;
}

var interopRequireDefault = {exports: {}};

var hasRequiredInteropRequireDefault;

function requireInteropRequireDefault () {
	if (hasRequiredInteropRequireDefault) return interopRequireDefault.exports;
	hasRequiredInteropRequireDefault = 1;
	(function (module) {
		function _interopRequireDefault(e) {
		  return e && e.__esModule ? e : {
		    "default": e
		  };
		}
		module.exports = _interopRequireDefault, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (interopRequireDefault));
	return interopRequireDefault.exports;
}

var objectSpread = {exports: {}};

var defineProperty = {exports: {}};

var toPropertyKey = {exports: {}};

var _typeof = {exports: {}};

var hasRequired_typeof;

function require_typeof () {
	if (hasRequired_typeof) return _typeof.exports;
	hasRequired_typeof = 1;
	(function (module) {
		function _typeof(o) {
		  "@babel/helpers - typeof";

		  return module.exports = _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) {
		    return typeof o;
		  } : function (o) {
		    return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
		  }, module.exports.__esModule = true, module.exports["default"] = module.exports, _typeof(o);
		}
		module.exports = _typeof, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (_typeof));
	return _typeof.exports;
}

var toPrimitive = {exports: {}};

var hasRequiredToPrimitive;

function requireToPrimitive () {
	if (hasRequiredToPrimitive) return toPrimitive.exports;
	hasRequiredToPrimitive = 1;
	(function (module) {
		var _typeof = require_typeof()["default"];
		function toPrimitive(t, r) {
		  if ("object" != _typeof(t) || !t) return t;
		  var e = t[Symbol.toPrimitive];
		  if (void 0 !== e) {
		    var i = e.call(t, r || "default");
		    if ("object" != _typeof(i)) return i;
		    throw new TypeError("@@toPrimitive must return a primitive value.");
		  }
		  return ("string" === r ? String : Number)(t);
		}
		module.exports = toPrimitive, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (toPrimitive));
	return toPrimitive.exports;
}

var hasRequiredToPropertyKey;

function requireToPropertyKey () {
	if (hasRequiredToPropertyKey) return toPropertyKey.exports;
	hasRequiredToPropertyKey = 1;
	(function (module) {
		var _typeof = require_typeof()["default"];
		var toPrimitive = requireToPrimitive();
		function toPropertyKey(t) {
		  var i = toPrimitive(t, "string");
		  return "symbol" == _typeof(i) ? i : i + "";
		}
		module.exports = toPropertyKey, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (toPropertyKey));
	return toPropertyKey.exports;
}

var hasRequiredDefineProperty;

function requireDefineProperty () {
	if (hasRequiredDefineProperty) return defineProperty.exports;
	hasRequiredDefineProperty = 1;
	(function (module) {
		var toPropertyKey = requireToPropertyKey();
		function _defineProperty(e, r, t) {
		  return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
		    value: t,
		    enumerable: true,
		    configurable: true,
		    writable: true
		  }) : e[r] = t, e;
		}
		module.exports = _defineProperty, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (defineProperty));
	return defineProperty.exports;
}

var hasRequiredObjectSpread;

function requireObjectSpread () {
	if (hasRequiredObjectSpread) return objectSpread.exports;
	hasRequiredObjectSpread = 1;
	(function (module) {
		var defineProperty = requireDefineProperty();
		function _objectSpread(e) {
		  for (var r = 1; r < arguments.length; r++) {
		    var t = null != arguments[r] ? Object(arguments[r]) : {},
		      o = Object.keys(t);
		    "function" == typeof Object.getOwnPropertySymbols && o.push.apply(o, Object.getOwnPropertySymbols(t).filter(function (e) {
		      return Object.getOwnPropertyDescriptor(t, e).enumerable;
		    })), o.forEach(function (r) {
		      defineProperty(e, r, t[r]);
		    });
		  }
		  return e;
		}
		module.exports = _objectSpread, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (objectSpread));
	return objectSpread.exports;
}

/**
 * Copyright (c) 2013-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 */

var invariant_1;
var hasRequiredInvariant;

function requireInvariant () {
	if (hasRequiredInvariant) return invariant_1;
	hasRequiredInvariant = 1;

	var validateFormat = process.env.NODE_ENV !== "production" ? function (format) {} : function (format) {
	  if (format === undefined) {
	    throw new Error('invariant(...): Second argument must be a string.');
	  }
	};
	/**
	 * Use invariant() to assert state which your program assumes to be true.
	 *
	 * Provide sprintf-style format (only %s is supported) and arguments to provide
	 * information about what broke and what you were expecting.
	 *
	 * The invariant message will be stripped in production, but the invariant will
	 * remain to ensure logic does not differ in production.
	 */

	function invariant(condition, format) {
	  for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
	    args[_key - 2] = arguments[_key];
	  }

	  validateFormat(format);

	  if (!condition) {
	    var error;

	    if (format === undefined) {
	      error = new Error('Minified exception occurred; use the non-minified dev environment ' + 'for the full error message and additional helpful warnings.');
	    } else {
	      var argIndex = 0;
	      error = new Error(format.replace(/%s/g, function () {
	        return String(args[argIndex++]);
	      }));
	      error.name = 'Invariant Violation';
	    }

	    error.framesToPop = 1; // Skip invariant's own stack frame.

	    throw error;
	  }
	}

	invariant_1 = invariant;
	return invariant_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayConcreteVariables;
var hasRequiredRelayConcreteVariables;

function requireRelayConcreteVariables () {
	if (hasRequiredRelayConcreteVariables) return RelayConcreteVariables;
	hasRequiredRelayConcreteVariables = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var invariant = requireInvariant();

	/**
	 * Determines the variables that are in scope for a fragment given the variables
	 * in scope at the root query as well as any arguments applied at the fragment
	 * spread via `@arguments`.
	 *
	 * Note that this is analagous to determining function arguments given a function call.
	 */
	function getFragmentVariables(fragment, rootVariables, argumentVariables) {
	  var variables;
	  fragment.argumentDefinitions.forEach(function (definition) {
	    if (argumentVariables.hasOwnProperty(definition.name)) {
	      return;
	    }

	    variables = variables || (0, _objectSpread2["default"])({}, argumentVariables);

	    switch (definition.kind) {
	      case 'LocalArgument':
	        variables[definition.name] = definition.defaultValue;
	        break;

	      case 'RootArgument':
	        if (!rootVariables.hasOwnProperty(definition.name)) {
	          /*
	           * Global variables passed as values of @arguments are not required to
	           * be declared unless they are used by the callee fragment or a
	           * descendant. In this case, the root variable may not be defined when
	           * resolving the callee's variables. The value is explicitly set to
	           * undefined to conform to the check in
	           * RelayStoreUtils.getStableVariableValue() that variable keys are all
	           * present.
	           */
	          variables[definition.name] = undefined;
	          break;
	        }

	        variables[definition.name] = rootVariables[definition.name];
	        break;

	      default:
	        process.env.NODE_ENV !== "production" ? invariant(false, 'RelayConcreteVariables: Unexpected node kind `%s` in fragment `%s`.', definition.kind, fragment.name) : invariant(false) ;
	    }
	  });
	  return variables || argumentVariables;
	}
	/**
	 * Determines the variables that are in scope for a given operation given values
	 * for some/all of its arguments. Extraneous input variables are filtered from
	 * the output, and missing variables are set to default values (if given in the
	 * operation's definition).
	 */


	function getOperationVariables(operation, variables) {
	  var operationVariables = {};
	  operation.argumentDefinitions.forEach(function (def) {
	    var value = def.defaultValue;

	    if (variables[def.name] != null) {
	      value = variables[def.name];
	    }

	    operationVariables[def.name] = value;
	  });
	  return operationVariables;
	}

	RelayConcreteVariables = {
	  getFragmentVariables: getFragmentVariables,
	  getOperationVariables: getOperationVariables
	};
	return RelayConcreteVariables;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayConnectionInterface_1;
var hasRequiredRelayConnectionInterface;

function requireRelayConnectionInterface () {
	if (hasRequiredRelayConnectionInterface) return RelayConnectionInterface_1;
	hasRequiredRelayConnectionInterface = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _defineProperty2 = _interopRequireDefault(requireDefineProperty());

	var CONNECTION_CALLS = {
	  after: true,
	  before: true,
	  find: true,
	  first: true,
	  last: true,
	  surrounds: true
	};
	var REQUIRED_RANGE_CALLS = {
	  find: true,
	  first: true,
	  last: true
	};
	var config = {
	  CLIENT_MUTATION_ID: 'clientMutationId',
	  CURSOR: 'cursor',

	  /**
	   * Whether `edges` fields are expected to have `source` fields.
	   */
	  EDGES_HAVE_SOURCE_FIELD: false,
	  EDGES: 'edges',
	  END_CURSOR: 'endCursor',
	  HAS_NEXT_PAGE: 'hasNextPage',
	  HAS_PREV_PAGE: 'hasPreviousPage',
	  NODE: 'node',
	  PAGE_INFO_TYPE: 'PageInfo',
	  PAGE_INFO: 'pageInfo',
	  START_CURSOR: 'startCursor'
	};
	/**
	 * @internal
	 *
	 * Defines logic relevant to the informal "Connection" GraphQL interface.
	 */

	var RelayConnectionInterface = {
	  inject: function inject(newConfig) {
	    config = newConfig;
	  },
	  get: function get() {
	    return config;
	  },

	  /**
	   * Checks whether a call exists strictly to encode which parts of a connection
	   * to fetch. Fields that only differ by connection call values should have the
	   * same identity.
	   */
	  isConnectionCall: function isConnectionCall(call) {
	    return CONNECTION_CALLS.hasOwnProperty(call.name);
	  },

	  /**
	   * Checks whether a set of calls on a connection supply enough information to
	   * fetch the range fields (i.e. `edges` and `page_info`).
	   */
	  hasRangeCalls: function hasRangeCalls(calls) {
	    return calls.some(function (call) {
	      return REQUIRED_RANGE_CALLS.hasOwnProperty(call.name);
	    });
	  },

	  /**
	   * Gets a default record representing a connection's `PAGE_INFO`.
	   */
	  getDefaultPageInfo: function getDefaultPageInfo() {
	    var _ref;

	    return _ref = {}, (0, _defineProperty2["default"])(_ref, config.END_CURSOR, null), (0, _defineProperty2["default"])(_ref, config.HAS_NEXT_PAGE, false), (0, _defineProperty2["default"])(_ref, config.HAS_PREV_PAGE, false), (0, _defineProperty2["default"])(_ref, config.START_CURSOR, null), _ref;
	  }
	};
	RelayConnectionInterface_1 = RelayConnectionInterface;
	return RelayConnectionInterface_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayDefaultHandleKey;
var hasRequiredRelayDefaultHandleKey;

function requireRelayDefaultHandleKey () {
	if (hasRequiredRelayDefaultHandleKey) return RelayDefaultHandleKey;
	hasRequiredRelayDefaultHandleKey = 1;

	RelayDefaultHandleKey = {
	  DEFAULT_HANDLE_KEY: ''
	};
	return RelayDefaultHandleKey;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var getRelayHandleKey_1;
var hasRequiredGetRelayHandleKey;

function requireGetRelayHandleKey () {
	if (hasRequiredGetRelayHandleKey) return getRelayHandleKey_1;
	hasRequiredGetRelayHandleKey = 1;

	var invariant = requireInvariant();

	var _require = requireRelayDefaultHandleKey(),
	    DEFAULT_HANDLE_KEY = _require.DEFAULT_HANDLE_KEY;
	/**
	 * @internal
	 *
	 * Helper to create a unique name for a handle field based on the handle name, handle key and
	 * source field.
	 */


	function getRelayHandleKey(handleName, key, fieldName) {
	  if (key && key !== DEFAULT_HANDLE_KEY) {
	    return "__".concat(key, "_").concat(handleName);
	  }

	  !(fieldName != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'getRelayHandleKey: Expected either `fieldName` or `key` in `handle` to be provided') : invariant(false) : void 0;
	  return "__".concat(fieldName, "_").concat(handleName);
	}

	getRelayHandleKey_1 = getRelayHandleKey;
	return getRelayHandleKey_1;
}

var emptyFunction_1;
var hasRequiredEmptyFunction;

function requireEmptyFunction () {
	if (hasRequiredEmptyFunction) return emptyFunction_1;
	hasRequiredEmptyFunction = 1;

	/**
	 * Copyright (c) 2013-present, Facebook, Inc.
	 *
	 * This source code is licensed under the MIT license found in the
	 * LICENSE file in the root directory of this source tree.
	 *
	 * 
	 */
	function makeEmptyFunction(arg) {
	  return function () {
	    return arg;
	  };
	}
	/**
	 * This function accepts and discards inputs; it has no side effects. This is
	 * primarily useful idiomatically for overridable function endpoints which
	 * always need to be callable, since JS lacks a null-call idiom ala Cocoa.
	 */


	var emptyFunction = function emptyFunction() {};

	emptyFunction.thatReturns = makeEmptyFunction;
	emptyFunction.thatReturnsFalse = makeEmptyFunction(false);
	emptyFunction.thatReturnsTrue = makeEmptyFunction(true);
	emptyFunction.thatReturnsNull = makeEmptyFunction(null);

	emptyFunction.thatReturnsThis = function () {
	  return this;
	};

	emptyFunction.thatReturnsArgument = function (arg) {
	  return arg;
	};

	emptyFunction_1 = emptyFunction;
	return emptyFunction_1;
}

/**
 * Copyright (c) 2014-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

var warning_1;
var hasRequiredWarning;

function requireWarning () {
	if (hasRequiredWarning) return warning_1;
	hasRequiredWarning = 1;

	var emptyFunction = requireEmptyFunction();
	/**
	 * Similar to invariant but only logs a warning if the condition is not met.
	 * This can be used to log issues in development environments in critical
	 * paths. Removing the logging code for production environments will keep the
	 * same logic and follow the same code paths.
	 */


	function printWarning(format) {
	  for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
	    args[_key - 1] = arguments[_key];
	  }

	  var argIndex = 0;
	  var message = 'Warning: ' + format.replace(/%s/g, function () {
	    return args[argIndex++];
	  });

	  if (typeof console !== 'undefined') {
	    console.error(message);
	  }

	  try {
	    // --- Welcome to debugging React ---
	    // This error was thrown as a convenience so that you can use this stack
	    // to find the callsite that caused this warning to fire.
	    throw new Error(message);
	  } catch (x) {}
	}

	var warning = process.env.NODE_ENV !== "production" ? function (condition, format) {
	  if (format === undefined) {
	    throw new Error('`warning(condition, format, ...args)` requires a warning ' + 'message argument');
	  }

	  if (!condition) {
	    for (var _len2 = arguments.length, args = new Array(_len2 > 2 ? _len2 - 2 : 0), _key2 = 2; _key2 < _len2; _key2++) {
	      args[_key2 - 2] = arguments[_key2];
	    }

	    printWarning.apply(void 0, [format].concat(args));
	  }
	} : emptyFunction;
	warning_1 = warning;
	return warning_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var ClientID;
var hasRequiredClientID;

function requireClientID () {
	if (hasRequiredClientID) return ClientID;
	hasRequiredClientID = 1;

	var PREFIX = 'client:';

	function generateClientID(id, storageKey, index) {
	  var key = id + ':' + storageKey;

	  if (index != null) {
	    key += ':' + index;
	  }

	  if (key.indexOf(PREFIX) !== 0) {
	    key = PREFIX + key;
	  }

	  return key;
	}

	function isClientID(id) {
	  return id.indexOf(PREFIX) === 0;
	}

	ClientID = {
	  generateClientID: generateClientID,
	  isClientID: isClientID
	};
	return ClientID;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayConnectionHandler;
var hasRequiredRelayConnectionHandler;

function requireRelayConnectionHandler () {
	if (hasRequiredRelayConnectionHandler) return RelayConnectionHandler;
	hasRequiredRelayConnectionHandler = 1;

	var RelayConnectionInterface = requireRelayConnectionInterface();

	var getRelayHandleKey = requireGetRelayHandleKey();

	var invariant = requireInvariant();

	var warning = requireWarning();

	var _require = requireClientID(),
	    generateClientID = _require.generateClientID;

	var CONNECTION = 'connection'; // Per-instance incrementing index used to generate unique edge IDs

	var NEXT_EDGE_INDEX = '__connection_next_edge_index';
	/**
	 * @public
	 *
	 * A default runtime handler for connection fields that appends newly fetched
	 * edges onto the end of a connection, regardless of the arguments used to fetch
	 * those edges.
	 */

	function update(store, payload) {
	  var record = store.get(payload.dataID);

	  if (!record) {
	    return;
	  }

	  var _RelayConnectionInter = RelayConnectionInterface.get(),
	      EDGES = _RelayConnectionInter.EDGES,
	      END_CURSOR = _RelayConnectionInter.END_CURSOR,
	      HAS_NEXT_PAGE = _RelayConnectionInter.HAS_NEXT_PAGE,
	      HAS_PREV_PAGE = _RelayConnectionInter.HAS_PREV_PAGE,
	      PAGE_INFO = _RelayConnectionInter.PAGE_INFO,
	      PAGE_INFO_TYPE = _RelayConnectionInter.PAGE_INFO_TYPE,
	      START_CURSOR = _RelayConnectionInter.START_CURSOR;

	  var serverConnection = record.getLinkedRecord(payload.fieldKey);
	  var serverPageInfo = serverConnection && serverConnection.getLinkedRecord(PAGE_INFO);

	  if (!serverConnection) {
	    record.setValue(null, payload.handleKey);
	    return;
	  }

	  var clientConnection = record.getLinkedRecord(payload.handleKey);
	  var clientPageInfo = clientConnection && clientConnection.getLinkedRecord(PAGE_INFO);

	  if (!clientConnection) {
	    // Initial fetch with data: copy fields from the server record
	    var connection = store.create(generateClientID(record.getDataID(), payload.handleKey), serverConnection.getType());
	    connection.setValue(0, NEXT_EDGE_INDEX);
	    connection.copyFieldsFrom(serverConnection);
	    var serverEdges = serverConnection.getLinkedRecords(EDGES);

	    if (serverEdges) {
	      serverEdges = serverEdges.map(function (edge) {
	        return buildConnectionEdge(store, connection, edge);
	      });
	      connection.setLinkedRecords(serverEdges, EDGES);
	    }

	    record.setLinkedRecord(connection, payload.handleKey);
	    clientPageInfo = store.create(generateClientID(connection.getDataID(), PAGE_INFO), PAGE_INFO_TYPE);
	    clientPageInfo.setValue(false, HAS_NEXT_PAGE);
	    clientPageInfo.setValue(false, HAS_PREV_PAGE);
	    clientPageInfo.setValue(null, END_CURSOR);
	    clientPageInfo.setValue(null, START_CURSOR);

	    if (serverPageInfo) {
	      clientPageInfo.copyFieldsFrom(serverPageInfo);
	    }

	    connection.setLinkedRecord(clientPageInfo, PAGE_INFO);
	  } else {
	    var _connection = clientConnection; // Subsequent fetches:
	    // - updated fields on the connection
	    // - merge prev/next edges, de-duplicating by node id
	    // - synthesize page info fields

	    var _serverEdges = serverConnection.getLinkedRecords(EDGES);

	    if (_serverEdges) {
	      _serverEdges = _serverEdges.map(function (edge) {
	        return buildConnectionEdge(store, _connection, edge);
	      });
	    }

	    var prevEdges = _connection.getLinkedRecords(EDGES);

	    var prevPageInfo = _connection.getLinkedRecord(PAGE_INFO);

	    _connection.copyFieldsFrom(serverConnection); // Reset EDGES and PAGE_INFO fields


	    if (prevEdges) {
	      _connection.setLinkedRecords(prevEdges, EDGES);
	    }

	    if (prevPageInfo) {
	      _connection.setLinkedRecord(prevPageInfo, PAGE_INFO);
	    }

	    var nextEdges = [];
	    var args = payload.args;

	    if (prevEdges && _serverEdges) {
	      if (args.after != null) {
	        // Forward pagination from the end of the connection: append edges
	        if (clientPageInfo && args.after === clientPageInfo.getValue(END_CURSOR)) {
	          var nodeIDs = new Set();
	          mergeEdges(prevEdges, nextEdges, nodeIDs);
	          mergeEdges(_serverEdges, nextEdges, nodeIDs);
	        } else {
	          process.env.NODE_ENV !== "production" ? warning(false, 'RelayConnectionHandler: Unexpected after cursor `%s`, edges must ' + 'be fetched from the end of the list (`%s`).', args.after, clientPageInfo && clientPageInfo.getValue(END_CURSOR)) : void 0;
	          return;
	        }
	      } else if (args.before != null) {
	        // Backward pagination from the start of the connection: prepend edges
	        if (clientPageInfo && args.before === clientPageInfo.getValue(START_CURSOR)) {
	          var _nodeIDs = new Set();

	          mergeEdges(_serverEdges, nextEdges, _nodeIDs);
	          mergeEdges(prevEdges, nextEdges, _nodeIDs);
	        } else {
	          process.env.NODE_ENV !== "production" ? warning(false, 'RelayConnectionHandler: Unexpected before cursor `%s`, edges must ' + 'be fetched from the beginning of the list (`%s`).', args.before, clientPageInfo && clientPageInfo.getValue(START_CURSOR)) : void 0;
	          return;
	        }
	      } else {
	        // The connection was refetched from the beginning/end: replace edges
	        nextEdges = _serverEdges;
	      }
	    } else if (_serverEdges) {
	      nextEdges = _serverEdges;
	    } else {
	      nextEdges = prevEdges;
	    } // Update edges only if they were updated, the null check is
	    // for Flow (prevEdges could be null).


	    if (nextEdges != null && nextEdges !== prevEdges) {
	      _connection.setLinkedRecords(nextEdges, EDGES);
	    } // Page info should be updated even if no new edge were returned.


	    if (clientPageInfo && serverPageInfo) {
	      if (args.after == null && args.before == null) {
	        // The connection was refetched from the beginning/end: replace
	        // page_info
	        clientPageInfo.copyFieldsFrom(serverPageInfo);
	      } else if (args.before != null || args.after == null && args.last) {
	        clientPageInfo.setValue(!!serverPageInfo.getValue(HAS_PREV_PAGE), HAS_PREV_PAGE);
	        var startCursor = serverPageInfo.getValue(START_CURSOR);

	        if (typeof startCursor === 'string') {
	          clientPageInfo.setValue(startCursor, START_CURSOR);
	        }
	      } else if (args.after != null || args.before == null && args.first) {
	        clientPageInfo.setValue(!!serverPageInfo.getValue(HAS_NEXT_PAGE), HAS_NEXT_PAGE);
	        var endCursor = serverPageInfo.getValue(END_CURSOR);

	        if (typeof endCursor === 'string') {
	          clientPageInfo.setValue(endCursor, END_CURSOR);
	        }
	      }
	    }
	  }
	}
	/**
	 * @public
	 *
	 * Given a record and the name of the schema field for which a connection was
	 * fetched, returns the linked connection record.
	 *
	 * Example:
	 *
	 * Given that data has already been fetched on some user `<id>` on the `friends`
	 * field:
	 *
	 * ```
	 * fragment FriendsFragment on User {
	 *   friends(first: 10) @connection(key: "FriendsFragment_friends") {
	 *    edges {
	 *      node {
	 *        id
	 *        }
	 *      }
	 *   }
	 * }
	 * ```
	 *
	 * The `friends` connection record can be accessed with:
	 *
	 * ```
	 * store => {
	 *   const user = store.get('<id>');
	 *   const friends = RelayConnectionHandler.getConnection(user, 'FriendsFragment_friends');
	 *   // Access fields on the connection:
	 *   const edges = friends.getLinkedRecords('edges');
	 * }
	 * ```
	 *
	 * TODO: t15733312
	 * Currently we haven't run into this case yet, but we need to add a `getConnections`
	 * that returns an array of the connections under the same `key` regardless of the variables.
	 */


	function getConnection(record, key, filters) {
	  var handleKey = getRelayHandleKey(CONNECTION, key, null);
	  return record.getLinkedRecord(handleKey, filters);
	}
	/**
	 * @public
	 *
	 * Inserts an edge after the given cursor, or at the end of the list if no
	 * cursor is provided.
	 *
	 * Example:
	 *
	 * Given that data has already been fetched on some user `<id>` on the `friends`
	 * field:
	 *
	 * ```
	 * fragment FriendsFragment on User {
	 *   friends(first: 10) @connection(key: "FriendsFragment_friends") {
	 *    edges {
	 *      node {
	 *        id
	 *        }
	 *      }
	 *   }
	 * }
	 * ```
	 *
	 * An edge can be appended with:
	 *
	 * ```
	 * store => {
	 *   const user = store.get('<id>');
	 *   const friends = RelayConnectionHandler.getConnection(user, 'FriendsFragment_friends');
	 *   const edge = store.create('<edge-id>', 'FriendsEdge');
	 *   RelayConnectionHandler.insertEdgeAfter(friends, edge);
	 * }
	 * ```
	 */


	function insertEdgeAfter(record, newEdge, cursor) {
	  var _RelayConnectionInter2 = RelayConnectionInterface.get(),
	      CURSOR = _RelayConnectionInter2.CURSOR,
	      EDGES = _RelayConnectionInter2.EDGES;

	  var edges = record.getLinkedRecords(EDGES);

	  if (!edges) {
	    record.setLinkedRecords([newEdge], EDGES);
	    return;
	  }

	  var nextEdges;

	  if (cursor == null) {
	    nextEdges = edges.concat(newEdge);
	  } else {
	    nextEdges = [];
	    var foundCursor = false;

	    for (var ii = 0; ii < edges.length; ii++) {
	      var edge = edges[ii];
	      nextEdges.push(edge);

	      if (edge == null) {
	        continue;
	      }

	      var edgeCursor = edge.getValue(CURSOR);

	      if (cursor === edgeCursor) {
	        nextEdges.push(newEdge);
	        foundCursor = true;
	      }
	    }

	    if (!foundCursor) {
	      nextEdges.push(newEdge);
	    }
	  }

	  record.setLinkedRecords(nextEdges, EDGES);
	}
	/**
	 * @public
	 *
	 * Creates an edge for a connection record, given a node and edge type.
	 */


	function createEdge(store, record, node, edgeType) {
	  var _RelayConnectionInter3 = RelayConnectionInterface.get(),
	      NODE = _RelayConnectionInter3.NODE; // An index-based client ID could easily conflict (unless it was
	  // auto-incrementing, but there is nowhere to the store the id)
	  // Instead, construct a client ID based on the connection ID and node ID,
	  // which will only conflict if the same node is added to the same connection
	  // twice. This is acceptable since the `insertEdge*` functions ignore
	  // duplicates.


	  var edgeID = generateClientID(record.getDataID(), node.getDataID());
	  var edge = store.get(edgeID);

	  if (!edge) {
	    edge = store.create(edgeID, edgeType);
	  }

	  edge.setLinkedRecord(node, NODE);
	  return edge;
	}
	/**
	 * @public
	 *
	 * Inserts an edge before the given cursor, or at the beginning of the list if
	 * no cursor is provided.
	 *
	 * Example:
	 *
	 * Given that data has already been fetched on some user `<id>` on the `friends`
	 * field:
	 *
	 * ```
	 * fragment FriendsFragment on User {
	 *   friends(first: 10) @connection(key: "FriendsFragment_friends") {
	 *    edges {
	 *      node {
	 *        id
	 *        }
	 *      }
	 *   }
	 * }
	 * ```
	 *
	 * An edge can be prepended with:
	 *
	 * ```
	 * store => {
	 *   const user = store.get('<id>');
	 *   const friends = RelayConnectionHandler.getConnection(user, 'FriendsFragment_friends');
	 *   const edge = store.create('<edge-id>', 'FriendsEdge');
	 *   RelayConnectionHandler.insertEdgeBefore(friends, edge);
	 * }
	 * ```
	 */


	function insertEdgeBefore(record, newEdge, cursor) {
	  var _RelayConnectionInter4 = RelayConnectionInterface.get(),
	      CURSOR = _RelayConnectionInter4.CURSOR,
	      EDGES = _RelayConnectionInter4.EDGES;

	  var edges = record.getLinkedRecords(EDGES);

	  if (!edges) {
	    record.setLinkedRecords([newEdge], EDGES);
	    return;
	  }

	  var nextEdges;

	  if (cursor == null) {
	    nextEdges = [newEdge].concat(edges);
	  } else {
	    nextEdges = [];
	    var foundCursor = false;

	    for (var ii = 0; ii < edges.length; ii++) {
	      var edge = edges[ii];

	      if (edge != null) {
	        var edgeCursor = edge.getValue(CURSOR);

	        if (cursor === edgeCursor) {
	          nextEdges.push(newEdge);
	          foundCursor = true;
	        }
	      }

	      nextEdges.push(edge);
	    }

	    if (!foundCursor) {
	      nextEdges.unshift(newEdge);
	    }
	  }

	  record.setLinkedRecords(nextEdges, EDGES);
	}
	/**
	 * @public
	 *
	 * Remove any edges whose `node.id` matches the given id.
	 */


	function deleteNode(record, nodeID) {
	  var _RelayConnectionInter5 = RelayConnectionInterface.get(),
	      EDGES = _RelayConnectionInter5.EDGES,
	      NODE = _RelayConnectionInter5.NODE;

	  var edges = record.getLinkedRecords(EDGES);

	  if (!edges) {
	    return;
	  }

	  var nextEdges;

	  for (var ii = 0; ii < edges.length; ii++) {
	    var edge = edges[ii];
	    var node = edge && edge.getLinkedRecord(NODE);

	    if (node != null && node.getDataID() === nodeID) {
	      if (nextEdges === undefined) {
	        nextEdges = edges.slice(0, ii);
	      }
	    } else if (nextEdges !== undefined) {
	      nextEdges.push(edge);
	    }
	  }

	  if (nextEdges !== undefined) {
	    record.setLinkedRecords(nextEdges, EDGES);
	  }
	}
	/**
	 * @internal
	 *
	 * Creates a copy of an edge with a unique ID based on per-connection-instance
	 * incrementing edge index. This is necessary to avoid collisions between edges,
	 * which can occur because (edge) client IDs are assigned deterministically
	 * based on the path from the nearest node with an id.
	 *
	 * Example: if the first N edges of the same connection are refetched, the edges
	 * from the second fetch will be assigned the same IDs as the first fetch, even
	 * though the nodes they point to may be different (or the same and in different
	 * order).
	 */


	function buildConnectionEdge(store, connection, edge) {
	  if (edge == null) {
	    return edge;
	  }

	  var _RelayConnectionInter6 = RelayConnectionInterface.get(),
	      EDGES = _RelayConnectionInter6.EDGES;

	  var edgeIndex = connection.getValue(NEXT_EDGE_INDEX);
	  !(typeof edgeIndex === 'number') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayConnectionHandler: Expected %s to be a number, got `%s`.', NEXT_EDGE_INDEX, edgeIndex) : invariant(false) : void 0;
	  var edgeID = generateClientID(connection.getDataID(), EDGES, edgeIndex);
	  var connectionEdge = store.create(edgeID, edge.getType());
	  connectionEdge.copyFieldsFrom(edge);
	  connection.setValue(edgeIndex + 1, NEXT_EDGE_INDEX);
	  return connectionEdge;
	}
	/**
	 * @internal
	 *
	 * Adds the source edges to the target edges, skipping edges with
	 * duplicate node ids.
	 */


	function mergeEdges(sourceEdges, targetEdges, nodeIDs) {
	  var _RelayConnectionInter7 = RelayConnectionInterface.get(),
	      NODE = _RelayConnectionInter7.NODE;

	  for (var ii = 0; ii < sourceEdges.length; ii++) {
	    var edge = sourceEdges[ii];

	    if (!edge) {
	      continue;
	    }

	    var node = edge.getLinkedRecord(NODE);
	    var nodeID = node && node.getDataID();

	    if (nodeID) {
	      if (nodeIDs.has(nodeID)) {
	        continue;
	      }

	      nodeIDs.add(nodeID);
	    }

	    targetEdges.push(edge);
	  }
	}

	RelayConnectionHandler = {
	  buildConnectionEdge: buildConnectionEdge,
	  createEdge: createEdge,
	  deleteNode: deleteNode,
	  getConnection: getConnection,
	  insertEdgeAfter: insertEdgeAfter,
	  insertEdgeBefore: insertEdgeBefore,
	  update: update
	};
	return RelayConnectionHandler;
}

var areEqual_1;
var hasRequiredAreEqual;

function requireAreEqual () {
	if (hasRequiredAreEqual) return areEqual_1;
	hasRequiredAreEqual = 1;

	/**
	 * Copyright (c) 2013-present, Facebook, Inc.
	 *
	 * This source code is licensed under the MIT license found in the
	 * LICENSE file in the root directory of this source tree.
	 *
	 * 
	 */
	var aStackPool = [];
	var bStackPool = [];
	/**
	 * Checks if two values are equal. Values may be primitives, arrays, or objects.
	 * Returns true if both arguments have the same keys and values.
	 *
	 * @see http://underscorejs.org
	 * @copyright 2009-2013 Jeremy Ashkenas, DocumentCloud Inc.
	 * @license MIT
	 */

	function areEqual(a, b) {
	  var aStack = aStackPool.length ? aStackPool.pop() : [];
	  var bStack = bStackPool.length ? bStackPool.pop() : [];
	  var result = eq(a, b, aStack, bStack);
	  aStack.length = 0;
	  bStack.length = 0;
	  aStackPool.push(aStack);
	  bStackPool.push(bStack);
	  return result;
	}

	function eq(a, b, aStack, bStack) {
	  if (a === b) {
	    // Identical objects are equal. `0 === -0`, but they aren't identical.
	    return a !== 0 || 1 / a == 1 / b;
	  }

	  if (a == null || b == null) {
	    // a or b can be `null` or `undefined`
	    return false;
	  }

	  if (typeof a != 'object' || typeof b != 'object') {
	    return false;
	  }

	  var objToStr = Object.prototype.toString;
	  var className = objToStr.call(a);

	  if (className != objToStr.call(b)) {
	    return false;
	  }

	  switch (className) {
	    case '[object String]':
	      return a == String(b);

	    case '[object Number]':
	      return isNaN(a) || isNaN(b) ? false : a == Number(b);

	    case '[object Date]':
	    case '[object Boolean]':
	      return +a == +b;

	    case '[object RegExp]':
	      return a.source == b.source && a.global == b.global && a.multiline == b.multiline && a.ignoreCase == b.ignoreCase;
	  } // Assume equality for cyclic structures.


	  var length = aStack.length;

	  while (length--) {
	    if (aStack[length] == a) {
	      return bStack[length] == b;
	    }
	  }

	  aStack.push(a);
	  bStack.push(b);
	  var size = 0; // Recursively compare objects and arrays.

	  if (className === '[object Array]') {
	    size = a.length;

	    if (size !== b.length) {
	      return false;
	    } // Deep compare the contents, ignoring non-numeric properties.


	    while (size--) {
	      if (!eq(a[size], b[size], aStack, bStack)) {
	        return false;
	      }
	    }
	  } else {
	    if (a.constructor !== b.constructor) {
	      return false;
	    }

	    if (a.hasOwnProperty('valueOf') && b.hasOwnProperty('valueOf')) {
	      return a.valueOf() == b.valueOf();
	    }

	    var keys = Object.keys(a);

	    if (keys.length != Object.keys(b).length) {
	      return false;
	    }

	    for (var i = 0; i < keys.length; i++) {
	      if (!eq(a[keys[i]], b[keys[i]], aStack, bStack)) {
	        return false;
	      }
	    }
	  }

	  aStack.pop();
	  bStack.pop();
	  return true;
	}

	areEqual_1 = areEqual;
	return areEqual_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var isScalarAndEqual_1;
var hasRequiredIsScalarAndEqual;

function requireIsScalarAndEqual () {
	if (hasRequiredIsScalarAndEqual) return isScalarAndEqual_1;
	hasRequiredIsScalarAndEqual = 1;
	/**
	 * A fast test to determine if two values are equal scalars:
	 * - compares scalars such as booleans, strings, numbers by value
	 * - compares functions by identity
	 * - returns false for complex values, since these cannot be cheaply tested for
	 *   equality (use `areEquals` instead)
	 */

	function isScalarAndEqual(valueA, valueB) {
	  return valueA === valueB && (valueA === null || typeof valueA !== 'object');
	}

	isScalarAndEqual_1 = isScalarAndEqual;
	return isScalarAndEqual_1;
}

/**
 * Copyright (c) 2013-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 */

var mapObject_1;
var hasRequiredMapObject;

function requireMapObject () {
	if (hasRequiredMapObject) return mapObject_1;
	hasRequiredMapObject = 1;

	var hasOwnProperty = Object.prototype.hasOwnProperty;
	/**
	 * Executes the provided `callback` once for each enumerable own property in the
	 * object and constructs a new object from the results. The `callback` is
	 * invoked with three arguments:
	 *
	 *  - the property value
	 *  - the property name
	 *  - the object being traversed
	 *
	 * Properties that are added after the call to `mapObject` will not be visited
	 * by `callback`. If the values of existing properties are changed, the value
	 * passed to `callback` will be the value at the time `mapObject` visits them.
	 * Properties that are deleted before being visited are not visited.
	 *
	 * @grep function objectMap()
	 * @grep function objMap()
	 *
	 * @param {?object} object
	 * @param {function} callback
	 * @param {*} context
	 * @return {?object}
	 */

	function mapObject(object, callback, context) {
	  if (!object) {
	    return null;
	  }

	  var result = {};

	  for (var name in object) {
	    if (hasOwnProperty.call(object, name)) {
	      result[name] = callback.call(context, object[name], name, object);
	    }
	  }

	  return result;
	}

	mapObject_1 = mapObject;
	return mapObject_1;
}

var toConsumableArray = {exports: {}};

var arrayWithoutHoles = {exports: {}};

var arrayLikeToArray = {exports: {}};

var hasRequiredArrayLikeToArray;

function requireArrayLikeToArray () {
	if (hasRequiredArrayLikeToArray) return arrayLikeToArray.exports;
	hasRequiredArrayLikeToArray = 1;
	(function (module) {
		function _arrayLikeToArray(r, a) {
		  (null == a || a > r.length) && (a = r.length);
		  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
		  return n;
		}
		module.exports = _arrayLikeToArray, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (arrayLikeToArray));
	return arrayLikeToArray.exports;
}

var hasRequiredArrayWithoutHoles;

function requireArrayWithoutHoles () {
	if (hasRequiredArrayWithoutHoles) return arrayWithoutHoles.exports;
	hasRequiredArrayWithoutHoles = 1;
	(function (module) {
		var arrayLikeToArray = requireArrayLikeToArray();
		function _arrayWithoutHoles(r) {
		  if (Array.isArray(r)) return arrayLikeToArray(r);
		}
		module.exports = _arrayWithoutHoles, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (arrayWithoutHoles));
	return arrayWithoutHoles.exports;
}

var iterableToArray = {exports: {}};

var hasRequiredIterableToArray;

function requireIterableToArray () {
	if (hasRequiredIterableToArray) return iterableToArray.exports;
	hasRequiredIterableToArray = 1;
	(function (module) {
		function _iterableToArray(r) {
		  if ("undefined" != typeof Symbol && null != r[Symbol.iterator] || null != r["@@iterator"]) return Array.from(r);
		}
		module.exports = _iterableToArray, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (iterableToArray));
	return iterableToArray.exports;
}

var unsupportedIterableToArray = {exports: {}};

var hasRequiredUnsupportedIterableToArray;

function requireUnsupportedIterableToArray () {
	if (hasRequiredUnsupportedIterableToArray) return unsupportedIterableToArray.exports;
	hasRequiredUnsupportedIterableToArray = 1;
	(function (module) {
		var arrayLikeToArray = requireArrayLikeToArray();
		function _unsupportedIterableToArray(r, a) {
		  if (r) {
		    if ("string" == typeof r) return arrayLikeToArray(r, a);
		    var t = {}.toString.call(r).slice(8, -1);
		    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? arrayLikeToArray(r, a) : void 0;
		  }
		}
		module.exports = _unsupportedIterableToArray, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (unsupportedIterableToArray));
	return unsupportedIterableToArray.exports;
}

var nonIterableSpread = {exports: {}};

var hasRequiredNonIterableSpread;

function requireNonIterableSpread () {
	if (hasRequiredNonIterableSpread) return nonIterableSpread.exports;
	hasRequiredNonIterableSpread = 1;
	(function (module) {
		function _nonIterableSpread() {
		  throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
		}
		module.exports = _nonIterableSpread, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (nonIterableSpread));
	return nonIterableSpread.exports;
}

var hasRequiredToConsumableArray;

function requireToConsumableArray () {
	if (hasRequiredToConsumableArray) return toConsumableArray.exports;
	hasRequiredToConsumableArray = 1;
	(function (module) {
		var arrayWithoutHoles = requireArrayWithoutHoles();
		var iterableToArray = requireIterableToArray();
		var unsupportedIterableToArray = requireUnsupportedIterableToArray();
		var nonIterableSpread = requireNonIterableSpread();
		function _toConsumableArray(r) {
		  return arrayWithoutHoles(r) || iterableToArray(r) || unsupportedIterableToArray(r) || nonIterableSpread();
		}
		module.exports = _toConsumableArray, module.exports.__esModule = true, module.exports["default"] = module.exports; 
	} (toConsumableArray));
	return toConsumableArray.exports;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var stableCopy_1;
var hasRequiredStableCopy;

function requireStableCopy () {
	if (hasRequiredStableCopy) return stableCopy_1;
	hasRequiredStableCopy = 1;
	/**
	 * Creates a copy of the provided value, ensuring any nested objects have their
	 * keys sorted such that equivalent values would have identical JSON.stringify
	 * results.
	 */

	function stableCopy(value) {
	  if (!value || typeof value !== 'object') {
	    return value;
	  }

	  if (Array.isArray(value)) {
	    return value.map(stableCopy);
	  }

	  var keys = Object.keys(value).sort();
	  var stable = {};

	  for (var i = 0; i < keys.length; i++) {
	    stable[keys[i]] = stableCopy(value[keys[i]]);
	  }

	  return stable;
	}

	stableCopy_1 = stableCopy;
	return stableCopy_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayStoreUtils_1;
var hasRequiredRelayStoreUtils;

function requireRelayStoreUtils () {
	if (hasRequiredRelayStoreUtils) return RelayStoreUtils_1;
	hasRequiredRelayStoreUtils = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _toConsumableArray2 = _interopRequireDefault(requireToConsumableArray());

	var RelayConcreteNode = requireRelayConcreteNode();

	var getRelayHandleKey = requireGetRelayHandleKey();

	var invariant = requireInvariant();

	var stableCopy = requireStableCopy();

	var VARIABLE = RelayConcreteNode.VARIABLE;
	var MODULE_COMPONENT_KEY_PREFIX = '__module_component_';
	var MODULE_OPERATION_KEY_PREFIX = '__module_operation_';
	/**
	 * Returns the values of field/fragment arguments as an object keyed by argument
	 * names. Guaranteed to return a result with stable ordered nested values.
	 */

	function getArgumentValues(args, variables) {
	  var values = {};
	  args.forEach(function (arg) {
	    if (arg.kind === VARIABLE) {
	      // Variables are provided at runtime and are not guaranteed to be stable.
	      values[arg.name] = getStableVariableValue(arg.variableName, variables);
	    } else {
	      // The Relay compiler generates stable ConcreteArgument values.
	      values[arg.name] = arg.value;
	    }
	  });
	  return values;
	}
	/**
	 * Given a handle field and variable values, returns a key that can be used to
	 * uniquely identify the combination of the handle name and argument values.
	 *
	 * Note: the word "storage" here refers to the fact this key is primarily used
	 * when writing the results of a key in a normalized graph or "store". This
	 * name was used in previous implementations of Relay internals and is also
	 * used here for consistency.
	 */


	function getHandleStorageKey(handleField, variables) {
	  var dynamicKey = handleField.dynamicKey,
	      handle = handleField.handle,
	      key = handleField.key,
	      name = handleField.name,
	      args = handleField.args,
	      filters = handleField.filters;
	  var handleName = getRelayHandleKey(handle, key, name);
	  var filterArgs = null;

	  if (args && filters && args.length !== 0 && filters.length !== 0) {
	    filterArgs = args.filter(function (arg) {
	      return filters.indexOf(arg.name) > -1;
	    });
	  }

	  if (dynamicKey) {
	    // "Sort" the arguments by argument name: this is done by the compiler for
	    // user-supplied arguments but the dynamic argument must also be in sorted
	    // order.  Note that dynamic key argument name is double-underscore-
	    // -prefixed, and a double-underscore prefix is disallowed for user-supplied
	    // argument names, so there's no need to actually sort.
	    filterArgs = filterArgs != null ? [dynamicKey].concat((0, _toConsumableArray2["default"])(filterArgs)) : [dynamicKey];
	  }

	  if (filterArgs === null) {
	    return handleName;
	  } else {
	    return formatStorageKey(handleName, getArgumentValues(filterArgs, variables));
	  }
	}
	/**
	 * Given a field and variable values, returns a key that can be used to
	 * uniquely identify the combination of the field name and argument values.
	 *
	 * Note: the word "storage" here refers to the fact this key is primarily used
	 * when writing the results of a key in a normalized graph or "store". This
	 * name was used in previous implementations of Relay internals and is also
	 * used here for consistency.
	 */


	function getStorageKey(field, variables) {
	  if (field.storageKey) {
	    // TODO T23663664: Handle nodes do not yet define a static storageKey.
	    return field.storageKey;
	  }

	  var args = field.args,
	      name = field.name;
	  return args && args.length !== 0 ? formatStorageKey(name, getArgumentValues(args, variables)) : name;
	}
	/**
	 * Given a `name` (eg. "foo") and an object representing argument values
	 * (eg. `{orberBy: "name", first: 10}`) returns a unique storage key
	 * (ie. `foo{"first":10,"orderBy":"name"}`).
	 *
	 * This differs from getStorageKey which requires a ConcreteNode where arguments
	 * are assumed to already be sorted into a stable order.
	 */


	function getStableStorageKey(name, args) {
	  return formatStorageKey(name, stableCopy(args));
	}
	/**
	 * Given a name and argument values, format a storage key.
	 *
	 * Arguments and the values within them are expected to be ordered in a stable
	 * alphabetical ordering.
	 */


	function formatStorageKey(name, argValues) {
	  if (!argValues) {
	    return name;
	  }

	  var values = [];

	  for (var _argName in argValues) {
	    if (argValues.hasOwnProperty(_argName)) {
	      var value = argValues[_argName];

	      if (value != null) {
	        // $FlowFixMe(>=0.95.0) JSON.stringify can return undefined
	        values.push(_argName + ':' + JSON.stringify(value));
	      }
	    }
	  }

	  return values.length === 0 ? name : name + "(".concat(values.join(','), ")");
	}
	/**
	 * Given Variables and a variable name, return a variable value with
	 * all values in a stable order.
	 */


	function getStableVariableValue(name, variables) {
	  !variables.hasOwnProperty(name) ? process.env.NODE_ENV !== "production" ? invariant(false, 'getVariableValue(): Undefined variable `%s`.', name) : invariant(false) : void 0;
	  return stableCopy(variables[name]);
	}

	function getModuleComponentKey(documentName) {
	  return "".concat(MODULE_COMPONENT_KEY_PREFIX).concat(documentName);
	}

	function getModuleOperationKey(documentName) {
	  return "".concat(MODULE_OPERATION_KEY_PREFIX).concat(documentName);
	}
	/**
	 * Constants shared by all implementations of RecordSource/MutableRecordSource/etc.
	 */


	var RelayStoreUtils = {
	  FRAGMENTS_KEY: '__fragments',
	  FRAGMENT_OWNER_KEY: '__fragmentOwner',
	  FRAGMENT_PROP_NAME_KEY: '__fragmentPropName',
	  MODULE_COMPONENT_KEY: '__module_component',
	  // alias returned by Reader
	  ID_KEY: '__id',
	  REF_KEY: '__ref',
	  REFS_KEY: '__refs',
	  ROOT_ID: 'client:root',
	  ROOT_TYPE: '__Root',
	  TYPENAME_KEY: '__typename',
	  UNPUBLISH_RECORD_SENTINEL: Object.freeze({
	    __UNPUBLISH_RECORD_SENTINEL: true
	  }),
	  UNPUBLISH_FIELD_SENTINEL: Object.freeze({
	    __UNPUBLISH_FIELD_SENTINEL: true
	  }),
	  getArgumentValues: getArgumentValues,
	  getHandleStorageKey: getHandleStorageKey,
	  getStorageKey: getStorageKey,
	  getStableStorageKey: getStableStorageKey,
	  getModuleComponentKey: getModuleComponentKey,
	  getModuleOperationKey: getModuleOperationKey
	};
	RelayStoreUtils_1 = RelayStoreUtils;
	return RelayStoreUtils_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayModernFragmentOwner;
var hasRequiredRelayModernFragmentOwner;

function requireRelayModernFragmentOwner () {
	if (hasRequiredRelayModernFragmentOwner) return RelayModernFragmentOwner;
	hasRequiredRelayModernFragmentOwner = 1;

	var invariant = requireInvariant();

	var mapObject = requireMapObject();

	var _require = requireRelayStoreUtils(),
	    FRAGMENT_OWNER_KEY = _require.FRAGMENT_OWNER_KEY;

	function getSingularFragmentOwner(fragmentNode, fragmentRef) {
	  var _fragmentRef$FRAGMENT;

	  if (fragmentRef == null) {
	    return null;
	  }

	  !(typeof fragmentRef === 'object') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernFragmentOwner: Expected value for fragment `%s` to be an object, got ' + '`%s`.', fragmentNode.name, typeof fragmentRef) : invariant(false) : void 0;
	  var owner = (_fragmentRef$FRAGMENT = fragmentRef[FRAGMENT_OWNER_KEY]) !== null && _fragmentRef$FRAGMENT !== void 0 ? _fragmentRef$FRAGMENT : null;
	  return owner;
	}

	function getPluralFragmentOwner(fragmentNode, fragmentRef) {
	  return fragmentRef.map(function (ref) {
	    return getSingularFragmentOwner(fragmentNode, ref);
	  });
	}
	/**
	 * @public
	 * Extracts the fragment owner associated with the given fragment reference.
	 * TODO(T39494051) - This helper function will become unnecessary once we're
	 * using fragment ownership by default
	 */


	function getFragmentOwner(fragmentNode, fragmentRef) {
	  if (Array.isArray(fragmentRef)) {
	    return getPluralFragmentOwner(fragmentNode, fragmentRef);
	  }

	  return getSingularFragmentOwner(fragmentNode, fragmentRef);
	}
	/**
	 * @public
	 * Given a map of key -> fragment nodes, and a map of key -> fragment refs,
	 * extracts and returns a map of key -> associated fragment owner.
	 * This is useful to construct the argument required by getSelectorsFromObject
	 * TODO(T39494051) - This helper function will become unnecessary once we're
	 * using fragment ownership by default
	 */


	function getFragmentOwners(fragmentNodes, fragmentRefs) {
	  return mapObject(fragmentNodes, function (fragmentNode, key) {
	    var fragmentRef = fragmentRefs[key];
	    return getFragmentOwner(fragmentNode, // $FlowFixMe - TODO T39154660 Use FragmentPointer type instead of mixed
	    fragmentRef);
	  });
	}

	RelayModernFragmentOwner = {
	  getFragmentOwner: getFragmentOwner,
	  getFragmentOwners: getFragmentOwners
	};
	return RelayModernFragmentOwner;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayModernSelector;
var hasRequiredRelayModernSelector;

function requireRelayModernSelector () {
	if (hasRequiredRelayModernSelector) return RelayModernSelector;
	hasRequiredRelayModernSelector = 1;

	var areEqual = requireAreEqual();

	var invariant = requireInvariant();

	var warning = requireWarning();

	var _require = requireRelayConcreteVariables(),
	    getFragmentVariables = _require.getFragmentVariables;

	var _require2 = requireRelayStoreUtils(),
	    FRAGMENT_OWNER_KEY = _require2.FRAGMENT_OWNER_KEY,
	    FRAGMENTS_KEY = _require2.FRAGMENTS_KEY,
	    ID_KEY = _require2.ID_KEY;

	/**
	 * @public
	 *
	 * Given the result `item` from a parent that fetched `fragment`, creates a
	 * selector that can be used to read the results of that fragment for that item.
	 *
	 * Example:
	 *
	 * Given two fragments as follows:
	 *
	 * ```
	 * fragment Parent on User {
	 *   id
	 *   ...Child
	 * }
	 * fragment Child on User {
	 *   name
	 * }
	 * ```
	 *
	 * And given some object `parent` that is the results of `Parent` for id "4",
	 * the results of `Child` can be accessed by first getting a selector and then
	 * using that selector to `lookup()` the results against the environment:
	 *
	 * ```
	 * const childSelector = getSingularSelector(queryVariables, Child, parent);
	 * const childData = environment.lookup(childSelector).data;
	 * ```
	 */
	function getSingularSelector(operationVariables, fragment, item, explicitOwner) {
	  !(typeof item === 'object' && item !== null && !Array.isArray(item)) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected value for fragment `%s` to be an object, got ' + '`%s`.', fragment.name, JSON.stringify(item)) : invariant(false) : void 0;
	  var dataID = item[ID_KEY];
	  var fragments = item[FRAGMENTS_KEY];

	  if (typeof dataID === 'string' && typeof fragments === 'object' && fragments !== null && typeof fragments[fragment.name] === 'object' && fragments[fragment.name] !== null) {
	    var _ref, _explicitOwner;

	    var argumentVariables = fragments[fragment.name]; // We only use the owner to compute the selector variables if an owner
	    // was explicitly passed by the caller, for backwards compatibility.
	    // See TODO(T39494051) for details

	    if (explicitOwner != null && typeof explicitOwner === 'object') {
	      var ownerOperationVariables = explicitOwner.variables;

	      var _fragmentVariables = getFragmentVariables(fragment, ownerOperationVariables,
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */
	      argumentVariables);

	      return {
	        owner: explicitOwner,
	        selector: {
	          dataID: dataID,
	          node: fragment,
	          variables: _fragmentVariables
	        }
	      };
	    } // For convenience, we read and pass through the owner if one
	    // is present in the fragment reference (`item`), but we only
	    // use the owner to compute the selector variables if an owner was
	    // explicitly passed by the caller, for backwards compatibility.
	    // See TODO(T39494051) for details


	    var owner = (_ref = (_explicitOwner = explicitOwner) !== null && _explicitOwner !== void 0 ? _explicitOwner : item[FRAGMENT_OWNER_KEY]) !== null && _ref !== void 0 ? _ref : null;
	    var fragmentVariables = getFragmentVariables(fragment, operationVariables,
	    /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	     * suppresses an error found when Flow v0.98 was deployed. To see the
	     * error delete this comment and run Flow. */
	    argumentVariables);
	    return {
	      // $FlowFixMe - TODO T39154660
	      owner: owner,
	      selector: {
	        dataID: dataID,
	        node: fragment,
	        variables: fragmentVariables
	      }
	    };
	  }

	  if (process.env.NODE_ENV !== "production") {
	    var stringifiedItem = JSON.stringify(item);

	    if (stringifiedItem.length > 499) {
	      stringifiedItem = stringifiedItem.substr(0, 498) + "\u2026";
	    }

	    process.env.NODE_ENV !== "production" ? warning(false, 'RelayModernSelector: Expected object to contain data for fragment `%s`, got ' + '`%s`. Make sure that the parent operation/fragment included fragment ' + '`...%s` without `@relay(mask: false)`.', fragment.name, stringifiedItem, fragment.name) : void 0;
	  }

	  return null;
	}
	/**
	 * @public
	 *
	 * Given the result `items` from a parent that fetched `fragment`, creates a
	 * selector that can be used to read the results of that fragment on those
	 * items. This is similar to `getSingularSelector` but for "plural" fragments that
	 * expect an array of results and therefore return an array of selectors.
	 */


	function getPluralSelector(operationVariables, fragment, items, owners) {
	  var selectors = null;

	  if (process.env.NODE_ENV !== "production") {
	    if (owners != null) {
	      process.env.NODE_ENV !== "production" ? warning(items.length === owners.length, 'RelayModernSelector: Expected number of plural values for fragment ' + '`%s` to match number of owners. Received %s values and %s owners.', fragment.name, items.length, owners.length) : void 0;
	    }
	  }

	  items.forEach(function (item, ii) {
	    var owner = owners != null ? owners[ii] : null;
	    var selector = item != null ? getSingularSelector(operationVariables, fragment, item, owner) : null;

	    if (selector != null) {
	      selectors = selectors || [];
	      selectors.push(selector);
	    }
	  });
	  return selectors;
	}

	function getSelector(operationVariables, fragment, item, explicitOwner) {
	  var selectorOrSelectors;

	  if (item == null) {
	    selectorOrSelectors = item;
	  } else if (fragment.metadata && fragment.metadata.plural === true) {
	    !Array.isArray(item) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected value for fragment `%s` to be an array, got `%s`. ' + 'Remove `@relay(plural: true)` from fragment `%s` to allow the prop to be an object.', fragment.name, JSON.stringify(item), fragment.name) : invariant(false) : void 0;

	    if (explicitOwner !== undefined) {
	      !Array.isArray(explicitOwner) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected explcitly provided owner for ' + 'fragment `%s` to be an array, got `%s`.', fragment.name, JSON.stringify(explicitOwner)) : invariant(false) : void 0;
	      selectorOrSelectors = getPluralSelector(operationVariables, fragment,
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */
	      item, explicitOwner);
	    } else {
	      selectorOrSelectors = getPluralSelector(operationVariables, fragment,
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */
	      item);
	    }
	  } else {
	    !!Array.isArray(item) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected value for fragment `%s` to be an object, got `%s`. ' + 'Add `@relay(plural: true)` to fragment `%s` to allow the prop to be an array of items.', fragment.name, JSON.stringify(item), fragment.name) : invariant(false) : void 0;

	    if (explicitOwner != null) {
	      !!Array.isArray(explicitOwner) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected explcitly provided owner for ' + 'fragment `%s` not to be an array, got `%s`.', fragment.name, JSON.stringify(explicitOwner)) : invariant(false) : void 0;
	      selectorOrSelectors = getSingularSelector(operationVariables, fragment, item, explicitOwner);
	    } else {
	      selectorOrSelectors = getSingularSelector(operationVariables, fragment, item);
	    }
	  }

	  return selectorOrSelectors;
	}
	/**
	 * @public
	 *
	 * Given a mapping of keys -> results and a mapping of keys -> fragments,
	 * extracts the selectors for those fragments from the results.
	 *
	 * The canonical use-case for this function is ReactRelayFragmentContainer, which
	 * uses this function to convert (props, fragments) into selectors so that it
	 * can read the results to pass to the inner component.
	 */


	function getSelectorsFromObject(operationVariables, fragments, object, owners) {
	  var selectors = {};

	  for (var _key in fragments) {
	    if (fragments.hasOwnProperty(_key)) {
	      var fragment = fragments[_key];
	      var item = object[_key];

	      if (owners != null) {
	        !owners.hasOwnProperty(_key) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected explcitly provided owner for ' + 'fragment `%s` under key `%s` to exist.', fragment.name, _key) : invariant(false) : void 0;
	        var explicitOwner = owners[_key];
	        selectors[_key] = getSelector(operationVariables, fragment, item, explicitOwner);
	      } else {
	        selectors[_key] = getSelector(operationVariables, fragment, item);
	      }
	    }
	  }

	  return selectors;
	}
	/**
	 * @public
	 *
	 * Given a mapping of keys -> results and a mapping of keys -> fragments,
	 * extracts a mapping of keys -> id(s) of the results.
	 *
	 * Similar to `getSelectorsFromObject()`, this function can be useful in
	 * determining the "identity" of the props passed to a component.
	 */


	function getDataIDsFromObject(fragments, object) {
	  var ids = {};

	  for (var _key2 in fragments) {
	    if (fragments.hasOwnProperty(_key2)) {
	      var fragment = fragments[_key2];
	      var item = object[_key2];
	      ids[_key2] = getDataIDsFromFragment(fragment, item);
	    }
	  }

	  return ids;
	}

	function getDataIDsFromFragment(fragment, item) {
	  var idOrIDs;

	  if (item == null) {
	    idOrIDs = item;
	  } else if (fragment.metadata && fragment.metadata.plural === true) {
	    !Array.isArray(item) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected value for fragment `%s` to be an array, got `%s`. ' + 'Remove `@relay(plural: true)` from fragment `%s` to allow the prop to be an object.', fragment.name, JSON.stringify(item), fragment.name) : invariant(false) : void 0;
	    /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	     * suppresses an error found when Flow v0.98 was deployed. To see the error
	     * delete this comment and run Flow. */

	    idOrIDs = getDataIDs(fragment, item);
	  } else {
	    !!Array.isArray(item) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernFragmentSpecResolver: Expected value for fragment `%s` to be an object, got `%s`. ' + 'Add `@relay(plural: true)` to fragment `%s` to allow the prop to be an array of items.', fragment.name, JSON.stringify(item), fragment.name) : invariant(false) : void 0;
	    idOrIDs = getDataID(fragment, item);
	  }

	  return idOrIDs;
	}
	/**
	 * @internal
	 */


	function getDataIDs(fragment, items) {
	  var ids;
	  items.forEach(function (item) {
	    var id = item != null ? getDataID(fragment, item) : null;

	    if (id != null) {
	      ids = ids || [];
	      ids.push(id);
	    }
	  });
	  return ids || null;
	}
	/**
	 * @internal
	 */


	function getDataID(fragment, item) {
	  !(typeof item === 'object' && item !== null && !Array.isArray(item)) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected value for fragment `%s` to be an object, got ' + '`%s`.', fragment.name, JSON.stringify(item)) : invariant(false) : void 0;
	  var dataID = item[ID_KEY];

	  if (typeof dataID === 'string') {
	    return dataID;
	  }

	  process.env.NODE_ENV !== "production" ? warning(false, 'RelayModernSelector: Expected object to contain data for fragment `%s`, got ' + '`%s`. Make sure that the parent operation/fragment included fragment ' + '`...%s` without `@relay(mask: false)`.', fragment.name, JSON.stringify(item), fragment.name) : void 0;
	  return null;
	}
	/**
	 * @public
	 *
	 * Given a mapping of keys -> results and a mapping of keys -> fragments,
	 * extracts the merged variables that would be in scope for those
	 * fragments/results.
	 *
	 * This can be useful in determing what varaibles were used to fetch the data
	 * for a Relay container, for example.
	 */


	function getVariablesFromObject(operationVariables, fragments, object, owners) {
	  var variables = {};

	  for (var _key3 in fragments) {
	    if (fragments.hasOwnProperty(_key3)) {
	      var fragment = fragments[_key3];
	      var item = object[_key3];

	      if (owners != null) {
	        !owners.hasOwnProperty(_key3) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected explcitly provided owner for ' + 'fragment `%s` under key `%s` to exist.', fragment.name, _key3) : invariant(false) : void 0;
	        var explicitOwner = owners[_key3];
	        var itemVariables = getVariablesFromFragment(operationVariables, fragment, item, explicitOwner);
	        Object.assign(variables, itemVariables);
	      } else {
	        var _itemVariables = getVariablesFromFragment(operationVariables, fragment, item);

	        Object.assign(variables, _itemVariables);
	      }
	    }
	  }

	  return variables;
	}

	function getVariablesFromFragment(operationVariables, fragment, item, explicitOwner) {
	  var _fragment$metadata;

	  if (item == null) {
	    return {};
	  } else if (((_fragment$metadata = fragment.metadata) === null || _fragment$metadata === void 0 ? void 0 : _fragment$metadata.plural) === true) {
	    !Array.isArray(item) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected value for fragment `%s` to be an array, got `%s`. ' + 'Remove `@relay(plural: true)` from fragment `%s` to allow the prop to be an object.', fragment.name, JSON.stringify(item), fragment.name) : invariant(false) : void 0;

	    if (explicitOwner !== undefined) {
	      !Array.isArray(explicitOwner) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected explcitly provided owner for ' + 'fragment `%s` to be an array, got `%s`.', fragment.name, JSON.stringify(explicitOwner)) : invariant(false) : void 0;
	      return getVariablesFromPluralFragment(operationVariables, fragment,
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */
	      item, explicitOwner);
	    } else {
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */
	      return getVariablesFromPluralFragment(operationVariables, fragment, item);
	    }
	  } else {
	    !!Array.isArray(item) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernFragmentSpecResolver: Expected value for fragment `%s` to be an object, got `%s`. ' + 'Add `@relay(plural: true)` to fragment `%s` to allow the prop to be an array of items.', fragment.name, JSON.stringify(item), fragment.name) : invariant(false) : void 0;

	    if (explicitOwner !== undefined) {
	      !!Array.isArray(explicitOwner) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernSelector: Expected explcitly provided owner for ' + 'fragment `%s` not to be an array, got `%s`.', fragment.name, JSON.stringify(explicitOwner)) : invariant(false) : void 0;
	      return getVariablesFromSingularFragment(operationVariables, fragment, item, explicitOwner) || {};
	    } else {
	      return getVariablesFromSingularFragment(operationVariables, fragment, item) || {};
	    }
	  }
	}

	function getVariablesFromSingularFragment(operationVariables, fragment, item, owner) {
	  var ownedSelector = getSingularSelector(operationVariables, fragment, item, owner);

	  if (!ownedSelector) {
	    return null;
	  }

	  return ownedSelector.selector.variables;
	}

	function getVariablesFromPluralFragment(operationVariables, fragment, items, owners) {
	  var variables = {};
	  items.forEach(function (value, ii) {
	    if (value != null) {
	      var owner = owners != null ? owners[ii] : null;
	      var itemVariables = getVariablesFromSingularFragment(operationVariables, fragment, value, owner);

	      if (itemVariables) {
	        Object.assign(variables, itemVariables);
	      }
	    }
	  });
	  return variables;
	}
	/**
	 * @public
	 *
	 * Determine if two selectors are equal (represent the same selection). Note
	 * that this function returns `false` when the two queries/fragments are
	 * different objects, even if they select the same fields.
	 */


	function areEqualSelectors(thisSelector, thatSelector) {
	  var areVariablesEqual = areEqual(thisSelector.selector.variables, thatSelector.selector.variables);
	  var areReaderSelectorsEqual = thisSelector.selector.dataID === thatSelector.selector.dataID && thisSelector.selector.node === thatSelector.selector.node && areVariablesEqual; // NOTE: With fragment ownership we need to also compare if
	  // the owners attached to the selectors are the same, otherwise we might
	  // skip setting a new selector that has a new owner.

	  return areReaderSelectorsEqual && thisSelector.owner === thatSelector.owner;
	}

	RelayModernSelector = {
	  areEqualSelectors: areEqualSelectors,
	  getDataIDsFromFragment: getDataIDsFromFragment,
	  getDataIDsFromObject: getDataIDsFromObject,
	  getSingularSelector: getSingularSelector,
	  getPluralSelector: getPluralSelector,
	  getSelector: getSelector,
	  getSelectorsFromObject: getSelectorsFromObject,
	  getVariablesFromSingularFragment: getVariablesFromSingularFragment,
	  getVariablesFromPluralFragment: getVariablesFromPluralFragment,
	  getVariablesFromFragment: getVariablesFromFragment,
	  getVariablesFromObject: getVariablesFromObject
	};
	return RelayModernSelector;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayModernFragmentSpecResolver_1;
var hasRequiredRelayModernFragmentSpecResolver;

function requireRelayModernFragmentSpecResolver () {
	if (hasRequiredRelayModernFragmentSpecResolver) return RelayModernFragmentSpecResolver_1;
	hasRequiredRelayModernFragmentSpecResolver = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var _defineProperty2 = _interopRequireDefault(requireDefineProperty());

	var areEqual = requireAreEqual();

	var invariant = requireInvariant();

	var isScalarAndEqual = requireIsScalarAndEqual();

	var _require = requireRelayModernFragmentOwner(),
	    getFragmentOwners = _require.getFragmentOwners;

	var _require2 = requireRelayModernSelector(),
	    areEqualSelectors = _require2.areEqualSelectors,
	    getSelectorsFromObject = _require2.getSelectorsFromObject;

	var _require3 = requireRelayStoreUtils(),
	    ROOT_ID = _require3.ROOT_ID;

	/**
	 * A utility for resolving and subscribing to the results of a fragment spec
	 * (key -> fragment mapping) given some "props" that determine the root ID
	 * and variables to use when reading each fragment. When props are changed via
	 * `setProps()`, the resolver will update its results and subscriptions
	 * accordingly. Internally, the resolver:
	 * - Converts the fragment map & props map into a map of `Selector`s.
	 * - Removes any resolvers for any props that became null.
	 * - Creates resolvers for any props that became non-null.
	 * - Updates resolvers with the latest props.
	 *
	 * This utility is implemented as an imperative, stateful API for performance
	 * reasons: reusing previous resolvers, callback functions, and subscriptions
	 * all helps to reduce object allocation and thereby decrease GC time.
	 *
	 * The `resolve()` function is also lazy and memoized: changes in the store mark
	 * the resolver as stale and notify the caller, and the actual results are
	 * recomputed the first time `resolve()` is called.
	 */
	var RelayModernFragmentSpecResolver =
	/*#__PURE__*/
	function () {
	  function RelayModernFragmentSpecResolver(context, fragments, props, callback) {
	    var _this = this;

	    (0, _defineProperty2["default"])(this, "_onChange", function () {
	      _this._stale = true;

	      if (typeof _this._callback === 'function') {
	        _this._callback();
	      }
	    });
	    this._callback = callback;
	    this._context = context;
	    this._data = {};
	    this._fragments = fragments;
	    this._props = props;
	    this._resolvers = {};
	    this._stale = false;
	    this.setProps(props);
	  }

	  var _proto = RelayModernFragmentSpecResolver.prototype;

	  _proto.dispose = function dispose() {
	    for (var _key in this._resolvers) {
	      if (this._resolvers.hasOwnProperty(_key)) {
	        disposeCallback(this._resolvers[_key]);
	      }
	    }
	  };

	  _proto.resolve = function resolve() {
	    if (this._stale) {
	      // Avoid mapping the object multiple times, which could occur if data for
	      // multiple keys changes in the same event loop.
	      var prevData = this._data;
	      var nextData;

	      for (var _key2 in this._resolvers) {
	        if (this._resolvers.hasOwnProperty(_key2)) {
	          var resolver = this._resolvers[_key2];
	          var prevItem = prevData[_key2];

	          if (resolver) {
	            var nextItem = resolver.resolve();

	            if (nextData || nextItem !== prevItem) {
	              nextData = nextData || (0, _objectSpread2["default"])({}, prevData);
	              nextData[_key2] = nextItem;
	            }
	          } else {
	            var prop = this._props[_key2];

	            var _nextItem = prop !== undefined ? prop : null;

	            if (nextData || !isScalarAndEqual(_nextItem, prevItem)) {
	              nextData = nextData || (0, _objectSpread2["default"])({}, prevData);
	              nextData[_key2] = _nextItem;
	            }
	          }
	        }
	      }

	      this._data = nextData || prevData;
	      this._stale = false;
	    }

	    return this._data;
	  };

	  _proto.setCallback = function setCallback(callback) {
	    this._callback = callback;
	  };

	  _proto.setProps = function setProps(props) {
	    var ownedSelectors = getSelectorsFromObject( // NOTE: We pass empty operationVariables because we want to prefer
	    // the variables from the fragment owner
	    {}, this._fragments, props, getFragmentOwners(this._fragments, props));

	    for (var _key3 in ownedSelectors) {
	      if (ownedSelectors.hasOwnProperty(_key3)) {
	        var ownedSelector = ownedSelectors[_key3];
	        var resolver = this._resolvers[_key3];

	        if (ownedSelector == null) {
	          if (resolver != null) {
	            resolver.dispose();
	          }

	          resolver = null;
	        } else if (Array.isArray(ownedSelector)) {
	          if (resolver == null) {
	            resolver = new SelectorListResolver(this._context.environment, ownedSelector, this._onChange);
	          } else {
	            !(resolver instanceof SelectorListResolver) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernFragmentSpecResolver: Expected prop `%s` to always be an array.', _key3) : invariant(false) : void 0;
	            resolver.setSelectors(ownedSelector);
	          }
	        } else {
	          if (resolver == null) {
	            resolver = new SelectorResolver(this._context.environment, ownedSelector, this._onChange);
	          } else {
	            !(resolver instanceof SelectorResolver) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernFragmentSpecResolver: Expected prop `%s` to always be an object.', _key3) : invariant(false) : void 0;
	            resolver.setSelector(ownedSelector);
	          }
	        }

	        this._resolvers[_key3] = resolver;
	      }
	    }

	    this._props = props;
	    this._stale = true;
	  };

	  _proto.setVariables = function setVariables(variables, request) {
	    for (var _key4 in this._resolvers) {
	      if (this._resolvers.hasOwnProperty(_key4)) {
	        var resolver = this._resolvers[_key4];

	        if (resolver) {
	          resolver.setVariables(variables, request);
	        }
	      }
	    }

	    this._stale = true;
	  };

	  return RelayModernFragmentSpecResolver;
	}();
	/**
	 * A resolver for a single Selector.
	 */


	var SelectorResolver =
	/*#__PURE__*/
	function () {
	  function SelectorResolver(environment, ownedSelector, callback) {
	    var _this2 = this;

	    (0, _defineProperty2["default"])(this, "_onChange", function (snapshot) {
	      _this2._data = snapshot.data;

	      _this2._callback();
	    });

	    var _snapshot = environment.lookup(ownedSelector.selector, ownedSelector.owner);

	    this._callback = callback;
	    this._data = _snapshot.data;
	    this._environment = environment;
	    this._ownedSelector = ownedSelector;
	    this._subscription = environment.subscribe(_snapshot, this._onChange);
	  }

	  var _proto2 = SelectorResolver.prototype;

	  _proto2.dispose = function dispose() {
	    if (this._subscription) {
	      this._subscription.dispose();

	      this._subscription = null;
	    }
	  };

	  _proto2.resolve = function resolve() {
	    return this._data;
	  };

	  _proto2.setSelector = function setSelector(ownedSelector) {
	    if (this._subscription != null && areEqualSelectors(ownedSelector, this._ownedSelector)) {
	      return;
	    }

	    this.dispose();

	    var snapshot = this._environment.lookup(ownedSelector.selector, ownedSelector.owner);

	    this._data = snapshot.data;
	    this._ownedSelector = ownedSelector;
	    this._subscription = this._environment.subscribe(snapshot, this._onChange);
	  };

	  _proto2.setVariables = function setVariables(variables, request) {
	    if (areEqual(variables, this._ownedSelector.selector.variables)) {
	      // If we're not actually setting new variables, we don't actually want
	      // to create a new fragment owner, since areEqualSelectors relies on
	      // owner identity when fragment ownership is enabled.
	      // In fact, we don't even need to try to attempt to set a new selector.
	      // When fragment ownership is not enabled, setSelector will also bail
	      // out since the selector doesn't really change, so we're doing it here
	      // earlier.
	      return;
	    }

	    var ownedSelector = {
	      owner: request ? // NOTE: We manually create the operation descriptor here instead of
	      // calling createOperationDescriptor() because we want to set a
	      // descriptor with *unaltered* variables as the fragment owner.
	      // This is a hack that allows us to preserve exisiting (broken)
	      // behavior of RelayModern containers while using fragment ownership
	      // to propagate variables instead of Context.
	      // For more details, see the summary of D13999308
	      {
	        fragment: {
	          dataID: ROOT_ID,
	          node: request.fragment,
	          variables: variables
	        },
	        node: request,
	        root: {
	          dataID: ROOT_ID,
	          node: request.operation,
	          variables: variables
	        },
	        variables: variables
	      } : null,
	      selector: (0, _objectSpread2["default"])({}, this._ownedSelector.selector, {
	        variables: variables
	      })
	    };
	    this.setSelector(ownedSelector);
	  };

	  return SelectorResolver;
	}();
	/**
	 * A resolver for an array of Selectors.
	 */


	var SelectorListResolver =
	/*#__PURE__*/
	function () {
	  function SelectorListResolver(environment, selectors, callback) {
	    var _this3 = this;

	    (0, _defineProperty2["default"])(this, "_onChange", function (data) {
	      _this3._stale = true;

	      _this3._callback();
	    });
	    this._callback = callback;
	    this._data = [];
	    this._environment = environment;
	    this._resolvers = [];
	    this._stale = true;
	    this.setSelectors(selectors);
	  }

	  var _proto3 = SelectorListResolver.prototype;

	  _proto3.dispose = function dispose() {
	    this._resolvers.forEach(disposeCallback);
	  };

	  _proto3.resolve = function resolve() {
	    if (this._stale) {
	      // Avoid mapping the array multiple times, which could occur if data for
	      // multiple indices changes in the same event loop.
	      var prevData = this._data;
	      var nextData;

	      for (var ii = 0; ii < this._resolvers.length; ii++) {
	        var prevItem = prevData[ii];

	        var nextItem = this._resolvers[ii].resolve();

	        if (nextData || nextItem !== prevItem) {
	          nextData = nextData || prevData.slice(0, ii);
	          nextData.push(nextItem);
	        }
	      }

	      if (!nextData && this._resolvers.length !== prevData.length) {
	        nextData = prevData.slice(0, this._resolvers.length);
	      }

	      this._data = nextData || prevData;
	      this._stale = false;
	    }

	    return this._data;
	  };

	  _proto3.setSelectors = function setSelectors(selectors) {
	    while (this._resolvers.length > selectors.length) {
	      var resolver = this._resolvers.pop();

	      resolver.dispose();
	    }

	    for (var ii = 0; ii < selectors.length; ii++) {
	      if (ii < this._resolvers.length) {
	        this._resolvers[ii].setSelector(selectors[ii]);
	      } else {
	        this._resolvers[ii] = new SelectorResolver(this._environment, selectors[ii], this._onChange);
	      }
	    }

	    this._stale = true;
	  };

	  _proto3.setVariables = function setVariables(variables, request) {
	    this._resolvers.forEach(function (resolver) {
	      return resolver.setVariables(variables, request);
	    });

	    this._stale = true;
	  };

	  return SelectorListResolver;
	}();

	function disposeCallback(disposable) {
	  disposable && disposable.dispose();
	}

	RelayModernFragmentSpecResolver_1 = RelayModernFragmentSpecResolver;
	return RelayModernFragmentSpecResolver_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayModernGraphQLTag;
var hasRequiredRelayModernGraphQLTag;

function requireRelayModernGraphQLTag () {
	if (hasRequiredRelayModernGraphQLTag) return RelayModernGraphQLTag;
	hasRequiredRelayModernGraphQLTag = 1;

	var RelayConcreteNode = requireRelayConcreteNode();

	var invariant = requireInvariant();

	/**
	 * Runtime function to correspond to the `graphql` tagged template function.
	 * All calls to this function should be transformed by the plugin.
	 */
	function graphql(strings) {
	  process.env.NODE_ENV !== "production" ? invariant(false, 'graphql: Unexpected invocation at runtime. Either the Babel transform ' + 'was not set up, or it failed to identify this call site. Make sure it ' + 'is being used verbatim as `graphql`.') : invariant(false) ;
	}

	function getNode(taggedNode) {
	  var fn = typeof taggedNode === 'function' ? taggedNode : typeof taggedNode.modern === 'function' ? taggedNode.modern : null; // Support for classic raw nodes (used in test mock)

	  if (fn === null) {
	    return taggedNode;
	  }

	  var data = fn(); // Support for languages that work (best) with ES6 modules, such as TypeScript.

	  return data["default"] ? data["default"] : data;
	}

	function isFragment(node) {
	  var fragment = getNode(node);
	  return typeof fragment === 'object' && fragment !== null && fragment.kind === RelayConcreteNode.FRAGMENT;
	}

	function isRequest(node) {
	  var request = getNode(node);
	  return typeof request === 'object' && request !== null && request.kind === RelayConcreteNode.REQUEST;
	}

	function getFragment(taggedNode) {
	  var fragment = getNode(taggedNode);
	  !isFragment(fragment) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernGraphQLTag: Expected a fragment, got `%s`.', JSON.stringify(fragment)) : invariant(false) : void 0;
	  return fragment;
	}

	function getPaginationFragment(taggedNode) {
	  var _fragment$metadata;

	  var fragment = getFragment(taggedNode);
	  var refetch = (_fragment$metadata = fragment.metadata) === null || _fragment$metadata === void 0 ? void 0 : _fragment$metadata.refetch;
	  var connection = refetch === null || refetch === void 0 ? void 0 : refetch.connection;

	  if (refetch === null || typeof refetch !== 'object' || connection === null || typeof connection !== 'object') {
	    return null;
	  }

	  return fragment;
	}

	function getRefetchableFragment(taggedNode) {
	  var _fragment$metadata2;

	  var fragment = getFragment(taggedNode);
	  var refetch = (_fragment$metadata2 = fragment.metadata) === null || _fragment$metadata2 === void 0 ? void 0 : _fragment$metadata2.refetch;

	  if (refetch === null || typeof refetch !== 'object') {
	    return null;
	  }

	  return fragment;
	}

	function getRequest(taggedNode) {
	  var request = getNode(taggedNode);
	  !isRequest(request) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernGraphQLTag: Expected a request, got `%s`.', JSON.stringify(request)) : invariant(false) : void 0;
	  return request;
	}

	RelayModernGraphQLTag = {
	  getFragment: getFragment,
	  getPaginationFragment: getPaginationFragment,
	  getRefetchableFragment: getRefetchableFragment,
	  getRequest: getRequest,
	  graphql: graphql,
	  isFragment: isFragment,
	  isRequest: isRequest
	};
	return RelayModernGraphQLTag;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayModernOperationDescriptor;
var hasRequiredRelayModernOperationDescriptor;

function requireRelayModernOperationDescriptor () {
	if (hasRequiredRelayModernOperationDescriptor) return RelayModernOperationDescriptor;
	hasRequiredRelayModernOperationDescriptor = 1;

	var _require = requireRelayConcreteVariables(),
	    getOperationVariables = _require.getOperationVariables;

	var _require2 = requireRelayStoreUtils(),
	    ROOT_ID = _require2.ROOT_ID;

	/**
	 * Creates an instance of the `OperationDescriptor` type defined in
	 * `RelayStoreTypes` given an operation and some variables. The input variables
	 * are filtered to exclude variables that do not match defined arguments on the
	 * operation, and default values are populated for null values.
	 */
	function createOperationDescriptor(request, variables) {
	  var operation = request.operation;
	  var operationVariables = getOperationVariables(operation, variables);
	  var dataID = ROOT_ID;
	  return {
	    fragment: {
	      dataID: dataID,
	      node: request.fragment,
	      variables: operationVariables
	    },
	    node: request,
	    root: {
	      dataID: dataID,
	      node: operation,
	      variables: operationVariables
	    },
	    variables: operationVariables
	  };
	}

	RelayModernOperationDescriptor = {
	  createOperationDescriptor: createOperationDescriptor
	};
	return RelayModernOperationDescriptor;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayCore;
var hasRequiredRelayCore;

function requireRelayCore () {
	if (hasRequiredRelayCore) return RelayCore;
	hasRequiredRelayCore = 1;

	var RelayModernFragmentSpecResolver = requireRelayModernFragmentSpecResolver();

	var warning = requireWarning();

	var _require = requireRelayModernGraphQLTag(),
	    getFragment = _require.getFragment,
	    getPaginationFragment = _require.getPaginationFragment,
	    getRefetchableFragment = _require.getRefetchableFragment,
	    getRequest = _require.getRequest,
	    isFragment = _require.isFragment,
	    isRequest = _require.isRequest;

	var _require2 = requireRelayModernOperationDescriptor(),
	    createOperationDescriptor = _require2.createOperationDescriptor;

	var _require3 = requireRelayModernSelector(),
	    areEqualSelectors = _require3.areEqualSelectors,
	    getDataIDsFromFragment = _require3.getDataIDsFromFragment,
	    getDataIDsFromObject = _require3.getDataIDsFromObject,
	    getSingularSelector = _require3.getSingularSelector,
	    getPluralSelector = _require3.getPluralSelector,
	    getSelector = _require3.getSelector,
	    getSelectorsFromObject = _require3.getSelectorsFromObject,
	    getVariablesFromSingularFragment = _require3.getVariablesFromSingularFragment,
	    getVariablesFromPluralFragment = _require3.getVariablesFromPluralFragment,
	    getVariablesFromFragment = _require3.getVariablesFromFragment,
	    getVariablesFromObject = _require3.getVariablesFromObject;

	function createFragmentSpecResolver(context, containerName, fragments, props, callback) {
	  if (process.env.NODE_ENV !== "production") {
	    var fragmentNames = Object.keys(fragments);
	    fragmentNames.forEach(function (fragmentName) {
	      var propValue = props[fragmentName];
	      process.env.NODE_ENV !== "production" ? warning(propValue !== undefined, 'createFragmentSpecResolver: Expected prop `%s` to be supplied to `%s`, but ' + 'got `undefined`. Pass an explicit `null` if this is intentional.', fragmentName, containerName) : void 0;
	    });
	  }

	  return new RelayModernFragmentSpecResolver(context, fragments, props, callback);
	}

	RelayCore = {
	  areEqualSelectors: areEqualSelectors,
	  createFragmentSpecResolver: createFragmentSpecResolver,
	  createOperationDescriptor: createOperationDescriptor,
	  getDataIDsFromFragment: getDataIDsFromFragment,
	  getDataIDsFromObject: getDataIDsFromObject,
	  getFragment: getFragment,
	  getPaginationFragment: getPaginationFragment,
	  getRefetchableFragment: getRefetchableFragment,
	  getRequest: getRequest,
	  getSingularSelector: getSingularSelector,
	  getPluralSelector: getPluralSelector,
	  getSelector: getSelector,
	  getSelectorsFromObject: getSelectorsFromObject,
	  getVariablesFromSingularFragment: getVariablesFromSingularFragment,
	  getVariablesFromPluralFragment: getVariablesFromPluralFragment,
	  getVariablesFromFragment: getVariablesFromFragment,
	  getVariablesFromObject: getVariablesFromObject,
	  isFragment: isFragment,
	  isRequest: isRequest
	};
	return RelayCore;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayDeclarativeMutationConfig;
var hasRequiredRelayDeclarativeMutationConfig;

function requireRelayDeclarativeMutationConfig () {
	if (hasRequiredRelayDeclarativeMutationConfig) return RelayDeclarativeMutationConfig;
	hasRequiredRelayDeclarativeMutationConfig = 1;

	var RelayConnectionHandler = requireRelayConnectionHandler();

	var warning = requireWarning();

	var MutationTypes = Object.freeze({
	  RANGE_ADD: 'RANGE_ADD',
	  RANGE_DELETE: 'RANGE_DELETE',
	  NODE_DELETE: 'NODE_DELETE',
	  FIELDS_CHANGE: 'FIELDS_CHANGE',
	  REQUIRED_CHILDREN: 'REQUIRED_CHILDREN'
	});
	var RangeOperations = Object.freeze({
	  APPEND: 'append',
	  IGNORE: 'ignore',
	  PREPEND: 'prepend',
	  REFETCH: 'refetch',
	  // legacy only
	  REMOVE: 'remove' // legacy only

	});

	function convert(configs, request, optimisticUpdater, updater) {
	  var configOptimisticUpdates = optimisticUpdater ? [optimisticUpdater] : [];
	  var configUpdates = updater ? [updater] : [];
	  configs.forEach(function (config) {
	    switch (config.type) {
	      case 'NODE_DELETE':
	        var nodeDeleteResult = nodeDelete(config, request);

	        if (nodeDeleteResult) {
	          configOptimisticUpdates.push(nodeDeleteResult);
	          configUpdates.push(nodeDeleteResult);
	        }

	        break;

	      case 'RANGE_ADD':
	        var rangeAddResult = rangeAdd(config, request);

	        if (rangeAddResult) {
	          configOptimisticUpdates.push(rangeAddResult);
	          configUpdates.push(rangeAddResult);
	        }

	        break;

	      case 'RANGE_DELETE':
	        var rangeDeleteResult = rangeDelete(config, request);

	        if (rangeDeleteResult) {
	          configOptimisticUpdates.push(rangeDeleteResult);
	          configUpdates.push(rangeDeleteResult);
	        }

	        break;
	    }
	  });
	  return {
	    optimisticUpdater: function optimisticUpdater(store, data) {
	      configOptimisticUpdates.forEach(function (eachOptimisticUpdater) {
	        eachOptimisticUpdater(store, data);
	      });
	    },
	    updater: function updater(store, data) {
	      configUpdates.forEach(function (eachUpdater) {
	        eachUpdater(store, data);
	      });
	    }
	  };
	}

	function nodeDelete(config, request) {
	  var deletedIDFieldName = config.deletedIDFieldName;
	  var rootField = getRootField(request);

	  if (!rootField) {
	    return null;
	  }

	  return function (store, data) {
	    var payload = store.getRootField(rootField);

	    if (!payload) {
	      return;
	    }

	    var deleteID = payload.getValue(deletedIDFieldName);
	    var deleteIDs = Array.isArray(deleteID) ? deleteID : [deleteID];
	    deleteIDs.forEach(function (id) {
	      if (id && typeof id === 'string') {
	        store["delete"](id);
	      }
	    });
	  };
	}

	function rangeAdd(config, request) {
	  var parentID = config.parentID,
	      connectionInfo = config.connectionInfo,
	      edgeName = config.edgeName;

	  if (!parentID) {
	    process.env.NODE_ENV !== "production" ? warning(false, 'RelayDeclarativeMutationConfig: For mutation config RANGE_ADD ' + 'to work you must include a parentID') : void 0;
	    return null;
	  }

	  var rootField = getRootField(request);

	  if (!connectionInfo || !rootField) {
	    return null;
	  }

	  return function (store, data) {
	    var parent = store.get(parentID);

	    if (!parent) {
	      return;
	    }

	    var payload = store.getRootField(rootField);

	    if (!payload) {
	      return;
	    }

	    var serverEdge = payload.getLinkedRecord(edgeName);
	    var _iteratorNormalCompletion = true;
	    var _didIteratorError = false;
	    var _iteratorError = undefined;

	    try {
	      for (var _iterator = connectionInfo[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
	        var info = _step.value;

	        if (!serverEdge) {
	          continue;
	        }

	        var connection = RelayConnectionHandler.getConnection(parent, info.key, info.filters);

	        if (!connection) {
	          continue;
	        }

	        var clientEdge = RelayConnectionHandler.buildConnectionEdge(store, connection, serverEdge);

	        if (!clientEdge) {
	          continue;
	        }

	        switch (info.rangeBehavior) {
	          case 'append':
	            RelayConnectionHandler.insertEdgeAfter(connection, clientEdge);
	            break;

	          case 'ignore':
	            // Do nothing
	            break;

	          case 'prepend':
	            RelayConnectionHandler.insertEdgeBefore(connection, clientEdge);
	            break;

	          default:
	            process.env.NODE_ENV !== "production" ? warning(false, 'RelayDeclarativeMutationConfig: RANGE_ADD range behavior `%s` ' + 'will not work as expected in RelayModern, supported range ' + "behaviors are 'append', 'prepend', and 'ignore'.", info.rangeBehavior) : void 0;
	            break;
	        }
	      }
	    } catch (err) {
	      _didIteratorError = true;
	      _iteratorError = err;
	    } finally {
	      try {
	        if (!_iteratorNormalCompletion && _iterator["return"] != null) {
	          _iterator["return"]();
	        }
	      } finally {
	        if (_didIteratorError) {
	          throw _iteratorError;
	        }
	      }
	    }
	  };
	}

	function rangeDelete(config, request) {
	  var parentID = config.parentID,
	      connectionKeys = config.connectionKeys,
	      pathToConnection = config.pathToConnection,
	      deletedIDFieldName = config.deletedIDFieldName;

	  if (!parentID) {
	    process.env.NODE_ENV !== "production" ? warning(false, 'RelayDeclarativeMutationConfig: For mutation config RANGE_DELETE ' + 'to work you must include a parentID') : void 0;
	    return null;
	  }

	  var rootField = getRootField(request);

	  if (!rootField) {
	    return null;
	  }

	  return function (store, data) {
	    if (!data) {
	      return;
	    }

	    var deleteIDs = [];
	    var deletedIDField = data[rootField];

	    if (deletedIDField && Array.isArray(deletedIDFieldName)) {
	      var _iteratorNormalCompletion2 = true;
	      var _didIteratorError2 = false;
	      var _iteratorError2 = undefined;

	      try {
	        for (var _iterator2 = deletedIDFieldName[Symbol.iterator](), _step2; !(_iteratorNormalCompletion2 = (_step2 = _iterator2.next()).done); _iteratorNormalCompletion2 = true) {
	          var eachField = _step2.value;

	          if (deletedIDField && typeof deletedIDField === 'object') {
	            deletedIDField = deletedIDField[eachField];
	          }
	        }
	      } catch (err) {
	        _didIteratorError2 = true;
	        _iteratorError2 = err;
	      } finally {
	        try {
	          if (!_iteratorNormalCompletion2 && _iterator2["return"] != null) {
	            _iterator2["return"]();
	          }
	        } finally {
	          if (_didIteratorError2) {
	            throw _iteratorError2;
	          }
	        }
	      }

	      if (Array.isArray(deletedIDField)) {
	        deletedIDField.forEach(function (idObject) {
	          if (idObject && idObject.id && typeof idObject === 'object' && typeof idObject.id === 'string') {
	            deleteIDs.push(idObject.id);
	          }
	        });
	      } else if (deletedIDField && deletedIDField.id && typeof deletedIDField.id === 'string') {
	        deleteIDs.push(deletedIDField.id);
	      }
	    } else if (deletedIDField && typeof deletedIDFieldName === 'string' && typeof deletedIDField === 'object') {
	      deletedIDField = deletedIDField[deletedIDFieldName];

	      if (typeof deletedIDField === 'string') {
	        deleteIDs.push(deletedIDField);
	      } else if (Array.isArray(deletedIDField)) {
	        deletedIDField.forEach(function (id) {
	          if (typeof id === 'string') {
	            deleteIDs.push(id);
	          }
	        });
	      }
	    }

	    deleteNode(parentID, connectionKeys, pathToConnection, store, deleteIDs);
	  };
	}

	function deleteNode(parentID, connectionKeys, pathToConnection, store, deleteIDs) {
	  process.env.NODE_ENV !== "production" ? warning(connectionKeys, 'RelayDeclarativeMutationConfig: RANGE_DELETE must provide a ' + 'connectionKeys') : void 0;
	  var parent = store.get(parentID);

	  if (!parent) {
	    return;
	  }

	  if (pathToConnection.length < 2) {
	    process.env.NODE_ENV !== "production" ? warning(false, 'RelayDeclarativeMutationConfig: RANGE_DELETE ' + 'pathToConnection must include at least parent and connection') : void 0;
	    return;
	  }

	  var recordProxy = parent;

	  for (var i = 1; i < pathToConnection.length - 1; i++) {
	    if (recordProxy) {
	      recordProxy = recordProxy.getLinkedRecord(pathToConnection[i]);
	    }
	  } // Should never enter loop except edge cases


	  if (!connectionKeys || !recordProxy) {
	    process.env.NODE_ENV !== "production" ? warning(false, 'RelayDeclarativeMutationConfig: RANGE_DELETE ' + 'pathToConnection is incorrect. Unable to find connection with ' + 'parentID: %s and path: %s', parentID, pathToConnection.toString()) : void 0;
	    return;
	  }

	  var _iteratorNormalCompletion3 = true;
	  var _didIteratorError3 = false;
	  var _iteratorError3 = undefined;

	  try {
	    var _loop = function _loop() {
	      var key = _step3.value;
	      var connection = RelayConnectionHandler.getConnection(recordProxy, key.key, key.filters);

	      if (connection) {
	        deleteIDs.forEach(function (deleteID) {
	          RelayConnectionHandler.deleteNode(connection, deleteID);
	        });
	      }
	    };

	    for (var _iterator3 = connectionKeys[Symbol.iterator](), _step3; !(_iteratorNormalCompletion3 = (_step3 = _iterator3.next()).done); _iteratorNormalCompletion3 = true) {
	      _loop();
	    }
	  } catch (err) {
	    _didIteratorError3 = true;
	    _iteratorError3 = err;
	  } finally {
	    try {
	      if (!_iteratorNormalCompletion3 && _iterator3["return"] != null) {
	        _iterator3["return"]();
	      }
	    } finally {
	      if (_didIteratorError3) {
	        throw _iteratorError3;
	      }
	    }
	  }
	}

	function getRootField(request) {
	  if (request.fragment.selections && request.fragment.selections.length > 0 && request.fragment.selections[0].kind === 'LinkedField') {
	    return request.fragment.selections[0].name;
	  }

	  return null;
	}

	RelayDeclarativeMutationConfig = {
	  MutationTypes: MutationTypes,
	  RangeOperations: RangeOperations,
	  convert: convert
	};
	return RelayDeclarativeMutationConfig;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayDefaultHandlerProvider_1;
var hasRequiredRelayDefaultHandlerProvider;

function requireRelayDefaultHandlerProvider () {
	if (hasRequiredRelayDefaultHandlerProvider) return RelayDefaultHandlerProvider_1;
	hasRequiredRelayDefaultHandlerProvider = 1;

	var RelayConnectionHandler = requireRelayConnectionHandler();

	var invariant = requireInvariant();

	function RelayDefaultHandlerProvider(handle) {
	  switch (handle) {
	    case 'connection':
	      return RelayConnectionHandler;
	  }

	  process.env.NODE_ENV !== "production" ? invariant(false, 'RelayDefaultHandlerProvider: No handler provided for `%s`.', handle) : invariant(false) ;
	}

	RelayDefaultHandlerProvider_1 = RelayDefaultHandlerProvider;
	return RelayDefaultHandlerProvider_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayViewerHandler;
var hasRequiredRelayViewerHandler;

function requireRelayViewerHandler () {
	if (hasRequiredRelayViewerHandler) return RelayViewerHandler;
	hasRequiredRelayViewerHandler = 1;

	var _require = requireClientID(),
	    generateClientID = _require.generateClientID;

	var _require2 = requireRelayStoreUtils(),
	    ROOT_ID = _require2.ROOT_ID;

	var VIEWER_ID = generateClientID(ROOT_ID, 'viewer');
	var VIEWER_TYPE = 'Viewer';
	RelayViewerHandler = {
	  VIEWER_ID: VIEWER_ID,
	  VIEWER_TYPE: VIEWER_TYPE
	};
	return RelayViewerHandler;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayDefaultMissingFieldHandlers;
var hasRequiredRelayDefaultMissingFieldHandlers;

function requireRelayDefaultMissingFieldHandlers () {
	if (hasRequiredRelayDefaultMissingFieldHandlers) return RelayDefaultMissingFieldHandlers;
	hasRequiredRelayDefaultMissingFieldHandlers = 1;

	var _require = requireRelayStoreUtils(),
	    ROOT_TYPE = _require.ROOT_TYPE;

	var _require2 = requireRelayViewerHandler(),
	    VIEWER_ID = _require2.VIEWER_ID;

	var missingViewerFieldHandler = {
	  kind: 'linked',
	  handle: function handle(field, record, argValues) {
	    if (record != null && record.__typename === ROOT_TYPE && field.name === 'viewer') {
	      return VIEWER_ID;
	    }
	  }
	};
	RelayDefaultMissingFieldHandlers = [missingViewerFieldHandler];
	return RelayDefaultMissingFieldHandlers;
}

var sprintf_1;
var hasRequiredSprintf;

function requireSprintf () {
	if (hasRequiredSprintf) return sprintf_1;
	hasRequiredSprintf = 1;

	/**
	 * Copyright (c) 2013-present, Facebook, Inc.
	 *
	 * This source code is licensed under the MIT license found in the
	 * LICENSE file in the root directory of this source tree.
	 *
	 * @typechecks
	 */

	/**
	 * Simple function for formatting strings.
	 *
	 * Replaces placeholders with values passed as extra arguments
	 *
	 * @param {string} format the base string
	 * @param ...args the values to insert
	 * @return {string} the replaced string
	 */
	function sprintf(format) {
	  for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
	    args[_key - 1] = arguments[_key];
	  }

	  var index = 0;
	  return format.replace(/%s/g, function (match) {
	    return args[index++];
	  });
	}

	sprintf_1 = sprintf;
	return sprintf_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayError_1;
var hasRequiredRelayError;

function requireRelayError () {
	if (hasRequiredRelayError) return RelayError_1;
	hasRequiredRelayError = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _toConsumableArray2 = _interopRequireDefault(requireToConsumableArray());

	var sprintf = requireSprintf();
	/**
	 * @internal
	 *
	 * Factory methods for constructing errors in Relay.
	 */


	var RelayError = {
	  create: function create(name, format) {
	    for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
	      args[_key - 2] = arguments[_key];
	    }

	    return createError('mustfix', name, format, args);
	  },
	  createWarning: function createWarning(name, format) {
	    for (var _len2 = arguments.length, args = new Array(_len2 > 2 ? _len2 - 2 : 0), _key2 = 2; _key2 < _len2; _key2++) {
	      args[_key2 - 2] = arguments[_key2];
	    }

	    return createError('warn', name, format, args);
	  }
	};
	/**
	 * @private
	 */

	function createError(type, name, format, args) {
	  var error = new Error(sprintf.apply(void 0, [format].concat((0, _toConsumableArray2["default"])(args))));
	  error.name = name;
	  error.type = type;
	  error.framesToPop = 2;
	  return error;
	}

	RelayError_1 = RelayError;
	return RelayError_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayFeatureFlags_1;
var hasRequiredRelayFeatureFlags;

function requireRelayFeatureFlags () {
	if (hasRequiredRelayFeatureFlags) return RelayFeatureFlags_1;
	hasRequiredRelayFeatureFlags = 1;

	var RelayFeatureFlags = {
	  // T45504512: new connection model
	  ENABLE_VARIABLE_CONNECTION_KEY: false
	};
	RelayFeatureFlags_1 = RelayFeatureFlags;
	return RelayFeatureFlags_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayRecordState_1;
var hasRequiredRelayRecordState;

function requireRelayRecordState () {
	if (hasRequiredRelayRecordState) return RelayRecordState_1;
	hasRequiredRelayRecordState = 1;

	var RelayRecordState = {
	  /**
	   * Record exists (either fetched from the server or produced by a local,
	   * optimistic update).
	   */
	  EXISTENT: 'EXISTENT',

	  /**
	   * Record is known not to exist (either as the result of a mutation, or
	   * because the server returned `null` when queried for the record).
	   */
	  NONEXISTENT: 'NONEXISTENT',

	  /**
	   * Record State is unknown because it has not yet been fetched from the
	   * server.
	   */
	  UNKNOWN: 'UNKNOWN'
	};
	RelayRecordState_1 = RelayRecordState;
	return RelayRecordState_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayInMemoryRecordSource_1;
var hasRequiredRelayInMemoryRecordSource;

function requireRelayInMemoryRecordSource () {
	if (hasRequiredRelayInMemoryRecordSource) return RelayInMemoryRecordSource_1;
	hasRequiredRelayInMemoryRecordSource = 1;

	var RelayRecordState = requireRelayRecordState();

	var EXISTENT = RelayRecordState.EXISTENT,
	    NONEXISTENT = RelayRecordState.NONEXISTENT,
	    UNKNOWN = RelayRecordState.UNKNOWN;
	/**
	 * An implementation of the `MutableRecordSource` interface (defined in
	 * `RelayStoreTypes`) that holds all records in memory.
	 */

	var RelayInMemoryRecordSource =
	/*#__PURE__*/
	function () {
	  function RelayInMemoryRecordSource(records) {
	    this._records = records || {};
	  }

	  var _proto = RelayInMemoryRecordSource.prototype;

	  _proto.clear = function clear() {
	    this._records = {};
	  };

	  _proto["delete"] = function _delete(dataID) {
	    this._records[dataID] = null;
	  };

	  _proto.get = function get(dataID) {
	    return this._records[dataID];
	  };

	  _proto.getRecordIDs = function getRecordIDs() {
	    return Object.keys(this._records);
	  };

	  _proto.getStatus = function getStatus(dataID) {
	    if (!this._records.hasOwnProperty(dataID)) {
	      return UNKNOWN;
	    }

	    return this._records[dataID] == null ? NONEXISTENT : EXISTENT;
	  };

	  _proto.has = function has(dataID) {
	    return this._records.hasOwnProperty(dataID);
	  };

	  _proto.load = function load(dataID, callback) {
	    callback(null, this.get(dataID));
	  };

	  _proto.remove = function remove(dataID) {
	    delete this._records[dataID];
	  };

	  _proto.set = function set(dataID, record) {
	    this._records[dataID] = record;
	  };

	  _proto.size = function size() {
	    return Object.keys(this._records).length;
	  };

	  _proto.toJSON = function toJSON() {
	    return this._records;
	  };

	  return RelayInMemoryRecordSource;
	}();

	RelayInMemoryRecordSource_1 = RelayInMemoryRecordSource;
	return RelayInMemoryRecordSource_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var deepFreeze_1;
var hasRequiredDeepFreeze;

function requireDeepFreeze () {
	if (hasRequiredDeepFreeze) return deepFreeze_1;
	hasRequiredDeepFreeze = 1;
	/**
	 * Recursively "deep" freezes the supplied object.
	 *
	 * For convenience, and for consistency with the behavior of `Object.freeze`,
	 * returns the now-frozen original object.
	 */

	function deepFreeze(object) {
	  Object.freeze(object);
	  Object.getOwnPropertyNames(object).forEach(function (name) {
	    var property = object[name];

	    if (property && typeof property === 'object' && !Object.isFrozen(property)) {
	      deepFreeze(property);
	    }
	  });
	  return object;
	}

	deepFreeze_1 = deepFreeze;
	return deepFreeze_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayModernRecord;
var hasRequiredRelayModernRecord;

function requireRelayModernRecord () {
	if (hasRequiredRelayModernRecord) return RelayModernRecord;
	hasRequiredRelayModernRecord = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var areEqual = requireAreEqual();

	var deepFreeze = requireDeepFreeze();

	var invariant = requireInvariant();

	var warning = requireWarning();

	var _require = requireClientID(),
	    isClientID = _require.isClientID;

	var _require2 = requireRelayStoreUtils(),
	    ID_KEY = _require2.ID_KEY,
	    REF_KEY = _require2.REF_KEY,
	    REFS_KEY = _require2.REFS_KEY,
	    TYPENAME_KEY = _require2.TYPENAME_KEY,
	    UNPUBLISH_FIELD_SENTINEL = _require2.UNPUBLISH_FIELD_SENTINEL;

	/**
	 * @public
	 *
	 * Low-level record manipulation methods.
	 *
	 * A note about perf: we use long-hand property access rather than computed
	 * properties in this file for speed ie.
	 *
	 *    const object = {};
	 *    object[KEY] = value;
	 *    record[storageKey] = object;
	 *
	 * instead of:
	 *
	 *    record[storageKey] = {
	 *      [KEY]: value,
	 *    };
	 *
	 * The latter gets transformed by Babel into something like:
	 *
	 *    function _defineProperty(obj, key, value) {
	 *      if (key in obj) {
	 *        Object.defineProperty(obj, key, {
	 *          value: value,
	 *          enumerable: true,
	 *          configurable: true,
	 *          writable: true,
	 *        });
	 *      } else {
	 *        obj[key] = value;
	 *      }
	 *      return obj;
	 *    }
	 *
	 *    record[storageKey] = _defineProperty({}, KEY, value);
	 *
	 * A quick benchmark shows that computed property access is an order of
	 * magnitude slower (times in seconds for 100,000 iterations):
	 *
	 *               best     avg     sd
	 *    computed 0.02175 0.02292 0.00113
	 *      manual 0.00110 0.00123 0.00008
	 */

	/**
	 * @public
	 *
	 * Clone a record.
	 */
	function clone(record) {
	  return (0, _objectSpread2["default"])({}, record);
	}
	/**
	 * @public
	 *
	 * Copies all fields from `source` to `sink`, excluding `__id` and `__typename`.
	 *
	 * NOTE: This function does not treat `id` specially. To preserve the id,
	 * manually reset it after calling this function. Also note that values are
	 * copied by reference and not value; callers should ensure that values are
	 * copied on write.
	 */


	function copyFields(source, sink) {
	  for (var key in source) {
	    if (source.hasOwnProperty(key)) {
	      if (key !== ID_KEY && key !== TYPENAME_KEY) {
	        sink[key] = source[key];
	      }
	    }
	  }
	}
	/**
	 * @public
	 *
	 * Create a new record.
	 */


	function create(dataID, typeName) {
	  // See perf note above for why we aren't using computed property access.
	  var record = {};
	  record[ID_KEY] = dataID;
	  record[TYPENAME_KEY] = typeName;
	  return record;
	}
	/**
	 * @public
	 *
	 * Get the record's `id` if available or the client-generated identifier.
	 */


	function getDataID(record) {
	  return record[ID_KEY];
	}
	/**
	 * @public
	 *
	 * Get the concrete type of the record.
	 */


	function getType(record) {
	  return record[TYPENAME_KEY];
	}
	/**
	 * @public
	 *
	 * Get a scalar (non-link) field value.
	 */


	function getValue(record, storageKey) {
	  var value = record[storageKey];

	  if (value && typeof value === 'object') {
	    !(!value.hasOwnProperty(REF_KEY) && !value.hasOwnProperty(REFS_KEY)) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernRecord.getValue(): Expected a scalar (non-link) value for `%s.%s` ' + 'but found %s.', record[ID_KEY], storageKey, value.hasOwnProperty(REF_KEY) ? 'a linked record' : 'plural linked records') : invariant(false) : void 0;
	  }

	  return value;
	}
	/**
	 * @public
	 *
	 * Get the value of a field as a reference to another record. Throws if the
	 * field has a different type.
	 */


	function getLinkedRecordID(record, storageKey) {
	  var link = record[storageKey];

	  if (link == null) {
	    return link;
	  }

	  !(typeof link === 'object' && link && typeof link[REF_KEY] === 'string') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernRecord.getLinkedRecordID(): Expected `%s.%s` to be a linked ID, ' + 'was `%s`.', record[ID_KEY], storageKey, JSON.stringify(link)) : invariant(false) : void 0;
	  return link[REF_KEY];
	}
	/**
	 * @public
	 *
	 * Get the value of a field as a list of references to other records. Throws if
	 * the field has a different type.
	 */


	function getLinkedRecordIDs(record, storageKey) {
	  var links = record[storageKey];

	  if (links == null) {
	    return links;
	  }

	  !(typeof links === 'object' && Array.isArray(links[REFS_KEY])) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernRecord.getLinkedRecordIDs(): Expected `%s.%s` to contain an array ' + 'of linked IDs, got `%s`.', record[ID_KEY], storageKey, JSON.stringify(links)) : invariant(false) : void 0; // assume items of the array are ids

	  return links[REFS_KEY];
	}
	/**
	 * @public
	 *
	 * Compares the fields of a previous and new record, returning either the
	 * previous record if all fields are equal or a new record (with merged fields)
	 * if any fields have changed.
	 */


	function update(prevRecord, nextRecord) {
	  if (process.env.NODE_ENV !== "production") {
	    var _getType, _getType2;

	    var prevID = getDataID(prevRecord);
	    var nextID = getDataID(nextRecord);
	    process.env.NODE_ENV !== "production" ? warning(prevID === nextID, 'RelayModernRecord: Invalid record update, expected both versions of ' + 'the record to have the same id, got `%s` and `%s`.', prevID, nextID) : void 0; // note: coalesce null/undefined to null

	    var prevType = (_getType = getType(prevRecord)) !== null && _getType !== void 0 ? _getType : null;
	    var nextType = (_getType2 = getType(nextRecord)) !== null && _getType2 !== void 0 ? _getType2 : null;
	    process.env.NODE_ENV !== "production" ? warning(isClientID(nextID) || prevType === nextType, 'RelayModernRecord: Invalid record update, expected both versions of ' + 'record `%s` to have the same `%s` but got conflicting types `%s` ' + 'and `%s`. The GraphQL server likely violated the globally unique ' + 'id requirement by returning the same id for different objects.', prevID, TYPENAME_KEY, prevType, nextType) : void 0;
	  }

	  var updated = null;
	  var keys = Object.keys(nextRecord);

	  for (var ii = 0; ii < keys.length; ii++) {
	    var key = keys[ii];

	    if (updated || !areEqual(prevRecord[key], nextRecord[key])) {
	      updated = updated !== null ? updated : (0, _objectSpread2["default"])({}, prevRecord);

	      if (nextRecord[key] !== UNPUBLISH_FIELD_SENTINEL) {
	        updated[key] = nextRecord[key];
	      } else {
	        delete updated[key];
	      }
	    }
	  }

	  return updated !== null ? updated : prevRecord;
	}
	/**
	 * @public
	 *
	 * Returns a new record with the contents of the given records. Fields in the
	 * second record will overwrite identical fields in the first record.
	 */


	function merge(record1, record2) {
	  if (process.env.NODE_ENV !== "production") {
	    var _getType3, _getType4;

	    var prevID = getDataID(record1);
	    var nextID = getDataID(record2);
	    process.env.NODE_ENV !== "production" ? warning(prevID === nextID, 'RelayModernRecord: Invalid record merge, expected both versions of ' + 'the record to have the same id, got `%s` and `%s`.', prevID, nextID) : void 0; // note: coalesce null/undefined to null

	    var prevType = (_getType3 = getType(record1)) !== null && _getType3 !== void 0 ? _getType3 : null;
	    var nextType = (_getType4 = getType(record2)) !== null && _getType4 !== void 0 ? _getType4 : null;
	    process.env.NODE_ENV !== "production" ? warning(isClientID(nextID) || prevType === nextType, 'RelayModernRecord: Invalid record merge, expected both versions of ' + 'record `%s` to have the same `%s` but got conflicting types `%s` ' + 'and `%s`. The GraphQL server likely violated the globally unique ' + 'id requirement by returning the same id for different objects.', prevID, TYPENAME_KEY, prevType, nextType) : void 0;
	  }

	  return Object.assign({}, record1, record2);
	}
	/**
	 * @public
	 *
	 * Prevent modifications to the record. Attempts to call `set*` functions on a
	 * frozen record will fatal at runtime.
	 */


	function freeze(record) {
	  deepFreeze(record);
	}
	/**
	 * @public
	 *
	 * Set the value of a storageKey to a scalar.
	 */


	function setValue(record, storageKey, value) {
	  if (process.env.NODE_ENV !== "production") {
	    var prevID = getDataID(record);

	    if (storageKey === ID_KEY) {
	      process.env.NODE_ENV !== "production" ? warning(prevID === value, 'RelayModernRecord: Invalid field update, expected both versions of ' + 'the record to have the same id, got `%s` and `%s`.', prevID, value) : void 0;
	    } else if (storageKey === TYPENAME_KEY) {
	      var _getType5, _value;

	      // note: coalesce null/undefined to null
	      var prevType = (_getType5 = getType(record)) !== null && _getType5 !== void 0 ? _getType5 : null;
	      var nextType = (_value = value) !== null && _value !== void 0 ? _value : null;
	      process.env.NODE_ENV !== "production" ? warning(isClientID(getDataID(record)) || prevType === nextType, 'RelayModernRecord: Invalid field update, expected both versions of ' + 'record `%s` to have the same `%s` but got conflicting types `%s` ' + 'and `%s`. The GraphQL server likely violated the globally unique ' + 'id requirement by returning the same id for different objects.', prevID, TYPENAME_KEY, prevType, nextType) : void 0;
	    }
	  }

	  record[storageKey] = value;
	}
	/**
	 * @public
	 *
	 * Set the value of a field to a reference to another record.
	 */


	function setLinkedRecordID(record, storageKey, linkedID) {
	  // See perf note above for why we aren't using computed property access.
	  var link = {};
	  link[REF_KEY] = linkedID;
	  record[storageKey] = link;
	}
	/**
	 * @public
	 *
	 * Set the value of a field to a list of references other records.
	 */


	function setLinkedRecordIDs(record, storageKey, linkedIDs) {
	  // See perf note above for why we aren't using computed property access.
	  var links = {};
	  links[REFS_KEY] = linkedIDs;
	  record[storageKey] = links;
	}

	RelayModernRecord = {
	  clone: clone,
	  copyFields: copyFields,
	  create: create,
	  freeze: freeze,
	  getDataID: getDataID,
	  getLinkedRecordID: getLinkedRecordID,
	  getLinkedRecordIDs: getLinkedRecordIDs,
	  getType: getType,
	  getValue: getValue,
	  merge: merge,
	  setValue: setValue,
	  setLinkedRecordID: setLinkedRecordID,
	  setLinkedRecordIDs: setLinkedRecordIDs,
	  update: update
	};
	return RelayModernRecord;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayRecordSourceMutator_1;
var hasRequiredRelayRecordSourceMutator;

function requireRelayRecordSourceMutator () {
	if (hasRequiredRelayRecordSourceMutator) return RelayRecordSourceMutator_1;
	hasRequiredRelayRecordSourceMutator = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var RelayModernRecord = requireRelayModernRecord();

	var invariant = requireInvariant();

	var _require = requireRelayRecordState(),
	    EXISTENT = _require.EXISTENT;

	var _require2 = requireRelayStoreUtils(),
	    UNPUBLISH_FIELD_SENTINEL = _require2.UNPUBLISH_FIELD_SENTINEL,
	    UNPUBLISH_RECORD_SENTINEL = _require2.UNPUBLISH_RECORD_SENTINEL;

	/**
	 * @internal
	 *
	 * Wrapper API that is an amalgam of the `RelayModernRecord` API and
	 * `MutableRecordSource` interface, implementing copy-on-write semantics for
	 * records in a record source. If a `backup` is supplied, the mutator will
	 * ensure that the backup contains sufficient information to revert all
	 * modifications by publishing the backup.
	 *
	 * Modifications are applied to fresh copies of records with optional backups
	 * created:
	 * - Records in `base` are never modified.
	 * - Modifications cause a fresh version of a record to be created in `sink`.
	 *   These sink records contain only modified fields.
	 * - If a `backup` is supplied, any modifications to a record will cause the
	 *   sink version of the record to be added to the backup.
	 * - Creation of a record causes a sentinel object to be added to the backup
	 *   so that the new record can be removed from the store by publishing the
	 *   backup.
	 */
	var RelayRecordSourceMutator =
	/*#__PURE__*/
	function () {
	  function RelayRecordSourceMutator(base, sink, backup) {
	    this._backup = backup;
	    this._base = base;
	    this._sink = sink;
	    this.__sources = [sink, base];
	  }
	  /**
	   * **UNSTABLE**
	   * This method is likely to be removed in an upcoming release
	   * and should not be relied upon.
	   * TODO T41593196: Remove unstable_getRawRecordWithChanges
	   */


	  var _proto = RelayRecordSourceMutator.prototype;

	  _proto.unstable_getRawRecordWithChanges = function unstable_getRawRecordWithChanges(dataID) {
	    var baseRecord = this._base.get(dataID);

	    var sinkRecord = this._sink.get(dataID);

	    if (sinkRecord === undefined) {
	      if (baseRecord == null) {
	        return baseRecord;
	      }

	      var nextRecord = RelayModernRecord.clone(baseRecord);

	      if (process.env.NODE_ENV !== "production") {
	        // Prevent mutation of a record from outside the store.
	        RelayModernRecord.freeze(nextRecord);
	      }

	      return nextRecord;
	    } else if (sinkRecord === null) {
	      return null;
	    } else if (sinkRecord === UNPUBLISH_RECORD_SENTINEL) {
	      return undefined;
	    } else if (baseRecord != null) {
	      var _nextRecord = RelayModernRecord.update(baseRecord, sinkRecord);

	      if (process.env.NODE_ENV !== "production") {
	        if (_nextRecord !== baseRecord) {
	          // Prevent mutation of a record from outside the store.
	          RelayModernRecord.freeze(_nextRecord);
	        }
	      }

	      return _nextRecord;
	    } else {
	      var _nextRecord2 = RelayModernRecord.clone(sinkRecord);

	      if (process.env.NODE_ENV !== "production") {
	        // Prevent mutation of a record from outside the store.
	        RelayModernRecord.freeze(_nextRecord2);
	      }

	      return _nextRecord2;
	    }
	  };

	  _proto._createBackupRecord = function _createBackupRecord(dataID) {
	    var backup = this._backup;

	    if (backup && !backup.has(dataID)) {
	      var baseRecord = this._base.get(dataID);

	      if (baseRecord != null) {
	        backup.set(dataID, baseRecord);
	      } else if (baseRecord === null) {
	        backup["delete"](dataID);
	      }
	    }
	  };

	  _proto._setSentinelFieldsInBackupRecord = function _setSentinelFieldsInBackupRecord(dataID, record) {
	    var backup = this._backup;

	    if (backup) {
	      var backupRecord = backup.get(dataID);

	      if (backupRecord && backupRecord !== UNPUBLISH_RECORD_SENTINEL) {
	        var copy = null;

	        for (var key in record) {
	          if (record.hasOwnProperty(key)) {
	            if (!(key in backupRecord)) {
	              copy = copy || (0, _objectSpread2["default"])({}, backupRecord);
	              copy[key] = UNPUBLISH_FIELD_SENTINEL;
	            }
	          }
	        }

	        backup.set(dataID, copy || backupRecord);
	      }
	    }
	  };

	  _proto._setSentinelFieldInBackupRecord = function _setSentinelFieldInBackupRecord(dataID, storageKey) {
	    var backup = this._backup;

	    if (backup) {
	      var backupRecord = backup.get(dataID);

	      if (backupRecord && backupRecord !== UNPUBLISH_RECORD_SENTINEL && !(storageKey in backupRecord)) {
	        var copy = (0, _objectSpread2["default"])({}, backupRecord);
	        RelayModernRecord.setValue(copy, storageKey, UNPUBLISH_FIELD_SENTINEL);
	        backup.set(dataID, copy);
	      }
	    }
	  };

	  _proto._getSinkRecord = function _getSinkRecord(dataID) {
	    var sinkRecord = this._sink.get(dataID);

	    if (!sinkRecord) {
	      var baseRecord = this._base.get(dataID);

	      !baseRecord ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordSourceMutator: Cannot modify non-existent record `%s`.', dataID) : invariant(false) : void 0;
	      sinkRecord = RelayModernRecord.create(dataID, RelayModernRecord.getType(baseRecord));

	      this._sink.set(dataID, sinkRecord);
	    }

	    return sinkRecord;
	  };

	  _proto.copyFields = function copyFields(sourceID, sinkID) {
	    var sinkSource = this._sink.get(sourceID);

	    var baseSource = this._base.get(sourceID);

	    !(sinkSource || baseSource) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordSourceMutator#copyFields(): Cannot copy fields from ' + 'non-existent record `%s`.', sourceID) : invariant(false) : void 0;

	    this._createBackupRecord(sinkID);

	    var sink = this._getSinkRecord(sinkID);

	    if (baseSource) {
	      RelayModernRecord.copyFields(baseSource, sink);
	    }

	    if (sinkSource) {
	      RelayModernRecord.copyFields(sinkSource, sink);
	    }

	    this._setSentinelFieldsInBackupRecord(sinkID, sink);
	  };

	  _proto.copyFieldsFromRecord = function copyFieldsFromRecord(record, sinkID) {
	    this._createBackupRecord(sinkID);

	    var sink = this._getSinkRecord(sinkID);

	    RelayModernRecord.copyFields(record, sink);

	    this._setSentinelFieldsInBackupRecord(sinkID, sink);
	  };

	  _proto.create = function create(dataID, typeName) {
	    !(this._base.getStatus(dataID) !== EXISTENT && this._sink.getStatus(dataID) !== EXISTENT) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordSourceMutator#create(): Cannot create a record with id ' + '`%s`, this record already exists.', dataID) : invariant(false) : void 0;

	    if (this._backup) {
	      this._backup.set(dataID, UNPUBLISH_RECORD_SENTINEL);
	    }

	    var record = RelayModernRecord.create(dataID, typeName);

	    this._sink.set(dataID, record);
	  };

	  _proto["delete"] = function _delete(dataID) {
	    this._createBackupRecord(dataID);

	    this._sink["delete"](dataID);
	  };

	  _proto.getStatus = function getStatus(dataID) {
	    return this._sink.has(dataID) ? this._sink.getStatus(dataID) : this._base.getStatus(dataID);
	  };

	  _proto.getType = function getType(dataID) {
	    for (var ii = 0; ii < this.__sources.length; ii++) {
	      var record = this.__sources[ii].get(dataID);

	      if (record) {
	        return RelayModernRecord.getType(record);
	      } else if (record === null) {
	        return null;
	      }
	    }
	  };

	  _proto.getValue = function getValue(dataID, storageKey) {
	    for (var ii = 0; ii < this.__sources.length; ii++) {
	      var record = this.__sources[ii].get(dataID);

	      if (record) {
	        var value = RelayModernRecord.getValue(record, storageKey);

	        if (value !== undefined) {
	          return value;
	        }
	      } else if (record === null) {
	        return null;
	      }
	    }
	  };

	  _proto.setValue = function setValue(dataID, storageKey, value) {
	    this._createBackupRecord(dataID);

	    var sinkRecord = this._getSinkRecord(dataID);

	    RelayModernRecord.setValue(sinkRecord, storageKey, value);

	    this._setSentinelFieldInBackupRecord(dataID, storageKey);
	  };

	  _proto.getLinkedRecordID = function getLinkedRecordID(dataID, storageKey) {
	    for (var ii = 0; ii < this.__sources.length; ii++) {
	      var record = this.__sources[ii].get(dataID);

	      if (record) {
	        var linkedID = RelayModernRecord.getLinkedRecordID(record, storageKey);

	        if (linkedID !== undefined) {
	          return linkedID;
	        }
	      } else if (record === null) {
	        return null;
	      }
	    }
	  };

	  _proto.setLinkedRecordID = function setLinkedRecordID(dataID, storageKey, linkedID) {
	    this._createBackupRecord(dataID);

	    var sinkRecord = this._getSinkRecord(dataID);

	    RelayModernRecord.setLinkedRecordID(sinkRecord, storageKey, linkedID);

	    this._setSentinelFieldInBackupRecord(dataID, storageKey);
	  };

	  _proto.getLinkedRecordIDs = function getLinkedRecordIDs(dataID, storageKey) {
	    for (var ii = 0; ii < this.__sources.length; ii++) {
	      var record = this.__sources[ii].get(dataID);

	      if (record) {
	        var linkedIDs = RelayModernRecord.getLinkedRecordIDs(record, storageKey);

	        if (linkedIDs !== undefined) {
	          return linkedIDs;
	        }
	      } else if (record === null) {
	        return null;
	      }
	    }
	  };

	  _proto.setLinkedRecordIDs = function setLinkedRecordIDs(dataID, storageKey, linkedIDs) {
	    this._createBackupRecord(dataID);

	    var sinkRecord = this._getSinkRecord(dataID);

	    RelayModernRecord.setLinkedRecordIDs(sinkRecord, storageKey, linkedIDs);

	    this._setSentinelFieldInBackupRecord(dataID, storageKey);
	  };

	  return RelayRecordSourceMutator;
	}();

	RelayRecordSourceMutator_1 = RelayRecordSourceMutator;
	return RelayRecordSourceMutator_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayRecordProxy_1;
var hasRequiredRelayRecordProxy;

function requireRelayRecordProxy () {
	if (hasRequiredRelayRecordProxy) return RelayRecordProxy_1;
	hasRequiredRelayRecordProxy = 1;

	var invariant = requireInvariant();

	var _require = requireClientID(),
	    generateClientID = _require.generateClientID;

	var _require2 = requireRelayStoreUtils(),
	    getStableStorageKey = _require2.getStableStorageKey;

	/**
	 * @internal
	 *
	 * A helper class for manipulating a given record from a record source via an
	 * imperative/OO-style API.
	 */
	var RelayRecordProxy =
	/*#__PURE__*/
	function () {
	  function RelayRecordProxy(source, mutator, dataID) {
	    this._dataID = dataID;
	    this._mutator = mutator;
	    this._source = source;
	  }

	  var _proto = RelayRecordProxy.prototype;

	  _proto.copyFieldsFrom = function copyFieldsFrom(source) {
	    this._mutator.copyFields(source.getDataID(), this._dataID);
	  };

	  _proto.getDataID = function getDataID() {
	    return this._dataID;
	  };

	  _proto.getType = function getType() {
	    var type = this._mutator.getType(this._dataID);

	    !(type != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordProxy: Cannot get the type of deleted record `%s`.', this._dataID) : invariant(false) : void 0;
	    return type;
	  };

	  _proto.getValue = function getValue(name, args) {
	    var storageKey = getStableStorageKey(name, args);
	    return this._mutator.getValue(this._dataID, storageKey);
	  };

	  _proto.setValue = function setValue(value, name, args) {
	    !isValidLeafValue(value) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordProxy#setValue(): Expected a scalar or array of scalars, ' + 'got `%s`.', JSON.stringify(value)) : invariant(false) : void 0;
	    var storageKey = getStableStorageKey(name, args);

	    this._mutator.setValue(this._dataID, storageKey, value);

	    return this;
	  };

	  _proto.getLinkedRecord = function getLinkedRecord(name, args) {
	    var storageKey = getStableStorageKey(name, args);

	    var linkedID = this._mutator.getLinkedRecordID(this._dataID, storageKey);

	    return linkedID != null ? this._source.get(linkedID) : linkedID;
	  };

	  _proto.setLinkedRecord = function setLinkedRecord(record, name, args) {
	    !(record instanceof RelayRecordProxy) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordProxy#setLinkedRecord(): Expected a record, got `%s`.', record) : invariant(false) : void 0;
	    var storageKey = getStableStorageKey(name, args);
	    var linkedID = record.getDataID();

	    this._mutator.setLinkedRecordID(this._dataID, storageKey, linkedID);

	    return this;
	  };

	  _proto.getOrCreateLinkedRecord = function getOrCreateLinkedRecord(name, typeName, args) {
	    var linkedRecord = this.getLinkedRecord(name, args);

	    if (!linkedRecord) {
	      var _this$_source$get;

	      var storageKey = getStableStorageKey(name, args);
	      var clientID = generateClientID(this.getDataID(), storageKey); // NOTE: it's possible that a client record for this field exists
	      // but the field itself was unset.

	      linkedRecord = (_this$_source$get = this._source.get(clientID)) !== null && _this$_source$get !== void 0 ? _this$_source$get : this._source.create(clientID, typeName);
	      this.setLinkedRecord(linkedRecord, name, args);
	    }

	    return linkedRecord;
	  };

	  _proto.getLinkedRecords = function getLinkedRecords(name, args) {
	    var _this = this;

	    var storageKey = getStableStorageKey(name, args);

	    var linkedIDs = this._mutator.getLinkedRecordIDs(this._dataID, storageKey);

	    if (linkedIDs == null) {
	      return linkedIDs;
	    }

	    return linkedIDs.map(function (linkedID) {
	      return linkedID != null ? _this._source.get(linkedID) : linkedID;
	    });
	  };

	  _proto.setLinkedRecords = function setLinkedRecords(records, name, args) {
	    !Array.isArray(records) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordProxy#setLinkedRecords(): Expected records to be an array, got `%s`.', records) : invariant(false) : void 0;
	    var storageKey = getStableStorageKey(name, args);
	    var linkedIDs = records.map(function (record) {
	      return record && record.getDataID();
	    });

	    this._mutator.setLinkedRecordIDs(this._dataID, storageKey, linkedIDs);

	    return this;
	  };

	  return RelayRecordProxy;
	}();

	function isValidLeafValue(value) {
	  return value == null || typeof value !== 'object' || Array.isArray(value) && value.every(isValidLeafValue);
	}

	RelayRecordProxy_1 = RelayRecordProxy;
	return RelayRecordProxy_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayRecordSourceSelectorProxy_1;
var hasRequiredRelayRecordSourceSelectorProxy;

function requireRelayRecordSourceSelectorProxy () {
	if (hasRequiredRelayRecordSourceSelectorProxy) return RelayRecordSourceSelectorProxy_1;
	hasRequiredRelayRecordSourceSelectorProxy = 1;

	var invariant = requireInvariant();

	var _require = requireRelayStoreUtils(),
	    getStorageKey = _require.getStorageKey;

	/**
	 * @internal
	 *
	 * A subclass of RecordSourceProxy that provides convenience methods for
	 * accessing the root fields of a given query/mutation. These fields accept
	 * complex arguments and it can be tedious to re-construct the correct sets of
	 * arguments to pass to e.g. `getRoot().getLinkedRecord()`.
	 */
	var RelayRecordSourceSelectorProxy =
	/*#__PURE__*/
	function () {
	  function RelayRecordSourceSelectorProxy(recordSource, readSelector) {
	    this.__recordSource = recordSource;
	    this._readSelector = readSelector;
	  }

	  var _proto = RelayRecordSourceSelectorProxy.prototype;

	  _proto.create = function create(dataID, typeName) {
	    return this.__recordSource.create(dataID, typeName);
	  };

	  _proto["delete"] = function _delete(dataID) {
	    this.__recordSource["delete"](dataID);
	  };

	  _proto.get = function get(dataID) {
	    return this.__recordSource.get(dataID);
	  };

	  _proto.getRoot = function getRoot() {
	    return this.__recordSource.getRoot();
	  };

	  _proto._getRootField = function _getRootField(selector, fieldName, plural) {
	    var field = selector.node.selections.find(function (selection) {
	      return selection.kind === 'LinkedField' && selection.name === fieldName;
	    });
	    !(field && field.kind === 'LinkedField') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordSourceSelectorProxy#getRootField(): Cannot find root ' + 'field `%s`, no such field is defined on GraphQL document `%s`.', fieldName, selector.node.name) : invariant(false) : void 0;
	    !(field.plural === plural) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordSourceSelectorProxy#getRootField(): Expected root field ' + '`%s` to be %s.', fieldName, plural ? 'plural' : 'singular') : invariant(false) : void 0;
	    return field;
	  };

	  _proto.getRootField = function getRootField(fieldName) {
	    var field = this._getRootField(this._readSelector, fieldName, false);

	    var storageKey = getStorageKey(field, this._readSelector.variables);
	    return this.getRoot().getLinkedRecord(storageKey);
	  };

	  _proto.getPluralRootField = function getPluralRootField(fieldName) {
	    var field = this._getRootField(this._readSelector, fieldName, true);

	    var storageKey = getStorageKey(field, this._readSelector.variables);
	    return this.getRoot().getLinkedRecords(storageKey);
	  };

	  return RelayRecordSourceSelectorProxy;
	}();

	RelayRecordSourceSelectorProxy_1 = RelayRecordSourceSelectorProxy;
	return RelayRecordSourceSelectorProxy_1;
}

var removeFromArray_1;
var hasRequiredRemoveFromArray;

function requireRemoveFromArray () {
	if (hasRequiredRemoveFromArray) return removeFromArray_1;
	hasRequiredRemoveFromArray = 1;

	/**
	 * Copyright (c) 2013-present, Facebook, Inc.
	 *
	 * This source code is licensed under the MIT license found in the
	 * LICENSE file in the root directory of this source tree.
	 *
	 * @typechecks
	 * 
	 */

	/**
	 * Removes an element from an array.
	 */
	function removeFromArray(array, element) {
	  var index = array.indexOf(element);

	  if (index !== -1) {
	    array.splice(index, 1);
	  }
	}

	removeFromArray_1 = removeFromArray;
	return removeFromArray_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayProfiler_1;
var hasRequiredRelayProfiler;

function requireRelayProfiler () {
	if (hasRequiredRelayProfiler) return RelayProfiler_1;
	hasRequiredRelayProfiler = 1;

	var emptyFunction = requireEmptyFunction();

	var removeFromArray = requireRemoveFromArray();

	var aggregateHandlersByName = {
	  '*': []
	};
	var profileHandlersByName = {
	  '*': []
	};
	var NOT_INVOKED = {};
	var defaultProfiler = {
	  stop: emptyFunction
	};

	var shouldInstrument = function shouldInstrument(name) {
	  if (process.env.NODE_ENV !== "production") {
	    return true;
	  }

	  return name.charAt(0) !== '@';
	};
	/**
	 * @public
	 *
	 * Instruments methods to allow profiling various parts of Relay. Profiling code
	 * in Relay consists of three steps:
	 *
	 *  - Instrument the function to be profiled.
	 *  - Attach handlers to the instrumented function.
	 *  - Run the code which triggers the handlers.
	 *
	 * Handlers attached to instrumented methods are called with an instrumentation
	 * name and a callback that must be synchronously executed:
	 *
	 *   instrumentedMethod.attachHandler(function(name, callback) {
	 *     const start = performance.now();
	 *     callback();
	 *     console.log('Duration', performance.now() - start);
	 *   });
	 *
	 * Handlers for profiles are callbacks that return a stop method:
	 *
	 *   RelayProfiler.attachProfileHandler('profileName', (name, state) => {
	 *     const start = performance.now();
	 *     return function stop(name, state) {
	 *       console.log(`Duration (${name})`, performance.now() - start);
	 *     }
	 *   });
	 *
	 * In order to reduce the impact on performance in production, instrumented
	 * methods and profilers with names that begin with `@` will only be measured
	 * if `__DEV__` is true. This should be used for very hot functions.
	 */


	var RelayProfiler = {
	  /**
	   * Instruments methods on a class or object. This re-assigns the method in
	   * order to preserve function names in stack traces (which are detected by
	   * modern debuggers via heuristics). Example usage:
	   *
	   *   const RelayStore = { primeCache: function() {...} };
	   *   RelayProfiler.instrumentMethods(RelayStore, {
	   *     primeCache: 'RelayStore.primeCache'
	   *   });
	   *
	   *   RelayStore.primeCache.attachHandler(...);
	   *
	   * As a result, the methods will be replaced by wrappers that provide the
	   * `attachHandler` and `detachHandler` methods.
	   */
	  instrumentMethods: function instrumentMethods(object, names) {
	    for (var _key in names) {
	      if (names.hasOwnProperty(_key)) {
	        if (typeof object[_key] === 'function') {
	          object[_key] = RelayProfiler.instrument(names[_key], object[_key]);
	        }
	      }
	    }
	  },

	  /**
	   * Wraps the supplied function with one that provides the `attachHandler` and
	   * `detachHandler` methods. Example usage:
	   *
	   *   const printRelayQuery =
	   *     RelayProfiler.instrument('printRelayQuery', printRelayQuery);
	   *
	   *   printRelayQuery.attachHandler(...);
	   *
	   * NOTE: The instrumentation assumes that no handlers are attached or detached
	   * in the course of executing another handler.
	   */
	  instrument: function instrument(name, originalFunction) {
	    if (!shouldInstrument(name)) {
	      originalFunction.attachHandler = emptyFunction;
	      originalFunction.detachHandler = emptyFunction;
	      return originalFunction;
	    }

	    if (!aggregateHandlersByName.hasOwnProperty(name)) {
	      aggregateHandlersByName[name] = [];
	    }

	    var catchallHandlers = aggregateHandlersByName['*'];
	    var aggregateHandlers = aggregateHandlersByName[name];
	    var handlers = [];
	    var contexts = [];

	    var invokeHandlers = function invokeHandlers() {
	      var context = contexts[contexts.length - 1];

	      if (context[0]) {
	        context[0]--;
	        catchallHandlers[context[0]](name, invokeHandlers);
	      } else if (context[1]) {
	        context[1]--;
	        aggregateHandlers[context[1]](name, invokeHandlers);
	      } else if (context[2]) {
	        context[2]--;
	        handlers[context[2]](name, invokeHandlers);
	      } else {
	        context[5] = originalFunction.apply(context[3], context[4]);
	      }
	    };

	    var instrumentedCallback = function instrumentedCallback() {
	      var returnValue;

	      if (aggregateHandlers.length === 0 && handlers.length === 0 && catchallHandlers.length === 0) {
	        returnValue = originalFunction.apply(this, arguments);
	      } else {
	        contexts.push([catchallHandlers.length, aggregateHandlers.length, handlers.length, this, arguments, NOT_INVOKED]);
	        invokeHandlers();
	        var context = contexts.pop();
	        returnValue = context[5];

	        if (returnValue === NOT_INVOKED) {
	          throw new Error('RelayProfiler: Handler did not invoke original function.');
	        }
	      }

	      return returnValue;
	    };

	    instrumentedCallback.attachHandler = function (handler) {
	      handlers.push(handler);
	    };

	    instrumentedCallback.detachHandler = function (handler) {
	      removeFromArray(handlers, handler);
	    };

	    instrumentedCallback.displayName = '(instrumented ' + name + ')';
	    return instrumentedCallback;
	  },

	  /**
	   * Attaches a handler to all methods instrumented with the supplied name.
	   *
	   *   function createRenderer() {
	   *     return RelayProfiler.instrument('render', function() {...});
	   *   }
	   *   const renderA = createRenderer();
	   *   const renderB = createRenderer();
	   *
	   *   // Only profiles `renderA`.
	   *   renderA.attachHandler(...);
	   *
	   *   // Profiles both `renderA` and `renderB`.
	   *   RelayProfiler.attachAggregateHandler('render', ...);
	   *
	   */
	  attachAggregateHandler: function attachAggregateHandler(name, handler) {
	    if (shouldInstrument(name)) {
	      if (!aggregateHandlersByName.hasOwnProperty(name)) {
	        aggregateHandlersByName[name] = [];
	      }

	      aggregateHandlersByName[name].push(handler);
	    }
	  },

	  /**
	   * Detaches a handler attached via `attachAggregateHandler`.
	   */
	  detachAggregateHandler: function detachAggregateHandler(name, handler) {
	    if (shouldInstrument(name)) {
	      if (aggregateHandlersByName.hasOwnProperty(name)) {
	        removeFromArray(aggregateHandlersByName[name], handler);
	      }
	    }
	  },

	  /**
	   * Instruments profiling for arbitrarily asynchronous code by a name.
	   *
	   *   const timerProfiler = RelayProfiler.profile('timeout');
	   *   setTimeout(function() {
	   *     timerProfiler.stop();
	   *   }, 1000);
	   *
	   *   RelayProfiler.attachProfileHandler('timeout', ...);
	   *
	   * Arbitrary state can also be passed into `profile` as a second argument. The
	   * attached profile handlers will receive this as the second argument.
	   */
	  profile: function profile(name, state) {
	    var hasCatchAllHandlers = profileHandlersByName['*'].length > 0;
	    var hasNamedHandlers = profileHandlersByName.hasOwnProperty(name);

	    if (hasNamedHandlers || hasCatchAllHandlers) {
	      var profileHandlers = hasNamedHandlers && hasCatchAllHandlers ? profileHandlersByName[name].concat(profileHandlersByName['*']) : hasNamedHandlers ? profileHandlersByName[name] : profileHandlersByName['*'];
	      var stopHandlers;

	      for (var ii = profileHandlers.length - 1; ii >= 0; ii--) {
	        var profileHandler = profileHandlers[ii];
	        var stopHandler = profileHandler(name, state);
	        stopHandlers = stopHandlers || [];
	        stopHandlers.unshift(stopHandler);
	      }

	      return {
	        stop: function stop(error) {
	          if (stopHandlers) {
	            stopHandlers.forEach(function (stopHandler) {
	              return stopHandler(error);
	            });
	          }
	        }
	      };
	    }

	    return defaultProfiler;
	  },

	  /**
	   * Attaches a handler to profiles with the supplied name. You can also
	   * attach to the special name '*' which is a catch all.
	   */
	  attachProfileHandler: function attachProfileHandler(name, handler) {
	    if (shouldInstrument(name)) {
	      if (!profileHandlersByName.hasOwnProperty(name)) {
	        profileHandlersByName[name] = [];
	      }

	      profileHandlersByName[name].push(handler);
	    }
	  },

	  /**
	   * Detaches a handler attached via `attachProfileHandler`.
	   */
	  detachProfileHandler: function detachProfileHandler(name, handler) {
	    if (shouldInstrument(name)) {
	      if (profileHandlersByName.hasOwnProperty(name)) {
	        removeFromArray(profileHandlersByName[name], handler);
	      }
	    }
	  }
	};
	RelayProfiler_1 = RelayProfiler;
	return RelayProfiler_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayResponseNormalizer_1;
var hasRequiredRelayResponseNormalizer;

function requireRelayResponseNormalizer () {
	if (hasRequiredRelayResponseNormalizer) return RelayResponseNormalizer_1;
	hasRequiredRelayResponseNormalizer = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _toConsumableArray2 = _interopRequireDefault(requireToConsumableArray());

	var RelayModernRecord = requireRelayModernRecord();

	var RelayProfiler = requireRelayProfiler();

	var invariant = requireInvariant();

	var warning = requireWarning();

	var _require = requireRelayConcreteNode(),
	    CONDITION = _require.CONDITION,
	    CLIENT_EXTENSION = _require.CLIENT_EXTENSION,
	    DEFER = _require.DEFER,
	    INLINE_FRAGMENT = _require.INLINE_FRAGMENT,
	    LINKED_FIELD = _require.LINKED_FIELD,
	    LINKED_HANDLE = _require.LINKED_HANDLE,
	    MODULE_IMPORT = _require.MODULE_IMPORT,
	    SCALAR_FIELD = _require.SCALAR_FIELD,
	    SCALAR_HANDLE = _require.SCALAR_HANDLE,
	    STREAM = _require.STREAM;

	var _require2 = requireClientID(),
	    generateClientID = _require2.generateClientID,
	    isClientID = _require2.isClientID;

	var _require3 = requireRelayStoreUtils(),
	    getArgumentValues = _require3.getArgumentValues,
	    getHandleStorageKey = _require3.getHandleStorageKey,
	    getModuleComponentKey = _require3.getModuleComponentKey,
	    getModuleOperationKey = _require3.getModuleOperationKey,
	    getStorageKey = _require3.getStorageKey,
	    TYPENAME_KEY = _require3.TYPENAME_KEY;

	/**
	 * Normalizes the results of a query and standard GraphQL response, writing the
	 * normalized records/fields into the given MutableRecordSource.
	 *
	 * If handleStrippedNulls is true, will replace fields on the Selector that
	 * are not present in the response with null. Otherwise will leave fields unset.
	 */
	function normalize(recordSource, selector, response, options) {
	  var dataID = selector.dataID,
	      node = selector.node,
	      variables = selector.variables;
	  var normalizer = new RelayResponseNormalizer(recordSource, variables, options);
	  return normalizer.normalizeResponse(node, dataID, response);
	}
	/**
	 * @private
	 *
	 * Helper for handling payloads.
	 */


	var RelayResponseNormalizer =
	/*#__PURE__*/
	function () {
	  function RelayResponseNormalizer(recordSource, variables, options) {
	    this._getDataId = options.getDataID;
	    this._handleFieldPayloads = [];
	    this._handleStrippedNulls = options.handleStrippedNulls === true;
	    this._incrementalPlaceholders = [];
	    this._moduleImportPayloads = [];
	    this._path = options.path ? (0, _toConsumableArray2["default"])(options.path) : [];
	    this._recordSource = recordSource;
	    this._variables = variables;
	  }

	  var _proto = RelayResponseNormalizer.prototype;

	  _proto.normalizeResponse = function normalizeResponse(node, dataID, data) {
	    var record = this._recordSource.get(dataID);

	    !record ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer(): Expected root record `%s` to exist.', dataID) : invariant(false) : void 0;

	    this._traverseSelections(node, record, data);

	    return {
	      incrementalPlaceholders: this._incrementalPlaceholders,
	      fieldPayloads: this._handleFieldPayloads,
	      moduleImportPayloads: this._moduleImportPayloads
	    };
	  };

	  _proto._getVariableValue = function _getVariableValue(name) {
	    !this._variables.hasOwnProperty(name) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer(): Undefined variable `%s`.', name) : invariant(false) : void 0;
	    return this._variables[name];
	  };

	  _proto._getRecordType = function _getRecordType(data) {
	    var typeName = data[TYPENAME_KEY];
	    !(typeName != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer(): Expected a typename for record `%s`.', JSON.stringify(data, null, 2)) : invariant(false) : void 0;
	    return typeName;
	  };

	  _proto._traverseSelections = function _traverseSelections(node, record, data) {
	    for (var i = 0; i < node.selections.length; i++) {
	      var selection = node.selections[i];

	      switch (selection.kind) {
	        case SCALAR_FIELD:
	        case LINKED_FIELD:
	          this._normalizeField(node, selection, record, data);

	          break;

	        case CONDITION:
	          var conditionValue = this._getVariableValue(selection.condition);

	          if (conditionValue === selection.passingValue) {
	            this._traverseSelections(selection, record, data);
	          }

	          break;

	        case INLINE_FRAGMENT:
	          var _typeName = RelayModernRecord.getType(record);

	          if (_typeName === selection.type) {
	            this._traverseSelections(selection, record, data);
	          }

	          break;

	        case LINKED_HANDLE:
	        case SCALAR_HANDLE:
	          var args = selection.args ? getArgumentValues(selection.args, this._variables) : {};
	          var fieldKey = getStorageKey(selection, this._variables);
	          var handleKey = getHandleStorageKey(selection, this._variables);

	          this._handleFieldPayloads.push({
	            args: args,
	            dataID: RelayModernRecord.getDataID(record),
	            fieldKey: fieldKey,
	            handle: selection.handle,
	            handleKey: handleKey
	          });

	          break;

	        case MODULE_IMPORT:
	          this._normalizeModuleImport(node, selection, record, data);

	          break;

	        case DEFER:
	          this._normalizeDefer(selection, record, data);

	          break;

	        case STREAM:
	          this._normalizeStream(selection, record, data);

	          break;

	        case CLIENT_EXTENSION:
	          var handleStrippedNulls = this._handleStrippedNulls;
	          this._handleStrippedNulls = false;

	          this._traverseSelections(selection, record, data);

	          this._handleStrippedNulls = handleStrippedNulls;
	          break;

	        default:
	          process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer(): Unexpected ast kind `%s`.', selection.kind) : invariant(false) ;
	      }
	    }
	  };

	  _proto._normalizeDefer = function _normalizeDefer(defer, record, data) {
	    var isDeferred = defer["if"] === null || this._getVariableValue(defer["if"]);

	    if (process.env.NODE_ENV !== "production") {
	      process.env.NODE_ENV !== "production" ? warning(typeof isDeferred === 'boolean', 'RelayResponseNormalizer: Expected value for @defer `if` argument to ' + 'be a boolean, got `%s`.', isDeferred) : void 0;
	    }

	    if (isDeferred === false) {
	      // If defer is disabled there will be no additional response chunk:
	      // normalize the data already present.
	      this._traverseSelections(defer, record, data);
	    } else {
	      // Otherwise data *for this selection* should not be present: enqueue
	      // metadata to process the subsequent response chunk.
	      this._incrementalPlaceholders.push({
	        kind: 'defer',
	        label: defer.label,
	        path: (0, _toConsumableArray2["default"])(this._path),
	        selector: {
	          dataID: RelayModernRecord.getDataID(record),
	          node: defer,
	          variables: this._variables
	        },
	        typeName: RelayModernRecord.getType(record)
	      });
	    }
	  };

	  _proto._normalizeStream = function _normalizeStream(stream, record, data) {
	    // Always normalize regardless of whether streaming is enabled or not,
	    // this populates the initial array value (including any items when
	    // initial_count > 0).
	    this._traverseSelections(stream, record, data);

	    var isStreamed = stream["if"] === null || this._getVariableValue(stream["if"]);

	    if (process.env.NODE_ENV !== "production") {
	      process.env.NODE_ENV !== "production" ? warning(typeof isStreamed === 'boolean', 'RelayResponseNormalizer: Expected value for @stream `if` argument ' + 'to be a boolean, got `%s`.', isStreamed) : void 0;
	    }

	    if (isStreamed === true) {
	      // If streaming is enabled, *also* emit metadata to process any
	      // response chunks that may be delivered.
	      this._incrementalPlaceholders.push({
	        kind: 'stream',
	        label: stream.label,
	        path: (0, _toConsumableArray2["default"])(this._path),
	        parentID: RelayModernRecord.getDataID(record),
	        node: stream,
	        variables: this._variables
	      });
	    }
	  };

	  _proto._normalizeModuleImport = function _normalizeModuleImport(parent, moduleImport, record, data) {
	    var _componentReference, _operationReference;

	    !(typeof data === 'object' && data) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer: Expected data for @module to be an object.') : invariant(false) : void 0;
	    var typeName = RelayModernRecord.getType(record);
	    var componentKey = getModuleComponentKey(moduleImport.documentName);
	    var componentReference = data[componentKey];
	    RelayModernRecord.setValue(record, componentKey, (_componentReference = componentReference) !== null && _componentReference !== void 0 ? _componentReference : null);
	    var operationKey = getModuleOperationKey(moduleImport.documentName);
	    var operationReference = data[operationKey];
	    RelayModernRecord.setValue(record, operationKey, (_operationReference = operationReference) !== null && _operationReference !== void 0 ? _operationReference : null);

	    if (operationReference != null) {
	      this._moduleImportPayloads.push({
	        data: data,
	        dataID: RelayModernRecord.getDataID(record),
	        operationReference: operationReference,
	        path: (0, _toConsumableArray2["default"])(this._path),
	        typeName: typeName,
	        variables: this._variables
	      });
	    }
	  };

	  _proto._normalizeField = function _normalizeField(parent, selection, record, data) {
	    !(typeof data === 'object' && data) ? process.env.NODE_ENV !== "production" ? invariant(false, 'writeField(): Expected data for field `%s` to be an object.', selection.name) : invariant(false) : void 0;
	    var responseKey = selection.alias || selection.name;
	    var storageKey = getStorageKey(selection, this._variables);
	    var fieldValue = data[responseKey];

	    if (fieldValue == null) {
	      if (fieldValue === undefined && !this._handleStrippedNulls) {
	        // If we're not stripping nulls, undefined fields are unset
	        return;
	      }

	      if (process.env.NODE_ENV !== "production") {
	        process.env.NODE_ENV !== "production" ? warning(parent.kind === LINKED_FIELD && parent.concreteType == null ? true : Object.prototype.hasOwnProperty.call(data, responseKey), 'RelayResponseNormalizer(): Payload did not contain a value ' + 'for field `%s: %s`. Check that you are parsing with the same ' + 'query that was used to fetch the payload.', responseKey, storageKey) : void 0;
	      }

	      RelayModernRecord.setValue(record, storageKey, null);
	      return;
	    }

	    if (selection.kind === SCALAR_FIELD) {
	      RelayModernRecord.setValue(record, storageKey, fieldValue);
	    } else if (selection.kind === LINKED_FIELD) {
	      this._path.push(responseKey);

	      if (selection.plural) {
	        this._normalizePluralLink(selection, record, storageKey, fieldValue);
	      } else {
	        this._normalizeLink(selection, record, storageKey, fieldValue);
	      }

	      this._path.pop();
	    } else {
	      process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer(): Unexpected ast kind `%s` during normalization.', selection.kind) : invariant(false) ;
	    }
	  };

	  _proto._normalizeLink = function _normalizeLink(field, record, storageKey, fieldValue) {
	    var _field$concreteType;

	    !(typeof fieldValue === 'object' && fieldValue) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer: Expected data for field `%s` to be an object.', storageKey) : invariant(false) : void 0;
	    var nextID = this._getDataId(
	    /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	     * suppresses an error found when Flow v0.98 was deployed. To see the
	     * error delete this comment and run Flow. */
	    fieldValue,
	    /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	     * suppresses an error found when Flow v0.98 was deployed. To see the
	     * error delete this comment and run Flow. */
	    (_field$concreteType = field.concreteType) !== null && _field$concreteType !== void 0 ? _field$concreteType : this._getRecordType(fieldValue)) || // Reuse previously generated client IDs
	    RelayModernRecord.getLinkedRecordID(record, storageKey) || generateClientID(RelayModernRecord.getDataID(record), storageKey);
	    !(typeof nextID === 'string') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer: Expected id on field `%s` to be a string.', storageKey) : invariant(false) : void 0;
	    RelayModernRecord.setLinkedRecordID(record, storageKey, nextID);

	    var nextRecord = this._recordSource.get(nextID);

	    if (!nextRecord) {
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */
	      var _typeName2 = field.concreteType || this._getRecordType(fieldValue);

	      nextRecord = RelayModernRecord.create(nextID, _typeName2);

	      this._recordSource.set(nextID, nextRecord);
	    } else if (process.env.NODE_ENV !== "production") {
	      this._validateRecordType(nextRecord, field, fieldValue);
	    }
	    /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	     * suppresses an error found when Flow v0.98 was deployed. To see the error
	     * delete this comment and run Flow. */


	    this._traverseSelections(field, nextRecord, fieldValue);
	  };

	  _proto._normalizePluralLink = function _normalizePluralLink(field, record, storageKey, fieldValue) {
	    var _this = this;

	    !Array.isArray(fieldValue) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer: Expected data for field `%s` to be an array ' + 'of objects.', storageKey) : invariant(false) : void 0;
	    var prevIDs = RelayModernRecord.getLinkedRecordIDs(record, storageKey);
	    var nextIDs = [];
	    fieldValue.forEach(function (item, nextIndex) {
	      var _field$concreteType2;

	      // validate response data
	      if (item == null) {
	        nextIDs.push(item);
	        return;
	      }

	      _this._path.push(String(nextIndex));

	      !(typeof item === 'object') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer: Expected elements for field `%s` to be ' + 'objects.', storageKey) : invariant(false) : void 0;
	      var nextID = _this._getDataId(
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */
	      item,
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */
	      (_field$concreteType2 = field.concreteType) !== null && _field$concreteType2 !== void 0 ? _field$concreteType2 : _this._getRecordType(item)) || prevIDs && prevIDs[nextIndex] || // Reuse previously generated client IDs:
	      generateClientID(RelayModernRecord.getDataID(record), storageKey, nextIndex);
	      !(typeof nextID === 'string') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayResponseNormalizer: Expected id of elements of field `%s` to ' + 'be strings.', storageKey) : invariant(false) : void 0;
	      nextIDs.push(nextID);

	      var nextRecord = _this._recordSource.get(nextID);

	      if (!nextRecord) {
	        /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	         * suppresses an error found when Flow v0.98 was deployed. To see the
	         * error delete this comment and run Flow. */
	        var _typeName3 = field.concreteType || _this._getRecordType(item);

	        nextRecord = RelayModernRecord.create(nextID, _typeName3);

	        _this._recordSource.set(nextID, nextRecord);
	      } else if (process.env.NODE_ENV !== "production") {
	        _this._validateRecordType(nextRecord, field, item);
	      }
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */


	      _this._traverseSelections(field, nextRecord, item);

	      _this._path.pop();
	    });
	    RelayModernRecord.setLinkedRecordIDs(record, storageKey, nextIDs);
	  }
	  /**
	   * Warns if the type of the record does not match the type of the field/payload.
	   */
	  ;

	  _proto._validateRecordType = function _validateRecordType(record, field, payload) {
	    var typeName = field.kind === 'LinkedField' ? field.concreteType || this._getRecordType(payload) : this._getRecordType(payload);
	    process.env.NODE_ENV !== "production" ? warning(isClientID(RelayModernRecord.getDataID(record)) || RelayModernRecord.getType(record) === typeName, 'RelayResponseNormalizer: Invalid record `%s`. Expected %s to be ' + 'be consistent, but the record was assigned conflicting types `%s` ' + 'and `%s`. The GraphQL server likely violated the globally unique ' + 'id requirement by returning the same id for different objects.', RelayModernRecord.getDataID(record), TYPENAME_KEY, RelayModernRecord.getType(record), typeName) : void 0;
	  };

	  return RelayResponseNormalizer;
	}(); // eslint-disable-next-line no-func-assign


	normalize = RelayProfiler.instrument('RelayResponseNormalizer.normalize', normalize);
	RelayResponseNormalizer_1 = {
	  normalize: normalize
	};
	return RelayResponseNormalizer_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var normalizeRelayPayload_1;
var hasRequiredNormalizeRelayPayload;

function requireNormalizeRelayPayload () {
	if (hasRequiredNormalizeRelayPayload) return normalizeRelayPayload_1;
	hasRequiredNormalizeRelayPayload = 1;

	var RelayInMemoryRecordSource = requireRelayInMemoryRecordSource();

	var RelayModernRecord = requireRelayModernRecord();

	var RelayResponseNormalizer = requireRelayResponseNormalizer();

	var _require = requireRelayStoreUtils(),
	    ROOT_ID = _require.ROOT_ID,
	    ROOT_TYPE = _require.ROOT_TYPE;

	function normalizeRelayPayload(selector, payload, errors, options) {
	  var source = new RelayInMemoryRecordSource();
	  source.set(ROOT_ID, RelayModernRecord.create(ROOT_ID, ROOT_TYPE));

	  var _RelayResponseNormali = RelayResponseNormalizer.normalize(source, selector, payload, options),
	      fieldPayloads = _RelayResponseNormali.fieldPayloads,
	      incrementalPlaceholders = _RelayResponseNormali.incrementalPlaceholders,
	      moduleImportPayloads = _RelayResponseNormali.moduleImportPayloads;

	  return {
	    errors: errors,
	    fieldPayloads: fieldPayloads,
	    incrementalPlaceholders: incrementalPlaceholders,
	    moduleImportPayloads: moduleImportPayloads,
	    source: source
	  };
	}

	normalizeRelayPayload_1 = normalizeRelayPayload;
	return normalizeRelayPayload_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayRecordSourceProxy_1;
var hasRequiredRelayRecordSourceProxy;

function requireRelayRecordSourceProxy () {
	if (hasRequiredRelayRecordSourceProxy) return RelayRecordSourceProxy_1;
	hasRequiredRelayRecordSourceProxy = 1;

	var RelayModernRecord = requireRelayModernRecord();

	var RelayRecordProxy = requireRelayRecordProxy();

	var RelayRecordSourceSelectorProxy = requireRelayRecordSourceSelectorProxy();

	var invariant = requireInvariant();

	var normalizeRelayPayload = requireNormalizeRelayPayload();

	var _require = requireRelayRecordState(),
	    EXISTENT = _require.EXISTENT,
	    NONEXISTENT = _require.NONEXISTENT;

	var _require2 = requireRelayStoreUtils(),
	    ROOT_ID = _require2.ROOT_ID,
	    ROOT_TYPE = _require2.ROOT_TYPE;

	/**
	 * @internal
	 *
	 * A helper for manipulating a `RecordSource` via an imperative/OO-style API.
	 */
	var RelayRecordSourceProxy =
	/*#__PURE__*/
	function () {
	  function RelayRecordSourceProxy(mutator, getDataID, handlerProvider) {
	    this.__mutator = mutator;
	    this._handlerProvider = handlerProvider || null;
	    this._proxies = {};
	    this._getDataID = getDataID;
	  }

	  var _proto = RelayRecordSourceProxy.prototype;

	  _proto.publishSource = function publishSource(source, fieldPayloads) {
	    var _this = this;

	    var dataIDs = source.getRecordIDs();
	    dataIDs.forEach(function (dataID) {
	      var status = source.getStatus(dataID);

	      if (status === EXISTENT) {
	        var sourceRecord = source.get(dataID);

	        if (sourceRecord) {
	          if (_this.__mutator.getStatus(dataID) !== EXISTENT) {
	            _this.create(dataID, RelayModernRecord.getType(sourceRecord));
	          }

	          _this.__mutator.copyFieldsFromRecord(sourceRecord, dataID);
	        }
	      } else if (status === NONEXISTENT) {
	        _this["delete"](dataID);
	      }
	    });

	    if (fieldPayloads && fieldPayloads.length) {
	      fieldPayloads.forEach(function (fieldPayload) {
	        var handler = _this._handlerProvider && _this._handlerProvider(fieldPayload.handle);

	        !handler ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected a handler to be provided for handle `%s`.', fieldPayload.handle) : invariant(false) : void 0;
	        handler.update(_this, fieldPayload);
	      });
	    }
	  };

	  _proto.commitPayload = function commitPayload(operation, response) {
	    if (!response) {
	      return new RelayRecordSourceSelectorProxy(this, operation.fragment);
	    }

	    var _normalizeRelayPayloa = normalizeRelayPayload(operation.root, response, null, {
	      getDataID: this._getDataID
	    }),
	        source = _normalizeRelayPayloa.source,
	        fieldPayloads = _normalizeRelayPayloa.fieldPayloads;

	    this.publishSource(source, fieldPayloads);
	    return new RelayRecordSourceSelectorProxy(this, operation.fragment);
	  };

	  _proto.create = function create(dataID, typeName) {
	    this.__mutator.create(dataID, typeName);

	    delete this._proxies[dataID];
	    var record = this.get(dataID); // For flow

	    !record ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordSourceProxy#create(): Expected the created record to exist.') : invariant(false) : void 0;
	    return record;
	  };

	  _proto["delete"] = function _delete(dataID) {
	    !(dataID !== ROOT_ID) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordSourceProxy#delete(): Cannot delete the root record.') : invariant(false) : void 0;
	    delete this._proxies[dataID];

	    this.__mutator["delete"](dataID);
	  };

	  _proto.get = function get(dataID) {
	    if (!this._proxies.hasOwnProperty(dataID)) {
	      var status = this.__mutator.getStatus(dataID);

	      if (status === EXISTENT) {
	        this._proxies[dataID] = new RelayRecordProxy(this, this.__mutator, dataID);
	      } else {
	        this._proxies[dataID] = status === NONEXISTENT ? null : undefined;
	      }
	    }

	    return this._proxies[dataID];
	  };

	  _proto.getRoot = function getRoot() {
	    var root = this.get(ROOT_ID);

	    if (!root) {
	      root = this.create(ROOT_ID, ROOT_TYPE);
	    }

	    !(root && root.getType() === ROOT_TYPE) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayRecordSourceProxy#getRoot(): Expected the source to contain a ' + 'root record.') : invariant(false) : void 0;
	    return root;
	  };

	  return RelayRecordSourceProxy;
	}();

	RelayRecordSourceProxy_1 = RelayRecordSourceProxy;
	return RelayRecordSourceProxy_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var cloneRelayHandleSourceField_1;
var hasRequiredCloneRelayHandleSourceField;

function requireCloneRelayHandleSourceField () {
	if (hasRequiredCloneRelayHandleSourceField) return cloneRelayHandleSourceField_1;
	hasRequiredCloneRelayHandleSourceField = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var areEqual = requireAreEqual();

	var invariant = requireInvariant();

	var _require = requireRelayConcreteNode(),
	    LINKED_FIELD = _require.LINKED_FIELD;

	var _require2 = requireRelayStoreUtils(),
	    getHandleStorageKey = _require2.getHandleStorageKey;

	/**
	 * @private
	 *
	 * Creates a clone of the supplied `handleField` by finding the original linked
	 * field (on which the handle was declared) among the sibling `selections`, and
	 * copying its selections into the clone.
	 */
	function cloneRelayHandleSourceField(handleField, selections, variables) {
	  var sourceField = selections.find(function (source) {
	    return source.kind === LINKED_FIELD && source.name === handleField.name && source.alias === handleField.alias && areEqual(source.args, handleField.args);
	  });
	  !(sourceField && sourceField.kind === LINKED_FIELD) ? process.env.NODE_ENV !== "production" ? invariant(false, 'cloneRelayHandleSourceField: Expected a corresponding source field for ' + 'handle `%s`.', handleField.handle) : invariant(false) : void 0;
	  var handleKey = getHandleStorageKey(handleField, variables);
	  var clonedField = (0, _objectSpread2["default"])({}, sourceField, {
	    args: null,
	    name: handleKey,
	    storageKey: handleKey
	  });
	  return clonedField;
	}

	cloneRelayHandleSourceField_1 = cloneRelayHandleSourceField;
	return cloneRelayHandleSourceField_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 * @emails oncall+relay
 */

var DataChecker_1;
var hasRequiredDataChecker;

function requireDataChecker () {
	if (hasRequiredDataChecker) return DataChecker_1;
	hasRequiredDataChecker = 1;

	var RelayConcreteNode = requireRelayConcreteNode();

	var RelayRecordSourceMutator = requireRelayRecordSourceMutator();

	var RelayRecordSourceProxy = requireRelayRecordSourceProxy();

	var RelayStoreUtils = requireRelayStoreUtils();

	var cloneRelayHandleSourceField = requireCloneRelayHandleSourceField();

	var invariant = requireInvariant();

	var _require = requireRelayRecordState(),
	    EXISTENT = _require.EXISTENT,
	    UNKNOWN = _require.UNKNOWN;

	var CONDITION = RelayConcreteNode.CONDITION,
	    CLIENT_EXTENSION = RelayConcreteNode.CLIENT_EXTENSION,
	    DEFER = RelayConcreteNode.DEFER,
	    FRAGMENT_SPREAD = RelayConcreteNode.FRAGMENT_SPREAD,
	    INLINE_FRAGMENT = RelayConcreteNode.INLINE_FRAGMENT,
	    LINKED_FIELD = RelayConcreteNode.LINKED_FIELD,
	    LINKED_HANDLE = RelayConcreteNode.LINKED_HANDLE,
	    MODULE_IMPORT = RelayConcreteNode.MODULE_IMPORT,
	    SCALAR_FIELD = RelayConcreteNode.SCALAR_FIELD,
	    SCALAR_HANDLE = RelayConcreteNode.SCALAR_HANDLE,
	    STREAM = RelayConcreteNode.STREAM;
	var getModuleOperationKey = RelayStoreUtils.getModuleOperationKey,
	    getStorageKey = RelayStoreUtils.getStorageKey,
	    getArgumentValues = RelayStoreUtils.getArgumentValues;
	/**
	 * Synchronously check whether the records required to fulfill the given
	 * `selector` are present in `source`.
	 *
	 * If a field is missing, it uses the provided handlers to attempt to substitute
	 * data. The `target` will store all records that are modified because of a
	 * successful substitution.
	 *
	 * If all records are present, returns `true`, otherwise `false`.
	 */

	function check(source, target, selector, handlers, operationLoader, getDataID) {
	  var dataID = selector.dataID,
	      node = selector.node,
	      variables = selector.variables;
	  var checker = new DataChecker(source, target, variables, handlers, operationLoader, getDataID);
	  return checker.check(node, dataID);
	}
	/**
	 * @private
	 */


	var DataChecker =
	/*#__PURE__*/
	function () {
	  function DataChecker(source, target, variables, handlers, operationLoader, getDataID) {
	    var _operationLoader;

	    this._operationLoader = (_operationLoader = operationLoader) !== null && _operationLoader !== void 0 ? _operationLoader : null;
	    this._handlers = handlers;
	    this._mutator = new RelayRecordSourceMutator(source, target);
	    this._recordWasMissing = false;
	    this._source = source;
	    this._variables = variables;
	    this._recordSourceProxy = new RelayRecordSourceProxy(this._mutator, getDataID);
	  }

	  var _proto = DataChecker.prototype;

	  _proto.check = function check(node, dataID) {
	    this._traverse(node, dataID);

	    return !this._recordWasMissing;
	  };

	  _proto._getVariableValue = function _getVariableValue(name) {
	    !this._variables.hasOwnProperty(name) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayAsyncLoader(): Undefined variable `%s`.', name) : invariant(false) : void 0;
	    return this._variables[name];
	  };

	  _proto._handleMissing = function _handleMissing() {
	    this._recordWasMissing = true;
	  };

	  _proto._getDataForHandlers = function _getDataForHandlers(field, dataID) {
	    return {
	      args: field.args ? getArgumentValues(field.args, this._variables) : {},
	      // Getting a snapshot of the record state is potentially expensive since
	      // we will need to merge the sink and source records. Since we do not create
	      // any new records in this process, it is probably reasonable to provide
	      // handlers with a copy of the source record.
	      // The only thing that the provided record will not contain is fields
	      // added by previous handlers.
	      record: this._source.get(dataID)
	    };
	  };

	  _proto._handleMissingScalarField = function _handleMissingScalarField(field, dataID) {
	    var _this$_getDataForHand = this._getDataForHandlers(field, dataID),
	        args = _this$_getDataForHand.args,
	        record = _this$_getDataForHand.record;

	    var _iteratorNormalCompletion = true;
	    var _didIteratorError = false;
	    var _iteratorError = undefined;

	    try {
	      for (var _iterator = this._handlers[Symbol.iterator](), _step; !(_iteratorNormalCompletion = (_step = _iterator.next()).done); _iteratorNormalCompletion = true) {
	        var handler = _step.value;

	        if (handler.kind === 'scalar') {
	          var newValue = handler.handle(field, record, args, this._recordSourceProxy);

	          if (newValue !== undefined) {
	            return newValue;
	          }
	        }
	      }
	    } catch (err) {
	      _didIteratorError = true;
	      _iteratorError = err;
	    } finally {
	      try {
	        if (!_iteratorNormalCompletion && _iterator["return"] != null) {
	          _iterator["return"]();
	        }
	      } finally {
	        if (_didIteratorError) {
	          throw _iteratorError;
	        }
	      }
	    }

	    this._handleMissing();
	  };

	  _proto._handleMissingLinkField = function _handleMissingLinkField(field, dataID) {
	    var _this$_getDataForHand2 = this._getDataForHandlers(field, dataID),
	        args = _this$_getDataForHand2.args,
	        record = _this$_getDataForHand2.record;

	    var _iteratorNormalCompletion2 = true;
	    var _didIteratorError2 = false;
	    var _iteratorError2 = undefined;

	    try {
	      for (var _iterator2 = this._handlers[Symbol.iterator](), _step2; !(_iteratorNormalCompletion2 = (_step2 = _iterator2.next()).done); _iteratorNormalCompletion2 = true) {
	        var handler = _step2.value;

	        if (handler.kind === 'linked') {
	          var newValue = handler.handle(field, record, args, this._recordSourceProxy);

	          if (newValue != null && this._mutator.getStatus(newValue) === EXISTENT) {
	            return newValue;
	          }
	        }
	      }
	    } catch (err) {
	      _didIteratorError2 = true;
	      _iteratorError2 = err;
	    } finally {
	      try {
	        if (!_iteratorNormalCompletion2 && _iterator2["return"] != null) {
	          _iterator2["return"]();
	        }
	      } finally {
	        if (_didIteratorError2) {
	          throw _iteratorError2;
	        }
	      }
	    }

	    this._handleMissing();
	  };

	  _proto._handleMissingPluralLinkField = function _handleMissingPluralLinkField(field, dataID) {
	    var _this = this;

	    var _this$_getDataForHand3 = this._getDataForHandlers(field, dataID),
	        args = _this$_getDataForHand3.args,
	        record = _this$_getDataForHand3.record;

	    var _iteratorNormalCompletion3 = true;
	    var _didIteratorError3 = false;
	    var _iteratorError3 = undefined;

	    try {
	      for (var _iterator3 = this._handlers[Symbol.iterator](), _step3; !(_iteratorNormalCompletion3 = (_step3 = _iterator3.next()).done); _iteratorNormalCompletion3 = true) {
	        var handler = _step3.value;

	        if (handler.kind === 'pluralLinked') {
	          var newValue = handler.handle(field, record, args, this._recordSourceProxy);

	          if (newValue != null) {
	            return newValue.filter(function (linkedID) {
	              return linkedID != null && _this._mutator.getStatus(linkedID) === EXISTENT;
	            });
	          }
	        }
	      }
	    } catch (err) {
	      _didIteratorError3 = true;
	      _iteratorError3 = err;
	    } finally {
	      try {
	        if (!_iteratorNormalCompletion3 && _iterator3["return"] != null) {
	          _iterator3["return"]();
	        }
	      } finally {
	        if (_didIteratorError3) {
	          throw _iteratorError3;
	        }
	      }
	    }

	    this._handleMissing();
	  };

	  _proto._traverse = function _traverse(node, dataID) {
	    var status = this._mutator.getStatus(dataID);

	    if (status === UNKNOWN) {
	      this._handleMissing();
	    }

	    if (status === EXISTENT) {
	      this._traverseSelections(node.selections, dataID);
	    }
	  };

	  _proto._traverseSelections = function _traverseSelections(selections, dataID) {
	    var _this2 = this;

	    selections.forEach(function (selection) {
	      switch (selection.kind) {
	        case SCALAR_FIELD:
	          _this2._checkScalar(selection, dataID);

	          break;

	        case LINKED_FIELD:
	          if (selection.plural) {
	            _this2._checkPluralLink(selection, dataID);
	          } else {
	            _this2._checkLink(selection, dataID);
	          }

	          break;

	        case CONDITION:
	          var conditionValue = _this2._getVariableValue(selection.condition);

	          if (conditionValue === selection.passingValue) {
	            _this2._traverseSelections(selection.selections, dataID);
	          }

	          break;

	        case INLINE_FRAGMENT:
	          var typeName = _this2._mutator.getType(dataID);

	          if (typeName != null && typeName === selection.type) {
	            _this2._traverseSelections(selection.selections, dataID);
	          }

	          break;

	        case LINKED_HANDLE:
	          // Handles have no selections themselves; traverse the original field
	          // where the handle was set-up instead.
	          var handleField = cloneRelayHandleSourceField(selection, selections, _this2._variables);

	          if (handleField.plural) {
	            _this2._checkPluralLink(handleField, dataID);
	          } else {
	            _this2._checkLink(handleField, dataID);
	          }

	          break;

	        case MODULE_IMPORT:
	          _this2._checkModuleImport(selection, dataID);

	          break;

	        case DEFER:
	        case STREAM:
	          _this2._traverseSelections(selection.selections, dataID);

	          break;

	        case SCALAR_HANDLE:
	        case FRAGMENT_SPREAD:
	          process.env.NODE_ENV !== "production" ? invariant(false, 'RelayAsyncLoader(): Unexpected ast kind `%s`.', selection.kind) : invariant(false) ; // $FlowExpectedError - we need the break; for OSS linter

	          break;

	        case CLIENT_EXTENSION:
	          var recordWasMissing = _this2._recordWasMissing;

	          _this2._traverseSelections(selection.selections, dataID);

	          _this2._recordWasMissing = recordWasMissing;
	          break;

	        default:
	          process.env.NODE_ENV !== "production" ? invariant(false, 'RelayAsyncLoader(): Unexpected ast kind `%s`.', selection.kind) : invariant(false) ;
	      }
	    });
	  };

	  _proto._checkModuleImport = function _checkModuleImport(moduleImport, dataID) {
	    var operationLoader = this._operationLoader;
	    !(operationLoader !== null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'DataChecker: Expected an operationLoader to be configured when using `@module`.') : invariant(false) : void 0;
	    var operationKey = getModuleOperationKey(moduleImport.documentName);

	    var operationReference = this._mutator.getValue(dataID, operationKey);

	    if (operationReference == null) {
	      if (operationReference === undefined) {
	        this._handleMissing();
	      }

	      return;
	    }

	    var operation = operationLoader.get(operationReference);

	    if (operation != null) {
	      this._traverse(operation, dataID);
	    } else {
	      // If the fragment is not available, we assume that the data cannot have been
	      // processed yet and must therefore be missing.
	      this._handleMissing();
	    }
	  };

	  _proto._checkScalar = function _checkScalar(field, dataID) {
	    var storageKey = getStorageKey(field, this._variables);

	    var fieldValue = this._mutator.getValue(dataID, storageKey);

	    if (fieldValue === undefined) {
	      fieldValue = this._handleMissingScalarField(field, dataID);

	      if (fieldValue !== undefined) {
	        this._mutator.setValue(dataID, storageKey, fieldValue);
	      }
	    }
	  };

	  _proto._checkLink = function _checkLink(field, dataID) {
	    var storageKey = getStorageKey(field, this._variables);

	    var linkedID = this._mutator.getLinkedRecordID(dataID, storageKey);

	    if (linkedID === undefined) {
	      linkedID = this._handleMissingLinkField(field, dataID);

	      if (linkedID != null) {
	        this._mutator.setLinkedRecordID(dataID, storageKey, linkedID);
	      }
	    }

	    if (linkedID != null) {
	      this._traverse(field, linkedID);
	    }
	  };

	  _proto._checkPluralLink = function _checkPluralLink(field, dataID) {
	    var _this3 = this;

	    var storageKey = getStorageKey(field, this._variables);

	    var linkedIDs = this._mutator.getLinkedRecordIDs(dataID, storageKey);

	    if (linkedIDs === undefined) {
	      linkedIDs = this._handleMissingPluralLinkField(field, dataID);

	      if (linkedIDs != null) {
	        this._mutator.setLinkedRecordIDs(dataID, storageKey, linkedIDs);
	      }
	    }

	    if (linkedIDs) {
	      linkedIDs.forEach(function (linkedID) {
	        if (linkedID != null) {
	          _this3._traverse(field, linkedID);
	        }
	      });
	    }
	  };

	  return DataChecker;
	}();

	DataChecker_1 = {
	  check: check
	};
	return DataChecker_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var isPromise_1;
var hasRequiredIsPromise;

function requireIsPromise () {
	if (hasRequiredIsPromise) return isPromise_1;
	hasRequiredIsPromise = 1;

	function isPromise(p) {
	  return !!p && typeof p.then === 'function';
	}

	isPromise_1 = isPromise;
	return isPromise_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayObservable_1;
var hasRequiredRelayObservable;

function requireRelayObservable () {
	if (hasRequiredRelayObservable) return RelayObservable_1;
	hasRequiredRelayObservable = 1;

	var isPromise = requireIsPromise();

	var hostReportError = swallowError;
	/**
	 * Limited implementation of ESObservable, providing the limited set of behavior
	 * Relay networking requires.
	 *
	 * Observables retain the benefit of callbacks which can be called
	 * synchronously, avoiding any UI jitter, while providing a compositional API,
	 * which simplifies logic and prevents mishandling of errors compared to
	 * the direct use of callback functions.
	 *
	 * ESObservable: https://github.com/tc39/proposal-observable
	 */

	var RelayObservable =
	/*#__PURE__*/
	function () {
	  RelayObservable.create = function create(source) {
	    return new RelayObservable(source);
	  } // Use RelayObservable.create()
	  ;

	  function RelayObservable(source) {
	    if (process.env.NODE_ENV !== "production") {
	      // Early runtime errors for ill-formed sources.
	      if (!source || typeof source !== 'function') {
	        throw new Error('Source must be a Function: ' + String(source));
	      }
	    }

	    this._source = source;
	  }
	  /**
	   * When an emitted error event is not handled by an Observer, it is reported
	   * to the host environment (what the ESObservable spec refers to as
	   * "HostReportErrors()").
	   *
	   * The default implementation in development rethrows thrown errors, and
	   * logs emitted error events to the console, while in production does nothing
	   * (swallowing unhandled errors).
	   *
	   * Called during application initialization, this method allows
	   * application-specific handling of unhandled errors. Allowing, for example,
	   * integration with error logging or developer tools.
	   *
	   * A second parameter `isUncaughtThrownError` is true when the unhandled error
	   * was thrown within an Observer handler, and false when the unhandled error
	   * was an unhandled emitted event.
	   *
	   *  - Uncaught thrown errors typically represent avoidable errors thrown from
	   *    application code, which should be handled with a try/catch block, and
	   *    usually have useful stack traces.
	   *
	   *  - Unhandled emitted event errors typically represent unavoidable events in
	   *    application flow such as network failure, and may not have useful
	   *    stack traces.
	   */


	  RelayObservable.onUnhandledError = function onUnhandledError(callback) {
	    hostReportError = callback;
	  }
	  /**
	   * Accepts various kinds of data sources, and always returns a RelayObservable
	   * useful for accepting the result of a user-provided FetchFunction.
	   */
	  ;

	  RelayObservable.from = function from(obj) {
	    return isObservable(obj) ? fromObservable(obj) : isPromise(obj) ? fromPromise(obj) : fromValue(obj);
	  }
	  /**
	   * Creates a RelayObservable, given a function which expects a legacy
	   * Relay Observer as the last argument and which returns a Disposable.
	   *
	   * To support migration to Observable, the function may ignore the
	   * legacy Relay observer and directly return an Observable instead.
	   */
	  ;

	  RelayObservable.fromLegacy = function fromLegacy(callback) {
	    return RelayObservable.create(function (sink) {
	      var result = callback({
	        onNext: sink.next,
	        onError: sink.error,
	        onCompleted: sink.complete
	      });
	      return isObservable(result) ? result.subscribe(sink) : function () {
	        return result.dispose();
	      };
	    });
	  }
	  /**
	   * Similar to promise.catch(), observable.catch() handles error events, and
	   * provides an alternative observable to use in it's place.
	   *
	   * If the catch handler throws a new error, it will appear as an error event
	   * on the resulting Observable.
	   */
	  ;

	  var _proto = RelayObservable.prototype;

	  _proto["catch"] = function _catch(fn) {
	    var _this = this;

	    return RelayObservable.create(function (sink) {
	      var subscription;

	      _this.subscribe({
	        start: function start(sub) {
	          subscription = sub;
	        },
	        next: sink.next,
	        complete: sink.complete,
	        error: function error(_error2) {
	          try {
	            fn(_error2).subscribe({
	              start: function start(sub) {
	                subscription = sub;
	              },
	              next: sink.next,
	              complete: sink.complete,
	              error: sink.error
	            });
	          } catch (error2) {
	            sink.error(error2, true
	            /* isUncaughtThrownError */
	            );
	          }
	        }
	      });

	      return function () {
	        return subscription.unsubscribe();
	      };
	    });
	  }
	  /**
	   * Returns a new Observable which first yields values from this Observable,
	   * then yields values from the next Observable. This is useful for chaining
	   * together Observables of finite length.
	   */
	  ;

	  _proto.concat = function concat(next) {
	    var _this2 = this;

	    return RelayObservable.create(function (sink) {
	      var current;

	      _this2.subscribe({
	        start: function start(subscription) {
	          current = subscription;
	        },
	        next: sink.next,
	        error: sink.error,
	        complete: function complete() {
	          current = next.subscribe(sink);
	        }
	      });

	      return function () {
	        current && current.unsubscribe();
	      };
	    });
	  }
	  /**
	   * Returns a new Observable which returns the same values as this one, but
	   * modified so that the provided Observer is called to perform a side-effects
	   * for all events emitted by the source.
	   *
	   * Any errors that are thrown in the side-effect Observer are unhandled, and
	   * do not affect the source Observable or its Observer.
	   *
	   * This is useful for when debugging your Observables or performing other
	   * side-effects such as logging or performance monitoring.
	   */
	  ;

	  _proto["do"] = function _do(observer) {
	    var _this3 = this;

	    return RelayObservable.create(function (sink) {
	      var both = function both(action) {
	        return function () {
	          try {
	            observer[action] && observer[action].apply(observer, arguments);
	          } catch (error) {
	            hostReportError(error, true
	            /* isUncaughtThrownError */
	            );
	          }

	          sink[action] && sink[action].apply(sink, arguments);
	        };
	      };

	      return _this3.subscribe({
	        start: both('start'),
	        next: both('next'),
	        error: both('error'),
	        complete: both('complete'),
	        unsubscribe: both('unsubscribe')
	      });
	    });
	  }
	  /**
	   * Returns a new Observable which returns the same values as this one, but
	   * modified so that the finally callback is performed after completion,
	   * whether normal or due to error or unsubscription.
	   *
	   * This is useful for cleanup such as resource finalization.
	   */
	  ;

	  _proto["finally"] = function _finally(fn) {
	    var _this4 = this;

	    return RelayObservable.create(function (sink) {
	      var subscription = _this4.subscribe(sink);

	      return function () {
	        subscription.unsubscribe();
	        fn();
	      };
	    });
	  }
	  /**
	   * Returns a new Observable which is identical to this one, unless this
	   * Observable completes before yielding any values, in which case the new
	   * Observable will yield the values from the alternate Observable.
	   *
	   * If this Observable does yield values, the alternate is never subscribed to.
	   *
	   * This is useful for scenarios where values may come from multiple sources
	   * which should be tried in order, i.e. from a cache before a network.
	   */
	  ;

	  _proto.ifEmpty = function ifEmpty(alternate) {
	    var _this5 = this;

	    return RelayObservable.create(function (sink) {
	      var hasValue = false;

	      var current = _this5.subscribe({
	        next: function next(value) {
	          hasValue = true;
	          sink.next(value);
	        },
	        error: sink.error,
	        complete: function complete() {
	          if (hasValue) {
	            sink.complete();
	          } else {
	            current = alternate.subscribe(sink);
	          }
	        }
	      });

	      return function () {
	        current.unsubscribe();
	      };
	    });
	  }
	  /**
	   * Observable's primary API: returns an unsubscribable Subscription to the
	   * source of this Observable.
	   *
	   * Note: A sink may be passed directly to .subscribe() as its observer,
	   * allowing for easily composing Observables.
	   */
	  ;

	  _proto.subscribe = function subscribe(observer) {
	    if (process.env.NODE_ENV !== "production") {
	      // Early runtime errors for ill-formed observers.
	      if (!observer || typeof observer !== 'object') {
	        throw new Error('Observer must be an Object with callbacks: ' + String(observer));
	      }
	    }

	    return _subscribe(this._source, observer);
	  }
	  /**
	   * Supports subscription of a legacy Relay Observer, returning a Disposable.
	   */
	  ;

	  _proto.subscribeLegacy = function subscribeLegacy(legacyObserver) {
	    var subscription = this.subscribe({
	      next: legacyObserver.onNext,
	      error: legacyObserver.onError,
	      complete: legacyObserver.onCompleted
	    });
	    return {
	      dispose: subscription.unsubscribe
	    };
	  }
	  /**
	   * Returns a new Observerable where each value has been transformed by
	   * the mapping function.
	   */
	  ;

	  _proto.map = function map(fn) {
	    var _this6 = this;

	    return RelayObservable.create(function (sink) {
	      var subscription = _this6.subscribe({
	        complete: sink.complete,
	        error: sink.error,
	        next: function next(value) {
	          try {
	            var mapValue = fn(value);
	            sink.next(mapValue);
	          } catch (error) {
	            sink.error(error, true
	            /* isUncaughtThrownError */
	            );
	          }
	        }
	      });

	      return function () {
	        subscription.unsubscribe();
	      };
	    });
	  }
	  /**
	   * Returns a new Observable where each value is replaced with a new Observable
	   * by the mapping function, the results of which returned as a single
	   * merged Observable.
	   */
	  ;

	  _proto.mergeMap = function mergeMap(fn) {
	    var _this7 = this;

	    return RelayObservable.create(function (sink) {
	      var subscriptions = [];

	      function start(subscription) {
	        this._sub = subscription;
	        subscriptions.push(subscription);
	      }

	      function complete() {
	        subscriptions.splice(subscriptions.indexOf(this._sub), 1);

	        if (subscriptions.length === 0) {
	          sink.complete();
	        }
	      }

	      _this7.subscribe({
	        start: start,
	        next: function next(value) {
	          try {
	            if (!sink.closed) {
	              RelayObservable.from(fn(value)).subscribe({
	                start: start,
	                next: sink.next,
	                error: sink.error,
	                complete: complete
	              });
	            }
	          } catch (error) {
	            sink.error(error, true
	            /* isUncaughtThrownError */
	            );
	          }
	        },
	        error: sink.error,
	        complete: complete
	      });

	      return function () {
	        subscriptions.forEach(function (sub) {
	          return sub.unsubscribe();
	        });
	        subscriptions.length = 0;
	      };
	    });
	  }
	  /**
	   * Returns a new Observable which first mirrors this Observable, then when it
	   * completes, waits for `pollInterval` milliseconds before re-subscribing to
	   * this Observable again, looping in this manner until unsubscribed.
	   *
	   * The returned Observable never completes.
	   */
	  ;

	  _proto.poll = function poll(pollInterval) {
	    var _this8 = this;

	    if (process.env.NODE_ENV !== "production") {
	      if (typeof pollInterval !== 'number' || pollInterval <= 0) {
	        throw new Error('RelayObservable: Expected pollInterval to be positive, got: ' + pollInterval);
	      }
	    }

	    return RelayObservable.create(function (sink) {
	      var subscription;
	      var timeout;

	      var poll = function poll() {
	        subscription = _this8.subscribe({
	          next: sink.next,
	          error: sink.error,
	          complete: function complete() {
	            timeout = setTimeout(poll, pollInterval);
	          }
	        });
	      };

	      poll();
	      return function () {
	        clearTimeout(timeout);
	        subscription.unsubscribe();
	      };
	    });
	  }
	  /**
	   * Returns a Promise which resolves when this Observable yields a first value
	   * or when it completes with no value.
	   */
	  ;

	  _proto.toPromise = function toPromise() {
	    var _this9 = this;

	    return new Promise(function (resolve, reject) {
	      var subscription;

	      _this9.subscribe({
	        start: function start(sub) {
	          subscription = sub;
	        },
	        next: function next(val) {
	          resolve(val);
	          subscription.unsubscribe();
	        },
	        error: reject,
	        complete: resolve
	      });
	    });
	  };

	  return RelayObservable;
	}(); // Use declarations to teach Flow how to check isObservable.


	function isObservable(obj) {
	  return typeof obj === 'object' && obj !== null && typeof obj.subscribe === 'function';
	}

	function fromObservable(obj) {
	  return obj instanceof RelayObservable ? obj : RelayObservable.create(function (sink) {
	    return obj.subscribe(sink);
	  });
	}

	function fromPromise(promise) {
	  return RelayObservable.create(function (sink) {
	    // Since sink methods do not throw, the resulting Promise can be ignored.
	    promise.then(function (value) {
	      sink.next(value);
	      sink.complete();
	    }, sink.error);
	  });
	}

	function fromValue(value) {
	  return RelayObservable.create(function (sink) {
	    sink.next(value);
	    sink.complete();
	  });
	}

	function _subscribe(source, observer) {
	  var closed = false;
	  var cleanup; // Ideally we would simply describe a `get closed()` method on the Sink and
	  // Subscription objects below, however not all flow environments we expect
	  // Relay to be used within will support property getters, and many minifier
	  // tools still do not support ES5 syntax. Instead, we can use defineProperty.

	  var withClosed = function withClosed(obj) {
	    return Object.defineProperty(obj, 'closed', {
	      get: function get() {
	        return closed;
	      }
	    });
	  };

	  function doCleanup() {
	    if (cleanup) {
	      if (cleanup.unsubscribe) {
	        cleanup.unsubscribe();
	      } else {
	        try {
	          cleanup();
	        } catch (error) {
	          hostReportError(error, true
	          /* isUncaughtThrownError */
	          );
	        }
	      }

	      cleanup = undefined;
	    }
	  } // Create a Subscription.


	  var subscription = withClosed({
	    unsubscribe: function unsubscribe() {
	      if (!closed) {
	        closed = true; // Tell Observer that unsubscribe was called.

	        try {
	          observer.unsubscribe && observer.unsubscribe(subscription);
	        } catch (error) {
	          hostReportError(error, true
	          /* isUncaughtThrownError */
	          );
	        } finally {
	          doCleanup();
	        }
	      }
	    }
	  }); // Tell Observer that observation is about to begin.

	  try {
	    observer.start && observer.start(subscription);
	  } catch (error) {
	    hostReportError(error, true
	    /* isUncaughtThrownError */
	    );
	  } // If closed already, don't bother creating a Sink.


	  if (closed) {
	    return subscription;
	  } // Create a Sink respecting subscription state and cleanup.


	  var sink = withClosed({
	    next: function next(value) {
	      if (!closed && observer.next) {
	        try {
	          observer.next(value);
	        } catch (error) {
	          hostReportError(error, true
	          /* isUncaughtThrownError */
	          );
	        }
	      }
	    },
	    error: function error(_error3, isUncaughtThrownError) {
	      if (closed || !observer.error) {
	        closed = true;
	        hostReportError(_error3, isUncaughtThrownError || false);
	        doCleanup();
	      } else {
	        closed = true;

	        try {
	          observer.error(_error3);
	        } catch (error2) {
	          hostReportError(error2, true
	          /* isUncaughtThrownError */
	          );
	        } finally {
	          doCleanup();
	        }
	      }
	    },
	    complete: function complete() {
	      if (!closed) {
	        closed = true;

	        try {
	          observer.complete && observer.complete();
	        } catch (error) {
	          hostReportError(error, true
	          /* isUncaughtThrownError */
	          );
	        } finally {
	          doCleanup();
	        }
	      }
	    }
	  }); // If anything goes wrong during observing the source, handle the error.

	  try {
	    cleanup = source(sink);
	  } catch (error) {
	    sink.error(error, true
	    /* isUncaughtThrownError */
	    );
	  }

	  if (process.env.NODE_ENV !== "production") {
	    // Early runtime errors for ill-formed returned cleanup.
	    if (cleanup !== undefined && typeof cleanup !== 'function' && (!cleanup || typeof cleanup.unsubscribe !== 'function')) {
	      throw new Error('Returned cleanup function which cannot be called: ' + String(cleanup));
	    }
	  } // If closed before the source function existed, cleanup now.


	  if (closed) {
	    doCleanup();
	  }

	  return subscription;
	}

	function swallowError(_error, _isUncaughtThrownError) {// do nothing.
	}

	if (process.env.NODE_ENV !== "production") {
	  // Default implementation of HostReportErrors() in development builds.
	  // Can be replaced by the host application environment.
	  RelayObservable.onUnhandledError(function (error, isUncaughtThrownError) {
	    if (typeof fail === 'function') {
	      // In test environments (Jest), fail() immediately fails the current test.
	      fail(String(error));
	    } else if (isUncaughtThrownError) {
	      // Rethrow uncaught thrown errors on the next frame to avoid breaking
	      // current logic.
	      setTimeout(function () {
	        throw error;
	      });
	    } else if (typeof console !== 'undefined') {
	      // Otherwise, log the unhandled error for visibility.
	      // eslint-disable-next-line no-console
	      console.error('RelayObservable: Unhandled Error', error);
	    }
	  });
	}

	RelayObservable_1 = RelayObservable;
	return RelayObservable_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 * @emails oncall+relay
 */

var RelayModernQueryExecutor;
var hasRequiredRelayModernQueryExecutor;

function requireRelayModernQueryExecutor () {
	if (hasRequiredRelayModernQueryExecutor) return RelayModernQueryExecutor;
	hasRequiredRelayModernQueryExecutor = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _toConsumableArray2 = _interopRequireDefault(requireToConsumableArray());

	var RelayError = requireRelayError();

	var RelayInMemoryRecordSource = requireRelayInMemoryRecordSource();

	var RelayModernRecord = requireRelayModernRecord();

	var RelayObservable = requireRelayObservable();

	var RelayResponseNormalizer = requireRelayResponseNormalizer();

	var invariant = requireInvariant();

	var stableCopy = requireStableCopy(); // flowlint-next-line untyped-import:off


	var warning = requireWarning();

	var _require = requireClientID(),
	    generateClientID = _require.generateClientID;

	var _require2 = requireRelayStoreUtils(),
	    ROOT_TYPE = _require2.ROOT_TYPE,
	    TYPENAME_KEY = _require2.TYPENAME_KEY,
	    getStorageKey = _require2.getStorageKey;

	function execute(config) {
	  return new Executor(config);
	}
	/**
	 * Coordinates the execution of a query, handling network callbacks
	 * including optimistic payloads, standard payloads, resolution of match
	 * dependencies, etc.
	 */


	var Executor =
	/*#__PURE__*/
	function () {
	  function Executor(_ref) {
	    var _this = this;

	    var _optimisticUpdate;

	    var operation = _ref.operation,
	        operationLoader = _ref.operationLoader,
	        optimisticUpdate = _ref.optimisticUpdate,
	        publishQueue = _ref.publishQueue,
	        scheduler = _ref.scheduler,
	        sink = _ref.sink,
	        source = _ref.source,
	        updater = _ref.updater,
	        operationTracker = _ref.operationTracker,
	        getDataID = _ref.getDataID;
	    this._incrementalResults = new Map();
	    this._nextSubscriptionId = 0;
	    this._operation = operation;
	    this._operationLoader = operationLoader;
	    this._optimisticUpdate = (_optimisticUpdate = optimisticUpdate) !== null && _optimisticUpdate !== void 0 ? _optimisticUpdate : null;
	    this._publishQueue = publishQueue;
	    this._scheduler = scheduler;
	    this._sink = sink;
	    this._source = new Map();
	    this._state = 'started';
	    this._updater = updater;
	    this._subscriptions = new Map();
	    this._operationTracker = operationTracker;
	    this._getDataID = getDataID;
	    var id = this._nextSubscriptionId++;
	    source.subscribe({
	      complete: function complete() {
	        return _this._complete(id);
	      },
	      error: function error(_error2) {
	        return _this._error(_error2);
	      },
	      next: function next(response) {
	        try {
	          _this._next(id, response);
	        } catch (error) {
	          sink.error(error);
	        }
	      },
	      start: function start(subscription) {
	        return _this._start(id, subscription);
	      }
	    });

	    if (optimisticUpdate != null) {
	      publishQueue.applyUpdate(optimisticUpdate);

	      var updatedOwners = this._publishQueue.run();

	      this._updateOperationTracker(updatedOwners);
	    }
	  } // Cancel any pending execution tasks and mark the executor as completed.


	  var _proto = Executor.prototype;

	  _proto.cancel = function cancel() {
	    if (this._state === 'completed') {
	      return;
	    }

	    this._state = 'completed';

	    if (this._subscriptions.size !== 0) {
	      this._subscriptions.forEach(function (sub) {
	        return sub.unsubscribe();
	      });

	      this._subscriptions.clear();
	    }

	    var optimisticResponse = this._optimisticUpdate;

	    if (optimisticResponse !== null) {
	      this._optimisticUpdate = null;

	      this._publishQueue.revertUpdate(optimisticResponse);

	      this._publishQueue.run();
	    }

	    this._incrementalResults.clear();

	    this._completeOperationTracker();
	  };

	  _proto._schedule = function _schedule(task) {
	    var _this2 = this;

	    var scheduler = this._scheduler;

	    if (scheduler != null) {
	      var _id2 = this._nextSubscriptionId++;

	      RelayObservable.create(function (sink) {
	        var cancellationToken = scheduler.schedule(function () {
	          try {
	            task();
	            sink.complete();
	          } catch (error) {
	            sink.error(error);
	          }
	        });
	        return function () {
	          return scheduler.cancel(cancellationToken);
	        };
	      }).subscribe({
	        complete: function complete() {
	          return _this2._complete(_id2);
	        },
	        error: function error(_error3) {
	          return _this2._error(_error3);
	        },
	        start: function start(subscription) {
	          return _this2._start(_id2, subscription);
	        }
	      });
	    } else {
	      task();
	    }
	  };

	  _proto._complete = function _complete(id) {
	    this._subscriptions["delete"](id);

	    if (this._subscriptions.size === 0) {
	      this.cancel();

	      this._sink.complete();
	    }
	  };

	  _proto._error = function _error(error) {
	    this.cancel();

	    this._sink.error(error);
	  };

	  _proto._start = function _start(id, subscription) {
	    this._subscriptions.set(id, subscription);
	  } // Handle a raw GraphQL response.
	  ;

	  _proto._next = function _next(_id, response) {
	    var _this3 = this;

	    this._schedule(function () {
	      _this3._handleNext(response);
	    });
	  };

	  _proto._handleNext = function _handleNext(response) {
	    var _response$extensions;

	    if (this._state === 'completed') {
	      if (process.env.NODE_ENV !== "production") {
	        console.warn('RelayModernQueryExecutor: payload received after execution ' + "completed: '".concat(JSON.stringify(response), "'"));
	      }

	      return;
	    }

	    if (response.data == null) {
	      var errors = response.errors;
	      var error = RelayError.create('RelayNetwork', 'No data returned for operation `%s`, got error(s):\n%s\n\nSee the error ' + '`source` property for more information.', this._operation.node.params.name, errors ? errors.map(function (_ref2) {
	        var message = _ref2.message;
	        return message;
	      }).join('\n') : '(No errors)');
	      error.source = {
	        errors: errors,
	        operation: this._operation.node,
	        variables: this._operation.variables
	      };
	      throw error;
	    } // Above check ensures that response.data != null


	    var responseWithData = response;
	    var isOptimistic = ((_response$extensions = response.extensions) === null || _response$extensions === void 0 ? void 0 : _response$extensions.isOptimistic) === true;

	    if (isOptimistic && this._state !== 'started') {
	      process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernQueryExecutor: optimistic payload received after server payload.') : invariant(false) ;
	    }

	    this._state = 'loading';

	    if (isOptimistic) {
	      this._processOptimisticResponse(responseWithData);
	    } else {
	      var path = response.path,
	          label = response.label;

	      if (path != null || label != null) {
	        if (typeof label === 'string' && Array.isArray(path)) {
	          this._processIncrementalResponse({
	            path: path,
	            label: label,
	            response: responseWithData
	          });
	        } else {
	          process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernQueryExecutor: invalid incremental payload, expected ' + '`path` and `label` to either both be null/undefined, or ' + '`path` to be an `Array<string | number>` and `label` to be a ' + '`string`.') : invariant(false) ;
	        }
	      } else {
	        this._processResponse(responseWithData);
	      }
	    }

	    this._sink.next(response);
	  };

	  _proto._processOptimisticResponse = function _processOptimisticResponse(response) {
	    !(this._optimisticUpdate === null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'environment.execute: only support one optimistic response per ' + 'execute.') : invariant(false) : void 0;
	    var payload = normalizeResponse(response, this._operation.root, ROOT_TYPE, []
	    /* path */
	    , this._getDataID);
	    var incrementalPlaceholders = payload.incrementalPlaceholders,
	        moduleImportPayloads = payload.moduleImportPayloads;

	    if (incrementalPlaceholders != null && incrementalPlaceholders.length !== 0 || moduleImportPayloads != null && moduleImportPayloads.length !== 0) {
	      process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernQueryExecutor: optimistic responses cannot be returned ' + 'for operations that use incremental data delivery (@match, ' + '@defer, and @stream).') : invariant(false) ;
	    }

	    this._optimisticUpdate = {
	      source: payload.source,
	      fieldPayloads: payload.fieldPayloads
	    };

	    this._publishQueue.applyUpdate(this._optimisticUpdate);

	    var updatedOwners = this._publishQueue.run();

	    this._updateOperationTracker(updatedOwners);
	  };

	  _proto._processResponse = function _processResponse(response) {
	    var _response$extensions2;

	    if (this._optimisticUpdate !== null) {
	      this._publishQueue.revertUpdate(this._optimisticUpdate);

	      this._optimisticUpdate = null;
	    }

	    var payload = normalizeResponse(response, this._operation.root, ROOT_TYPE, []
	    /* path */
	    , this._getDataID);

	    this._incrementalResults.clear();

	    this._source.clear();

	    this._processPayloadFollowups(payload);

	    this._publishQueue.commitPayload(this._operation, payload, this._updater);

	    var updatedOwners = this._publishQueue.run();

	    this._updateOperationTracker(updatedOwners);

	    if (payload.incrementalPlaceholders && payload.incrementalPlaceholders.length !== 0 && ((_response$extensions2 = response.extensions) === null || _response$extensions2 === void 0 ? void 0 : _response$extensions2.is_final) === true) {
	      // The query has defer/stream selections that are enabled, but the server
	      // indicated that this is a "final" payload: no incremental payloads will
	      // be delivered. Warn that the query was (likely) executed on the server
	      // in non-streaming mode, with incremental delivery disabled.
	      process.env.NODE_ENV !== "production" ? warning(false, 'RelayModernEnvironment: Operation `%s` contains @defer/@stream ' + 'directives but was executed in non-streaming mode. See ' + 'https://fburl.com/relay-incremental-delivery-non-streaming-warning.', this._operation.node.params.name) : void 0;
	    }
	  }
	  /**
	   * Handles any follow-up actions for a Relay payload for @match, @defer,
	   * and (in the future) @stream directives.
	   */
	  ;

	  _proto._processPayloadFollowups = function _processPayloadFollowups(payload) {
	    var _this4 = this;

	    var incrementalPlaceholders = payload.incrementalPlaceholders,
	        moduleImportPayloads = payload.moduleImportPayloads;

	    if (moduleImportPayloads && moduleImportPayloads.length !== 0) {
	      var operationLoader = this._operationLoader;
	      !operationLoader ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected an operationLoader to be ' + 'configured when using `@match`.') : invariant(false) : void 0;
	      moduleImportPayloads.forEach(function (moduleImportPayload) {
	        _this4._processModuleImportPayload(moduleImportPayload, operationLoader);
	      });
	    }

	    if (incrementalPlaceholders && incrementalPlaceholders.length !== 0) {
	      incrementalPlaceholders.forEach(function (incrementalPlaceholder) {
	        _this4._processIncrementalPlaceholder(payload, incrementalPlaceholder);
	      });
	    }
	  }
	  /**
	   * Processes a ModuleImportPayload, asynchronously resolving the normalization
	   * AST and using it to normalize the field data into a RelayResponsePayload.
	   * The resulting payload may contain other incremental payloads (match,
	   * defer, stream, etc); these are handled by calling
	   * `_processPayloadFollowups()`.
	   */
	  ;

	  _proto._processModuleImportPayload = function _processModuleImportPayload(moduleImportPayload, operationLoader) {
	    var _this5 = this;

	    var syncOperation = operationLoader.get(moduleImportPayload.operationReference);

	    if (syncOperation != null) {
	      // If the operation module is available synchronously, normalize the
	      // data synchronously.
	      this._schedule(function () {
	        _this5._handleModuleImportPayload(moduleImportPayload, syncOperation);
	      });
	    } else {
	      // Otherwise load the operation module and schedule a task to normalize
	      // the data when the module is available.
	      var _id3 = this._nextSubscriptionId++; // Observable.from(operationLoader.load()) wouldn't catch synchronous
	      // errors thrown by the load function, which is user-defined. Guard
	      // against that with Observable.from(new Promise(<work>)).


	      RelayObservable.from(new Promise(function (resolve, reject) {
	        operationLoader.load(moduleImportPayload.operationReference).then(resolve, reject);
	      })).map(function (operation) {
	        if (operation != null) {
	          _this5._schedule(function () {
	            _this5._handleModuleImportPayload(moduleImportPayload, operation);
	          });
	        }
	      }).subscribe({
	        complete: function complete() {
	          return _this5._complete(_id3);
	        },
	        error: function error(_error4) {
	          return _this5._error(_error4);
	        },
	        start: function start(subscription) {
	          return _this5._start(_id3, subscription);
	        }
	      });
	    }
	  };

	  _proto._handleModuleImportPayload = function _handleModuleImportPayload(moduleImportPayload, operation) {
	    var selector = {
	      dataID: moduleImportPayload.dataID,
	      variables: moduleImportPayload.variables,
	      node: operation
	    };
	    var relayPayload = normalizeResponse({
	      data: moduleImportPayload.data
	    }, selector, moduleImportPayload.typeName, moduleImportPayload.path, this._getDataID);

	    this._processPayloadFollowups(relayPayload);

	    this._publishQueue.commitRelayPayload(relayPayload);

	    var updatedOwners = this._publishQueue.run();

	    this._updateOperationTracker(updatedOwners);
	  }
	  /**
	   * The executor now knows that GraphQL responses are expected for a given
	   * label/path:
	   * - Store the placeholder in order to process any future responses that may
	   *   arrive.
	   * - Then process any responses that had already arrived.
	   *
	   * The placeholder contains the normalization selector, path (for nested
	   * defer/stream), and other metadata used to normalize the incremental
	   * response(s).
	   */
	  ;

	  _proto._processIncrementalPlaceholder = function _processIncrementalPlaceholder(relayPayload, placeholder) {
	    var _this6 = this;

	    var _relayPayload$fieldPa;

	    // Update the label => path => placeholder map
	    var label = placeholder.label,
	        path = placeholder.path;
	    var pathKey = path.map(String).join('.');

	    var resultForLabel = this._incrementalResults.get(label);

	    if (resultForLabel == null) {
	      resultForLabel = new Map();

	      this._incrementalResults.set(label, resultForLabel);
	    }

	    var resultForPath = resultForLabel.get(pathKey);
	    var pendingResponses = resultForPath != null && resultForPath.kind === 'response' ? resultForPath.responses : null;
	    resultForLabel.set(pathKey, {
	      kind: 'placeholder',
	      placeholder: placeholder
	    }); // Store references to the parent node to allow detecting concurrent
	    // modifications to the parent before items arrive and to replay
	    // handle field payloads to account for new information on source records.

	    var parentID;

	    if (placeholder.kind === 'stream') {
	      parentID = placeholder.parentID;
	    } else {
	      parentID = placeholder.selector.dataID;
	    }

	    var parentRecord = relayPayload.source.get(parentID);
	    var parentPayloads = ((_relayPayload$fieldPa = relayPayload.fieldPayloads) !== null && _relayPayload$fieldPa !== void 0 ? _relayPayload$fieldPa : []).filter(function (fieldPayload) {
	      var fieldID = generateClientID(fieldPayload.dataID, fieldPayload.fieldKey);
	      return (// handlers applied to the streamed field itself
	        fieldPayload.dataID === parentID || // handlers applied to a field on an ancestor object, where
	        // ancestor.field links to the parent record (example: connections)
	        fieldID === parentID
	      );
	    }); // If an incremental payload exists for some id that record should also
	    // exist.

	    !(parentRecord != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected record `%s` to exist.', parentID) : invariant(false) : void 0;
	    var nextParentRecord;
	    var nextParentPayloads;

	    var previousParentEntry = this._source.get(parentID);

	    if (previousParentEntry != null) {
	      // If a previous entry exists, merge the previous/next records and
	      // payloads together.
	      nextParentRecord = RelayModernRecord.update(previousParentEntry.record, parentRecord);
	      var handlePayloads = new Map();

	      var dedupePayload = function dedupePayload(payload) {
	        var key = stableStringify(payload);
	        handlePayloads.set(key, payload);
	      };

	      previousParentEntry.fieldPayloads.forEach(dedupePayload);
	      parentPayloads.forEach(dedupePayload);
	      nextParentPayloads = Array.from(handlePayloads.values());
	    } else {
	      nextParentRecord = parentRecord;
	      nextParentPayloads = parentPayloads;
	    }

	    this._source.set(parentID, {
	      record: nextParentRecord,
	      fieldPayloads: nextParentPayloads
	    }); // If there were any queued responses, process them now that placeholders
	    // are in place


	    if (pendingResponses != null) {
	      pendingResponses.forEach(function (incrementalResponse) {
	        _this6._schedule(function () {
	          _this6._processIncrementalResponse(incrementalResponse);
	        });
	      });
	    }
	  }
	  /**
	   * Lookup the placeholder the describes how to process an incremental
	   * response, normalize/publish it, and process any nested defer/match/stream
	   * metadata.
	   */
	  ;

	  _proto._processIncrementalResponse = function _processIncrementalResponse(incrementalResponse) {
	    var label = incrementalResponse.label,
	        path = incrementalResponse.path,
	        response = incrementalResponse.response;

	    var resultForLabel = this._incrementalResults.get(label);

	    if (resultForLabel == null) {
	      resultForLabel = new Map();

	      this._incrementalResults.set(label, resultForLabel);
	    }

	    if (label.indexOf('$defer$') !== -1) {
	      var pathKey = path.map(String).join('.');
	      var resultForPath = resultForLabel.get(pathKey);

	      if (resultForPath == null) {
	        resultForPath = {
	          kind: 'response',
	          responses: [incrementalResponse]
	        };
	        resultForLabel.set(pathKey, resultForPath);
	        return;
	      } else if (resultForPath.kind === 'response') {
	        resultForPath.responses.push(incrementalResponse);
	        return;
	      }

	      var placeholder = resultForPath.placeholder;
	      !(placeholder.kind === 'defer') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected data for path `%s` for label `%s` ' + 'to be data for @defer, was `@%s`.', pathKey, label, placeholder.kind) : invariant(false) : void 0;

	      this._processDeferResponse(label, path, placeholder, response);
	    } else {
	      // @stream payload path values end in the field name and item index,
	      // but Relay records paths relative to the parent of the stream node:
	      // therefore we strip the last two elements just to lookup the path
	      // (the item index is used later to insert the element in the list)
	      var _pathKey = path.slice(0, -2).map(String).join('.');

	      var _resultForPath = resultForLabel.get(_pathKey);

	      if (_resultForPath == null) {
	        _resultForPath = {
	          kind: 'response',
	          responses: [incrementalResponse]
	        };
	        resultForLabel.set(_pathKey, _resultForPath);
	        return;
	      } else if (_resultForPath.kind === 'response') {
	        _resultForPath.responses.push(incrementalResponse);

	        return;
	      }

	      var _placeholder = _resultForPath.placeholder;
	      !(_placeholder.kind === 'stream') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected data for path `%s` for label `%s` ' + 'to be data for @stream, was `@%s`.', _pathKey, label, _placeholder.kind) : invariant(false) : void 0;

	      this._processStreamResponse(label, path, _placeholder, response);
	    }
	  };

	  _proto._processDeferResponse = function _processDeferResponse(label, path, placeholder, response) {
	    var parentID = placeholder.selector.dataID;
	    var relayPayload = normalizeResponse(response, placeholder.selector, placeholder.typeName, placeholder.path, this._getDataID);

	    this._processPayloadFollowups(relayPayload);

	    this._publishQueue.commitRelayPayload(relayPayload); // Load the version of the parent record from which this incremental data
	    // was derived


	    var parentEntry = this._source.get(parentID);

	    !(parentEntry != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected the parent record `%s` for @defer ' + 'data to exist.', parentID) : invariant(false) : void 0;
	    var fieldPayloads = parentEntry.fieldPayloads;

	    if (fieldPayloads.length !== 0) {
	      var handleFieldsRelayPayload = {
	        errors: null,
	        fieldPayloads: fieldPayloads,
	        incrementalPlaceholders: null,
	        moduleImportPayloads: null,
	        source: new RelayInMemoryRecordSource()
	      };

	      this._publishQueue.commitRelayPayload(handleFieldsRelayPayload);
	    }

	    var updatedOwners = this._publishQueue.run();

	    this._updateOperationTracker(updatedOwners);
	  }
	  /**
	   * Process the data for one item in a @stream field.
	   */
	  ;

	  _proto._processStreamResponse = function _processStreamResponse(label, path, placeholder, response) {
	    var _field$alias, _field$concreteType, _this$_getDataID;

	    var parentID = placeholder.parentID,
	        node = placeholder.node,
	        variables = placeholder.variables;
	    var data = response.data;
	    !(typeof data === 'object') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected the GraphQL @stream payload `data` ' + 'value to be an object.') : invariant(false) : void 0; // Find the LinkedField where @stream was applied

	    var field = node.selections[0];
	    !(field != null && field.kind === 'LinkedField' && field.plural === true) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected @stream to be used on a plural field.') : invariant(false) : void 0;
	    var responseKey = (_field$alias = field.alias) !== null && _field$alias !== void 0 ? _field$alias : field.name;
	    var storageKey = getStorageKey(field, variables); // Load the version of the parent record from which this incremental data
	    // was derived

	    var parentEntry = this._source.get(parentID);

	    !(parentEntry != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected the parent record `%s` for @stream ' + 'data to exist.', parentID) : invariant(false) : void 0;
	    var parentRecord = parentEntry.record,
	        fieldPayloads = parentEntry.fieldPayloads; // Load the field value (items) that were created by *this* query executor
	    // in order to check if there has been any concurrent modifications by some
	    // other operation.

	    var prevIDs = RelayModernRecord.getLinkedRecordIDs(parentRecord, storageKey);
	    !(prevIDs != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected record `%s` to have fetched field ' + '`%s` with @stream.', parentID, field.name) : invariant(false) : void 0; // Determine the index in the field of the new item

	    var finalPathEntry = path[path.length - 1];
	    var itemIndex = parseInt(finalPathEntry, 10);
	    !(itemIndex === finalPathEntry && itemIndex >= 0) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected path for @stream to end in a ' + 'positive integer index, got `%s`', finalPathEntry) : invariant(false) : void 0;
	    var typeName = (_field$concreteType = field.concreteType) !== null && _field$concreteType !== void 0 ? _field$concreteType : data[TYPENAME_KEY];
	    !(typeof typeName === 'string') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected @stream field `%s` to have a ' + '__typename.', field.name) : invariant(false) : void 0; // Determine the __id of the new item: this must equal the value that would
	    // be assigned had the item not been streamed

	    var itemID = ((_this$_getDataID = this._getDataID(data, typeName)) !== null && _this$_getDataID !== void 0 ? _this$_getDataID : prevIDs && prevIDs[itemIndex]) || // Reuse previously generated client IDs
	    generateClientID(parentID, storageKey, itemIndex);
	    !(typeof itemID === 'string') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected id of elements of field `%s` to ' + 'be strings.', storageKey) : invariant(false) : void 0; // Build a selector to normalize the item data with

	    var selector = {
	      dataID: itemID,
	      node: field,
	      variables: variables
	    }; // Update the cached version of the parent record to reflect the new item:
	    // this is used when subsequent stream payloads arrive to see if there
	    // have been concurrent modifications to the list

	    var nextParentRecord = RelayModernRecord.clone(parentRecord);
	    var nextIDs = (0, _toConsumableArray2["default"])(prevIDs);
	    nextIDs[itemIndex] = itemID;
	    RelayModernRecord.setLinkedRecordIDs(nextParentRecord, storageKey, nextIDs);

	    this._source.set(parentID, {
	      record: nextParentRecord,
	      fieldPayloads: fieldPayloads
	    }); // Publish the new item and update the parent record to set
	    // field[index] = item *if* the parent record hasn't been concurrently
	    // modified.


	    var relayPayload = normalizeResponse(response, selector, typeName, [].concat((0, _toConsumableArray2["default"])(placeholder.path), [responseKey, String(itemIndex)]), this._getDataID);

	    this._processPayloadFollowups(relayPayload);

	    this._publishQueue.commitPayload(this._operation, relayPayload, function (store) {
	      var currentParentRecord = store.get(parentID);

	      if (currentParentRecord == null) {
	        // parent has since been deleted, stream data is stale
	        if (process.env.NODE_ENV !== "production") {
	          console.warn('RelayModernEnvironment: Received stale @stream payload, parent ' + "record '".concat(parentID, "' no longer exists."));
	        }

	        return;
	      }

	      var currentItems = currentParentRecord.getLinkedRecords(storageKey);

	      if (currentItems == null) {
	        // field has since been deleted, stream data is stale
	        if (process.env.NODE_ENV !== "production") {
	          console.warn('RelayModernEnvironment: Received stale @stream payload, field ' + "'".concat(field.name, "' on parent record '").concat(parentID, "' no longer exists."));
	        }

	        return;
	      }

	      if (currentItems.length !== prevIDs.length || currentItems.some(function (currentItem, index) {
	        return prevIDs[index] !== (currentItem && currentItem.getDataID());
	      })) {
	        // field has been modified by something other than this query,
	        // stream data is stale
	        if (process.env.NODE_ENV !== "production") {
	          console.warn('RelayModernEnvironment: Received stale @stream payload, items for ' + "field '".concat(field.name, "' on parent record '").concat(parentID, "' have changed."));
	        }

	        return;
	      } // parent.field has not been concurrently modified:
	      // update `parent.field[index] = item`


	      var nextItems = (0, _toConsumableArray2["default"])(currentItems);
	      nextItems[itemIndex] = store.get(itemID);
	      currentParentRecord.setLinkedRecords(nextItems, storageKey);
	    }); // Now that the parent record has been updated to include the new item,
	    // also update any handle fields that are derived from the parent record.


	    if (fieldPayloads.length !== 0) {
	      var handleFieldsRelayPayload = {
	        errors: null,
	        fieldPayloads: fieldPayloads,
	        incrementalPlaceholders: null,
	        moduleImportPayloads: null,
	        source: new RelayInMemoryRecordSource()
	      };

	      this._publishQueue.commitRelayPayload(handleFieldsRelayPayload);
	    }

	    var updatedOwners = this._publishQueue.run();

	    this._updateOperationTracker(updatedOwners);
	  };

	  _proto._updateOperationTracker = function _updateOperationTracker(updatedOwners) {
	    if (this._operationTracker != null && updatedOwners != null && updatedOwners.length > 0) {
	      this._operationTracker.update(this._operation, new Set(updatedOwners));
	    }
	  };

	  _proto._completeOperationTracker = function _completeOperationTracker() {
	    if (this._operationTracker != null) {
	      this._operationTracker.complete(this._operation);
	    }
	  };

	  return Executor;
	}();

	function normalizeResponse(response, selector, typeName, path, getDataID) {
	  var data = response.data,
	      errors = response.errors;
	  var source = new RelayInMemoryRecordSource();
	  var record = RelayModernRecord.create(selector.dataID, typeName);
	  source.set(selector.dataID, record);
	  var normalizeResult = RelayResponseNormalizer.normalize(source, selector, data, {
	    handleStrippedNulls: true,
	    path: path,
	    getDataID: getDataID
	  });
	  return {
	    errors: errors,
	    incrementalPlaceholders: normalizeResult.incrementalPlaceholders,
	    fieldPayloads: normalizeResult.fieldPayloads,
	    moduleImportPayloads: normalizeResult.moduleImportPayloads,
	    source: source
	  };
	}

	function stableStringify(value) {
	  var _JSON$stringify;

	  return (_JSON$stringify = JSON.stringify(stableCopy(value))) !== null && _JSON$stringify !== void 0 ? _JSON$stringify : ''; // null-check for flow
	}

	RelayModernQueryExecutor = {
	  execute: execute
	};
	return RelayModernQueryExecutor;
}

var ErrorUtils = {exports: {}};

var hasRequiredErrorUtils;

function requireErrorUtils () {
	if (hasRequiredErrorUtils) return ErrorUtils.exports;
	hasRequiredErrorUtils = 1;

	/**
	 * Copyright (c) 2013-present, Facebook, Inc.
	 *
	 * This source code is licensed under the MIT license found in the
	 * LICENSE file in the root directory of this source tree.
	 *
	 */

	/* jslint unused:false */
	if (_commonjsHelpers.commonjsGlobal.ErrorUtils) {
	  ErrorUtils.exports = _commonjsHelpers.commonjsGlobal.ErrorUtils;
	} else {
	  var ErrorUtils$1 = {
	    applyWithGuard: function applyWithGuard(callback, context, args, onError, name) {
	      return callback.apply(context, args);
	    },
	    guard: function guard(callback, name) {
	      return callback;
	    }
	  };
	  ErrorUtils.exports = ErrorUtils$1;
	}
	return ErrorUtils.exports;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayReader_1;
var hasRequiredRelayReader;

function requireRelayReader () {
	if (hasRequiredRelayReader) return RelayReader_1;
	hasRequiredRelayReader = 1;

	var RelayModernRecord = requireRelayModernRecord();

	var invariant = requireInvariant();

	var _require = requireRelayConcreteNode(),
	    CONDITION = _require.CONDITION,
	    CLIENT_EXTENSION = _require.CLIENT_EXTENSION,
	    FRAGMENT_SPREAD = _require.FRAGMENT_SPREAD,
	    INLINE_FRAGMENT = _require.INLINE_FRAGMENT,
	    LINKED_FIELD = _require.LINKED_FIELD,
	    MODULE_IMPORT = _require.MODULE_IMPORT,
	    SCALAR_FIELD = _require.SCALAR_FIELD;

	var _require2 = requireRelayStoreUtils(),
	    FRAGMENTS_KEY = _require2.FRAGMENTS_KEY,
	    FRAGMENT_OWNER_KEY = _require2.FRAGMENT_OWNER_KEY,
	    FRAGMENT_PROP_NAME_KEY = _require2.FRAGMENT_PROP_NAME_KEY,
	    ID_KEY = _require2.ID_KEY,
	    MODULE_COMPONENT_KEY = _require2.MODULE_COMPONENT_KEY,
	    getArgumentValues = _require2.getArgumentValues,
	    getStorageKey = _require2.getStorageKey,
	    getModuleComponentKey = _require2.getModuleComponentKey;

	function read(recordSource, selector, owner) {
	  var _owner;

	  var dataID = selector.dataID,
	      node = selector.node,
	      variables = selector.variables;
	  var reader = new RelayReader(recordSource, variables, (_owner = owner) !== null && _owner !== void 0 ? _owner : null);
	  return reader.read(node, dataID);
	}
	/**
	 * @private
	 */


	var RelayReader =
	/*#__PURE__*/
	function () {
	  function RelayReader(recordSource, variables, owner) {
	    this._recordSource = recordSource;
	    this._seenRecords = {};
	    this._isMissingData = false;
	    this._variables = variables;
	    this._owner = owner;
	  }

	  var _proto = RelayReader.prototype;

	  _proto.read = function read(node, dataID) {
	    var data = this._traverse(node, dataID, null);

	    return {
	      data: data,
	      dataID: dataID,
	      node: node,
	      seenRecords: this._seenRecords,
	      variables: this._variables,
	      isMissingData: this._isMissingData,
	      owner: this._owner
	    };
	  };

	  _proto._traverse = function _traverse(node, dataID, prevData) {
	    var record = this._recordSource.get(dataID);

	    this._seenRecords[dataID] = record;

	    if (record == null) {
	      if (record === undefined) {
	        this._isMissingData = true;
	      }

	      return record;
	    }

	    var data = prevData || {};

	    this._traverseSelections(node.selections, record, data);

	    return data;
	  };

	  _proto._getVariableValue = function _getVariableValue(name) {
	    !this._variables.hasOwnProperty(name) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReader(): Undefined variable `%s`.', name) : invariant(false) : void 0;
	    return this._variables[name];
	  };

	  _proto._traverseSelections = function _traverseSelections(selections, record, data) {
	    for (var i = 0; i < selections.length; i++) {
	      var selection = selections[i];

	      switch (selection.kind) {
	        case SCALAR_FIELD:
	          this._readScalar(selection, record, data);

	          break;

	        case LINKED_FIELD:
	          if (selection.plural) {
	            this._readPluralLink(selection, record, data);
	          } else {
	            this._readLink(selection, record, data);
	          }

	          break;

	        case CONDITION:
	          var conditionValue = this._getVariableValue(selection.condition);

	          if (conditionValue === selection.passingValue) {
	            this._traverseSelections(selection.selections, record, data);
	          }

	          break;

	        case INLINE_FRAGMENT:
	          var typeName = RelayModernRecord.getType(record);

	          if (typeName != null && typeName === selection.type) {
	            this._traverseSelections(selection.selections, record, data);
	          }

	          break;

	        case FRAGMENT_SPREAD:
	          this._createFragmentPointer(selection, record, data);

	          break;

	        case MODULE_IMPORT:
	          this._readModuleImport(selection, record, data);

	          break;

	        case CLIENT_EXTENSION:
	          var isMissingData = this._isMissingData;

	          this._traverseSelections(selection.selections, record, data);

	          this._isMissingData = isMissingData;
	          break;

	        default:
	          process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReader(): Unexpected ast kind `%s`.', selection.kind) : invariant(false) ;
	      }
	    }
	  };

	  _proto._readScalar = function _readScalar(field, record, data) {
	    var _field$alias;

	    var applicationName = (_field$alias = field.alias) !== null && _field$alias !== void 0 ? _field$alias : field.name;
	    var storageKey = getStorageKey(field, this._variables);
	    var value = RelayModernRecord.getValue(record, storageKey);

	    if (value === undefined) {
	      this._isMissingData = true;
	    }

	    data[applicationName] = value;
	  };

	  _proto._readLink = function _readLink(field, record, data) {
	    var _field$alias2;

	    var applicationName = (_field$alias2 = field.alias) !== null && _field$alias2 !== void 0 ? _field$alias2 : field.name;
	    var storageKey = getStorageKey(field, this._variables);
	    var linkedID = RelayModernRecord.getLinkedRecordID(record, storageKey);

	    if (linkedID == null) {
	      data[applicationName] = linkedID;

	      if (linkedID === undefined) {
	        this._isMissingData = true;
	      }

	      return;
	    }

	    var prevData = data[applicationName];
	    !(prevData == null || typeof prevData === 'object') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReader(): Expected data for field `%s` on record `%s` ' + 'to be an object, got `%s`.', applicationName, RelayModernRecord.getDataID(record), prevData) : invariant(false) : void 0;
	    /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	     * suppresses an error found when Flow v0.98 was deployed. To see the error
	     * delete this comment and run Flow. */

	    data[applicationName] = this._traverse(field, linkedID, prevData);
	  };

	  _proto._readPluralLink = function _readPluralLink(field, record, data) {
	    var _this = this;

	    var _field$alias3;

	    var applicationName = (_field$alias3 = field.alias) !== null && _field$alias3 !== void 0 ? _field$alias3 : field.name;
	    var storageKey = getStorageKey(field, this._variables);
	    var linkedIDs = RelayModernRecord.getLinkedRecordIDs(record, storageKey);

	    if (linkedIDs == null) {
	      data[applicationName] = linkedIDs;

	      if (linkedIDs === undefined) {
	        this._isMissingData = true;
	      }

	      return;
	    }

	    var prevData = data[applicationName];
	    !(prevData == null || Array.isArray(prevData)) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReader(): Expected data for field `%s` on record `%s` ' + 'to be an array, got `%s`.', applicationName, RelayModernRecord.getDataID(record), prevData) : invariant(false) : void 0;
	    var linkedArray = prevData || [];
	    linkedIDs.forEach(function (linkedID, nextIndex) {
	      if (linkedID == null) {
	        if (linkedID === undefined) {
	          _this._isMissingData = true;
	        }
	        /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	         * suppresses an error found when Flow v0.98 was deployed. To see the
	         * error delete this comment and run Flow. */


	        linkedArray[nextIndex] = linkedID;
	        return;
	      }

	      var prevItem = linkedArray[nextIndex];
	      !(prevItem == null || typeof prevItem === 'object') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReader(): Expected data for field `%s` on record `%s` ' + 'to be an object, got `%s`.', applicationName, RelayModernRecord.getDataID(record), prevItem) : invariant(false) : void 0;
	      /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	       * suppresses an error found when Flow v0.98 was deployed. To see the
	       * error delete this comment and run Flow. */

	      linkedArray[nextIndex] = _this._traverse(field, linkedID, prevItem);
	    });
	    data[applicationName] = linkedArray;
	  }
	  /**
	   * Reads a ReaderModuleImport, which was generated from using the @module
	   * directive.
	   */
	  ;

	  _proto._readModuleImport = function _readModuleImport(moduleImport, record, data) {
	    // Determine the component module from the store: if the field is missing
	    // it means we don't know what component to render the match with.
	    var componentKey = getModuleComponentKey(moduleImport.documentName);
	    var component = RelayModernRecord.getValue(record, componentKey);

	    if (component == null) {
	      if (component === undefined) {
	        this._isMissingData = true;
	      }

	      return;
	    } // Otherwise, read the fragment and module associated to the concrete
	    // type, and put that data with the result:
	    // - For the matched fragment, create the relevant fragment pointer and add
	    //   the expected fragmentPropName
	    // - For the matched module, create a reference to the module


	    this._createFragmentPointer({
	      kind: 'FragmentSpread',
	      name: moduleImport.fragmentName,
	      args: null
	    }, record, data);

	    data[FRAGMENT_PROP_NAME_KEY] = moduleImport.fragmentPropName;
	    data[MODULE_COMPONENT_KEY] = component;
	  };

	  _proto._createFragmentPointer = function _createFragmentPointer(fragmentSpread, record, data) {
	    var fragmentPointers = data[FRAGMENTS_KEY];

	    if (fragmentPointers == null) {
	      fragmentPointers = data[FRAGMENTS_KEY] = {};
	    }

	    !(typeof fragmentPointers === 'object' && fragmentPointers) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReader: Expected fragment spread data to be an object, got `%s`.', fragmentPointers) : invariant(false) : void 0;

	    if (data[ID_KEY] == null) {
	      data[ID_KEY] = RelayModernRecord.getDataID(record);
	    }
	    /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	     * suppresses an error found when Flow v0.98 was deployed. To see the error
	     * delete this comment and run Flow. */


	    fragmentPointers[fragmentSpread.name] = fragmentSpread.args ? getArgumentValues(fragmentSpread.args, this._variables) : {};
	    data[FRAGMENT_OWNER_KEY] = this._owner;
	  };

	  return RelayReader;
	}();

	RelayReader_1 = {
	  read: read
	};
	return RelayReader_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayPublishQueue_1;
var hasRequiredRelayPublishQueue;

function requireRelayPublishQueue () {
	if (hasRequiredRelayPublishQueue) return RelayPublishQueue_1;
	hasRequiredRelayPublishQueue = 1;

	var ErrorUtils = requireErrorUtils();

	var RelayInMemoryRecordSource = requireRelayInMemoryRecordSource();

	var RelayReader = requireRelayReader();

	var RelayRecordSourceMutator = requireRelayRecordSourceMutator();

	var RelayRecordSourceProxy = requireRelayRecordSourceProxy();

	var RelayRecordSourceSelectorProxy = requireRelayRecordSourceSelectorProxy();

	var invariant = requireInvariant();

	var normalizeRelayPayload = requireNormalizeRelayPayload();

	/**
	 * Coordinates the concurrent modification of a `Store` due to optimistic and
	 * non-revertable client updates and server payloads:
	 * - Applies optimistic updates.
	 * - Reverts optimistic updates, rebasing any subsequent updates.
	 * - Commits client updates (typically for client schema extensions).
	 * - Commits server updates:
	 *   - Normalizes query/mutation/subscription responses.
	 *   - Executes handlers for "handle" fields.
	 *   - Reverts and reapplies pending optimistic updates.
	 */
	var RelayPublishQueue =
	/*#__PURE__*/
	function () {
	  // A "negative" of all applied updaters. It can be published to the store to
	  // undo them in order to re-apply some of them for a rebase.
	  // True if the next `run()` should apply the backup and rerun all optimistic
	  // updates performing a rebase.
	  // Payloads to apply or Sources to publish to the store with the next `run()`.
	  // Updaters to apply with the next `run()`. These mutate the store and should
	  // typically only mutate client schema extensions.
	  // Optimistic updaters to add with the next `run()`.
	  // Optimistic updaters that are already added and might be rerun in order to
	  // rebase them.
	  // Garbage collection hold, should rerun gc on dispose
	  function RelayPublishQueue(store, handlerProvider, getDataID) {
	    this._backup = new RelayInMemoryRecordSource();
	    this._handlerProvider = handlerProvider || null;
	    this._pendingBackupRebase = false;
	    this._pendingUpdaters = new Set();
	    this._pendingData = new Set();
	    this._pendingOptimisticUpdates = new Set();
	    this._store = store;
	    this._appliedOptimisticUpdates = new Set();
	    this._gcHold = null;
	    this._getDataID = getDataID;
	  }
	  /**
	   * Schedule applying an optimistic updates on the next `run()`.
	   */


	  var _proto = RelayPublishQueue.prototype;

	  _proto.applyUpdate = function applyUpdate(updater) {
	    !(!this._appliedOptimisticUpdates.has(updater) && !this._pendingOptimisticUpdates.has(updater)) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayPublishQueue: Cannot apply the same update function more than ' + 'once concurrently.') : invariant(false) : void 0;

	    this._pendingOptimisticUpdates.add(updater);
	  }
	  /**
	   * Schedule reverting an optimistic updates on the next `run()`.
	   */
	  ;

	  _proto.revertUpdate = function revertUpdate(updater) {
	    if (this._pendingOptimisticUpdates.has(updater)) {
	      // Reverted before it was applied
	      this._pendingOptimisticUpdates["delete"](updater);
	    } else if (this._appliedOptimisticUpdates.has(updater)) {
	      this._pendingBackupRebase = true;

	      this._appliedOptimisticUpdates["delete"](updater);
	    }
	  }
	  /**
	   * Schedule a revert of all optimistic updates on the next `run()`.
	   */
	  ;

	  _proto.revertAll = function revertAll() {
	    this._pendingBackupRebase = true;

	    this._pendingOptimisticUpdates.clear();

	    this._appliedOptimisticUpdates.clear();
	  }
	  /**
	   * Schedule applying a payload to the store on the next `run()`.
	   */
	  ;

	  _proto.commitPayload = function commitPayload(operation, _ref, updater) {
	    var fieldPayloads = _ref.fieldPayloads,
	        source = _ref.source;
	    this._pendingBackupRebase = true;

	    this._pendingData.add({
	      kind: 'payload',
	      payload: {
	        fieldPayloads: fieldPayloads,
	        operation: operation,
	        source: source,
	        updater: updater
	      }
	    });
	  };

	  _proto.commitRelayPayload = function commitRelayPayload(_ref2) {
	    var fieldPayloads = _ref2.fieldPayloads,
	        source = _ref2.source;
	    this._pendingBackupRebase = true;

	    this._pendingData.add({
	      kind: 'payload',
	      payload: {
	        fieldPayloads: fieldPayloads,
	        operation: null,
	        source: source,
	        updater: null
	      }
	    });
	  }
	  /**
	   * Schedule an updater to mutate the store on the next `run()` typically to
	   * update client schema fields.
	   */
	  ;

	  _proto.commitUpdate = function commitUpdate(updater) {
	    this._pendingBackupRebase = true;

	    this._pendingUpdaters.add(updater);
	  }
	  /**
	   * Schedule a publish to the store from the provided source on the next
	   * `run()`. As an example, to update the store with substituted fields that
	   * are missing in the store.
	   */
	  ;

	  _proto.commitSource = function commitSource(source) {
	    this._pendingBackupRebase = true;

	    this._pendingData.add({
	      kind: 'source',
	      source: source
	    });
	  }
	  /**
	   * Execute all queued up operations from the other public methods.
	   */
	  ;

	  _proto.run = function run() {
	    if (this._pendingBackupRebase && this._backup.size()) {
	      this._store.publish(this._backup);

	      this._backup = new RelayInMemoryRecordSource();
	    }

	    this._commitData();

	    this._commitUpdaters();

	    this._applyUpdates();

	    this._pendingBackupRebase = false;

	    if (this._appliedOptimisticUpdates.size > 0) {
	      if (!this._gcHold) {
	        this._gcHold = this._store.holdGC();
	      }
	    } else {
	      if (this._gcHold) {
	        this._gcHold.dispose();

	        this._gcHold = null;
	      }
	    }

	    return this._store.notify();
	  };

	  _proto._getSourceFromPayload = function _getSourceFromPayload(payload) {
	    var _this = this;

	    var fieldPayloads = payload.fieldPayloads,
	        operation = payload.operation,
	        source = payload.source,
	        updater = payload.updater;
	    var mutator = new RelayRecordSourceMutator(this._store.getSource(), source);
	    var store = new RelayRecordSourceProxy(mutator, this._getDataID);

	    if (fieldPayloads && fieldPayloads.length) {
	      fieldPayloads.forEach(function (fieldPayload) {
	        var handler = _this._handlerProvider && _this._handlerProvider(fieldPayload.handle);

	        !handler ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected a handler to be provided for ' + 'handle `%s`.', fieldPayload.handle) : invariant(false) : void 0;
	        handler.update(store, fieldPayload);
	      });
	    }

	    if (updater) {
	      var selector = operation === null || operation === void 0 ? void 0 : operation.fragment;
	      !(selector != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected a selector to be provided with updater function.') : invariant(false) : void 0;
	      var selectorStore = new RelayRecordSourceSelectorProxy(store, selector);
	      var selectorData = lookupSelector(source, selector, operation);
	      updater(selectorStore, selectorData);
	    }

	    return source;
	  };

	  _proto._commitData = function _commitData() {
	    var _this2 = this;

	    if (!this._pendingData.size) {
	      return;
	    }

	    this._pendingData.forEach(function (data) {
	      var source;

	      if (data.kind === 'payload') {
	        source = _this2._getSourceFromPayload(data.payload);
	      } else {
	        source = data.source;
	      }

	      _this2._store.publish(source);
	    });

	    this._pendingData.clear();
	  };

	  _proto._commitUpdaters = function _commitUpdaters() {
	    var _this3 = this;

	    if (!this._pendingUpdaters.size) {
	      return;
	    }

	    var sink = new RelayInMemoryRecordSource();

	    this._pendingUpdaters.forEach(function (updater) {
	      var mutator = new RelayRecordSourceMutator(_this3._store.getSource(), sink);
	      var store = new RelayRecordSourceProxy(mutator, _this3._getDataID);
	      ErrorUtils.applyWithGuard(updater, null, [store], null, 'RelayPublishQueue:commitUpdaters');
	    });

	    this._store.publish(sink);

	    this._pendingUpdaters.clear();
	  };

	  _proto._applyUpdates = function _applyUpdates() {
	    var _this4 = this;

	    if (this._pendingOptimisticUpdates.size || this._pendingBackupRebase && this._appliedOptimisticUpdates.size) {
	      var sink = new RelayInMemoryRecordSource();
	      var mutator = new RelayRecordSourceMutator(this._store.getSource(), sink, this._backup);
	      var store = new RelayRecordSourceProxy(mutator, this._getDataID, this._handlerProvider); // rerun all updaters in case we are running a rebase

	      if (this._pendingBackupRebase && this._appliedOptimisticUpdates.size) {
	        this._appliedOptimisticUpdates.forEach(function (optimisticUpdate) {
	          if (optimisticUpdate.operation) {
	            var selectorStoreUpdater = optimisticUpdate.selectorStoreUpdater,
	                operation = optimisticUpdate.operation,
	                response = optimisticUpdate.response;
	            var selectorStore = store.commitPayload(operation, response); // TODO: Fix commitPayload so we don't have to run normalize twice

	            var selectorData, source;

	            if (response) {
	              var _normalizeRelayPayloa = normalizeRelayPayload(operation.root, response, null, {
	                getDataID: _this4._getDataID
	              });

	              source = _normalizeRelayPayloa.source;
	              selectorData = lookupSelector(source, operation.fragment, operation);
	            }

	            selectorStoreUpdater && ErrorUtils.applyWithGuard(selectorStoreUpdater, null, [selectorStore, selectorData], null, 'RelayPublishQueue:applyUpdates');
	          } else if (optimisticUpdate.storeUpdater) {
	            var storeUpdater = optimisticUpdate.storeUpdater;
	            ErrorUtils.applyWithGuard(storeUpdater, null, [store], null, 'RelayPublishQueue:applyUpdates');
	          } else {
	            var _source = optimisticUpdate.source,
	                fieldPayloads = optimisticUpdate.fieldPayloads;
	            store.publishSource(_source, fieldPayloads);
	          }
	        });
	      } // apply any new updaters


	      if (this._pendingOptimisticUpdates.size) {
	        this._pendingOptimisticUpdates.forEach(function (optimisticUpdate) {
	          if (optimisticUpdate.operation) {
	            var selectorStoreUpdater = optimisticUpdate.selectorStoreUpdater,
	                operation = optimisticUpdate.operation,
	                response = optimisticUpdate.response;
	            var selectorStore = store.commitPayload(operation, response); // TODO: Fix commitPayload so we don't have to run normalize twice

	            var selectorData, source;

	            if (response) {
	              var _normalizeRelayPayloa2 = normalizeRelayPayload(operation.root, response, null, {
	                getDataID: _this4._getDataID
	              });

	              source = _normalizeRelayPayloa2.source;
	              selectorData = lookupSelector(source, operation.fragment, operation);
	            }

	            selectorStoreUpdater && ErrorUtils.applyWithGuard(selectorStoreUpdater, null, [selectorStore, selectorData], null, 'RelayPublishQueue:applyUpdates');
	          } else if (optimisticUpdate.storeUpdater) {
	            var storeUpdater = optimisticUpdate.storeUpdater;
	            ErrorUtils.applyWithGuard(storeUpdater, null, [store], null, 'RelayPublishQueue:applyUpdates');
	          } else {
	            var _source2 = optimisticUpdate.source,
	                fieldPayloads = optimisticUpdate.fieldPayloads;
	            store.publishSource(_source2, fieldPayloads);
	          }

	          _this4._appliedOptimisticUpdates.add(optimisticUpdate);
	        });

	        this._pendingOptimisticUpdates.clear();
	      }

	      this._store.publish(sink);
	    }
	  };

	  return RelayPublishQueue;
	}();

	function lookupSelector(source, selector, owner) {
	  var selectorData = RelayReader.read(source, selector, owner).data;

	  if (process.env.NODE_ENV !== "production") {
	    var deepFreeze = requireDeepFreeze();

	    if (selectorData) {
	      deepFreeze(selectorData);
	    }
	  }

	  return selectorData;
	}

	RelayPublishQueue_1 = RelayPublishQueue;
	return RelayPublishQueue_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var defaultGetDataID_1;
var hasRequiredDefaultGetDataID;

function requireDefaultGetDataID () {
	if (hasRequiredDefaultGetDataID) return defaultGetDataID_1;
	hasRequiredDefaultGetDataID = 1;

	var _require = requireRelayViewerHandler(),
	    VIEWER_ID = _require.VIEWER_ID,
	    VIEWER_TYPE = _require.VIEWER_TYPE;

	function defaultGetDataID(fieldValue, typeName) {
	  if (typeName === VIEWER_TYPE) {
	    return fieldValue.id == null ? VIEWER_ID : fieldValue.id;
	  }

	  return fieldValue.id;
	}

	defaultGetDataID_1 = defaultGetDataID;
	return defaultGetDataID_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 * @emails oncall+relay
 */

var StoreInspector;
var hasRequiredStoreInspector;

function requireStoreInspector () {
	if (hasRequiredStoreInspector) return StoreInspector;
	hasRequiredStoreInspector = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var _toConsumableArray2 = _interopRequireDefault(requireToConsumableArray());

	var inspect = function inspect() {};

	if (process.env.NODE_ENV !== "production") {
	  var formattersInstalled = false;
	  /**
	   * Installs a Chrome Developer Tools custom formatter for Relay proxy objects
	   * returned by StoreInspector.inspect.
	   *
	   * bit.ly/object-formatters
	   */

	  var installDevtoolFormatters = function installDevtoolFormatters() {
	    var _window$devtoolsForma;

	    if (formattersInstalled) {
	      return;
	    }

	    formattersInstalled = true;

	    if (window.devtoolsFormatters == null) {
	      window.devtoolsFormatters = [];
	    }

	    if (!Array.isArray(window.devtoolsFormatters)) {
	      return;
	    } // eslint-disable-next-line no-console


	    console.info('Make sure to select "Enable custom formatters" in the Chrome ' + 'Developer Tools settings, tab "Preferences" under the "Console" ' + 'section.');

	    (_window$devtoolsForma = window.devtoolsFormatters).push.apply(_window$devtoolsForma, (0, _toConsumableArray2["default"])(createFormatters()));
	  };

	  var createFormatters = function createFormatters() {
	    var listStyle = {
	      style: 'list-style-type: none; padding: 0; margin: 0 0 0 12px; font-style: normal'
	    };
	    var keyStyle = {
	      style: 'rgb(136, 19, 145)'
	    };
	    var nullStyle = {
	      style: 'color: #777'
	    };

	    var reference = function reference(object, config) {
	      return object == null ? ['span', nullStyle, 'undefined'] : ['object', {
	        object: object,
	        config: config
	      }];
	    };

	    var renderRecordHeader = function renderRecordHeader(record) {
	      return ['span', {
	        style: 'font-style: italic'
	      }, record.__typename, ['span', nullStyle, ' {id: "', record.__id, '", …}']];
	    };

	    var isRecord = function isRecord(o) {
	      return o != null && typeof o.__id === 'string';
	    };

	    var RecordEntry = function RecordEntry(key, value) {
	      this.key = key;
	      this.value = value;
	    };

	    var renderRecordEntries = function renderRecordEntries(record) {
	      var children = Object.keys(record).map(function (key) {
	        return ['li', {}, ['object', {
	          object: new RecordEntry(key, record[key])
	        }]];
	      });
	      return ['ol', listStyle].concat((0, _toConsumableArray2["default"])(children));
	    };

	    var recordFormatter = {
	      header: function header(obj) {
	        if (!isRecord(obj)) {
	          return null;
	        }

	        return renderRecordHeader(obj);
	      },
	      hasBody: function hasBody(obj) {
	        return true;
	      },
	      body: function body(obj) {
	        return renderRecordEntries(obj);
	      }
	    };
	    var recordEntryFormatter = {
	      header: function header(obj) {
	        if (obj instanceof RecordEntry) {
	          var value = isRecord(obj.value) ? renderRecordHeader(obj.value) : reference(obj.value);
	          return ['span', keyStyle, obj.key, ': ', value];
	        }

	        return null;
	      },
	      hasBody: function hasBody(obj) {
	        return isRecord(obj.value);
	      },
	      body: function body(obj) {
	        return renderRecordEntries(obj.value);
	      }
	    };
	    return [recordFormatter, recordEntryFormatter];
	  };

	  var getWrappedRecord = function getWrappedRecord(source, dataID) {
	    var record = source.get(dataID);

	    if (record == null) {
	      return record;
	    }

	    return new Proxy((0, _objectSpread2["default"])({}, record), {
	      get: function get(target, prop) {
	        var value = target[prop];

	        if (value == null) {
	          return value;
	        }

	        if (typeof value === 'object') {
	          if (typeof value.__ref === 'string') {
	            return getWrappedRecord(source, value.__ref);
	          }

	          if (Array.isArray(value.__refs)) {
	            return value.__refs.map(function (ref) {
	              return getWrappedRecord(source, ref);
	            });
	          }
	        }

	        return value;
	      }
	    });
	  };

	  inspect = function inspect(environment, dataID) {
	    var _dataID;

	    installDevtoolFormatters();
	    return getWrappedRecord(environment.getStore().getSource(), (_dataID = dataID) !== null && _dataID !== void 0 ? _dataID : 'client:root');
	  };
	}

	StoreInspector = {
	  inspect: inspect
	};
	return StoreInspector;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 * @emails oncall+relay
 */

var RelayModernEnvironment_1;
var hasRequiredRelayModernEnvironment;

function requireRelayModernEnvironment () {
	if (hasRequiredRelayModernEnvironment) return RelayModernEnvironment_1;
	hasRequiredRelayModernEnvironment = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var DataChecker = requireDataChecker();

	var RelayCore = requireRelayCore();

	var RelayDefaultHandlerProvider = requireRelayDefaultHandlerProvider();

	var RelayDefaultMissingFieldHandlers = requireRelayDefaultMissingFieldHandlers();

	var RelayInMemoryRecordSource = requireRelayInMemoryRecordSource();

	var RelayModernQueryExecutor = requireRelayModernQueryExecutor();

	var RelayObservable = requireRelayObservable();

	var RelayPublishQueue = requireRelayPublishQueue();

	var defaultGetDataID = requireDefaultGetDataID();

	var invariant = requireInvariant();

	var normalizeRelayPayload = requireNormalizeRelayPayload();

	var warning = requireWarning();

	var RelayModernEnvironment =
	/*#__PURE__*/
	function () {
	  function RelayModernEnvironment(config) {
	    var _this = this;

	    var _config$UNSTABLE_DO_N, _config$publishQueue, _config$scheduler, _config$missingFieldH;

	    this.configName = config.configName;
	    var handlerProvider = config.handlerProvider ? config.handlerProvider : RelayDefaultHandlerProvider;
	    var operationLoader = config.operationLoader;

	    if (process.env.NODE_ENV !== "production") {
	      if (operationLoader != null) {
	        !(typeof operationLoader === 'object' && typeof operationLoader.get === 'function' && typeof operationLoader.load === 'function') ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayModernEnvironment: Expected `operationLoader` to be an object ' + 'with get() and load() functions, got `%s`.', operationLoader) : invariant(false) : void 0;
	      }
	    }

	    this._operationLoader = operationLoader;
	    this._network = config.network;
	    this._getDataID = (_config$UNSTABLE_DO_N = config.UNSTABLE_DO_NOT_USE_getDataID) !== null && _config$UNSTABLE_DO_N !== void 0 ? _config$UNSTABLE_DO_N : defaultGetDataID;
	    this._publishQueue = (_config$publishQueue = config.publishQueue) !== null && _config$publishQueue !== void 0 ? _config$publishQueue : new RelayPublishQueue(config.store, handlerProvider, this._getDataID);
	    this._scheduler = (_config$scheduler = config.scheduler) !== null && _config$scheduler !== void 0 ? _config$scheduler : null;
	    this._store = config.store;
	    this.unstable_internal = (0, _objectSpread2["default"])({}, RelayCore, {
	      getOperationTracker: function getOperationTracker() {
	        return _this._operationTracker;
	      }
	    });

	    this.__setNet = function (newNet) {
	      return _this._network = newNet;
	    };

	    if (process.env.NODE_ENV !== "production") {
	      var _require = requireStoreInspector(),
	          inspect = _require.inspect;

	      this.DEBUG_inspect = function (dataID) {
	        return inspect(_this, dataID);
	      };
	    } // Register this Relay Environment with Relay DevTools if it exists.
	    // Note: this must always be the last step in the constructor.


	    var _global = typeof _commonjsHelpers.commonjsGlobal !== 'undefined' ? _commonjsHelpers.commonjsGlobal : typeof window !== 'undefined' ? window : undefined;

	    var devToolsHook = _global && _global.__RELAY_DEVTOOLS_HOOK__;

	    if (devToolsHook) {
	      devToolsHook.registerEnvironment(this);
	    }

	    this._missingFieldHandlers = (_config$missingFieldH = config.missingFieldHandlers) !== null && _config$missingFieldH !== void 0 ? _config$missingFieldH : RelayDefaultMissingFieldHandlers;

	    if (config.operationTracker != null) {
	      this._operationTracker = config.operationTracker;
	    }
	  }

	  var _proto = RelayModernEnvironment.prototype;

	  _proto.getStore = function getStore() {
	    return this._store;
	  };

	  _proto.getNetwork = function getNetwork() {
	    return this._network;
	  };

	  _proto.applyUpdate = function applyUpdate(optimisticUpdate) {
	    var _this2 = this;

	    var dispose = function dispose() {
	      _this2._publishQueue.revertUpdate(optimisticUpdate);

	      _this2._publishQueue.run();
	    };

	    this._publishQueue.applyUpdate(optimisticUpdate);

	    this._publishQueue.run();

	    return {
	      dispose: dispose
	    };
	  };

	  _proto.revertUpdate = function revertUpdate(update) {
	    this._publishQueue.revertUpdate(update);

	    this._publishQueue.run();
	  };

	  _proto.replaceUpdate = function replaceUpdate(update, newUpdate) {
	    this._publishQueue.revertUpdate(update);

	    this._publishQueue.applyUpdate(newUpdate);

	    this._publishQueue.run();
	  };

	  _proto.applyMutation = function applyMutation(_ref) {
	    var operation = _ref.operation,
	        optimisticResponse = _ref.optimisticResponse,
	        optimisticUpdater = _ref.optimisticUpdater;
	    return this.applyUpdate({
	      operation: operation,
	      selectorStoreUpdater: optimisticUpdater,
	      response: optimisticResponse || null
	    });
	  };

	  _proto.check = function check(readSelector) {
	    if (this._missingFieldHandlers == null) {
	      return this._store.check(readSelector);
	    }

	    return this._checkSelectorAndHandleMissingFields(readSelector, this._missingFieldHandlers);
	  };

	  _proto.commitPayload = function commitPayload(operationDescriptor, payload) {
	    // Do not handle stripped nulls when committing a payload
	    var relayPayload = normalizeRelayPayload(operationDescriptor.root, payload, null
	    /* errors */
	    , {
	      getDataID: this._getDataID
	    });

	    this._publishQueue.commitPayload(operationDescriptor, relayPayload);

	    this._publishQueue.run();
	  };

	  _proto.commitUpdate = function commitUpdate(updater) {
	    this._publishQueue.commitUpdate(updater);

	    this._publishQueue.run();
	  };

	  _proto.lookup = function lookup(readSelector, owner) {
	    return this._store.lookup(readSelector, owner);
	  };

	  _proto.subscribe = function subscribe(snapshot, callback) {
	    return this._store.subscribe(snapshot, callback);
	  };

	  _proto.retain = function retain(selector) {
	    return this._store.retain(selector);
	  };

	  _proto._checkSelectorAndHandleMissingFields = function _checkSelectorAndHandleMissingFields(selector, handlers) {
	    var target = new RelayInMemoryRecordSource();
	    var result = DataChecker.check(this._store.getSource(), target, selector, handlers, this._operationLoader, this._getDataID);

	    if (target.size() > 0) {
	      this._publishQueue.commitSource(target);

	      this._publishQueue.run();
	    }

	    return result;
	  }
	  /**
	   * Returns an Observable of GraphQLResponse resulting from executing the
	   * provided Query or Subscription operation, each result of which is then
	   * normalized and committed to the publish queue.
	   *
	   * Note: Observables are lazy, so calling this method will do nothing until
	   * the result is subscribed to: environment.execute({...}).subscribe({...}).
	   */
	  ;

	  _proto.execute = function execute(_ref2) {
	    var _this3 = this;

	    var operation = _ref2.operation,
	        cacheConfig = _ref2.cacheConfig,
	        updater = _ref2.updater;
	    return RelayObservable.create(function (sink) {
	      var source = _this3._network.execute(operation.node.params, operation.variables, cacheConfig || {});

	      var executor = RelayModernQueryExecutor.execute({
	        operation: operation,
	        operationLoader: _this3._operationLoader,
	        optimisticUpdate: null,
	        publishQueue: _this3._publishQueue,
	        scheduler: _this3._scheduler,
	        sink: sink,
	        source: source,
	        updater: updater,
	        operationTracker: _this3._operationTracker,
	        getDataID: _this3._getDataID
	      });
	      return function () {
	        return executor.cancel();
	      };
	    });
	  }
	  /**
	   * Returns an Observable of GraphQLResponse resulting from executing the
	   * provided Mutation operation, the result of which is then normalized and
	   * committed to the publish queue along with an optional optimistic response
	   * or updater.
	   *
	   * Note: Observables are lazy, so calling this method will do nothing until
	   * the result is subscribed to:
	   * environment.executeMutation({...}).subscribe({...}).
	   */
	  ;

	  _proto.executeMutation = function executeMutation(_ref3) {
	    var _this4 = this;

	    var operation = _ref3.operation,
	        optimisticResponse = _ref3.optimisticResponse,
	        optimisticUpdater = _ref3.optimisticUpdater,
	        updater = _ref3.updater,
	        uploadables = _ref3.uploadables;
	    return RelayObservable.create(function (sink) {
	      var optimisticUpdate;

	      if (optimisticResponse || optimisticUpdater) {
	        var _optimisticResponse;

	        optimisticUpdate = {
	          operation: operation,
	          selectorStoreUpdater: optimisticUpdater,
	          response: (_optimisticResponse = optimisticResponse) !== null && _optimisticResponse !== void 0 ? _optimisticResponse : null
	        };
	      }

	      var source = _this4._network.execute(operation.node.params, operation.variables, {
	        force: true
	      }, uploadables);

	      var executor = RelayModernQueryExecutor.execute({
	        operation: operation,
	        operationLoader: _this4._operationLoader,
	        optimisticUpdate: optimisticUpdate,
	        publishQueue: _this4._publishQueue,
	        scheduler: _this4._scheduler,
	        sink: sink,
	        source: source,
	        updater: updater,
	        operationTracker: _this4._operationTracker,
	        getDataID: _this4._getDataID
	      });
	      return function () {
	        return executor.cancel();
	      };
	    });
	  }
	  /**
	   * Returns an Observable of GraphQLResponse resulting from executing the
	   * provided Query or Subscription operation responses, the result of which is
	   * then normalized and comitted to the publish queue.
	   *
	   * Note: Observables are lazy, so calling this method will do nothing until
	   * the result is subscribed to:
	   * environment.executeWithSource({...}).subscribe({...}).
	   */
	  ;

	  _proto.executeWithSource = function executeWithSource(_ref4) {
	    var _this5 = this;

	    var operation = _ref4.operation,
	        source = _ref4.source;
	    return RelayObservable.create(function (sink) {
	      var executor = RelayModernQueryExecutor.execute({
	        operation: operation,
	        operationLoader: _this5._operationLoader,
	        optimisticUpdate: null,
	        publishQueue: _this5._publishQueue,
	        scheduler: _this5._scheduler,
	        sink: sink,
	        source: source,
	        getDataID: _this5._getDataID
	      });
	      return function () {
	        return executor.cancel();
	      };
	    });
	  }
	  /**
	   * @deprecated Use Environment.execute().subscribe()
	   */
	  ;

	  _proto.sendQuery = function sendQuery(_ref5) {
	    var cacheConfig = _ref5.cacheConfig,
	        onCompleted = _ref5.onCompleted,
	        onError = _ref5.onError,
	        onNext = _ref5.onNext,
	        operation = _ref5.operation;
	    process.env.NODE_ENV !== "production" ? warning(false, 'environment.sendQuery() is deprecated. Update to the latest ' + 'version of react-relay, and use environment.execute().') : void 0;
	    return this.execute({
	      operation: operation,
	      cacheConfig: cacheConfig
	    }).subscribeLegacy({
	      onNext: onNext,
	      onError: onError,
	      onCompleted: onCompleted
	    });
	  }
	  /**
	   * @deprecated Use Environment.executeMutation().subscribe()
	   */
	  ;

	  _proto.sendMutation = function sendMutation(_ref6) {
	    var onCompleted = _ref6.onCompleted,
	        onError = _ref6.onError,
	        operation = _ref6.operation,
	        optimisticResponse = _ref6.optimisticResponse,
	        optimisticUpdater = _ref6.optimisticUpdater,
	        updater = _ref6.updater,
	        uploadables = _ref6.uploadables;
	    process.env.NODE_ENV !== "production" ? warning(false, 'environment.sendMutation() is deprecated. Update to the latest ' + 'version of react-relay, and use environment.executeMutation().') : void 0;
	    return this.executeMutation({
	      operation: operation,
	      optimisticResponse: optimisticResponse,
	      optimisticUpdater: optimisticUpdater,
	      updater: updater,
	      uploadables: uploadables
	    }).subscribeLegacy({
	      // NOTE: sendMutation has a non-standard use of onCompleted() by passing
	      // it a value. When switching to use executeMutation(), the next()
	      // Observer should be used to preserve behavior.
	      onNext: function onNext(payload) {
	        onCompleted && onCompleted(payload.errors);
	      },
	      onError: onError,
	      onCompleted: onCompleted
	    });
	  };

	  _proto.toJSON = function toJSON() {
	    var _this$configName;

	    return "RelayModernEnvironment(".concat((_this$configName = this.configName) !== null && _this$configName !== void 0 ? _this$configName : '', ")");
	  };

	  return RelayModernEnvironment;
	}(); // Add a sigil for detection by `isRelayModernEnvironment()` to avoid a
	// realm-specific instanceof check, and to aid in module tree-shaking to
	// avoid requiring all of RelayRuntime just to detect its environment.


	RelayModernEnvironment.prototype['@@RelayModernEnvironment'] = true;
	RelayModernEnvironment_1 = RelayModernEnvironment;
	return RelayModernEnvironment_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayReferenceMarker_1;
var hasRequiredRelayReferenceMarker;

function requireRelayReferenceMarker () {
	if (hasRequiredRelayReferenceMarker) return RelayReferenceMarker_1;
	hasRequiredRelayReferenceMarker = 1;

	var RelayConcreteNode = requireRelayConcreteNode();

	var RelayModernRecord = requireRelayModernRecord();

	var RelayStoreUtils = requireRelayStoreUtils();

	var cloneRelayHandleSourceField = requireCloneRelayHandleSourceField();

	var invariant = requireInvariant();

	var CONDITION = RelayConcreteNode.CONDITION,
	    CLIENT_EXTENSION = RelayConcreteNode.CLIENT_EXTENSION,
	    DEFER = RelayConcreteNode.DEFER,
	    FRAGMENT_SPREAD = RelayConcreteNode.FRAGMENT_SPREAD,
	    INLINE_FRAGMENT = RelayConcreteNode.INLINE_FRAGMENT,
	    LINKED_FIELD = RelayConcreteNode.LINKED_FIELD,
	    MODULE_IMPORT = RelayConcreteNode.MODULE_IMPORT,
	    LINKED_HANDLE = RelayConcreteNode.LINKED_HANDLE,
	    SCALAR_FIELD = RelayConcreteNode.SCALAR_FIELD,
	    SCALAR_HANDLE = RelayConcreteNode.SCALAR_HANDLE,
	    STREAM = RelayConcreteNode.STREAM;
	var getStorageKey = RelayStoreUtils.getStorageKey,
	    getModuleOperationKey = RelayStoreUtils.getModuleOperationKey;

	function mark(recordSource, selector, references, operationLoader) {
	  var dataID = selector.dataID,
	      node = selector.node,
	      variables = selector.variables;
	  var marker = new RelayReferenceMarker(recordSource, variables, references, operationLoader);
	  marker.mark(node, dataID);
	}
	/**
	 * @private
	 */


	var RelayReferenceMarker =
	/*#__PURE__*/
	function () {
	  function RelayReferenceMarker(recordSource, variables, references, operationLoader) {
	    var _operationLoader;

	    this._operationLoader = (_operationLoader = operationLoader) !== null && _operationLoader !== void 0 ? _operationLoader : null;
	    this._references = references;
	    this._recordSource = recordSource;
	    this._variables = variables;
	  }

	  var _proto = RelayReferenceMarker.prototype;

	  _proto.mark = function mark(node, dataID) {
	    this._traverse(node, dataID);
	  };

	  _proto._traverse = function _traverse(node, dataID) {
	    this._references.add(dataID);

	    var record = this._recordSource.get(dataID);

	    if (record == null) {
	      return;
	    }

	    this._traverseSelections(node.selections, record);
	  };

	  _proto._getVariableValue = function _getVariableValue(name) {
	    !this._variables.hasOwnProperty(name) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReferenceMarker(): Undefined variable `%s`.', name) : invariant(false) : void 0;
	    return this._variables[name];
	  };

	  _proto._traverseSelections = function _traverseSelections(selections, record) {
	    var _this = this;

	    selections.forEach(function (selection) {
	      /* eslint-disable no-fallthrough */
	      switch (selection.kind) {
	        case LINKED_FIELD:
	          if (selection.plural) {
	            _this._traversePluralLink(selection, record);
	          } else {
	            _this._traverseLink(selection, record);
	          }

	          break;

	        case CONDITION:
	          var conditionValue = _this._getVariableValue(selection.condition);

	          if (conditionValue === selection.passingValue) {
	            _this._traverseSelections(selection.selections, record);
	          }

	          break;

	        case INLINE_FRAGMENT:
	          var typeName = RelayModernRecord.getType(record);

	          if (typeName != null && typeName === selection.type) {
	            _this._traverseSelections(selection.selections, record);
	          }

	          break;

	        case FRAGMENT_SPREAD:
	          process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReferenceMarker(): Unexpected fragment spread `...%s`, ' + 'expected all fragments to be inlined.', selection.name) : invariant(false) ;

	        case LINKED_HANDLE:
	          // The selections for a "handle" field are the same as those of the
	          // original linked field where the handle was applied. Reference marking
	          // therefore requires traversing the original field selections against
	          // the synthesized client field.
	          //
	          // TODO: Instead of finding the source field in `selections`, change
	          // the concrete structure to allow shared subtrees, and have the linked
	          // handle directly refer to the same selections as the LinkedField that
	          // it was split from.
	          var handleField = cloneRelayHandleSourceField(selection, selections, _this._variables);

	          if (handleField.plural) {
	            _this._traversePluralLink(handleField, record);
	          } else {
	            _this._traverseLink(handleField, record);
	          }

	          break;

	        case DEFER:
	        case STREAM:
	          _this._traverseSelections(selection.selections, record);

	          break;

	        case SCALAR_FIELD:
	        case SCALAR_HANDLE:
	          break;

	        case MODULE_IMPORT:
	          _this._traverseModuleImport(selection, record);

	          break;

	        case CLIENT_EXTENSION:
	          _this._traverseSelections(selection.selections, record);

	          break;

	        default:
	          process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReferenceMarker: Unknown AST node `%s`.', selection) : invariant(false) ;
	      }
	    });
	  };

	  _proto._traverseModuleImport = function _traverseModuleImport(moduleImport, record) {
	    var operationLoader = this._operationLoader;
	    !(operationLoader !== null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReferenceMarker: Expected an operationLoader to be configured when using `@module`.') : invariant(false) : void 0;
	    var operationKey = getModuleOperationKey(moduleImport.documentName);
	    var operationReference = RelayModernRecord.getValue(record, operationKey);

	    if (operationReference == null) {
	      return;
	    }

	    var operation = operationLoader.get(operationReference);

	    if (operation != null) {
	      this._traverseSelections(operation.selections, record);
	    } // Otherwise, if the operation is not available, we assume that the data
	    // cannot have been processed yet and therefore isn't in the store to
	    // begin with.

	  };

	  _proto._traverseLink = function _traverseLink(field, record) {
	    var storageKey = getStorageKey(field, this._variables);
	    var linkedID = RelayModernRecord.getLinkedRecordID(record, storageKey);

	    if (linkedID == null) {
	      return;
	    }

	    this._traverse(field, linkedID);
	  };

	  _proto._traversePluralLink = function _traversePluralLink(field, record) {
	    var _this2 = this;

	    var storageKey = getStorageKey(field, this._variables);
	    var linkedIDs = RelayModernRecord.getLinkedRecordIDs(record, storageKey);

	    if (linkedIDs == null) {
	      return;
	    }

	    linkedIDs.forEach(function (linkedID) {
	      if (linkedID != null) {
	        _this2._traverse(field, linkedID);
	      }
	    });
	  };

	  return RelayReferenceMarker;
	}();

	RelayReferenceMarker_1 = {
	  mark: mark
	};
	return RelayReferenceMarker_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var hasOverlappingIDs_1;
var hasRequiredHasOverlappingIDs;

function requireHasOverlappingIDs () {
	if (hasRequiredHasOverlappingIDs) return hasOverlappingIDs_1;
	hasRequiredHasOverlappingIDs = 1;

	function hasOverlappingIDs(snapshot, updatedRecordIDs) {
	  var keys = Object.keys(snapshot.seenRecords);

	  for (var ii = 0; ii < keys.length; ii++) {
	    if (updatedRecordIDs.hasOwnProperty(keys[ii])) {
	      return true;
	    }
	  }

	  return false;
	}

	hasOverlappingIDs_1 = hasOverlappingIDs;
	return hasOverlappingIDs_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var recycleNodesInto_1;
var hasRequiredRecycleNodesInto;

function requireRecycleNodesInto () {
	if (hasRequiredRecycleNodesInto) return recycleNodesInto_1;
	hasRequiredRecycleNodesInto = 1;
	/**
	 * Recycles subtrees from `prevData` by replacing equal subtrees in `nextData`.
	 */

	function recycleNodesInto(prevData, nextData) {
	  if (prevData === nextData || typeof prevData !== 'object' || !prevData || typeof nextData !== 'object' || !nextData) {
	    return nextData;
	  }

	  var canRecycle = false; // Assign local variables to preserve Flow type refinement.

	  var prevArray = Array.isArray(prevData) ? prevData : null;
	  var nextArray = Array.isArray(nextData) ? nextData : null;

	  if (prevArray && nextArray) {
	    canRecycle = nextArray.reduce(function (wasEqual, nextItem, ii) {
	      var prevValue = prevArray[ii];
	      var nextValue = recycleNodesInto(prevValue, nextItem);

	      if (nextValue !== nextArray[ii]) {
	        if (process.env.NODE_ENV !== "production") {
	          if (!Object.isFrozen(nextArray)) {
	            nextArray[ii] = nextValue;
	          }
	        } else {
	          nextArray[ii] = nextValue;
	        }
	      }

	      return wasEqual && nextValue === prevArray[ii];
	    }, true) && prevArray.length === nextArray.length;
	  } else if (!prevArray && !nextArray) {
	    // Assign local variables to preserve Flow type refinement.
	    var prevObject = prevData;
	    var nextObject = nextData;
	    var prevKeys = Object.keys(prevObject);
	    var nextKeys = Object.keys(nextObject);
	    canRecycle = nextKeys.reduce(function (wasEqual, key) {
	      var prevValue = prevObject[key];
	      var nextValue = recycleNodesInto(prevValue, nextObject[key]);

	      if (nextValue !== nextObject[key]) {
	        if (process.env.NODE_ENV !== "production") {
	          if (!Object.isFrozen(nextObject)) {
	            /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This
	             * comment suppresses an error found when Flow v0.98 was deployed.
	             * To see the error delete this comment and run Flow. */
	            nextObject[key] = nextValue;
	          }
	        } else {
	          /* $FlowFixMe(>=0.98.0 site=www,mobile,react_native_fb,oss) This comment
	           * suppresses an error found when Flow v0.98 was deployed. To see
	           * the error delete this comment and run Flow. */
	          nextObject[key] = nextValue;
	        }
	      }

	      return wasEqual && nextValue === prevObject[key];
	    }, true) && prevKeys.length === nextKeys.length;
	  }

	  return canRecycle ? prevData : nextData;
	}

	recycleNodesInto_1 = recycleNodesInto;
	return recycleNodesInto_1;
}

var browserRaw;
var hasRequiredBrowserRaw;

function requireBrowserRaw () {
	if (hasRequiredBrowserRaw) return browserRaw;
	hasRequiredBrowserRaw = 1;

	// Use the fastest means possible to execute a task in its own turn, with
	// priority over other events including IO, animation, reflow, and redraw
	// events in browsers.
	//
	// An exception thrown by a task will permanently interrupt the processing of
	// subsequent tasks. The higher level `asap` function ensures that if an
	// exception is thrown by a task, that the task queue will continue flushing as
	// soon as possible, but if you use `rawAsap` directly, you are responsible to
	// either ensure that no exceptions are thrown from your task, or to manually
	// call `rawAsap.requestFlush` if an exception is thrown.
	browserRaw = rawAsap;
	function rawAsap(task) {
	    if (!queue.length) {
	        requestFlush();
	    }
	    // Equivalent to push, but avoids a function call.
	    queue[queue.length] = task;
	}

	var queue = [];
	// `requestFlush` is an implementation-specific method that attempts to kick
	// off a `flush` event as quickly as possible. `flush` will attempt to exhaust
	// the event queue before yielding to the browser's own event loop.
	var requestFlush;
	// The position of the next task to execute in the task queue. This is
	// preserved between calls to `flush` so that it can be resumed if
	// a task throws an exception.
	var index = 0;
	// If a task schedules additional tasks recursively, the task queue can grow
	// unbounded. To prevent memory exhaustion, the task queue will periodically
	// truncate already-completed tasks.
	var capacity = 1024;

	// The flush function processes all tasks that have been scheduled with
	// `rawAsap` unless and until one of those tasks throws an exception.
	// If a task throws an exception, `flush` ensures that its state will remain
	// consistent and will resume where it left off when called again.
	// However, `flush` does not make any arrangements to be called again if an
	// exception is thrown.
	function flush() {
	    while (index < queue.length) {
	        var currentIndex = index;
	        // Advance the index before calling the task. This ensures that we will
	        // begin flushing on the next task the task throws an error.
	        index = index + 1;
	        queue[currentIndex].call();
	        // Prevent leaking memory for long chains of recursive calls to `asap`.
	        // If we call `asap` within tasks scheduled by `asap`, the queue will
	        // grow, but to avoid an O(n) walk for every task we execute, we don't
	        // shift tasks off the queue after they have been executed.
	        // Instead, we periodically shift 1024 tasks off the queue.
	        if (index > capacity) {
	            // Manually shift all values starting at the index back to the
	            // beginning of the queue.
	            for (var scan = 0, newLength = queue.length - index; scan < newLength; scan++) {
	                queue[scan] = queue[scan + index];
	            }
	            queue.length -= index;
	            index = 0;
	        }
	    }
	    queue.length = 0;
	    index = 0;
	}

	// `requestFlush` is implemented using a strategy based on data collected from
	// every available SauceLabs Selenium web driver worker at time of writing.
	// https://docs.google.com/spreadsheets/d/1mG-5UYGup5qxGdEMWkhP6BWCz053NUb2E1QoUTU16uA/edit#gid=783724593

	// Safari 6 and 6.1 for desktop, iPad, and iPhone are the only browsers that
	// have WebKitMutationObserver but not un-prefixed MutationObserver.
	// Must use `global` or `self` instead of `window` to work in both frames and web
	// workers. `global` is a provision of Browserify, Mr, Mrs, or Mop.

	/* globals self */
	var scope = typeof _commonjsHelpers.commonjsGlobal !== "undefined" ? _commonjsHelpers.commonjsGlobal : self;
	var BrowserMutationObserver = scope.MutationObserver || scope.WebKitMutationObserver;

	// MutationObservers are desirable because they have high priority and work
	// reliably everywhere they are implemented.
	// They are implemented in all modern browsers.
	//
	// - Android 4-4.3
	// - Chrome 26-34
	// - Firefox 14-29
	// - Internet Explorer 11
	// - iPad Safari 6-7.1
	// - iPhone Safari 7-7.1
	// - Safari 6-7
	if (typeof BrowserMutationObserver === "function") {
	    requestFlush = makeRequestCallFromMutationObserver(flush);

	// MessageChannels are desirable because they give direct access to the HTML
	// task queue, are implemented in Internet Explorer 10, Safari 5.0-1, and Opera
	// 11-12, and in web workers in many engines.
	// Although message channels yield to any queued rendering and IO tasks, they
	// would be better than imposing the 4ms delay of timers.
	// However, they do not work reliably in Internet Explorer or Safari.

	// Internet Explorer 10 is the only browser that has setImmediate but does
	// not have MutationObservers.
	// Although setImmediate yields to the browser's renderer, it would be
	// preferrable to falling back to setTimeout since it does not have
	// the minimum 4ms penalty.
	// Unfortunately there appears to be a bug in Internet Explorer 10 Mobile (and
	// Desktop to a lesser extent) that renders both setImmediate and
	// MessageChannel useless for the purposes of ASAP.
	// https://github.com/kriskowal/q/issues/396

	// Timers are implemented universally.
	// We fall back to timers in workers in most engines, and in foreground
	// contexts in the following browsers.
	// However, note that even this simple case requires nuances to operate in a
	// broad spectrum of browsers.
	//
	// - Firefox 3-13
	// - Internet Explorer 6-9
	// - iPad Safari 4.3
	// - Lynx 2.8.7
	} else {
	    requestFlush = makeRequestCallFromTimer(flush);
	}

	// `requestFlush` requests that the high priority event queue be flushed as
	// soon as possible.
	// This is useful to prevent an error thrown in a task from stalling the event
	// queue if the exception handled by Node.js’s
	// `process.on("uncaughtException")` or by a domain.
	rawAsap.requestFlush = requestFlush;

	// To request a high priority event, we induce a mutation observer by toggling
	// the text of a text node between "1" and "-1".
	function makeRequestCallFromMutationObserver(callback) {
	    var toggle = 1;
	    var observer = new BrowserMutationObserver(callback);
	    var node = document.createTextNode("");
	    observer.observe(node, {characterData: true});
	    return function requestCall() {
	        toggle = -toggle;
	        node.data = toggle;
	    };
	}

	// The message channel technique was discovered by Malte Ubl and was the
	// original foundation for this library.
	// http://www.nonblocking.io/2011/06/windownexttick.html

	// Safari 6.0.5 (at least) intermittently fails to create message ports on a
	// page's first load. Thankfully, this version of Safari supports
	// MutationObservers, so we don't need to fall back in that case.

	// function makeRequestCallFromMessageChannel(callback) {
	//     var channel = new MessageChannel();
	//     channel.port1.onmessage = callback;
	//     return function requestCall() {
	//         channel.port2.postMessage(0);
	//     };
	// }

	// For reasons explained above, we are also unable to use `setImmediate`
	// under any circumstances.
	// Even if we were, there is another bug in Internet Explorer 10.
	// It is not sufficient to assign `setImmediate` to `requestFlush` because
	// `setImmediate` must be called *by name* and therefore must be wrapped in a
	// closure.
	// Never forget.

	// function makeRequestCallFromSetImmediate(callback) {
	//     return function requestCall() {
	//         setImmediate(callback);
	//     };
	// }

	// Safari 6.0 has a problem where timers will get lost while the user is
	// scrolling. This problem does not impact ASAP because Safari 6.0 supports
	// mutation observers, so that implementation is used instead.
	// However, if we ever elect to use timers in Safari, the prevalent work-around
	// is to add a scroll event listener that calls for a flush.

	// `setTimeout` does not call the passed callback if the delay is less than
	// approximately 7 in web workers in Firefox 8 through 18, and sometimes not
	// even then.

	function makeRequestCallFromTimer(callback) {
	    return function requestCall() {
	        // We dispatch a timeout with a specified delay of 0 for engines that
	        // can reliably accommodate that request. This will usually be snapped
	        // to a 4 milisecond delay, but once we're flushing, there's no delay
	        // between events.
	        var timeoutHandle = setTimeout(handleTimer, 0);
	        // However, since this timer gets frequently dropped in Firefox
	        // workers, we enlist an interval handle that will try to fire
	        // an event 20 times per second until it succeeds.
	        var intervalHandle = setInterval(handleTimer, 50);

	        function handleTimer() {
	            // Whichever timer succeeds will cancel both timers and
	            // execute the callback.
	            clearTimeout(timeoutHandle);
	            clearInterval(intervalHandle);
	            callback();
	        }
	    };
	}

	// This is for `asap.js` only.
	// Its name will be periodically randomized to break any code that depends on
	// its existence.
	rawAsap.makeRequestCallFromTimer = makeRequestCallFromTimer;

	// ASAP was originally a nextTick shim included in Q. This was factored out
	// into this ASAP package. It was later adapted to RSVP which made further
	// amendments. These decisions, particularly to marginalize MessageChannel and
	// to capture the MutationObserver implementation in a closure, were integrated
	// back into ASAP proper.
	// https://github.com/tildeio/rsvp.js/blob/cddf7232546a9cf858524b75cde6f9edf72620a7/lib/rsvp/asap.js
	return browserRaw;
}

var core;
var hasRequiredCore;

function requireCore () {
	if (hasRequiredCore) return core;
	hasRequiredCore = 1;

	var asap = requireBrowserRaw();

	function noop() {}

	// States:
	//
	// 0 - pending
	// 1 - fulfilled with _value
	// 2 - rejected with _value
	// 3 - adopted the state of another promise, _value
	//
	// once the state is no longer pending (0) it is immutable

	// All `_` prefixed properties will be reduced to `_{random number}`
	// at build time to obfuscate them and discourage their use.
	// We don't use symbols or Object.defineProperty to fully hide them
	// because the performance isn't good enough.


	// to avoid using try/catch inside critical functions, we
	// extract them to here.
	var LAST_ERROR = null;
	var IS_ERROR = {};
	function getThen(obj) {
	  try {
	    return obj.then;
	  } catch (ex) {
	    LAST_ERROR = ex;
	    return IS_ERROR;
	  }
	}

	function tryCallOne(fn, a) {
	  try {
	    return fn(a);
	  } catch (ex) {
	    LAST_ERROR = ex;
	    return IS_ERROR;
	  }
	}
	function tryCallTwo(fn, a, b) {
	  try {
	    fn(a, b);
	  } catch (ex) {
	    LAST_ERROR = ex;
	    return IS_ERROR;
	  }
	}

	core = Promise;

	function Promise(fn) {
	  if (typeof this !== 'object') {
	    throw new TypeError('Promises must be constructed via new');
	  }
	  if (typeof fn !== 'function') {
	    throw new TypeError('Promise constructor\'s argument is not a function');
	  }
	  this._40 = 0;
	  this._65 = 0;
	  this._55 = null;
	  this._72 = null;
	  if (fn === noop) return;
	  doResolve(fn, this);
	}
	Promise._37 = null;
	Promise._87 = null;
	Promise._61 = noop;

	Promise.prototype.then = function(onFulfilled, onRejected) {
	  if (this.constructor !== Promise) {
	    return safeThen(this, onFulfilled, onRejected);
	  }
	  var res = new Promise(noop);
	  handle(this, new Handler(onFulfilled, onRejected, res));
	  return res;
	};

	function safeThen(self, onFulfilled, onRejected) {
	  return new self.constructor(function (resolve, reject) {
	    var res = new Promise(noop);
	    res.then(resolve, reject);
	    handle(self, new Handler(onFulfilled, onRejected, res));
	  });
	}
	function handle(self, deferred) {
	  while (self._65 === 3) {
	    self = self._55;
	  }
	  if (Promise._37) {
	    Promise._37(self);
	  }
	  if (self._65 === 0) {
	    if (self._40 === 0) {
	      self._40 = 1;
	      self._72 = deferred;
	      return;
	    }
	    if (self._40 === 1) {
	      self._40 = 2;
	      self._72 = [self._72, deferred];
	      return;
	    }
	    self._72.push(deferred);
	    return;
	  }
	  handleResolved(self, deferred);
	}

	function handleResolved(self, deferred) {
	  asap(function() {
	    var cb = self._65 === 1 ? deferred.onFulfilled : deferred.onRejected;
	    if (cb === null) {
	      if (self._65 === 1) {
	        resolve(deferred.promise, self._55);
	      } else {
	        reject(deferred.promise, self._55);
	      }
	      return;
	    }
	    var ret = tryCallOne(cb, self._55);
	    if (ret === IS_ERROR) {
	      reject(deferred.promise, LAST_ERROR);
	    } else {
	      resolve(deferred.promise, ret);
	    }
	  });
	}
	function resolve(self, newValue) {
	  // Promise Resolution Procedure: https://github.com/promises-aplus/promises-spec#the-promise-resolution-procedure
	  if (newValue === self) {
	    return reject(
	      self,
	      new TypeError('A promise cannot be resolved with itself.')
	    );
	  }
	  if (
	    newValue &&
	    (typeof newValue === 'object' || typeof newValue === 'function')
	  ) {
	    var then = getThen(newValue);
	    if (then === IS_ERROR) {
	      return reject(self, LAST_ERROR);
	    }
	    if (
	      then === self.then &&
	      newValue instanceof Promise
	    ) {
	      self._65 = 3;
	      self._55 = newValue;
	      finale(self);
	      return;
	    } else if (typeof then === 'function') {
	      doResolve(then.bind(newValue), self);
	      return;
	    }
	  }
	  self._65 = 1;
	  self._55 = newValue;
	  finale(self);
	}

	function reject(self, newValue) {
	  self._65 = 2;
	  self._55 = newValue;
	  if (Promise._87) {
	    Promise._87(self, newValue);
	  }
	  finale(self);
	}
	function finale(self) {
	  if (self._40 === 1) {
	    handle(self, self._72);
	    self._72 = null;
	  }
	  if (self._40 === 2) {
	    for (var i = 0; i < self._72.length; i++) {
	      handle(self, self._72[i]);
	    }
	    self._72 = null;
	  }
	}

	function Handler(onFulfilled, onRejected, promise){
	  this.onFulfilled = typeof onFulfilled === 'function' ? onFulfilled : null;
	  this.onRejected = typeof onRejected === 'function' ? onRejected : null;
	  this.promise = promise;
	}

	/**
	 * Take a potentially misbehaving resolver function and make sure
	 * onFulfilled and onRejected are only called once.
	 *
	 * Makes no guarantees about asynchrony.
	 */
	function doResolve(fn, promise) {
	  var done = false;
	  var res = tryCallTwo(fn, function (value) {
	    if (done) return;
	    done = true;
	    resolve(promise, value);
	  }, function (reason) {
	    if (done) return;
	    done = true;
	    reject(promise, reason);
	  });
	  if (!done && res === IS_ERROR) {
	    done = true;
	    reject(promise, LAST_ERROR);
	  }
	}
	return core;
}

var done;
var hasRequiredDone;

function requireDone () {
	if (hasRequiredDone) return done;
	hasRequiredDone = 1;

	var Promise = requireCore();

	done = Promise;
	Promise.prototype.done = function (onFulfilled, onRejected) {
	  var self = arguments.length ? this.then.apply(this, arguments) : this;
	  self.then(null, function (err) {
	    setTimeout(function () {
	      throw err;
	    }, 0);
	  });
	};
	return done;
}

var _finally;
var hasRequired_finally;

function require_finally () {
	if (hasRequired_finally) return _finally;
	hasRequired_finally = 1;

	var Promise = requireCore();

	_finally = Promise;
	Promise.prototype['finally'] = function (f) {
	  return this.then(function (value) {
	    return Promise.resolve(f()).then(function () {
	      return value;
	    });
	  }, function (err) {
	    return Promise.resolve(f()).then(function () {
	      throw err;
	    });
	  });
	};
	return _finally;
}

var es6Extensions;
var hasRequiredEs6Extensions;

function requireEs6Extensions () {
	if (hasRequiredEs6Extensions) return es6Extensions;
	hasRequiredEs6Extensions = 1;

	//This file contains the ES6 extensions to the core Promises/A+ API

	var Promise = requireCore();

	es6Extensions = Promise;

	/* Static Functions */

	var TRUE = valuePromise(true);
	var FALSE = valuePromise(false);
	var NULL = valuePromise(null);
	var UNDEFINED = valuePromise(undefined);
	var ZERO = valuePromise(0);
	var EMPTYSTRING = valuePromise('');

	function valuePromise(value) {
	  var p = new Promise(Promise._61);
	  p._65 = 1;
	  p._55 = value;
	  return p;
	}
	Promise.resolve = function (value) {
	  if (value instanceof Promise) return value;

	  if (value === null) return NULL;
	  if (value === undefined) return UNDEFINED;
	  if (value === true) return TRUE;
	  if (value === false) return FALSE;
	  if (value === 0) return ZERO;
	  if (value === '') return EMPTYSTRING;

	  if (typeof value === 'object' || typeof value === 'function') {
	    try {
	      var then = value.then;
	      if (typeof then === 'function') {
	        return new Promise(then.bind(value));
	      }
	    } catch (ex) {
	      return new Promise(function (resolve, reject) {
	        reject(ex);
	      });
	    }
	  }
	  return valuePromise(value);
	};

	Promise.all = function (arr) {
	  var args = Array.prototype.slice.call(arr);

	  return new Promise(function (resolve, reject) {
	    if (args.length === 0) return resolve([]);
	    var remaining = args.length;
	    function res(i, val) {
	      if (val && (typeof val === 'object' || typeof val === 'function')) {
	        if (val instanceof Promise && val.then === Promise.prototype.then) {
	          while (val._65 === 3) {
	            val = val._55;
	          }
	          if (val._65 === 1) return res(i, val._55);
	          if (val._65 === 2) reject(val._55);
	          val.then(function (val) {
	            res(i, val);
	          }, reject);
	          return;
	        } else {
	          var then = val.then;
	          if (typeof then === 'function') {
	            var p = new Promise(then.bind(val));
	            p.then(function (val) {
	              res(i, val);
	            }, reject);
	            return;
	          }
	        }
	      }
	      args[i] = val;
	      if (--remaining === 0) {
	        resolve(args);
	      }
	    }
	    for (var i = 0; i < args.length; i++) {
	      res(i, args[i]);
	    }
	  });
	};

	Promise.reject = function (value) {
	  return new Promise(function (resolve, reject) {
	    reject(value);
	  });
	};

	Promise.race = function (values) {
	  return new Promise(function (resolve, reject) {
	    values.forEach(function(value){
	      Promise.resolve(value).then(resolve, reject);
	    });
	  });
	};

	/* Prototype Methods */

	Promise.prototype['catch'] = function (onRejected) {
	  return this.then(null, onRejected);
	};
	return es6Extensions;
}

var browserAsap;
var hasRequiredBrowserAsap;

function requireBrowserAsap () {
	if (hasRequiredBrowserAsap) return browserAsap;
	hasRequiredBrowserAsap = 1;

	// rawAsap provides everything we need except exception management.
	var rawAsap = requireBrowserRaw();
	// RawTasks are recycled to reduce GC churn.
	var freeTasks = [];
	// We queue errors to ensure they are thrown in right order (FIFO).
	// Array-as-queue is good enough here, since we are just dealing with exceptions.
	var pendingErrors = [];
	var requestErrorThrow = rawAsap.makeRequestCallFromTimer(throwFirstError);

	function throwFirstError() {
	    if (pendingErrors.length) {
	        throw pendingErrors.shift();
	    }
	}

	/**
	 * Calls a task as soon as possible after returning, in its own event, with priority
	 * over other events like animation, reflow, and repaint. An error thrown from an
	 * event will not interrupt, nor even substantially slow down the processing of
	 * other events, but will be rather postponed to a lower priority event.
	 * @param {{call}} task A callable object, typically a function that takes no
	 * arguments.
	 */
	browserAsap = asap;
	function asap(task) {
	    var rawTask;
	    if (freeTasks.length) {
	        rawTask = freeTasks.pop();
	    } else {
	        rawTask = new RawTask();
	    }
	    rawTask.task = task;
	    rawAsap(rawTask);
	}

	// We wrap tasks with recyclable task objects.  A task object implements
	// `call`, just like a function.
	function RawTask() {
	    this.task = null;
	}

	// The sole purpose of wrapping the task is to catch the exception and recycle
	// the task object after its single use.
	RawTask.prototype.call = function () {
	    try {
	        this.task.call();
	    } catch (error) {
	        if (asap.onerror) {
	            // This hook exists purely for testing purposes.
	            // Its name will be periodically randomized to break any code that
	            // depends on its existence.
	            asap.onerror(error);
	        } else {
	            // In a web browser, exceptions are not fatal. However, to avoid
	            // slowing down the queue of pending tasks, we rethrow the error in a
	            // lower priority turn.
	            pendingErrors.push(error);
	            requestErrorThrow();
	        }
	    } finally {
	        this.task = null;
	        freeTasks[freeTasks.length] = this;
	    }
	};
	return browserAsap;
}

var nodeExtensions;
var hasRequiredNodeExtensions;

function requireNodeExtensions () {
	if (hasRequiredNodeExtensions) return nodeExtensions;
	hasRequiredNodeExtensions = 1;

	// This file contains then/promise specific extensions that are only useful
	// for node.js interop

	var Promise = requireCore();
	var asap = requireBrowserAsap();

	nodeExtensions = Promise;

	/* Static Functions */

	Promise.denodeify = function (fn, argumentCount) {
	  if (
	    typeof argumentCount === 'number' && argumentCount !== Infinity
	  ) {
	    return denodeifyWithCount(fn, argumentCount);
	  } else {
	    return denodeifyWithoutCount(fn);
	  }
	};

	var callbackFn = (
	  'function (err, res) {' +
	  'if (err) { rj(err); } else { rs(res); }' +
	  '}'
	);
	function denodeifyWithCount(fn, argumentCount) {
	  var args = [];
	  for (var i = 0; i < argumentCount; i++) {
	    args.push('a' + i);
	  }
	  var body = [
	    'return function (' + args.join(',') + ') {',
	    'var self = this;',
	    'return new Promise(function (rs, rj) {',
	    'var res = fn.call(',
	    ['self'].concat(args).concat([callbackFn]).join(','),
	    ');',
	    'if (res &&',
	    '(typeof res === "object" || typeof res === "function") &&',
	    'typeof res.then === "function"',
	    ') {rs(res);}',
	    '});',
	    '};'
	  ].join('');
	  return Function(['Promise', 'fn'], body)(Promise, fn);
	}
	function denodeifyWithoutCount(fn) {
	  var fnLength = Math.max(fn.length - 1, 3);
	  var args = [];
	  for (var i = 0; i < fnLength; i++) {
	    args.push('a' + i);
	  }
	  var body = [
	    'return function (' + args.join(',') + ') {',
	    'var self = this;',
	    'var args;',
	    'var argLength = arguments.length;',
	    'if (arguments.length > ' + fnLength + ') {',
	    'args = new Array(arguments.length + 1);',
	    'for (var i = 0; i < arguments.length; i++) {',
	    'args[i] = arguments[i];',
	    '}',
	    '}',
	    'return new Promise(function (rs, rj) {',
	    'var cb = ' + callbackFn + ';',
	    'var res;',
	    'switch (argLength) {',
	    args.concat(['extra']).map(function (_, index) {
	      return (
	        'case ' + (index) + ':' +
	        'res = fn.call(' + ['self'].concat(args.slice(0, index)).concat('cb').join(',') + ');' +
	        'break;'
	      );
	    }).join(''),
	    'default:',
	    'args[argLength] = cb;',
	    'res = fn.apply(self, args);',
	    '}',
	    
	    'if (res &&',
	    '(typeof res === "object" || typeof res === "function") &&',
	    'typeof res.then === "function"',
	    ') {rs(res);}',
	    '});',
	    '};'
	  ].join('');

	  return Function(
	    ['Promise', 'fn'],
	    body
	  )(Promise, fn);
	}

	Promise.nodeify = function (fn) {
	  return function () {
	    var args = Array.prototype.slice.call(arguments);
	    var callback =
	      typeof args[args.length - 1] === 'function' ? args.pop() : null;
	    var ctx = this;
	    try {
	      return fn.apply(this, arguments).nodeify(callback, ctx);
	    } catch (ex) {
	      if (callback === null || typeof callback == 'undefined') {
	        return new Promise(function (resolve, reject) {
	          reject(ex);
	        });
	      } else {
	        asap(function () {
	          callback.call(ctx, ex);
	        });
	      }
	    }
	  }
	};

	Promise.prototype.nodeify = function (callback, ctx) {
	  if (typeof callback != 'function') return this;

	  this.then(function (value) {
	    asap(function () {
	      callback.call(ctx, null, value);
	    });
	  }, function (err) {
	    asap(function () {
	      callback.call(ctx, err);
	    });
	  });
	};
	return nodeExtensions;
}

var synchronous;
var hasRequiredSynchronous;

function requireSynchronous () {
	if (hasRequiredSynchronous) return synchronous;
	hasRequiredSynchronous = 1;

	var Promise = requireCore();

	synchronous = Promise;
	Promise.enableSynchronous = function () {
	  Promise.prototype.isPending = function() {
	    return this.getState() == 0;
	  };

	  Promise.prototype.isFulfilled = function() {
	    return this.getState() == 1;
	  };

	  Promise.prototype.isRejected = function() {
	    return this.getState() == 2;
	  };

	  Promise.prototype.getValue = function () {
	    if (this._65 === 3) {
	      return this._55.getValue();
	    }

	    if (!this.isFulfilled()) {
	      throw new Error('Cannot get a value of an unfulfilled promise.');
	    }

	    return this._55;
	  };

	  Promise.prototype.getReason = function () {
	    if (this._65 === 3) {
	      return this._55.getReason();
	    }

	    if (!this.isRejected()) {
	      throw new Error('Cannot get a rejection reason of a non-rejected promise.');
	    }

	    return this._55;
	  };

	  Promise.prototype.getState = function () {
	    if (this._65 === 3) {
	      return this._55.getState();
	    }
	    if (this._65 === -1 || this._65 === -2) {
	      return 0;
	    }

	    return this._65;
	  };
	};

	Promise.disableSynchronous = function() {
	  Promise.prototype.isPending = undefined;
	  Promise.prototype.isFulfilled = undefined;
	  Promise.prototype.isRejected = undefined;
	  Promise.prototype.getValue = undefined;
	  Promise.prototype.getReason = undefined;
	  Promise.prototype.getState = undefined;
	};
	return synchronous;
}

var lib$1;
var hasRequiredLib$1;

function requireLib$1 () {
	if (hasRequiredLib$1) return lib$1;
	hasRequiredLib$1 = 1;

	lib$1 = requireCore();
	requireDone();
	require_finally();
	requireEs6Extensions();
	requireNodeExtensions();
	requireSynchronous();
	return lib$1;
}

var promise;
var hasRequiredPromise;

function requirePromise () {
	if (hasRequiredPromise) return promise;
	hasRequiredPromise = 1;

	promise = requireLib$1();
	return promise;
}

var _Promise;
var hasRequired_Promise;

function require_Promise () {
	if (hasRequired_Promise) return _Promise;
	hasRequired_Promise = 1;

	/**
	 * Copyright (c) 2013-present, Facebook, Inc.
	 *
	 * This source code is licensed under the MIT license found in the
	 * LICENSE file in the root directory of this source tree.
	 *
	 */
	_Promise = requirePromise();
	return _Promise;
}

var resolveImmediate_1;
var hasRequiredResolveImmediate;

function requireResolveImmediate () {
	if (hasRequiredResolveImmediate) return resolveImmediate_1;
	hasRequiredResolveImmediate = 1;

	var Promise = require_Promise();

	/**
	 * Copyright (c) 2013-present, Facebook, Inc.
	 *
	 * This source code is licensed under the MIT license found in the
	 * LICENSE file in the root directory of this source tree.
	 *
	 * 
	 */
	var resolvedPromise = Promise.resolve();
	/**
	 * An alternative to setImmediate based on Promise.
	 */

	function resolveImmediate(callback) {
	  resolvedPromise.then(callback)["catch"](throwNext);
	}

	function throwNext(error) {
	  setTimeout(function () {
	    throw error;
	  }, 0);
	}

	resolveImmediate_1 = resolveImmediate;
	return resolveImmediate_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayModernStore_1;
var hasRequiredRelayModernStore;

function requireRelayModernStore () {
	if (hasRequiredRelayModernStore) return RelayModernStore_1;
	hasRequiredRelayModernStore = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var DataChecker = requireDataChecker();

	var RelayModernRecord = requireRelayModernRecord();

	var RelayProfiler = requireRelayProfiler();

	var RelayReader = requireRelayReader();

	var RelayReferenceMarker = requireRelayReferenceMarker();

	var deepFreeze = requireDeepFreeze();

	var defaultGetDataID = requireDefaultGetDataID();

	var hasOverlappingIDs = requireHasOverlappingIDs();

	var recycleNodesInto = requireRecycleNodesInto();

	var resolveImmediate = requireResolveImmediate();

	var _require = requireRelayStoreUtils(),
	    UNPUBLISH_RECORD_SENTINEL = _require.UNPUBLISH_RECORD_SENTINEL;

	/**
	 * @public
	 *
	 * An implementation of the `Store` interface defined in `RelayStoreTypes`.
	 *
	 * Note that a Store takes ownership of all records provided to it: other
	 * objects may continue to hold a reference to such records but may not mutate
	 * them. The static Relay core is architected to avoid mutating records that may have been
	 * passed to a store: operations that mutate records will either create fresh
	 * records or clone existing records and modify the clones. Record immutability
	 * is also enforced in development mode by freezing all records passed to a store.
	 */
	var RelayModernStore =
	/*#__PURE__*/
	function () {
	  function RelayModernStore(source) {
	    var _UNSTABLE_DO_NOT_USE_;

	    var gcScheduler = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : resolveImmediate;
	    var operationLoader = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : null;
	    var UNSTABLE_DO_NOT_USE_getDataID = arguments.length > 3 ? arguments[3] : undefined;

	    // Prevent mutation of a record from outside the store.
	    if (process.env.NODE_ENV !== "production") {
	      var storeIDs = source.getRecordIDs();

	      for (var ii = 0; ii < storeIDs.length; ii++) {
	        var record = source.get(storeIDs[ii]);

	        if (record) {
	          RelayModernRecord.freeze(record);
	        }
	      }
	    }

	    this._gcScheduler = gcScheduler;
	    this._hasScheduledGC = false;
	    this._index = 0;
	    this._operationLoader = operationLoader;
	    this._recordSource = source;
	    this._roots = new Map();
	    this._subscriptions = new Set();
	    this._updatedRecordIDs = {};
	    this._gcHoldCounter = 0;
	    this._shouldScheduleGC = false;
	    this._getDataID = (_UNSTABLE_DO_NOT_USE_ = UNSTABLE_DO_NOT_USE_getDataID) !== null && _UNSTABLE_DO_NOT_USE_ !== void 0 ? _UNSTABLE_DO_NOT_USE_ : defaultGetDataID;
	  }

	  var _proto = RelayModernStore.prototype;

	  _proto.getSource = function getSource() {
	    return this._recordSource;
	  };

	  _proto.check = function check(selector) {
	    return DataChecker.check(this._recordSource, this._recordSource, selector, [], this._operationLoader, this._getDataID);
	  };

	  _proto.retain = function retain(selector) {
	    var _this = this;

	    var index = this._index++;

	    var dispose = function dispose() {
	      _this._roots["delete"](index);

	      _this._scheduleGC();
	    };

	    this._roots.set(index, selector);

	    return {
	      dispose: dispose
	    };
	  };

	  _proto.lookup = function lookup(selector, owner) {
	    var snapshot = RelayReader.read(this._recordSource, selector, owner);

	    if (process.env.NODE_ENV !== "production") {
	      deepFreeze(snapshot);
	    }

	    return snapshot;
	  } // This method will return a list of updated owners form the subscriptions
	  ;

	  _proto.notify = function notify() {
	    var _this2 = this;

	    var updatedOwners = [];

	    this._subscriptions.forEach(function (subscription) {
	      var owner = _this2._updateSubscription(subscription);

	      if (owner != null) {
	        updatedOwners.push(owner);
	      }
	    });

	    this._updatedRecordIDs = {};
	    return updatedOwners;
	  };

	  _proto.publish = function publish(source) {
	    updateTargetFromSource(this._recordSource, source, this._updatedRecordIDs);
	  };

	  _proto.subscribe = function subscribe(snapshot, callback) {
	    var _this3 = this;

	    var subscription = {
	      callback: callback,
	      snapshot: snapshot
	    };

	    var dispose = function dispose() {
	      _this3._subscriptions["delete"](subscription);
	    };

	    this._subscriptions.add(subscription);

	    return {
	      dispose: dispose
	    };
	  };

	  _proto.holdGC = function holdGC() {
	    var _this4 = this;

	    this._gcHoldCounter++;

	    var dispose = function dispose() {
	      if (_this4._gcHoldCounter > 0) {
	        _this4._gcHoldCounter--;

	        if (_this4._gcHoldCounter === 0 && _this4._shouldScheduleGC) {
	          _this4._scheduleGC();

	          _this4._shouldScheduleGC = false;
	        }
	      }
	    };

	    return {
	      dispose: dispose
	    };
	  };

	  _proto.toJSON = function toJSON() {
	    return 'RelayModernStore()';
	  } // Internal API
	  ;

	  _proto.__getUpdatedRecordIDs = function __getUpdatedRecordIDs() {
	    return this._updatedRecordIDs;
	  } // We are returning an instance of OperationDescriptor here if the snapshot
	  // were updated. We will use this information in the RelayOperationTracker
	  // in order to track which owner was affected by which operation.
	  ;

	  _proto._updateSubscription = function _updateSubscription(subscription) {
	    var callback = subscription.callback,
	        snapshot = subscription.snapshot;

	    if (!hasOverlappingIDs(snapshot, this._updatedRecordIDs)) {
	      return;
	    }

	    var nextSnapshot = RelayReader.read(this._recordSource, snapshot, snapshot.owner);
	    var nextData = recycleNodesInto(snapshot.data, nextSnapshot.data);
	    nextSnapshot = (0, _objectSpread2["default"])({}, nextSnapshot, {
	      data: nextData
	    });

	    if (process.env.NODE_ENV !== "production") {
	      deepFreeze(nextSnapshot);
	    }

	    subscription.snapshot = nextSnapshot;

	    if (nextSnapshot.data !== snapshot.data) {
	      callback(nextSnapshot);
	      return snapshot.owner;
	    }
	  };

	  _proto._scheduleGC = function _scheduleGC() {
	    var _this5 = this;

	    if (this._gcHoldCounter > 0) {
	      this._shouldScheduleGC = true;
	      return;
	    }

	    if (this._hasScheduledGC) {
	      return;
	    }

	    this._hasScheduledGC = true;

	    this._gcScheduler(function () {
	      _this5.__gc();

	      _this5._hasScheduledGC = false;
	    });
	  };

	  _proto.__gc = function __gc() {
	    var _this6 = this;

	    var references = new Set(); // Mark all records that are traversable from a root

	    this._roots.forEach(function (selector) {
	      RelayReferenceMarker.mark(_this6._recordSource, selector, references, _this6._operationLoader);
	    }); // Short-circuit if *nothing* is referenced


	    if (!references.size) {
	      this._recordSource.clear();

	      return;
	    } // Evict any unreferenced nodes


	    var storeIDs = this._recordSource.getRecordIDs();

	    for (var ii = 0; ii < storeIDs.length; ii++) {
	      var dataID = storeIDs[ii];

	      if (!references.has(dataID)) {
	        this._recordSource.remove(dataID);
	      }
	    }
	  };

	  return RelayModernStore;
	}();
	/**
	 * Updates the target with information from source, also updating a mapping of
	 * which records in the target were changed as a result.
	 */


	function updateTargetFromSource(target, source, updatedRecordIDs) {
	  var dataIDs = source.getRecordIDs();

	  for (var ii = 0; ii < dataIDs.length; ii++) {
	    var dataID = dataIDs[ii];
	    var sourceRecord = source.get(dataID);
	    var targetRecord = target.get(dataID); // Prevent mutation of a record from outside the store.

	    if (process.env.NODE_ENV !== "production") {
	      if (sourceRecord) {
	        RelayModernRecord.freeze(sourceRecord);
	      }
	    }

	    if (sourceRecord === UNPUBLISH_RECORD_SENTINEL) {
	      // Unpublish a record
	      target.remove(dataID);
	      updatedRecordIDs[dataID] = true;
	    } else if (sourceRecord && targetRecord) {
	      var nextRecord = RelayModernRecord.update(targetRecord, sourceRecord);

	      if (nextRecord !== targetRecord) {
	        // Prevent mutation of a record from outside the store.
	        if (process.env.NODE_ENV !== "production") {
	          RelayModernRecord.freeze(nextRecord);
	        }

	        updatedRecordIDs[dataID] = true;
	        target.set(dataID, nextRecord);
	      }
	    } else if (sourceRecord === null) {
	      target["delete"](dataID);

	      if (targetRecord !== null) {
	        updatedRecordIDs[dataID] = true;
	      }
	    } else if (sourceRecord) {
	      target.set(dataID, sourceRecord);
	      updatedRecordIDs[dataID] = true;
	    } // don't add explicit undefined

	  }
	}

	RelayProfiler.instrumentMethods(RelayModernStore.prototype, {
	  lookup: 'RelayModernStore.prototype.lookup',
	  notify: 'RelayModernStore.prototype.notify',
	  publish: 'RelayModernStore.prototype.publish',
	  __gc: 'RelayModernStore.prototype.__gc'
	});
	RelayModernStore_1 = RelayModernStore;
	return RelayModernStore_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var ConvertToExecuteFunction;
var hasRequiredConvertToExecuteFunction;

function requireConvertToExecuteFunction () {
	if (hasRequiredConvertToExecuteFunction) return ConvertToExecuteFunction;
	hasRequiredConvertToExecuteFunction = 1;

	var RelayObservable = requireRelayObservable();

	/**
	 * Converts a FetchFunction into an ExecuteFunction for use by RelayNetwork.
	 */
	function convertFetch(fn) {
	  return function fetch(request, variables, cacheConfig, uploadables) {
	    var result = fn(request, variables, cacheConfig, uploadables); // Note: We allow FetchFunction to directly return Error to indicate
	    // a failure to fetch. To avoid handling this special case throughout the
	    // Relay codebase, it is explicitly handled here.

	    if (result instanceof Error) {
	      return RelayObservable.create(function (sink) {
	        return sink.error(result);
	      });
	    }

	    return RelayObservable.from(result);
	  };
	}
	/**
	 * Converts a SubscribeFunction into an ExecuteFunction for use by RelayNetwork.
	 */


	function convertSubscribe(fn) {
	  return function subscribe(operation, variables, cacheConfig) {
	    return RelayObservable.fromLegacy(function (observer) {
	      return fn(operation, variables, cacheConfig, observer);
	    });
	  };
	}

	ConvertToExecuteFunction = {
	  convertFetch: convertFetch,
	  convertSubscribe: convertSubscribe
	};
	return ConvertToExecuteFunction;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayNetwork;
var hasRequiredRelayNetwork;

function requireRelayNetwork () {
	if (hasRequiredRelayNetwork) return RelayNetwork;
	hasRequiredRelayNetwork = 1;

	requireRelayObservable();

	var invariant = requireInvariant();

	var _require = requireConvertToExecuteFunction(),
	    convertFetch = _require.convertFetch,
	    convertSubscribe = _require.convertSubscribe;

	/**
	 * Creates an implementation of the `Network` interface defined in
	 * `RelayNetworkTypes` given `fetch` and `subscribe` functions.
	 */
	function create(fetchFn, subscribeFn) {
	  // Convert to functions that returns RelayObservable.
	  var observeFetch = convertFetch(fetchFn);
	  var observeSubscribe = subscribeFn ? convertSubscribe(subscribeFn) : undefined;

	  function execute(request, variables, cacheConfig, uploadables) {
	    if (request.operationKind === 'subscription') {
	      !observeSubscribe ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayNetwork: This network layer does not support Subscriptions. ' + 'To use Subscriptions, provide a custom network layer.') : invariant(false) : void 0;
	      !!uploadables ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayNetwork: Cannot provide uploadables while subscribing.') : invariant(false) : void 0;
	      return observeSubscribe(request, variables, cacheConfig);
	    }

	    var pollInterval = cacheConfig.poll;

	    if (pollInterval != null) {
	      !!uploadables ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayNetwork: Cannot provide uploadables while polling.') : invariant(false) : void 0;
	      return observeFetch(request, variables, {
	        force: true
	      }).poll(pollInterval);
	    }

	    return observeFetch(request, variables, cacheConfig, uploadables);
	  }

	  return {
	    execute: execute
	  };
	}

	RelayNetwork = {
	  create: create
	};
	return RelayNetwork;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayNetworkLoggerTransaction_1;
var hasRequiredRelayNetworkLoggerTransaction;

function requireRelayNetworkLoggerTransaction () {
	if (hasRequiredRelayNetworkLoggerTransaction) return RelayNetworkLoggerTransaction_1;
	hasRequiredRelayNetworkLoggerTransaction = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _defineProperty2 = _interopRequireDefault(requireDefineProperty());

	var _toConsumableArray2 = _interopRequireDefault(requireToConsumableArray());

	var invariant = requireInvariant();

	var queryID = 1;

	/**
	 * A network logger transaction is an object that you can construct, pass around
	 * and add logs to, ultimately calling its commit method when you're done.
	 * Different transactions can have different commit logic. One might use
	 * `console.log`. Another might ping a logging endpoint. Another might add some
	 * autogenerated logs before doing either of the foregoing.
	 */
	var RelayNetworkLoggerTransaction =
	/*#__PURE__*/
	function () {
	  function RelayNetworkLoggerTransaction(_ref) {
	    var request = _ref.request,
	        variables = _ref.variables,
	        cacheConfig = _ref.cacheConfig,
	        uploadables = _ref.uploadables;
	    (0, _defineProperty2["default"])(this, "_hasCommittedLogs", false);
	    (0, _defineProperty2["default"])(this, "_logs", []);
	    this._cacheConfig = cacheConfig;
	    this._id = queryID++;
	    this._request = request;
	    this._uploadables = uploadables;
	    this._variables = variables;
	  }

	  var _proto = RelayNetworkLoggerTransaction.prototype;

	  _proto.addLog = function addLog(label) {
	    for (var _len = arguments.length, values = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
	      values[_key - 1] = arguments[_key];
	    }

	    this._logs.push({
	      label: label,
	      values: values
	    });
	  };

	  _proto.clearLogs = function clearLogs() {
	    this._logs = [];
	  };

	  _proto.printLogs = function printLogs(error, payload, status) {
	    /* eslint-disable no-console */
	    var transactionId = this.getIdentifier();
	    console.groupCollapsed && console.groupCollapsed("%c".concat(transactionId), error ? 'color:red' : '');
	    console.timeEnd && console.timeEnd(transactionId);
	    this.getLogsToPrint(error, payload, status).forEach(function (_ref2) {
	      var _console;

	      var label = _ref2.label,
	          values = _ref2.values;

	      (_console = console).log.apply(_console, ["".concat(label, ":")].concat((0, _toConsumableArray2["default"])(values)));
	    });
	    console.groupEnd && console.groupEnd();
	    /* eslint-enable no-console */
	  };

	  _proto.commitLogs = function commitLogs(error, payload, status) {
	    !(this._hasCommittedLogs === false) ? process.env.NODE_ENV !== "production" ? invariant(false, "The logs for transaction #".concat(this._id, " have already been committed.")) : invariant(false) : void 0;
	    this.printLogs(error, payload, status);
	    this.markCommitted();
	  };

	  _proto.markCommitted = function markCommitted() {
	    this._hasCommittedLogs = true;
	  };

	  _proto.flushLogs = function flushLogs(error, payload, status) {
	    !(this._hasCommittedLogs === false) ? process.env.NODE_ENV !== "production" ? invariant(false, "The logs for transaction #".concat(this._id, " have already been committed.")) : invariant(false) : void 0;
	    this.printLogs(error, payload, status);
	    this.clearLogs();
	  };

	  _proto.getCacheConfig = function getCacheConfig() {
	    return this._cacheConfig;
	  };

	  _proto.getIdentifier = function getIdentifier() {
	    return "[".concat(this._id, "] Relay Modern: ").concat(this._request.name);
	  };

	  _proto.getLogsToPrint = function getLogsToPrint(error, payload, status) {
	    return this._logs;
	  };

	  _proto.getRequest = function getRequest() {
	    return this._request;
	  };

	  _proto.getUploadables = function getUploadables() {
	    return this._uploadables;
	  };

	  _proto.getVariables = function getVariables() {
	    return this._variables;
	  };

	  return RelayNetworkLoggerTransaction;
	}();

	RelayNetworkLoggerTransaction_1 = RelayNetworkLoggerTransaction;
	return RelayNetworkLoggerTransaction_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayQueryResponseCache_1;
var hasRequiredRelayQueryResponseCache;

function requireRelayQueryResponseCache () {
	if (hasRequiredRelayQueryResponseCache) return RelayQueryResponseCache_1;
	hasRequiredRelayQueryResponseCache = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var invariant = requireInvariant();

	var stableCopy = requireStableCopy();

	/**
	 * A cache for storing query responses, featuring:
	 * - `get` with TTL
	 * - cache size limiting, with least-recently *updated* entries purged first
	 */
	var RelayQueryResponseCache =
	/*#__PURE__*/
	function () {
	  function RelayQueryResponseCache(_ref) {
	    var size = _ref.size,
	        ttl = _ref.ttl;
	    !(size > 0) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayQueryResponseCache: Expected the max cache size to be > 0, got ' + '`%s`.', size) : invariant(false) : void 0;
	    !(ttl > 0) ? process.env.NODE_ENV !== "production" ? invariant(false, 'RelayQueryResponseCache: Expected the max ttl to be > 0, got `%s`.', ttl) : invariant(false) : void 0;
	    this._responses = new Map();
	    this._size = size;
	    this._ttl = ttl;
	  }

	  var _proto = RelayQueryResponseCache.prototype;

	  _proto.clear = function clear() {
	    this._responses.clear();
	  };

	  _proto.get = function get(queryID, variables) {
	    var _this = this;

	    var cacheKey = getCacheKey(queryID, variables);

	    this._responses.forEach(function (response, key) {
	      if (!isCurrent(response.fetchTime, _this._ttl)) {
	        _this._responses["delete"](key);
	      }
	    });

	    var response = this._responses.get(cacheKey);

	    return response != null ? // $FlowFixMe
	    (0, _objectSpread2["default"])({}, response.payload, {
	      extensions: (0, _objectSpread2["default"])({}, response.payload.extensions, {
	        cacheTimestamp: response.fetchTime
	      })
	    }) : null;
	  };

	  _proto.set = function set(queryID, variables, payload) {
	    var fetchTime = Date.now();
	    var cacheKey = getCacheKey(queryID, variables);

	    this._responses["delete"](cacheKey); // deletion resets key ordering


	    this._responses.set(cacheKey, {
	      fetchTime: fetchTime,
	      payload: payload
	    }); // Purge least-recently updated key when max size reached


	    if (this._responses.size > this._size) {
	      var firstKey = this._responses.keys().next();

	      if (!firstKey.done) {
	        this._responses["delete"](firstKey.value);
	      }
	    }
	  };

	  return RelayQueryResponseCache;
	}();

	function getCacheKey(queryID, variables) {
	  return JSON.stringify(stableCopy({
	    queryID: queryID,
	    variables: variables
	  }));
	}
	/**
	 * Determine whether a response fetched at `fetchTime` is still valid given
	 * some `ttl`.
	 */


	function isCurrent(fetchTime, ttl) {
	  return fetchTime + ttl >= Date.now();
	}

	RelayQueryResponseCache_1 = RelayQueryResponseCache;
	return RelayQueryResponseCache_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var isRelayModernEnvironment_1;
var hasRequiredIsRelayModernEnvironment;

function requireIsRelayModernEnvironment () {
	if (hasRequiredIsRelayModernEnvironment) return isRelayModernEnvironment_1;
	hasRequiredIsRelayModernEnvironment = 1;
	/**
	 * Determine if a given value is an object that implements the `Environment`
	 * interface defined in `RelayStoreTypes`.
	 *
	 * Use a sigil for detection to avoid a realm-specific instanceof check, and to
	 * aid in module tree-shaking to avoid requiring all of RelayRuntime just to
	 * detect its environment.
	 */

	function isRelayModernEnvironment(environment) {
	  return Boolean(environment && environment['@@RelayModernEnvironment']);
	}

	isRelayModernEnvironment_1 = isRelayModernEnvironment;
	return isRelayModernEnvironment_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var applyRelayModernOptimisticMutation_1;
var hasRequiredApplyRelayModernOptimisticMutation;

function requireApplyRelayModernOptimisticMutation () {
	if (hasRequiredApplyRelayModernOptimisticMutation) return applyRelayModernOptimisticMutation_1;
	hasRequiredApplyRelayModernOptimisticMutation = 1;

	var RelayDeclarativeMutationConfig = requireRelayDeclarativeMutationConfig();

	var invariant = requireInvariant();

	var isRelayModernEnvironment = requireIsRelayModernEnvironment();

	/**
	 * Higher-level helper function to execute a mutation against a specific
	 * environment.
	 */
	function applyRelayModernOptimisticMutation(environment, config) {
	  !isRelayModernEnvironment(environment) ? process.env.NODE_ENV !== "production" ? invariant(false, 'commitRelayModernMutation: expected `environment` to be an instance of ' + '`RelayModernEnvironment`.') : invariant(false) : void 0;
	  var _environment$unstable = environment.unstable_internal,
	      createOperationDescriptor = _environment$unstable.createOperationDescriptor,
	      getRequest = _environment$unstable.getRequest;
	  var mutation = getRequest(config.mutation);

	  if (mutation.params.operationKind !== 'mutation') {
	    throw new Error('commitRelayModernMutation: Expected mutation operation');
	  }

	  var optimisticUpdater = config.optimisticUpdater;
	  var configs = config.configs,
	      optimisticResponse = config.optimisticResponse,
	      variables = config.variables;
	  var operation = createOperationDescriptor(mutation, variables);

	  if (configs) {
	    var _RelayDeclarativeMuta = RelayDeclarativeMutationConfig.convert(configs, mutation, optimisticUpdater);

	    optimisticUpdater = _RelayDeclarativeMuta.optimisticUpdater;
	  }

	  return environment.applyUpdate({
	    operation: operation,
	    selectorStoreUpdater: optimisticUpdater,
	    response: optimisticResponse
	  });
	}

	applyRelayModernOptimisticMutation_1 = applyRelayModernOptimisticMutation;
	return applyRelayModernOptimisticMutation_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var commitLocalUpdate_1;
var hasRequiredCommitLocalUpdate;

function requireCommitLocalUpdate () {
	if (hasRequiredCommitLocalUpdate) return commitLocalUpdate_1;
	hasRequiredCommitLocalUpdate = 1;

	function commitLocalUpdate(environment, updater) {
	  environment.commitUpdate(updater);
	}

	commitLocalUpdate_1 = commitLocalUpdate;
	return commitLocalUpdate_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var validateMutation_1;
var hasRequiredValidateMutation;

function requireValidateMutation () {
	if (hasRequiredValidateMutation) return validateMutation_1;
	hasRequiredValidateMutation = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _objectSpread2 = _interopRequireDefault(requireObjectSpread());

	var warning = requireWarning();

	var validateMutation = function validateMutation() {};

	if (process.env.NODE_ENV !== "production") {
	  validateMutation = function validateMutation(optimisticResponse, mutation, variables) {
	    var operationName = mutation.operation.name;
	    var context = {
	      operationName: operationName,
	      path: 'ROOT',
	      visitedPaths: new Set(),
	      variables: variables || {}
	    };
	    validateSelections(optimisticResponse, mutation.operation.selections, context);
	    validateOptimisticResponse(optimisticResponse, context);
	  };

	  var validateSelections = function validateSelections(optimisticResponse, selections, context) {
	    selections.forEach(function (selection) {
	      return validateSelection(optimisticResponse, selection, context);
	    });
	  };

	  var validateSelection = function validateSelection(optimisticResponse, selection, context) {
	    switch (selection.kind) {
	      case 'Condition':
	        if (selection.passingValue === context.variables[selection.condition]) {
	          validateSelections(optimisticResponse, selection.selections, context);
	        }

	        return;

	      case 'ScalarField':
	      case 'LinkedField':
	        return validateField(optimisticResponse, selection, context);

	      case 'InlineFragment':
	        var type = selection.type;
	        selection.selections.forEach(function (subselection) {
	          if (optimisticResponse.__typename !== type) {
	            return;
	          }

	          validateSelection(optimisticResponse, subselection, context);
	        });
	        return;

	      case 'ClientExtension':
	      case 'ModuleImport':
	      case 'LinkedHandle':
	      case 'ScalarHandle':
	      case 'Defer':
	      case 'Stream':
	        {
	          // TODO(T35864292) - Add missing validations for these types
	          return;
	        }

	      default:
	        return;
	    }
	  };

	  var validateField = function validateField(optimisticResponse, field, context) {
	    var fieldName = field.alias || field.name;
	    var path = "".concat(context.path, ".").concat(fieldName);
	    context.visitedPaths.add(path);

	    switch (field.kind) {
	      case 'ScalarField':
	        if (optimisticResponse[fieldName] === undefined) {
	          process.env.NODE_ENV !== "production" ? warning(false, 'validateMutation: Expected `optimisticResponse` to match structure of server response for mutation `%s`, field %s is undefined', context.operationName, path) : void 0;
	        }

	        return;

	      case 'LinkedField':
	        var selections = field.selections;

	        if (optimisticResponse[fieldName] === null) {
	          return;
	        }

	        if (field.plural) {
	          if (Array.isArray(optimisticResponse[fieldName])) {
	            optimisticResponse[fieldName].forEach(function (r) {
	              return validateSelections(r, selections, (0, _objectSpread2["default"])({}, context, {
	                path: path
	              }));
	            });
	            return;
	          } else {
	            process.env.NODE_ENV !== "production" ? warning(false, 'validateMutation: Expected `optimisticResponse` to match structure of server response for mutation `%s`, field %s is not an array', context.operationName, path) : void 0;
	            return;
	          }
	        } else {
	          if (optimisticResponse[fieldName] instanceof Object) {
	            validateSelections(optimisticResponse[fieldName], selections, (0, _objectSpread2["default"])({}, context, {
	              path: path
	            }));
	            return;
	          } else {
	            process.env.NODE_ENV !== "production" ? warning(false, 'validateMutation: Expected `optimisticResponse` to match structure of server response for mutation `%s`, field %s is not an object', context.operationName, path) : void 0;
	            return;
	          }
	        }

	    }
	  };

	  var validateOptimisticResponse = function validateOptimisticResponse(optimisticResponse, context) {
	    if (Array.isArray(optimisticResponse)) {
	      optimisticResponse.forEach(function (r) {
	        return validateOptimisticResponse(r, context);
	      });
	      return;
	    }

	    Object.keys(optimisticResponse).forEach(function (key) {
	      var value = optimisticResponse[key];
	      var path = "".concat(context.path, ".").concat(key);

	      if (!context.visitedPaths.has(path)) {
	        process.env.NODE_ENV !== "production" ? warning(false, 'validateMutation: `optimisticResponse` for mutation `%s`, contains an unused field %s', context.operationName, path) : void 0;
	        return;
	      }

	      if (value instanceof Object) {
	        validateOptimisticResponse(value, (0, _objectSpread2["default"])({}, context, {
	          path: path
	        }));
	      }
	    });
	  };
	}

	validateMutation_1 = validateMutation;
	return validateMutation_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var commitRelayModernMutation_1;
var hasRequiredCommitRelayModernMutation;

function requireCommitRelayModernMutation () {
	if (hasRequiredCommitRelayModernMutation) return commitRelayModernMutation_1;
	hasRequiredCommitRelayModernMutation = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _toConsumableArray2 = _interopRequireDefault(requireToConsumableArray());

	var RelayDeclarativeMutationConfig = requireRelayDeclarativeMutationConfig();

	var invariant = requireInvariant();

	var isRelayModernEnvironment = requireIsRelayModernEnvironment();

	var validateMutation = requireValidateMutation();

	var warning = requireWarning();

	/**
	 * Higher-level helper function to execute a mutation against a specific
	 * environment.
	 */
	function commitRelayModernMutation(environment, config) {
	  !isRelayModernEnvironment(environment) ? process.env.NODE_ENV !== "production" ? invariant(false, 'commitRelayModernMutation: expected `environment` to be an instance of ' + '`RelayModernEnvironment`.') : invariant(false) : void 0;
	  var _environment$unstable = environment.unstable_internal,
	      createOperationDescriptor = _environment$unstable.createOperationDescriptor,
	      getRequest = _environment$unstable.getRequest;
	  var mutation = getRequest(config.mutation);

	  if (mutation.params.operationKind !== 'mutation') {
	    throw new Error('commitRelayModernMutation: Expected mutation operation');
	  }

	  if (mutation.kind !== 'Request') {
	    throw new Error('commitRelayModernMutation: Expected mutation to be of type request');
	  }

	  var optimisticResponse = config.optimisticResponse,
	      optimisticUpdater = config.optimisticUpdater,
	      updater = config.updater;
	  var configs = config.configs,
	      onError = config.onError,
	      variables = config.variables,
	      uploadables = config.uploadables;
	  var operation = createOperationDescriptor(mutation, variables); // TODO: remove this check after we fix flow.

	  if (typeof optimisticResponse === 'function') {
	    optimisticResponse = optimisticResponse();
	    process.env.NODE_ENV !== "production" ? warning(false, 'commitRelayModernMutation: Expected `optimisticResponse` to be an object, ' + 'received a function.') : void 0;
	  }

	  if (process.env.NODE_ENV !== "production") {
	    if (optimisticResponse instanceof Object) {
	      validateMutation(optimisticResponse, mutation, config.variables);
	    }
	  }

	  if (configs) {
	    var _RelayDeclarativeMuta = RelayDeclarativeMutationConfig.convert(configs, mutation, optimisticUpdater, updater);

	    optimisticUpdater = _RelayDeclarativeMuta.optimisticUpdater;
	    updater = _RelayDeclarativeMuta.updater;
	  }

	  var errors = [];
	  var subscription = environment.executeMutation({
	    operation: operation,
	    optimisticResponse: optimisticResponse,
	    optimisticUpdater: optimisticUpdater,
	    updater: updater,
	    uploadables: uploadables
	  }).subscribe({
	    next: function next(payload) {
	      if (payload.errors) {
	        errors.push.apply(errors, (0, _toConsumableArray2["default"])(payload.errors));
	      }
	    },
	    complete: function complete() {
	      var onCompleted = config.onCompleted;

	      if (onCompleted) {
	        var snapshot = environment.lookup(operation.fragment, operation);
	        onCompleted(snapshot.data, errors.length !== 0 ? errors : null);
	      }
	    },
	    error: onError
	  });
	  return {
	    dispose: subscription.unsubscribe
	  };
	}

	commitRelayModernMutation_1 = commitRelayModernMutation;
	return commitRelayModernMutation_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var createRelayContext_1;
var hasRequiredCreateRelayContext;

function requireCreateRelayContext () {
	if (hasRequiredCreateRelayContext) return createRelayContext_1;
	hasRequiredCreateRelayContext = 1;

	var invariant = requireInvariant();

	var relayContext;
	var firstReact;

	function createRelayContext(react) {
	  if (!relayContext) {
	    relayContext = react.createContext(null);
	    firstReact = react;
	  }

	  !(react === firstReact) ? process.env.NODE_ENV !== "production" ? invariant(false, '[createRelayContext]: You passing a different instance of React', react.version) : invariant(false) : void 0;
	  return relayContext;
	}

	createRelayContext_1 = createRelayContext;
	return createRelayContext_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var createRelayNetworkLogger_1;
var hasRequiredCreateRelayNetworkLogger;

function requireCreateRelayNetworkLogger () {
	if (hasRequiredCreateRelayNetworkLogger) return createRelayNetworkLogger_1;
	hasRequiredCreateRelayNetworkLogger = 1;

	requireRelayConcreteNode();

	var _require = requireConvertToExecuteFunction(),
	    convertFetch = _require.convertFetch,
	    convertSubscribe = _require.convertSubscribe;

	function createRelayNetworkLogger(LoggerTransaction) {
	  return {
	    wrapFetch: function wrapFetch(fetch, graphiQLPrinter) {
	      return function (request, variables, cacheConfig, uploadables) {
	        var wrapped = wrapExecute(convertFetch(fetch), LoggerTransaction, graphiQLPrinter);
	        return wrapped(request, variables, cacheConfig, uploadables);
	      };
	    },
	    wrapSubscribe: function wrapSubscribe(subscribe, graphiQLPrinter) {
	      return function (request, variables, cacheConfig) {
	        var wrapped = wrapExecute(convertSubscribe(subscribe), LoggerTransaction, graphiQLPrinter);
	        return wrapped(request, variables, cacheConfig);
	      };
	    }
	  };
	}

	function wrapExecute(execute, LoggerTransaction, graphiQLPrinter) {
	  return function (request, variables, cacheConfig, uploadables) {
	    var transaction;

	    function addLogs(error, response, status) {
	      // Only print GraphiQL links for non-batch requests.
	      if (graphiQLPrinter) {
	        transaction.addLog('GraphiQL', graphiQLPrinter(request, variables));
	      }

	      transaction.addLog('Cache Config', cacheConfig);
	      transaction.addLog('Variables', JSON.stringify(variables, null, 2));

	      if (status) {
	        transaction.addLog('Status', status);
	      }

	      if (error) {
	        transaction.addLog('Error', error);
	      }

	      if (response) {
	        transaction.addLog('Response', response);
	      }
	    }

	    function flushLogs(error, response, status) {
	      addLogs(error, response, status);
	      transaction.flushLogs(error, response, status);
	    }

	    function commitLogs(error, response, status) {
	      addLogs(error, response, status);
	      transaction.commitLogs(error, response, status);
	    }

	    var observable = execute(request, variables, cacheConfig, uploadables);
	    var isSubscription = request.operationKind === 'subscription';
	    return observable["do"]({
	      start: function start() {
	        transaction = new LoggerTransaction({
	          request: request,
	          variables: variables,
	          cacheConfig: cacheConfig,
	          uploadables: uploadables
	        });
	        console.time && console.time(transaction.getIdentifier());

	        if (isSubscription) {
	          flushLogs(null, null, 'subscription is sent.');
	        }
	      },
	      next: function next(payload) {
	        flushLogs(null, payload);
	        console.time && console.time(transaction.getIdentifier());
	      },
	      error: function error(_error) {
	        return commitLogs(_error, null, null);
	      },
	      complete: function complete() {
	        if (isSubscription) {
	          commitLogs(null, null, 'subscription was closed.');
	        } else {
	          // the last `next` already flushed the logs, just mark as committed
	          // without spamming the logs
	          transaction.markCommitted();
	        }
	      },
	      unsubscribe: function unsubscribe() {
	        return commitLogs(null, null, isSubscription ? 'subscription is unsubscribed.' : 'execution is unsubscribed.');
	      }
	    });
	  };
	}

	createRelayNetworkLogger_1 = createRelayNetworkLogger;
	return createRelayNetworkLogger_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var RelayReplaySubject_1;
var hasRequiredRelayReplaySubject;

function requireRelayReplaySubject () {
	if (hasRequiredRelayReplaySubject) return RelayReplaySubject_1;
	hasRequiredRelayReplaySubject = 1;

	var _interopRequireDefault = requireInteropRequireDefault();

	var _defineProperty2 = _interopRequireDefault(requireDefineProperty());

	var RelayObservable = requireRelayObservable();

	var invariant = requireInvariant();

	/**
	 * An implementation of a `ReplaySubject` for Relay Observables.
	 *
	 * Records events provided and synchronously plays them back to new subscribers,
	 * as well as forwarding new asynchronous events.
	 */
	var RelayReplaySubject =
	/*#__PURE__*/
	function () {
	  function RelayReplaySubject() {
	    var _this = this;

	    (0, _defineProperty2["default"])(this, "_complete", false);
	    (0, _defineProperty2["default"])(this, "_events", []);
	    (0, _defineProperty2["default"])(this, "_sinks", new Set());
	    this._observable = RelayObservable.create(function (sink) {
	      _this._sinks.add(sink);

	      var events = _this._events;

	      for (var i = 0; i < events.length; i++) {
	        if (sink.closed) {
	          // Bail if an event made the observer unsubscribe.
	          break;
	        }

	        var event = events[i];

	        switch (event.kind) {
	          case 'complete':
	            sink.complete();
	            break;

	          case 'error':
	            sink.error(event.error);
	            break;

	          case 'next':
	            sink.next(event.data);
	            break;

	          default:
	            event.kind;
	            process.env.NODE_ENV !== "production" ? invariant(false, 'RelayReplaySubject: Unknown event kind `%s`.', event.kind) : invariant(false) ;
	        }
	      }

	      return function () {
	        _this._sinks["delete"](sink);
	      };
	    });
	  }

	  var _proto = RelayReplaySubject.prototype;

	  _proto.complete = function complete() {
	    if (this._complete === true) {
	      return;
	    }

	    this._complete = true;

	    this._events.push({
	      kind: 'complete'
	    });

	    this._sinks.forEach(function (sink) {
	      return sink.complete();
	    });
	  };

	  _proto.error = function error(_error) {
	    if (this._complete === true) {
	      return;
	    }

	    this._complete = true;

	    this._events.push({
	      kind: 'error',
	      error: _error
	    });

	    this._sinks.forEach(function (sink) {
	      return sink.error(_error);
	    });
	  };

	  _proto.next = function next(data) {
	    if (this._complete === true) {
	      return;
	    }

	    this._events.push({
	      kind: 'next',
	      data: data
	    });

	    this._sinks.forEach(function (sink) {
	      return sink.next(data);
	    });
	  };

	  _proto.subscribe = function subscribe(observer) {
	    return this._observable.subscribe(observer);
	  };

	  _proto.getObserverCount = function getObserverCount() {
	    return this._sinks.size;
	  };

	  return RelayReplaySubject;
	}();

	RelayReplaySubject_1 = RelayReplaySubject;
	return RelayReplaySubject_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var getRequestParametersIdentifier_1;
var hasRequiredGetRequestParametersIdentifier;

function requireGetRequestParametersIdentifier () {
	if (hasRequiredGetRequestParametersIdentifier) return getRequestParametersIdentifier_1;
	hasRequiredGetRequestParametersIdentifier = 1;

	var invariant = requireInvariant();

	var stableCopy = requireStableCopy();

	/**
	 * Returns a stable identifier for the given pair of `RequestParameters` +
	 * variables.
	 */
	function getRequestParametersIdentifier(parameters, variables) {
	  var requestID = parameters.id != null ? parameters.id : parameters.text;
	  !(requestID != null) ? process.env.NODE_ENV !== "production" ? invariant(false, 'getRequestParametersIdentifier: Expected request `%s` to have either a ' + 'valid `id` or `text` property', parameters.name) : invariant(false) : void 0;
	  return requestID + JSON.stringify(stableCopy(variables));
	}

	getRequestParametersIdentifier_1 = getRequestParametersIdentifier;
	return getRequestParametersIdentifier_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var fetchQueryInternal;
var hasRequiredFetchQueryInternal;

function requireFetchQueryInternal () {
	if (hasRequiredFetchQueryInternal) return fetchQueryInternal;
	hasRequiredFetchQueryInternal = 1;

	var Observable = requireRelayObservable();

	var RelayReplaySubject = requireRelayReplaySubject();

	var getRequestParametersIdentifier = requireGetRequestParametersIdentifier();

	var invariant = requireInvariant();

	var requestCachesByEnvironment = new Map();
	/**
	 * Fetches the given query and variables on the provided environment,
	 * and de-dupes identical in-flight requests.
	 *
	 * Observing a request:
	 * ====================
	 * fetchQuery returns an Observable which you can call .subscribe()
	 * on. subscribe() takes an Observer, which you can provide to
	 * observe network events:
	 *
	 * ```
	 * fetchQuery(environment, query, variables).subscribe({
	 *   // Called when network requests starts
	 *   start: (subscription) => {},
	 *
	 *   // Called after a payload is received and written to the local store
	 *   next: (payload) => {},
	 *
	 *   // Called when network requests errors
	 *   error: (error) => {},
	 *
	 *   // Called when network requests fully completes
	 *   complete: () => {},
	 *
	 *   // Called when network request is unsubscribed
	 *   unsubscribe: (subscription) => {},
	 * });
	 * ```
	 *
	 * In-flight request de-duping:
	 * ============================
	 * By default, calling fetchQuery multiple times with the same
	 * environment, query and variables will not initiate a new request if a request
	 * for those same parameters is already in flight.
	 *
	 * A request is marked in-flight from the moment it starts until the moment it
	 * fully completes, regardless of error or successful completion.
	 *
	 * NOTE: If the request completes _synchronously_, calling fetchQuery
	 * a second time with the same arguments in the same tick will _NOT_ de-dupe
	 * the request given that it will no longer be in-flight.
	 *
	 *
	 * Data Retention:
	 * ===============
	 * This function will not retain any query data outside the scope of the
	 * request, which means it is not guaranteed that it won't be garbage
	 * collected after the request completes.
	 * If you need to retain data, you can do so manually with environment.retain().
	 *
	 * Cancelling requests:
	 * ====================
	 * If the subscription returned by subscribe is called while the
	 * request is in-flight, apart from releasing retained data, the request will
	 * also be cancelled.
	 *
	 * ```
	 * const subscription = fetchQuery(...).subscribe(...);
	 *
	 * // This will cancel the request if it is in-flight.
	 * subscription.unsubscribe();
	 * ```
	 * @private
	 */

	function fetchQuery(environment, query, options) {
	  return fetchQueryDeduped(environment, query.node.params, query.variables, function () {
	    return environment.execute({
	      operation: query,
	      cacheConfig: options === null || options === void 0 ? void 0 : options.networkCacheConfig
	    });
	  });
	}
	/**
	 * Low-level implementation details of `fetchQuery`.
	 *
	 * `fetchQueryDeduped` can also be used to share a single cache for
	 * requests that aren't using `fetchQuery` directly (e.g. because they don't
	 * have an `OperationDescriptor` when they are called).
	 *
	 * @private
	 */


	function fetchQueryDeduped(environment, parameters, variables, fetchFn) {
	  return Observable.create(function (sink) {
	    var requestCache = getRequestCache(environment);
	    var cacheKey = getRequestParametersIdentifier(parameters, variables);
	    var cachedRequest = requestCache.get(cacheKey);

	    if (!cachedRequest) {
	      fetchFn()["finally"](function () {
	        return requestCache["delete"](cacheKey);
	      }).subscribe({
	        start: function start(subscription) {
	          cachedRequest = {
	            subject: new RelayReplaySubject(),
	            subscription: subscription
	          };
	          requestCache.set(cacheKey, cachedRequest);
	        },
	        next: function next(response) {
	          getCachedRequest(requestCache, cacheKey).subject.next(response);
	        },
	        error: function error(_error) {
	          getCachedRequest(requestCache, cacheKey).subject.error(_error);
	        },
	        complete: function complete() {
	          getCachedRequest(requestCache, cacheKey).subject.complete();
	        }
	      });
	    }

	    !(cachedRequest != null) ? process.env.NODE_ENV !== "production" ? invariant(false, '[fetchQueryInternal] fetchQueryDeduped: Expected `start` to be ' + 'called synchronously') : invariant(false) : void 0;
	    var subscription = cachedRequest.subject.subscribe(sink);
	    return function () {
	      subscription.unsubscribe();
	      var cachedRequestInstance = requestCache.get(cacheKey);

	      if (cachedRequestInstance) {
	        var requestSubscription = cachedRequestInstance.subscription;

	        if (requestSubscription != null && cachedRequestInstance.subject.getObserverCount() === 0) {
	          requestSubscription.unsubscribe();
	          requestCache["delete"](cacheKey);
	        }
	      }
	    };
	  });
	}
	/**
	 * If a request is in flight for the given query, variables and environment,
	 * this function will return a Promise that will resolve when that request has
	 * completed and the data has been saved to the store.
	 * If no request is in flight, null will be returned
	 * @private
	 */


	function getPromiseForRequestInFlight(environment, query) {
	  var requestCache = getRequestCache(environment);
	  var cacheKey = getRequestParametersIdentifier(query.node.params, query.variables);
	  var cachedRequest = requestCache.get(cacheKey);

	  if (!cachedRequest) {
	    return null;
	  }

	  return new Promise(function (resolve, reject) {
	    var resolveOnNext = false;
	    fetchQuery(environment, query).subscribe({
	      complete: resolve,
	      error: reject,
	      next: function next(response) {
	        /*
	         * The underlying `RelayReplaySubject` will synchronously replay events
	         * as soon as we subscribe, but since we want the *next* asynchronous
	         * one, we'll ignore them until the replay finishes.
	         */
	        if (resolveOnNext) {
	          resolve(response);
	        }
	      }
	    });
	    resolveOnNext = true;
	  });
	}
	/**
	 * If there is a pending request for the given query, returns an Observable of
	 * *all* its responses. Existing responses are published synchronously and
	 * subsequent responses are published asynchronously. Returns null if there is
	 * no pending request. This is similar to fetchQuery() except that it will not
	 * issue a fetch if there isn't already one pending.
	 */


	function getObservableForRequestInFlight(environment, query) {
	  var requestCache = getRequestCache(environment);
	  var cacheKey = getRequestParametersIdentifier(query.node.params, query.variables);
	  var cachedRequest = requestCache.get(cacheKey);

	  if (!cachedRequest) {
	    return null;
	  }

	  return fetchQuery(environment, query);
	}

	function getRequestCache(environment) {
	  var cached = requestCachesByEnvironment.get(environment);

	  if (cached != null) {
	    return cached;
	  }

	  var requestCache = new Map();
	  requestCachesByEnvironment.set(environment, requestCache);
	  return requestCache;
	}

	function getCachedRequest(requestCache, cacheKey) {
	  var cached = requestCache.get(cacheKey);
	  !(cached != null) ? process.env.NODE_ENV !== "production" ? invariant(false, '[fetchQueryInternal] getCachedRequest: Expected request to be cached') : invariant(false) : void 0;
	  return cached;
	}

	fetchQueryInternal = {
	  fetchQuery: fetchQuery,
	  getPromiseForRequestInFlight: getPromiseForRequestInFlight,
	  getObservableForRequestInFlight: getObservableForRequestInFlight,
	  fetchQueryDeduped: fetchQueryDeduped
	};
	return fetchQueryInternal;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var fetchRelayModernQuery_1;
var hasRequiredFetchRelayModernQuery;

function requireFetchRelayModernQuery () {
	if (hasRequiredFetchRelayModernQuery) return fetchRelayModernQuery_1;
	hasRequiredFetchRelayModernQuery = 1;

	var invariant = requireInvariant();

	/**
	 * A helper function to fetch the results of a query. Note that results for
	 * fragment spreads are masked: fields must be explicitly listed in the query in
	 * order to be accessible in the result object.
	 */
	function fetchRelayModernQuery(environment, taggedNode, variables, cacheConfig) {
	  !environment.unstable_internal ? process.env.NODE_ENV !== "production" ? invariant(false, 'fetchRelayModernQuery: Expected a valid Relay environment, got `%s`.', environment) : invariant(false) : void 0;
	  var _environment$unstable = environment.unstable_internal,
	      createOperationDescriptor = _environment$unstable.createOperationDescriptor,
	      getRequest = _environment$unstable.getRequest;
	  var query = getRequest(taggedNode);

	  if (query.params.operationKind !== 'query') {
	    throw new Error('fetchRelayModernQuery: Expected query operation');
	  }

	  var operation = createOperationDescriptor(query, variables);
	  return environment.execute({
	    operation: operation,
	    cacheConfig: cacheConfig
	  }).map(function () {
	    return environment.lookup(operation.fragment, operation).data;
	  }).toPromise();
	}

	fetchRelayModernQuery_1 = fetchRelayModernQuery;
	return fetchRelayModernQuery_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 * @emails oncall+relay
 */

var getFragmentIdentifier_1;
var hasRequiredGetFragmentIdentifier;

function requireGetFragmentIdentifier () {
	if (hasRequiredGetFragmentIdentifier) return getFragmentIdentifier_1;
	hasRequiredGetFragmentIdentifier = 1;

	var RelayCore = requireRelayCore();

	var getDataIDsFromFragment = RelayCore.getDataIDsFromFragment,
	    getVariablesFromFragment = RelayCore.getVariablesFromFragment;

	var _require = requireRelayModernFragmentOwner(),
	    getFragmentOwner = _require.getFragmentOwner;

	var stableCopy = requireStableCopy();

	function getFragmentIdentifier(fragmentNode, fragmentRef) {
	  var _ref3, _ref4, _ref6;

	  var fragmentOwner = getFragmentOwner(fragmentNode, // $FlowFixMe - TODO T39154660 Use FragmentPointer type instead of mixed
	  fragmentRef);
	  var fragmentVariables = getVariablesFromFragment( // We get the variables from the fragment owner in the fragment ref, so we
	  // don't pass them here. This API can change once fragment ownership
	  // stops being optional
	  // TODO(T39494051)
	  {}, fragmentNode, fragmentRef, fragmentOwner);
	  var dataIDs = getDataIDsFromFragment(fragmentNode, fragmentRef);
	  var fragmentOwnerID = Array.isArray(fragmentOwner) ? fragmentOwner.map(function (owner) {
	    var _ref, _ref2;

	    return (_ref = (_ref2 = owner === null || owner === void 0 ? void 0 : owner.node.params.id) !== null && _ref2 !== void 0 ? _ref2 : owner === null || owner === void 0 ? void 0 : owner.node.params.name) !== null && _ref !== void 0 ? _ref : '';
	  }) : (_ref3 = (_ref4 = fragmentOwner === null || fragmentOwner === void 0 ? void 0 : fragmentOwner.node.params.id) !== null && _ref4 !== void 0 ? _ref4 : fragmentOwner === null || fragmentOwner === void 0 ? void 0 : fragmentOwner.node.params.name) !== null && _ref3 !== void 0 ? _ref3 : '';
	  var fragmentOwnerVariables = Array.isArray(fragmentOwner) ? fragmentOwner.map(function (owner) {
	    var _ref5;

	    return (_ref5 = owner === null || owner === void 0 ? void 0 : owner.variables) !== null && _ref5 !== void 0 ? _ref5 : null;
	  }) : (_ref6 = fragmentOwner === null || fragmentOwner === void 0 ? void 0 : fragmentOwner.variables) !== null && _ref6 !== void 0 ? _ref6 : null;
	  return "".concat(fragmentNode.name, "-").concat(JSON.stringify(stableCopy({
	    dataIDs: dataIDs,
	    fragmentVariables: fragmentVariables,
	    fragmentOwnerID: fragmentOwnerID,
	    fragmentOwnerVariables: fragmentOwnerVariables
	  })));
	}

	getFragmentIdentifier_1 = getFragmentIdentifier;
	return getFragmentIdentifier_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 * @emails oncall+relay
 */

var getFragmentSpecIdentifier_1;
var hasRequiredGetFragmentSpecIdentifier;

function requireGetFragmentSpecIdentifier () {
	if (hasRequiredGetFragmentSpecIdentifier) return getFragmentSpecIdentifier_1;
	hasRequiredGetFragmentSpecIdentifier = 1;

	var getFragmentIdentifier = requireGetFragmentIdentifier();

	var mapObject = requireMapObject();

	var stableCopy = requireStableCopy();

	function getFragmentSpecIdentifier(fragmentNodes, fragmentRefs) {
	  return JSON.stringify(stableCopy(mapObject(fragmentNodes, function (fragmentNode, key) {
	    var fragmentRef = fragmentRefs[key];
	    return getFragmentIdentifier(fragmentNode, fragmentRef);
	  })));
	}

	getFragmentSpecIdentifier_1 = getFragmentSpecIdentifier;
	return getFragmentSpecIdentifier_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var requestRelaySubscription_1;
var hasRequiredRequestRelaySubscription;

function requireRequestRelaySubscription () {
	if (hasRequiredRequestRelaySubscription) return requestRelaySubscription_1;
	hasRequiredRequestRelaySubscription = 1;

	var RelayDeclarativeMutationConfig = requireRelayDeclarativeMutationConfig();

	var warning = requireWarning();

	function requestRelaySubscription(environment, config) {
	  var _environment$unstable = environment.unstable_internal,
	      createOperationDescriptor = _environment$unstable.createOperationDescriptor,
	      getRequest = _environment$unstable.getRequest;
	  var subscription = getRequest(config.subscription);

	  if (subscription.params.operationKind !== 'subscription') {
	    throw new Error('requestRelaySubscription: Must use Subscription operation');
	  }

	  var configs = config.configs,
	      onCompleted = config.onCompleted,
	      onError = config.onError,
	      onNext = config.onNext,
	      variables = config.variables;
	  var operation = createOperationDescriptor(subscription, variables);
	  process.env.NODE_ENV !== "production" ? warning(!(config.updater && configs), 'requestRelaySubscription: Expected only one of `updater` and `configs` to be provided') : void 0;

	  var _ref = configs ? RelayDeclarativeMutationConfig.convert(configs, subscription, null
	  /* optimisticUpdater */
	  , config.updater) : config,
	      updater = _ref.updater;

	  return environment.execute({
	    operation: operation,
	    updater: updater,
	    cacheConfig: {
	      force: true
	    }
	  }).map(function () {
	    var data = environment.lookup(operation.fragment, operation).data; // $FlowFixMe

	    return data;
	  }).subscribeLegacy({
	    onNext: onNext,
	    onError: onError,
	    onCompleted: onCompleted
	  });
	}

	requestRelaySubscription_1 = requestRelaySubscription;
	return requestRelaySubscription_1;
}

/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * 
 * @format
 */

var lib;
var hasRequiredLib;

function requireLib () {
	if (hasRequiredLib) return lib;
	hasRequiredLib = 1;

	var RelayConcreteNode = requireRelayConcreteNode();

	var RelayConcreteVariables = requireRelayConcreteVariables();

	var RelayConnectionHandler = requireRelayConnectionHandler();

	var RelayConnectionInterface = requireRelayConnectionInterface();

	var RelayCore = requireRelayCore();

	var RelayDeclarativeMutationConfig = requireRelayDeclarativeMutationConfig();

	var RelayDefaultHandleKey = requireRelayDefaultHandleKey();

	var RelayDefaultHandlerProvider = requireRelayDefaultHandlerProvider();

	var RelayDefaultMissingFieldHandlers = requireRelayDefaultMissingFieldHandlers();

	var RelayError = requireRelayError();

	var RelayFeatureFlags = requireRelayFeatureFlags();

	var RelayInMemoryRecordSource = requireRelayInMemoryRecordSource();

	var RelayModernEnvironment = requireRelayModernEnvironment();

	var RelayModernFragmentOwner = requireRelayModernFragmentOwner();

	var RelayModernGraphQLTag = requireRelayModernGraphQLTag();

	var RelayModernStore = requireRelayModernStore();

	var RelayNetwork = requireRelayNetwork();

	var RelayNetworkLoggerTransaction = requireRelayNetworkLoggerTransaction();

	var RelayObservable = requireRelayObservable();

	var RelayProfiler = requireRelayProfiler();

	var RelayQueryResponseCache = requireRelayQueryResponseCache();

	var RelayStoreUtils = requireRelayStoreUtils();

	var RelayViewerHandler = requireRelayViewerHandler();

	var applyRelayModernOptimisticMutation = requireApplyRelayModernOptimisticMutation();

	var commitLocalUpdate = requireCommitLocalUpdate();

	var commitRelayModernMutation = requireCommitRelayModernMutation();

	var createRelayContext = requireCreateRelayContext();

	var createRelayNetworkLogger = requireCreateRelayNetworkLogger();

	var deepFreeze = requireDeepFreeze();

	var fetchQueryInternal = requireFetchQueryInternal();

	var fetchRelayModernQuery = requireFetchRelayModernQuery();

	var getFragmentIdentifier = requireGetFragmentIdentifier();

	var getFragmentSpecIdentifier = requireGetFragmentSpecIdentifier();

	var getRelayHandleKey = requireGetRelayHandleKey();

	var getRequestParametersIdentifier = requireGetRequestParametersIdentifier();

	var isRelayModernEnvironment = requireIsRelayModernEnvironment();

	var isScalarAndEqual = requireIsScalarAndEqual();

	var recycleNodesInto = requireRecycleNodesInto();

	var requestRelaySubscription = requireRequestRelaySubscription();

	var stableCopy = requireStableCopy();

	var _require = requireClientID(),
	    generateClientID = _require.generateClientID;

	// As early as possible, check for the existence of the JavaScript globals which
	// Relay Runtime relies upon, and produce a clear message if they do not exist.
	if (process.env.NODE_ENV !== "production") {
	  if (typeof Map !== 'function' || typeof Set !== 'function' || typeof Promise !== 'function' || typeof Object.assign !== 'function') {
	    throw new Error('relay-runtime requires Map, Set, Promise, and Object.assign to exist. ' + 'Use a polyfill to provide these for older browsers.');
	  }
	}
	/**
	 * The public interface to Relay Runtime.
	 */


	lib = {
	  // Core API
	  Environment: RelayModernEnvironment,
	  Network: RelayNetwork,
	  Observable: RelayObservable,
	  QueryResponseCache: RelayQueryResponseCache,
	  RecordSource: RelayInMemoryRecordSource,
	  Store: RelayModernStore,
	  areEqualSelectors: RelayCore.areEqualSelectors,
	  createFragmentSpecResolver: RelayCore.createFragmentSpecResolver,
	  createOperationDescriptor: RelayCore.createOperationDescriptor,
	  getDataIDsFromFragment: RelayCore.getDataIDsFromFragment,
	  getDataIDsFromObject: RelayCore.getDataIDsFromObject,
	  getFragment: RelayModernGraphQLTag.getFragment,
	  getFragmentOwner: RelayModernFragmentOwner.getFragmentOwner,
	  getFragmentOwners: RelayModernFragmentOwner.getFragmentOwners,
	  getPaginationFragment: RelayModernGraphQLTag.getPaginationFragment,
	  getModuleComponentKey: RelayStoreUtils.getModuleComponentKey,
	  getModuleOperationKey: RelayStoreUtils.getModuleOperationKey,
	  getRefetchableFragment: RelayModernGraphQLTag.getRefetchableFragment,
	  getRequest: RelayModernGraphQLTag.getRequest,
	  getSingularSelector: RelayCore.getSingularSelector,
	  getPluralSelector: RelayCore.getPluralSelector,
	  getSelector: RelayCore.getSelector,
	  getSelectorsFromObject: RelayCore.getSelectorsFromObject,
	  getStorageKey: RelayStoreUtils.getStorageKey,
	  getVariablesFromSingularFragment: RelayCore.getVariablesFromSingularFragment,
	  getVariablesFromPluralFragment: RelayCore.getVariablesFromPluralFragment,
	  getVariablesFromFragment: RelayCore.getVariablesFromFragment,
	  getVariablesFromObject: RelayCore.getVariablesFromObject,
	  graphql: RelayModernGraphQLTag.graphql,
	  // Declarative mutation API
	  MutationTypes: RelayDeclarativeMutationConfig.MutationTypes,
	  RangeOperations: RelayDeclarativeMutationConfig.RangeOperations,
	  // Extensions
	  DefaultHandlerProvider: RelayDefaultHandlerProvider,
	  DefaultMissingFieldHandlers: RelayDefaultMissingFieldHandlers,
	  ConnectionHandler: RelayConnectionHandler,
	  ViewerHandler: RelayViewerHandler,
	  // Helpers (can be implemented via the above API)
	  applyOptimisticMutation: applyRelayModernOptimisticMutation,
	  commitLocalUpdate: commitLocalUpdate,
	  commitMutation: commitRelayModernMutation,
	  fetchQuery: fetchRelayModernQuery,
	  isRelayModernEnvironment: isRelayModernEnvironment,
	  requestSubscription: requestRelaySubscription,
	  // Configuration interface for legacy or special uses
	  ConnectionInterface: RelayConnectionInterface,
	  // Utilities
	  RelayProfiler: RelayProfiler,
	  // INTERNAL-ONLY: These exports might be removed at any point.
	  RelayConcreteNode: RelayConcreteNode,
	  RelayError: RelayError,
	  RelayFeatureFlags: RelayFeatureFlags,
	  RelayNetworkLoggerTransaction: RelayNetworkLoggerTransaction,
	  DEFAULT_HANDLE_KEY: RelayDefaultHandleKey.DEFAULT_HANDLE_KEY,
	  FRAGMENTS_KEY: RelayStoreUtils.FRAGMENTS_KEY,
	  FRAGMENT_OWNER_KEY: RelayStoreUtils.FRAGMENT_OWNER_KEY,
	  ID_KEY: RelayStoreUtils.ID_KEY,
	  REF_KEY: RelayStoreUtils.REF_KEY,
	  REFS_KEY: RelayStoreUtils.REFS_KEY,
	  ROOT_ID: RelayStoreUtils.ROOT_ID,
	  ROOT_TYPE: RelayStoreUtils.ROOT_TYPE,
	  TYPENAME_KEY: RelayStoreUtils.TYPENAME_KEY,
	  createRelayNetworkLogger: createRelayNetworkLogger,
	  deepFreeze: deepFreeze,
	  generateClientID: generateClientID,
	  getRelayHandleKey: getRelayHandleKey,
	  isScalarAndEqual: isScalarAndEqual,
	  recycleNodesInto: recycleNodesInto,
	  stableCopy: stableCopy,
	  getFragmentIdentifier: getFragmentIdentifier,
	  getFragmentSpecIdentifier: getFragmentSpecIdentifier,
	  getRequestParametersIdentifier: getRequestParametersIdentifier,
	  __internal: {
	    createRelayContext: createRelayContext,
	    getModernOperationVariables: RelayConcreteVariables.getOperationVariables,
	    fetchQuery: fetchQueryInternal.fetchQuery,
	    fetchQueryDeduped: fetchQueryInternal.fetchQueryDeduped,
	    getPromiseForRequestInFlight: fetchQueryInternal.getPromiseForRequestInFlight,
	    getObservableForRequestInFlight: fetchQueryInternal.getObservableForRequestInFlight
	  }
	};
	return lib;
}

/**
 * Relay v5.0.0
 *
 * Copyright (c) 2013-present, Facebook, Inc.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

var relayRuntime;
var hasRequiredRelayRuntime;

function requireRelayRuntime () {
	if (hasRequiredRelayRuntime) return relayRuntime;
	hasRequiredRelayRuntime = 1;
	relayRuntime = requireLib();
	return relayRuntime;
}

var relayRuntimeExports = requireRelayRuntime();

const LODASH_ISEQUAL = 'lodash.isequal';
let isEqual = null;
const RELAY_ENVIRONMENT_PER_URL = new Map();
const TOKEN_PER_URL = new Map();
const FETCH_PER_URL = new Map();
const RESPONSES_BY_QUERY = new Map();
function logRatelimitApi(headers) {
  const remaining = headers.get('x-ratelimit-remaining');
  const total = headers.get('x-ratelimit-limit');
  const resets = headers.get('x-ratelimit-reset');
  // @ts-ignore
  const resetsIn = moment.moment.unix(parseInt(resets, 10)).from();

  // eslint-disable-next-line no-console
  console.debug(`GitHub API Rate Limiting Info: ${remaining}/${total} requests left — resets ${resetsIn}`);
}
function expectRelayQuery(operationPattern, response) {
  let resolve, reject;
  const handler = typeof response === 'function' ? response : () => ({
    data: response
  });
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  const existing = RESPONSES_BY_QUERY.get(operationPattern.name) || [];
  existing.push({
    promise,
    handler,
    variables: operationPattern.variables || {},
    trace: operationPattern.trace
  });
  RESPONSES_BY_QUERY.set(operationPattern.name, existing);
  const disable = () => RESPONSES_BY_QUERY.delete(operationPattern.name);
  return {
    promise,
    resolve,
    reject,
    disable
  };
}
class GraphQLError extends Error {
  /** @override */
  name = 'GraphQLError';

  /** @type {Response=} */
  response;
  /** @type {string=} */
  responseText;
  /** @type {Error['stack']} */
  rawStack;
  /** @type {string[]} */
  errors;
  constructor(message, {
    response = undefined,
    responseText = undefined,
    errors = undefined
  }) {
    super(message);
    this.message = message;
    this.response = response;
    this.responseText = responseText;
    this.rawStack = this.stack;
    this.errors = errors;
  }
}
function createFetchQuery(url) {
  if (atom.inSpecMode()) {
    return function specFetchQuery(operation, variables, _cacheConfig, _uploadables) {
      const expectations = RESPONSES_BY_QUERY.get(operation.name) || [];
      const match = expectations.find(expectation => {
        // Lazily require `lodash.isequal` so we can keep it as a dev
        // dependency. Require indirectly to trick electron-link into not
        // following this.
        isEqual ??= require(LODASH_ISEQUAL);
        return isEqual(expectation.variables, variables);
      });
      if (!match) {
        // eslint-disable-next-line no-console
        console.log(`GraphQL query ${operation.name} was:\n  ${operation.text.replace(/\n/g, '\n  ')}\n` + util__namespace.inspect(variables));
        const e = new GraphQLError(`Unexpected GraphQL query: ${operation.name}`);
        e.rawStack = e.stack;
        throw e;
      }
      const responsePromise = match.promise.then(() => {
        return match.handler(operation);
      });
      if (match.trace) {
        // eslint-disable-next-line no-console
        console.log(`[Relay] query "${operation.name}":\n${operation.text}`);
        responsePromise.then(result => {
          // eslint-disable-next-line no-console
          console.log(`[Relay] response "${operation.name}":`, result);
        }, err => {
          // eslint-disable-next-line no-console
          console.error(`[Relay] error "${operation.name}":\n${err.stack || err}`);
          throw err;
        });
      }
      return responsePromise;
    };
  }
  return async function fetchQuery(operation, variables, _cacheConfig, _uploadables) {
    const currentToken = TOKEN_PER_URL.get(url);
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'Authorization': `bearer ${currentToken}`,
          'Accept': 'application/vnd.github.antiope-preview+json'
        },
        body: JSON.stringify({
          query: operation.text,
          variables
        })
      });
    } catch (e) {
      // A network error was encountered. Mark it so that `QueryErrorView` and
      // `ErrorView` can distinguish these, because the errors from `fetch` are
      // TypeErrors without much information.
      e.network = true;
      e.rawStack = e.stack;
      throw e;
    }
    try {
      if (atom && atom.inDevMode()) logRatelimitApi(response.headers);
    } catch (_e) {/* do nothing */}
    if (response.status !== 200) {
      const e = new GraphQLError(`GraphQL API endpoint at ${url} returned ${response.status}`);
      e.response = response;
      e.responseText = await response.text();
      e.rawStack = e.stack;
      throw e;
    }
    const payload = await response.json();
    if (payload && payload.errors && payload.errors.length > 0) {
      const e = new GraphQLError(`GraphQL API endpoint at ${url} returned an error for query ${operation.name}.`);
      e.response = response;
      e.errors = payload.errors;
      throw e;
    }
    return payload;
  };
}
class RelayNetworkLayerManager {
  static getEnvironmentForHost(endpoint, token) {
    const url = endpoint.getGraphQLRoot();
    let {
      environment,
      network
    } = RELAY_ENVIRONMENT_PER_URL.get(url) || {};
    TOKEN_PER_URL.set(url, token);
    if (!environment) {
      if (!token) {
        throw new Error(`You must authenticate to ${endpoint.getHost()} first.`);
      }
      const source = new relayRuntimeExports.RecordSource();
      const store = new relayRuntimeExports.Store(source);
      network = relayRuntimeExports.Network.create(this.getFetchQuery(endpoint, token));
      environment = new relayRuntimeExports.Environment({
        network,
        store
      });
      RELAY_ENVIRONMENT_PER_URL.set(url, {
        environment,
        network
      });
    }
    return environment;
  }
  static getFetchQuery(endpoint, token) {
    const url = endpoint.getGraphQLRoot();
    TOKEN_PER_URL.set(url, token);
    let fetch = FETCH_PER_URL.get(url);
    if (!fetch) {
      fetch = createFetchQuery(url);
      FETCH_PER_URL.set(fetch);
    }
    return fetch;
  }
}

exports.RelayNetworkLayerManager = RelayNetworkLayerManager;
exports.expectRelayQuery = expectRelayQuery;
