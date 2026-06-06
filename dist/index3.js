'use strict';

var _commonjsHelpers = require('./_commonjsHelpers.js');
var require$$0 = require('electron');

var renderer$1 = {};

var remote$1 = {};

var callbacksRegistry = {};

var hasRequiredCallbacksRegistry;

function requireCallbacksRegistry () {
	if (hasRequiredCallbacksRegistry) return callbacksRegistry;
	hasRequiredCallbacksRegistry = 1;
	Object.defineProperty(callbacksRegistry, "__esModule", { value: true });
	callbacksRegistry.CallbacksRegistry = void 0;
	class CallbacksRegistry {
	    constructor() {
	        this.nextId = 0;
	        this.callbacks = {};
	        this.callbackIds = new WeakMap();
	        this.locationInfo = new WeakMap();
	    }
	    add(callback) {
	        // The callback is already added.
	        let id = this.callbackIds.get(callback);
	        if (id != null)
	            return id;
	        id = this.nextId += 1;
	        this.callbacks[id] = callback;
	        this.callbackIds.set(callback, id);
	        // Capture the location of the function and put it in the ID string,
	        // so that release errors can be tracked down easily.
	        const regexp = /at (.*)/gi;
	        const stackString = (new Error()).stack;
	        if (!stackString)
	            return id;
	        let filenameAndLine;
	        let match;
	        while ((match = regexp.exec(stackString)) !== null) {
	            const location = match[1];
	            if (location.includes('(native)'))
	                continue;
	            if (location.includes('(<anonymous>)'))
	                continue;
	            if (location.includes('callbacks-registry.js'))
	                continue;
	            if (location.includes('remote.js'))
	                continue;
	            if (location.includes('@electron/remote/dist'))
	                continue;
	            const ref = /([^/^)]*)\)?$/gi.exec(location);
	            if (ref)
	                filenameAndLine = ref[1];
	            break;
	        }
	        this.locationInfo.set(callback, filenameAndLine);
	        return id;
	    }
	    get(id) {
	        return this.callbacks[id] || function () { };
	    }
	    getLocation(callback) {
	        return this.locationInfo.get(callback);
	    }
	    apply(id, ...args) {
	        return this.get(id).apply(_commonjsHelpers.commonjsGlobal, ...args);
	    }
	    remove(id) {
	        const callback = this.callbacks[id];
	        if (callback) {
	            this.callbackIds.delete(callback);
	            delete this.callbacks[id];
	        }
	    }
	}
	callbacksRegistry.CallbacksRegistry = CallbacksRegistry;
	return callbacksRegistry;
}

var typeUtils = {};

var hasRequiredTypeUtils;

function requireTypeUtils () {
	if (hasRequiredTypeUtils) return typeUtils;
	hasRequiredTypeUtils = 1;
	Object.defineProperty(typeUtils, "__esModule", { value: true });
	typeUtils.deserialize = typeUtils.serialize = typeUtils.isSerializableObject = typeUtils.isPromise = void 0;
	const electron_1 = require$$0;
	function isPromise(val) {
	    return (val &&
	        val.then &&
	        val.then instanceof Function &&
	        val.constructor &&
	        val.constructor.reject &&
	        val.constructor.reject instanceof Function &&
	        val.constructor.resolve &&
	        val.constructor.resolve instanceof Function);
	}
	typeUtils.isPromise = isPromise;
	const serializableTypes = [
	    Boolean,
	    Number,
	    String,
	    Date,
	    Error,
	    RegExp,
	    ArrayBuffer
	];
	// https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm#Supported_types
	function isSerializableObject(value) {
	    return value === null || ArrayBuffer.isView(value) || serializableTypes.some(type => value instanceof type);
	}
	typeUtils.isSerializableObject = isSerializableObject;
	const objectMap = function (source, mapper) {
	    const sourceEntries = Object.entries(source);
	    const targetEntries = sourceEntries.map(([key, val]) => [key, mapper(val)]);
	    return Object.fromEntries(targetEntries);
	};
	function serializeNativeImage(image) {
	    const representations = [];
	    const scaleFactors = image.getScaleFactors();
	    // Use Buffer when there's only one representation for better perf.
	    // This avoids compressing to/from PNG where it's not necessary to
	    // ensure uniqueness of dataURLs (since there's only one).
	    if (scaleFactors.length === 1) {
	        const scaleFactor = scaleFactors[0];
	        const size = image.getSize(scaleFactor);
	        const buffer = image.toBitmap({ scaleFactor });
	        representations.push({ scaleFactor, size, buffer });
	    }
	    else {
	        // Construct from dataURLs to ensure that they are not lost in creation.
	        for (const scaleFactor of scaleFactors) {
	            const size = image.getSize(scaleFactor);
	            const dataURL = image.toDataURL({ scaleFactor });
	            representations.push({ scaleFactor, size, dataURL });
	        }
	    }
	    return { __ELECTRON_SERIALIZED_NativeImage__: true, representations };
	}
	function deserializeNativeImage(value) {
	    const image = electron_1.nativeImage.createEmpty();
	    // Use Buffer when there's only one representation for better perf.
	    // This avoids compressing to/from PNG where it's not necessary to
	    // ensure uniqueness of dataURLs (since there's only one).
	    if (value.representations.length === 1) {
	        const { buffer, size, scaleFactor } = value.representations[0];
	        const { width, height } = size;
	        image.addRepresentation({ buffer, scaleFactor, width, height });
	    }
	    else {
	        // Construct from dataURLs to ensure that they are not lost in creation.
	        for (const rep of value.representations) {
	            const { dataURL, size, scaleFactor } = rep;
	            const { width, height } = size;
	            image.addRepresentation({ dataURL, scaleFactor, width, height });
	        }
	    }
	    return image;
	}
	function serialize(value) {
	    if (value && value.constructor && value.constructor.name === 'NativeImage') {
	        return serializeNativeImage(value);
	    }
	    if (Array.isArray(value)) {
	        return value.map(serialize);
	    }
	    else if (isSerializableObject(value)) {
	        return value;
	    }
	    else if (value instanceof Object) {
	        return objectMap(value, serialize);
	    }
	    else {
	        return value;
	    }
	}
	typeUtils.serialize = serialize;
	function deserialize(value) {
	    if (value && value.__ELECTRON_SERIALIZED_NativeImage__) {
	        return deserializeNativeImage(value);
	    }
	    else if (Array.isArray(value)) {
	        return value.map(deserialize);
	    }
	    else if (isSerializableObject(value)) {
	        return value;
	    }
	    else if (value instanceof Object) {
	        return objectMap(value, deserialize);
	    }
	    else {
	        return value;
	    }
	}
	typeUtils.deserialize = deserialize;
	return typeUtils;
}

var moduleNames = {};

var getElectronBinding = {};

var hasRequiredGetElectronBinding;

function requireGetElectronBinding () {
	if (hasRequiredGetElectronBinding) return getElectronBinding;
	hasRequiredGetElectronBinding = 1;
	Object.defineProperty(getElectronBinding, "__esModule", { value: true });
	getElectronBinding.getElectronBinding = void 0;
	const getElectronBinding$1 = (name) => {
	    if (process._linkedBinding) {
	        return process._linkedBinding('electron_common_' + name);
	    }
	    else if (process.electronBinding) {
	        return process.electronBinding(name);
	    }
	    else {
	        return null;
	    }
	};
	getElectronBinding.getElectronBinding = getElectronBinding$1;
	return getElectronBinding;
}

var hasRequiredModuleNames;

function requireModuleNames () {
	if (hasRequiredModuleNames) return moduleNames;
	hasRequiredModuleNames = 1;
	(function (exports) {
		var _a, _b;
		Object.defineProperty(exports, "__esModule", { value: true });
		exports.browserModuleNames = exports.commonModuleNames = void 0;
		const get_electron_binding_1 = requireGetElectronBinding();
		exports.commonModuleNames = [
		    'clipboard',
		    'nativeImage',
		    'shell',
		];
		exports.browserModuleNames = [
		    'app',
		    'autoUpdater',
		    'BaseWindow',
		    'BrowserView',
		    'BrowserWindow',
		    'contentTracing',
		    'crashReporter',
		    'dialog',
		    'globalShortcut',
		    'ipcMain',
		    'inAppPurchase',
		    'Menu',
		    'MenuItem',
		    'nativeTheme',
		    'net',
		    'netLog',
		    'MessageChannelMain',
		    'Notification',
		    'powerMonitor',
		    'powerSaveBlocker',
		    'protocol',
		    'pushNotifications',
		    'safeStorage',
		    'screen',
		    'session',
		    'ServiceWorkerMain',
		    'ShareMenu',
		    'systemPreferences',
		    'TopLevelWindow',
		    'TouchBar',
		    'Tray',
		    'utilityProcess',
		    'View',
		    'webContents',
		    'WebContentsView',
		    'webFrameMain',
		].concat(exports.commonModuleNames);
		const features = get_electron_binding_1.getElectronBinding('features');
		if (((_a = features === null || features === void 0 ? void 0 : features.isDesktopCapturerEnabled) === null || _a === void 0 ? void 0 : _a.call(features)) !== false) {
		    exports.browserModuleNames.push('desktopCapturer');
		}
		if (((_b = features === null || features === void 0 ? void 0 : features.isViewApiEnabled) === null || _b === void 0 ? void 0 : _b.call(features)) !== false) {
		    exports.browserModuleNames.push('ImageView');
		} 
	} (moduleNames));
	return moduleNames;
}

var hasRequiredRemote;

function requireRemote () {
	if (hasRequiredRemote) return remote$1;
	hasRequiredRemote = 1;
	(function (exports) {
		Object.defineProperty(exports, "__esModule", { value: true });
		exports.createFunctionWithReturnValue = exports.getGlobal = exports.getCurrentWebContents = exports.getCurrentWindow = exports.getBuiltin = void 0;
		const callbacks_registry_1 = requireCallbacksRegistry();
		const type_utils_1 = requireTypeUtils();
		const electron_1 = require$$0;
		const module_names_1 = requireModuleNames();
		const get_electron_binding_1 = requireGetElectronBinding();
		const { Promise } = _commonjsHelpers.commonjsGlobal;
		const callbacksRegistry = new callbacks_registry_1.CallbacksRegistry();
		const remoteObjectCache = new Map();
		const finalizationRegistry = new FinalizationRegistry((id) => {
		    const ref = remoteObjectCache.get(id);
		    if (ref !== undefined && ref.deref() === undefined) {
		        remoteObjectCache.delete(id);
		        electron_1.ipcRenderer.send("REMOTE_BROWSER_DEREFERENCE" /* BROWSER_DEREFERENCE */, contextId, id, 0);
		    }
		});
		const electronIds = new WeakMap();
		const isReturnValue = new WeakSet();
		function getCachedRemoteObject(id) {
		    const ref = remoteObjectCache.get(id);
		    if (ref !== undefined) {
		        const deref = ref.deref();
		        if (deref !== undefined)
		            return deref;
		    }
		}
		function setCachedRemoteObject(id, value) {
		    const wr = new WeakRef(value);
		    remoteObjectCache.set(id, wr);
		    finalizationRegistry.register(value, id);
		    return value;
		}
		function getContextId() {
		    const v8Util = get_electron_binding_1.getElectronBinding('v8_util');
		    if (v8Util) {
		        return v8Util.getHiddenValue(_commonjsHelpers.commonjsGlobal, 'contextId');
		    }
		    else {
		        throw new Error('Electron >=v13.0.0-beta.6 required to support sandboxed renderers');
		    }
		}
		// An unique ID that can represent current context.
		const contextId = process.contextId || getContextId();
		// Notify the main process when current context is going to be released.
		// Note that when the renderer process is destroyed, the message may not be
		// sent, we also listen to the "render-view-deleted" event in the main process
		// to guard that situation.
		process.on('exit', () => {
		    const command = "REMOTE_BROWSER_CONTEXT_RELEASE" /* BROWSER_CONTEXT_RELEASE */;
		    electron_1.ipcRenderer.send(command, contextId);
		});
		const IS_REMOTE_PROXY = Symbol('is-remote-proxy');
		// Convert the arguments object into an array of meta data.
		function wrapArgs(args, visited = new Set()) {
		    const valueToMeta = (value) => {
		        // Check for circular reference.
		        if (visited.has(value)) {
		            return {
		                type: 'value',
		                value: null
		            };
		        }
		        if (value && value.constructor && value.constructor.name === 'NativeImage') {
		            return { type: 'nativeimage', value: type_utils_1.serialize(value) };
		        }
		        else if (Array.isArray(value)) {
		            visited.add(value);
		            const meta = {
		                type: 'array',
		                value: wrapArgs(value, visited)
		            };
		            visited.delete(value);
		            return meta;
		        }
		        else if (value instanceof Buffer) {
		            return {
		                type: 'buffer',
		                value
		            };
		        }
		        else if (type_utils_1.isSerializableObject(value)) {
		            return {
		                type: 'value',
		                value
		            };
		        }
		        else if (typeof value === 'object') {
		            if (type_utils_1.isPromise(value)) {
		                return {
		                    type: 'promise',
		                    then: valueToMeta(function (onFulfilled, onRejected) {
		                        value.then(onFulfilled, onRejected);
		                    })
		                };
		            }
		            else if (electronIds.has(value)) {
		                return {
		                    type: 'remote-object',
		                    id: electronIds.get(value)
		                };
		            }
		            const meta = {
		                type: 'object',
		                name: value.constructor ? value.constructor.name : '',
		                members: []
		            };
		            visited.add(value);
		            for (const prop in value) { // eslint-disable-line guard-for-in
		                meta.members.push({
		                    name: prop,
		                    value: valueToMeta(value[prop])
		                });
		            }
		            visited.delete(value);
		            return meta;
		        }
		        else if (typeof value === 'function' && isReturnValue.has(value)) {
		            return {
		                type: 'function-with-return-value',
		                value: valueToMeta(value())
		            };
		        }
		        else if (typeof value === 'function') {
		            return {
		                type: 'function',
		                id: callbacksRegistry.add(value),
		                location: callbacksRegistry.getLocation(value),
		                length: value.length
		            };
		        }
		        else {
		            return {
		                type: 'value',
		                value
		            };
		        }
		    };
		    return args.map(valueToMeta);
		}
		// Populate object's members from descriptors.
		// The |ref| will be kept referenced by |members|.
		// This matches |getObjectMemebers| in rpc-server.
		function setObjectMembers(ref, object, metaId, members) {
		    if (!Array.isArray(members))
		        return;
		    for (const member of members) {
		        if (Object.prototype.hasOwnProperty.call(object, member.name))
		            continue;
		        const descriptor = { enumerable: member.enumerable };
		        if (member.type === 'method') {
		            const remoteMemberFunction = function (...args) {
		                let command;
		                if (this && this.constructor === remoteMemberFunction) {
		                    command = "REMOTE_BROWSER_MEMBER_CONSTRUCTOR" /* BROWSER_MEMBER_CONSTRUCTOR */;
		                }
		                else {
		                    command = "REMOTE_BROWSER_MEMBER_CALL" /* BROWSER_MEMBER_CALL */;
		                }
		                const ret = electron_1.ipcRenderer.sendSync(command, contextId, metaId, member.name, wrapArgs(args));
		                return metaToValue(ret);
		            };
		            let descriptorFunction = proxyFunctionProperties(remoteMemberFunction, metaId, member.name);
		            descriptor.get = () => {
		                descriptorFunction.ref = ref; // The member should reference its object.
		                return descriptorFunction;
		            };
		            // Enable monkey-patch the method
		            descriptor.set = (value) => {
		                descriptorFunction = value;
		                return value;
		            };
		            descriptor.configurable = true;
		        }
		        else if (member.type === 'get') {
		            descriptor.get = () => {
		                const command = "REMOTE_BROWSER_MEMBER_GET" /* BROWSER_MEMBER_GET */;
		                const meta = electron_1.ipcRenderer.sendSync(command, contextId, metaId, member.name);
		                return metaToValue(meta);
		            };
		            if (member.writable) {
		                descriptor.set = (value) => {
		                    const args = wrapArgs([value]);
		                    const command = "REMOTE_BROWSER_MEMBER_SET" /* BROWSER_MEMBER_SET */;
		                    const meta = electron_1.ipcRenderer.sendSync(command, contextId, metaId, member.name, args);
		                    if (meta != null)
		                        metaToValue(meta);
		                    return value;
		                };
		            }
		        }
		        Object.defineProperty(object, member.name, descriptor);
		    }
		}
		// Populate object's prototype from descriptor.
		// This matches |getObjectPrototype| in rpc-server.
		function setObjectPrototype(ref, object, metaId, descriptor) {
		    if (descriptor === null)
		        return;
		    const proto = {};
		    setObjectMembers(ref, proto, metaId, descriptor.members);
		    setObjectPrototype(ref, proto, metaId, descriptor.proto);
		    Object.setPrototypeOf(object, proto);
		}
		// Wrap function in Proxy for accessing remote properties
		function proxyFunctionProperties(remoteMemberFunction, metaId, name) {
		    let loaded = false;
		    // Lazily load function properties
		    const loadRemoteProperties = () => {
		        if (loaded)
		            return;
		        loaded = true;
		        const command = "REMOTE_BROWSER_MEMBER_GET" /* BROWSER_MEMBER_GET */;
		        const meta = electron_1.ipcRenderer.sendSync(command, contextId, metaId, name);
		        setObjectMembers(remoteMemberFunction, remoteMemberFunction, meta.id, meta.members);
		    };
		    return new Proxy(remoteMemberFunction, {
		        set: (target, property, value) => {
		            if (property !== 'ref')
		                loadRemoteProperties();
		            target[property] = value;
		            return true;
		        },
		        get: (target, property) => {
		            if (property === IS_REMOTE_PROXY)
		                return true;
		            if (!Object.prototype.hasOwnProperty.call(target, property))
		                loadRemoteProperties();
		            const value = target[property];
		            if (property === 'toString' && typeof value === 'function') {
		                return value.bind(target);
		            }
		            return value;
		        },
		        ownKeys: (target) => {
		            loadRemoteProperties();
		            return Object.getOwnPropertyNames(target);
		        },
		        getOwnPropertyDescriptor: (target, property) => {
		            const descriptor = Object.getOwnPropertyDescriptor(target, property);
		            if (descriptor)
		                return descriptor;
		            loadRemoteProperties();
		            return Object.getOwnPropertyDescriptor(target, property);
		        }
		    });
		}
		// Convert meta data from browser into real value.
		function metaToValue(meta) {
		    if (!meta)
		        return {};
		    if (meta.type === 'value') {
		        return meta.value;
		    }
		    else if (meta.type === 'array') {
		        return meta.members.map((member) => metaToValue(member));
		    }
		    else if (meta.type === 'nativeimage') {
		        return type_utils_1.deserialize(meta.value);
		    }
		    else if (meta.type === 'buffer') {
		        return Buffer.from(meta.value.buffer, meta.value.byteOffset, meta.value.byteLength);
		    }
		    else if (meta.type === 'promise') {
		        return Promise.resolve({ then: metaToValue(meta.then) });
		    }
		    else if (meta.type === 'error') {
		        return metaToError(meta);
		    }
		    else if (meta.type === 'exception') {
		        if (meta.value.type === 'error') {
		            throw metaToError(meta.value);
		        }
		        else {
		            throw new Error(`Unexpected value type in exception: ${meta.value.type}`);
		        }
		    }
		    else {
		        let ret;
		        if ('id' in meta) {
		            const cached = getCachedRemoteObject(meta.id);
		            if (cached !== undefined) {
		                return cached;
		            }
		        }
		        // A shadow class to represent the remote function object.
		        if (meta.type === 'function') {
		            const remoteFunction = function (...args) {
		                let command;
		                if (this && this.constructor === remoteFunction) {
		                    command = "REMOTE_BROWSER_CONSTRUCTOR" /* BROWSER_CONSTRUCTOR */;
		                }
		                else {
		                    command = "REMOTE_BROWSER_FUNCTION_CALL" /* BROWSER_FUNCTION_CALL */;
		                }
		                const obj = electron_1.ipcRenderer.sendSync(command, contextId, meta.id, wrapArgs(args));
		                return metaToValue(obj);
		            };
		            ret = remoteFunction;
		        }
		        else {
		            ret = {};
		        }
		        setObjectMembers(ret, ret, meta.id, meta.members);
		        setObjectPrototype(ret, ret, meta.id, meta.proto);
		        if (ret.constructor && ret.constructor[IS_REMOTE_PROXY]) {
		            Object.defineProperty(ret.constructor, 'name', { value: meta.name });
		        }
		        // Track delegate obj's lifetime & tell browser to clean up when object is GCed.
		        electronIds.set(ret, meta.id);
		        setCachedRemoteObject(meta.id, ret);
		        return ret;
		    }
		}
		function metaToError(meta) {
		    const obj = meta.value;
		    for (const { name, value } of meta.members) {
		        obj[name] = metaToValue(value);
		    }
		    return obj;
		}
		function hasSenderId(input) {
		    return typeof input.senderId === "number";
		}
		function handleMessage(channel, handler) {
		    electron_1.ipcRenderer.on(channel, (event, passedContextId, id, ...args) => {
		        if (hasSenderId(event)) {
		            if (event.senderId !== 0 && event.senderId !== undefined) {
		                console.error(`Message ${channel} sent by unexpected WebContents (${event.senderId})`);
		                return;
		            }
		        }
		        if (passedContextId === contextId) {
		            handler(id, ...args);
		        }
		        else {
		            // Message sent to an un-exist context, notify the error to main process.
		            electron_1.ipcRenderer.send("REMOTE_BROWSER_WRONG_CONTEXT_ERROR" /* BROWSER_WRONG_CONTEXT_ERROR */, contextId, passedContextId, id);
		        }
		    });
		}
		const enableStacks = process.argv.includes('--enable-api-filtering-logging');
		function getCurrentStack() {
		    const target = { stack: undefined };
		    if (enableStacks) {
		        Error.captureStackTrace(target, getCurrentStack);
		    }
		    return target.stack;
		}
		// Browser calls a callback in renderer.
		handleMessage("REMOTE_RENDERER_CALLBACK" /* RENDERER_CALLBACK */, (id, args) => {
		    callbacksRegistry.apply(id, metaToValue(args));
		});
		// A callback in browser is released.
		handleMessage("REMOTE_RENDERER_RELEASE_CALLBACK" /* RENDERER_RELEASE_CALLBACK */, (id) => {
		    callbacksRegistry.remove(id);
		});
		exports.require = (module) => {
		    const command = "REMOTE_BROWSER_REQUIRE" /* BROWSER_REQUIRE */;
		    const meta = electron_1.ipcRenderer.sendSync(command, contextId, module, getCurrentStack());
		    return metaToValue(meta);
		};
		// Alias to remote.require('electron').xxx.
		function getBuiltin(module) {
		    const command = "REMOTE_BROWSER_GET_BUILTIN" /* BROWSER_GET_BUILTIN */;
		    const meta = electron_1.ipcRenderer.sendSync(command, contextId, module, getCurrentStack());
		    return metaToValue(meta);
		}
		exports.getBuiltin = getBuiltin;
		function getCurrentWindow() {
		    const command = "REMOTE_BROWSER_GET_CURRENT_WINDOW" /* BROWSER_GET_CURRENT_WINDOW */;
		    const meta = electron_1.ipcRenderer.sendSync(command, contextId, getCurrentStack());
		    return metaToValue(meta);
		}
		exports.getCurrentWindow = getCurrentWindow;
		// Get current WebContents object.
		function getCurrentWebContents() {
		    const command = "REMOTE_BROWSER_GET_CURRENT_WEB_CONTENTS" /* BROWSER_GET_CURRENT_WEB_CONTENTS */;
		    const meta = electron_1.ipcRenderer.sendSync(command, contextId, getCurrentStack());
		    return metaToValue(meta);
		}
		exports.getCurrentWebContents = getCurrentWebContents;
		// Get a global object in browser.
		function getGlobal(name) {
		    const command = "REMOTE_BROWSER_GET_GLOBAL" /* BROWSER_GET_GLOBAL */;
		    const meta = electron_1.ipcRenderer.sendSync(command, contextId, name, getCurrentStack());
		    return metaToValue(meta);
		}
		exports.getGlobal = getGlobal;
		// Get the process object in browser.
		Object.defineProperty(exports, 'process', {
		    enumerable: true,
		    get: () => exports.getGlobal('process')
		});
		// Create a function that will return the specified value when called in browser.
		function createFunctionWithReturnValue(returnValue) {
		    const func = () => returnValue;
		    isReturnValue.add(func);
		    return func;
		}
		exports.createFunctionWithReturnValue = createFunctionWithReturnValue;
		const addBuiltinProperty = (name) => {
		    Object.defineProperty(exports, name, {
		        enumerable: true,
		        get: () => exports.getBuiltin(name)
		    });
		};
		module_names_1.browserModuleNames
		    .forEach(addBuiltinProperty); 
	} (remote$1));
	return remote$1;
}

var hasRequiredRenderer$1;

function requireRenderer$1 () {
	if (hasRequiredRenderer$1) return renderer$1;
	hasRequiredRenderer$1 = 1;
	(function (exports) {
		var __createBinding = (renderer$1 && renderer$1.__createBinding) || (Object.create ? (function(o, m, k, k2) {
		    if (k2 === undefined) k2 = k;
		    Object.defineProperty(o, k2, { enumerable: true, get: function() { return m[k]; } });
		}) : (function(o, m, k, k2) {
		    if (k2 === undefined) k2 = k;
		    o[k2] = m[k];
		}));
		var __exportStar = (renderer$1 && renderer$1.__exportStar) || function(m, exports) {
		    for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(exports, p)) __createBinding(exports, m, p);
		};
		Object.defineProperty(exports, "__esModule", { value: true });
		if (process.type === 'browser')
		    throw new Error(`"@electron/remote" cannot be required in the browser process. Instead require("@electron/remote/main").`);
		__exportStar(requireRemote(), exports); 
	} (renderer$1));
	return renderer$1;
}

var renderer;
var hasRequiredRenderer;

function requireRenderer () {
	if (hasRequiredRenderer) return renderer;
	hasRequiredRenderer = 1;
	renderer = requireRenderer$1();
	return renderer;
}

var rendererExports = requireRenderer();
var remote = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(rendererExports);

exports.remote = remote;
exports.rendererExports = rendererExports;
