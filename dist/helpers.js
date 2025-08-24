'use strict';

var atom$1 = require('atom');
var _commonjsHelpers = require('./_commonjsHelpers.js');
var index$2 = require('./index2.js');
var os = require('os');
var path = require('path');
var fs = require('fs');
var require$$0 = require('constants');
var require$$5 = require('assert');
var require$$3 = require('events');
require('util');
var solid = require('./solid.js');
var lib_atom_paneItem = require('./lib/atom/pane-item.js');
var index$1 = require('./index3.js');
var eventKit = require('./event-kit.js');
var lib_views_loadingView = require('./lib/views/loading-view.js');
var lib_models_author = require('./lib/models/author.js');
var web = require('./web.js');
var index = require('./index4.js');
var lib_atom_commands = require('./lib/atom/commands.js');
var lib_models_patch_file = require('./lib/models/patch/file.js');
var lib_utils_console = require('./lib/utils/console.js');
var lib_atom_button = require('./lib/atom/button.js');
var lib_atom_octicon = require('./lib/atom/octicon.js');
var lib_views_filePatchMetaView = require('./lib/views/file-patch-meta-view.js');
var lib_atom_keystroke = require('./lib/atom/keystroke.js');
var lib_models_modelObserver = require('./lib/models/model-observer.js');
var lib_models_patch_patchBuffer = require('./lib/models/patch/patch-buffer.js');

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

var os__namespace = /*#__PURE__*/_interopNamespaceDefault(os);
var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

var purify$1 = {exports: {}};

/*! @license DOMPurify 2.5.8 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/2.5.8/LICENSE */
var purify = purify$1.exports;

var hasRequiredPurify;

function requirePurify () {
	if (hasRequiredPurify) return purify$1.exports;
	hasRequiredPurify = 1;
	(function (module, exports) {
		(function (global, factory) {
		  module.exports = factory() ;
		})(purify, (function () {
		  function _typeof(obj) {
		    "@babel/helpers - typeof";

		    return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (obj) {
		      return typeof obj;
		    } : function (obj) {
		      return obj && "function" == typeof Symbol && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj;
		    }, _typeof(obj);
		  }
		  function _setPrototypeOf(o, p) {
		    _setPrototypeOf = Object.setPrototypeOf || function _setPrototypeOf(o, p) {
		      o.__proto__ = p;
		      return o;
		    };
		    return _setPrototypeOf(o, p);
		  }
		  function _isNativeReflectConstruct() {
		    if (typeof Reflect === "undefined" || !Reflect.construct) return false;
		    if (Reflect.construct.sham) return false;
		    if (typeof Proxy === "function") return true;
		    try {
		      Boolean.prototype.valueOf.call(Reflect.construct(Boolean, [], function () {}));
		      return true;
		    } catch (e) {
		      return false;
		    }
		  }
		  function _construct(Parent, args, Class) {
		    if (_isNativeReflectConstruct()) {
		      _construct = Reflect.construct;
		    } else {
		      _construct = function _construct(Parent, args, Class) {
		        var a = [null];
		        a.push.apply(a, args);
		        var Constructor = Function.bind.apply(Parent, a);
		        var instance = new Constructor();
		        if (Class) _setPrototypeOf(instance, Class.prototype);
		        return instance;
		      };
		    }
		    return _construct.apply(null, arguments);
		  }
		  function _toConsumableArray(arr) {
		    return _arrayWithoutHoles(arr) || _iterableToArray(arr) || _unsupportedIterableToArray(arr) || _nonIterableSpread();
		  }
		  function _arrayWithoutHoles(arr) {
		    if (Array.isArray(arr)) return _arrayLikeToArray(arr);
		  }
		  function _iterableToArray(iter) {
		    if (typeof Symbol !== "undefined" && iter[Symbol.iterator] != null || iter["@@iterator"] != null) return Array.from(iter);
		  }
		  function _unsupportedIterableToArray(o, minLen) {
		    if (!o) return;
		    if (typeof o === "string") return _arrayLikeToArray(o, minLen);
		    var n = Object.prototype.toString.call(o).slice(8, -1);
		    if (n === "Object" && o.constructor) n = o.constructor.name;
		    if (n === "Map" || n === "Set") return Array.from(o);
		    if (n === "Arguments" || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(n)) return _arrayLikeToArray(o, minLen);
		  }
		  function _arrayLikeToArray(arr, len) {
		    if (len == null || len > arr.length) len = arr.length;
		    for (var i = 0, arr2 = new Array(len); i < len; i++) arr2[i] = arr[i];
		    return arr2;
		  }
		  function _nonIterableSpread() {
		    throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
		  }

		  var hasOwnProperty = Object.hasOwnProperty,
		    setPrototypeOf = Object.setPrototypeOf,
		    isFrozen = Object.isFrozen,
		    getPrototypeOf = Object.getPrototypeOf,
		    getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
		  var freeze = Object.freeze,
		    seal = Object.seal,
		    create = Object.create; // eslint-disable-line import/no-mutable-exports
		  var _ref = typeof Reflect !== 'undefined' && Reflect,
		    apply = _ref.apply,
		    construct = _ref.construct;
		  if (!apply) {
		    apply = function apply(fun, thisValue, args) {
		      return fun.apply(thisValue, args);
		    };
		  }
		  if (!freeze) {
		    freeze = function freeze(x) {
		      return x;
		    };
		  }
		  if (!seal) {
		    seal = function seal(x) {
		      return x;
		    };
		  }
		  if (!construct) {
		    construct = function construct(Func, args) {
		      return _construct(Func, _toConsumableArray(args));
		    };
		  }
		  var arrayForEach = unapply(Array.prototype.forEach);
		  var arrayPop = unapply(Array.prototype.pop);
		  var arrayPush = unapply(Array.prototype.push);
		  var stringToLowerCase = unapply(String.prototype.toLowerCase);
		  var stringToString = unapply(String.prototype.toString);
		  var stringMatch = unapply(String.prototype.match);
		  var stringReplace = unapply(String.prototype.replace);
		  var stringIndexOf = unapply(String.prototype.indexOf);
		  var stringTrim = unapply(String.prototype.trim);
		  var regExpTest = unapply(RegExp.prototype.test);
		  var typeErrorCreate = unconstruct(TypeError);
		  function unapply(func) {
		    return function (thisArg) {
		      for (var _len = arguments.length, args = new Array(_len > 1 ? _len - 1 : 0), _key = 1; _key < _len; _key++) {
		        args[_key - 1] = arguments[_key];
		      }
		      return apply(func, thisArg, args);
		    };
		  }
		  function unconstruct(func) {
		    return function () {
		      for (var _len2 = arguments.length, args = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
		        args[_key2] = arguments[_key2];
		      }
		      return construct(func, args);
		    };
		  }

		  /* Add properties to a lookup table */
		  function addToSet(set, array, transformCaseFunc) {
		    var _transformCaseFunc;
		    transformCaseFunc = (_transformCaseFunc = transformCaseFunc) !== null && _transformCaseFunc !== void 0 ? _transformCaseFunc : stringToLowerCase;
		    if (setPrototypeOf) {
		      // Make 'in' and truthy checks like Boolean(set.constructor)
		      // independent of any properties defined on Object.prototype.
		      // Prevent prototype setters from intercepting set as a this value.
		      setPrototypeOf(set, null);
		    }
		    var l = array.length;
		    while (l--) {
		      var element = array[l];
		      if (typeof element === 'string') {
		        var lcElement = transformCaseFunc(element);
		        if (lcElement !== element) {
		          // Config presets (e.g. tags.js, attrs.js) are immutable.
		          if (!isFrozen(array)) {
		            array[l] = lcElement;
		          }
		          element = lcElement;
		        }
		      }
		      set[element] = true;
		    }
		    return set;
		  }

		  /* Shallow clone an object */
		  function clone(object) {
		    var newObject = create(null);
		    var property;
		    for (property in object) {
		      if (apply(hasOwnProperty, object, [property]) === true) {
		        newObject[property] = object[property];
		      }
		    }
		    return newObject;
		  }

		  /* IE10 doesn't support __lookupGetter__ so lets'
		   * simulate it. It also automatically checks
		   * if the prop is function or getter and behaves
		   * accordingly. */
		  function lookupGetter(object, prop) {
		    while (object !== null) {
		      var desc = getOwnPropertyDescriptor(object, prop);
		      if (desc) {
		        if (desc.get) {
		          return unapply(desc.get);
		        }
		        if (typeof desc.value === 'function') {
		          return unapply(desc.value);
		        }
		      }
		      object = getPrototypeOf(object);
		    }
		    function fallbackValue(element) {
		      console.warn('fallback value for', element);
		      return null;
		    }
		    return fallbackValue;
		  }

		  var html$1 = freeze(['a', 'abbr', 'acronym', 'address', 'area', 'article', 'aside', 'audio', 'b', 'bdi', 'bdo', 'big', 'blink', 'blockquote', 'body', 'br', 'button', 'canvas', 'caption', 'center', 'cite', 'code', 'col', 'colgroup', 'content', 'data', 'datalist', 'dd', 'decorator', 'del', 'details', 'dfn', 'dialog', 'dir', 'div', 'dl', 'dt', 'element', 'em', 'fieldset', 'figcaption', 'figure', 'font', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'head', 'header', 'hgroup', 'hr', 'html', 'i', 'img', 'input', 'ins', 'kbd', 'label', 'legend', 'li', 'main', 'map', 'mark', 'marquee', 'menu', 'menuitem', 'meter', 'nav', 'nobr', 'ol', 'optgroup', 'option', 'output', 'p', 'picture', 'pre', 'progress', 'q', 'rp', 'rt', 'ruby', 's', 'samp', 'section', 'select', 'shadow', 'small', 'source', 'spacer', 'span', 'strike', 'strong', 'style', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'template', 'textarea', 'tfoot', 'th', 'thead', 'time', 'tr', 'track', 'tt', 'u', 'ul', 'var', 'video', 'wbr']);

		  // SVG
		  var svg$1 = freeze(['svg', 'a', 'altglyph', 'altglyphdef', 'altglyphitem', 'animatecolor', 'animatemotion', 'animatetransform', 'circle', 'clippath', 'defs', 'desc', 'ellipse', 'filter', 'font', 'g', 'glyph', 'glyphref', 'hkern', 'image', 'line', 'lineargradient', 'marker', 'mask', 'metadata', 'mpath', 'path', 'pattern', 'polygon', 'polyline', 'radialgradient', 'rect', 'stop', 'style', 'switch', 'symbol', 'text', 'textpath', 'title', 'tref', 'tspan', 'view', 'vkern']);
		  var svgFilters = freeze(['feBlend', 'feColorMatrix', 'feComponentTransfer', 'feComposite', 'feConvolveMatrix', 'feDiffuseLighting', 'feDisplacementMap', 'feDistantLight', 'feFlood', 'feFuncA', 'feFuncB', 'feFuncG', 'feFuncR', 'feGaussianBlur', 'feImage', 'feMerge', 'feMergeNode', 'feMorphology', 'feOffset', 'fePointLight', 'feSpecularLighting', 'feSpotLight', 'feTile', 'feTurbulence']);

		  // List of SVG elements that are disallowed by default.
		  // We still need to know them so that we can do namespace
		  // checks properly in case one wants to add them to
		  // allow-list.
		  var svgDisallowed = freeze(['animate', 'color-profile', 'cursor', 'discard', 'fedropshadow', 'font-face', 'font-face-format', 'font-face-name', 'font-face-src', 'font-face-uri', 'foreignobject', 'hatch', 'hatchpath', 'mesh', 'meshgradient', 'meshpatch', 'meshrow', 'missing-glyph', 'script', 'set', 'solidcolor', 'unknown', 'use']);
		  var mathMl$1 = freeze(['math', 'menclose', 'merror', 'mfenced', 'mfrac', 'mglyph', 'mi', 'mlabeledtr', 'mmultiscripts', 'mn', 'mo', 'mover', 'mpadded', 'mphantom', 'mroot', 'mrow', 'ms', 'mspace', 'msqrt', 'mstyle', 'msub', 'msup', 'msubsup', 'mtable', 'mtd', 'mtext', 'mtr', 'munder', 'munderover']);

		  // Similarly to SVG, we want to know all MathML elements,
		  // even those that we disallow by default.
		  var mathMlDisallowed = freeze(['maction', 'maligngroup', 'malignmark', 'mlongdiv', 'mscarries', 'mscarry', 'msgroup', 'mstack', 'msline', 'msrow', 'semantics', 'annotation', 'annotation-xml', 'mprescripts', 'none']);
		  var text = freeze(['#text']);

		  var html = freeze(['accept', 'action', 'align', 'alt', 'autocapitalize', 'autocomplete', 'autopictureinpicture', 'autoplay', 'background', 'bgcolor', 'border', 'capture', 'cellpadding', 'cellspacing', 'checked', 'cite', 'class', 'clear', 'color', 'cols', 'colspan', 'controls', 'controlslist', 'coords', 'crossorigin', 'datetime', 'decoding', 'default', 'dir', 'disabled', 'disablepictureinpicture', 'disableremoteplayback', 'download', 'draggable', 'enctype', 'enterkeyhint', 'face', 'for', 'headers', 'height', 'hidden', 'high', 'href', 'hreflang', 'id', 'inputmode', 'integrity', 'ismap', 'kind', 'label', 'lang', 'list', 'loading', 'loop', 'low', 'max', 'maxlength', 'media', 'method', 'min', 'minlength', 'multiple', 'muted', 'name', 'nonce', 'noshade', 'novalidate', 'nowrap', 'open', 'optimum', 'pattern', 'placeholder', 'playsinline', 'poster', 'preload', 'pubdate', 'radiogroup', 'readonly', 'rel', 'required', 'rev', 'reversed', 'role', 'rows', 'rowspan', 'spellcheck', 'scope', 'selected', 'shape', 'size', 'sizes', 'span', 'srclang', 'start', 'src', 'srcset', 'step', 'style', 'summary', 'tabindex', 'title', 'translate', 'type', 'usemap', 'valign', 'value', 'width', 'xmlns', 'slot']);
		  var svg = freeze(['accent-height', 'accumulate', 'additive', 'alignment-baseline', 'ascent', 'attributename', 'attributetype', 'azimuth', 'basefrequency', 'baseline-shift', 'begin', 'bias', 'by', 'class', 'clip', 'clippathunits', 'clip-path', 'clip-rule', 'color', 'color-interpolation', 'color-interpolation-filters', 'color-profile', 'color-rendering', 'cx', 'cy', 'd', 'dx', 'dy', 'diffuseconstant', 'direction', 'display', 'divisor', 'dur', 'edgemode', 'elevation', 'end', 'fill', 'fill-opacity', 'fill-rule', 'filter', 'filterunits', 'flood-color', 'flood-opacity', 'font-family', 'font-size', 'font-size-adjust', 'font-stretch', 'font-style', 'font-variant', 'font-weight', 'fx', 'fy', 'g1', 'g2', 'glyph-name', 'glyphref', 'gradientunits', 'gradienttransform', 'height', 'href', 'id', 'image-rendering', 'in', 'in2', 'k', 'k1', 'k2', 'k3', 'k4', 'kerning', 'keypoints', 'keysplines', 'keytimes', 'lang', 'lengthadjust', 'letter-spacing', 'kernelmatrix', 'kernelunitlength', 'lighting-color', 'local', 'marker-end', 'marker-mid', 'marker-start', 'markerheight', 'markerunits', 'markerwidth', 'maskcontentunits', 'maskunits', 'max', 'mask', 'media', 'method', 'mode', 'min', 'name', 'numoctaves', 'offset', 'operator', 'opacity', 'order', 'orient', 'orientation', 'origin', 'overflow', 'paint-order', 'path', 'pathlength', 'patterncontentunits', 'patterntransform', 'patternunits', 'points', 'preservealpha', 'preserveaspectratio', 'primitiveunits', 'r', 'rx', 'ry', 'radius', 'refx', 'refy', 'repeatcount', 'repeatdur', 'restart', 'result', 'rotate', 'scale', 'seed', 'shape-rendering', 'specularconstant', 'specularexponent', 'spreadmethod', 'startoffset', 'stddeviation', 'stitchtiles', 'stop-color', 'stop-opacity', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-opacity', 'stroke', 'stroke-width', 'style', 'surfacescale', 'systemlanguage', 'tabindex', 'targetx', 'targety', 'transform', 'transform-origin', 'text-anchor', 'text-decoration', 'text-rendering', 'textlength', 'type', 'u1', 'u2', 'unicode', 'values', 'viewbox', 'visibility', 'version', 'vert-adv-y', 'vert-origin-x', 'vert-origin-y', 'width', 'word-spacing', 'wrap', 'writing-mode', 'xchannelselector', 'ychannelselector', 'x', 'x1', 'x2', 'xmlns', 'y', 'y1', 'y2', 'z', 'zoomandpan']);
		  var mathMl = freeze(['accent', 'accentunder', 'align', 'bevelled', 'close', 'columnsalign', 'columnlines', 'columnspan', 'denomalign', 'depth', 'dir', 'display', 'displaystyle', 'encoding', 'fence', 'frame', 'height', 'href', 'id', 'largeop', 'length', 'linethickness', 'lspace', 'lquote', 'mathbackground', 'mathcolor', 'mathsize', 'mathvariant', 'maxsize', 'minsize', 'movablelimits', 'notation', 'numalign', 'open', 'rowalign', 'rowlines', 'rowspacing', 'rowspan', 'rspace', 'rquote', 'scriptlevel', 'scriptminsize', 'scriptsizemultiplier', 'selection', 'separator', 'separators', 'stretchy', 'subscriptshift', 'supscriptshift', 'symmetric', 'voffset', 'width', 'xmlns']);
		  var xml = freeze(['xlink:href', 'xml:id', 'xlink:title', 'xml:space', 'xmlns:xlink']);

		  // eslint-disable-next-line unicorn/better-regex
		  var MUSTACHE_EXPR = seal(/\{\{[\w\W]*|[\w\W]*\}\}/gm); // Specify template detection regex for SAFE_FOR_TEMPLATES mode
		  var ERB_EXPR = seal(/<%[\w\W]*|[\w\W]*%>/gm);
		  var TMPLIT_EXPR = seal(/\${[\w\W]*}/gm);
		  var DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/); // eslint-disable-line no-useless-escape
		  var ARIA_ATTR = seal(/^aria-[\-\w]+$/); // eslint-disable-line no-useless-escape
		  var IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|cid|xmpp):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i // eslint-disable-line no-useless-escape
		  );
		  var IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);
		  var ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g // eslint-disable-line no-control-regex
		  );
		  var DOCTYPE_NAME = seal(/^html$/i);
		  var CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);

		  var getGlobal = function getGlobal() {
		    return typeof window === 'undefined' ? null : window;
		  };

		  /**
		   * Creates a no-op policy for internal use only.
		   * Don't export this function outside this module!
		   * @param {?TrustedTypePolicyFactory} trustedTypes The policy factory.
		   * @param {Document} document The document object (to determine policy name suffix)
		   * @return {?TrustedTypePolicy} The policy created (or null, if Trusted Types
		   * are not supported).
		   */
		  var _createTrustedTypesPolicy = function _createTrustedTypesPolicy(trustedTypes, document) {
		    if (_typeof(trustedTypes) !== 'object' || typeof trustedTypes.createPolicy !== 'function') {
		      return null;
		    }

		    // Allow the callers to control the unique policy name
		    // by adding a data-tt-policy-suffix to the script element with the DOMPurify.
		    // Policy creation with duplicate names throws in Trusted Types.
		    var suffix = null;
		    var ATTR_NAME = 'data-tt-policy-suffix';
		    if (document.currentScript && document.currentScript.hasAttribute(ATTR_NAME)) {
		      suffix = document.currentScript.getAttribute(ATTR_NAME);
		    }
		    var policyName = 'dompurify' + (suffix ? '#' + suffix : '');
		    try {
		      return trustedTypes.createPolicy(policyName, {
		        createHTML: function createHTML(html) {
		          return html;
		        },
		        createScriptURL: function createScriptURL(scriptUrl) {
		          return scriptUrl;
		        }
		      });
		    } catch (_) {
		      // Policy creation failed (most likely another DOMPurify script has
		      // already run). Skip creating the policy, as this will only cause errors
		      // if TT are enforced.
		      console.warn('TrustedTypes policy ' + policyName + ' could not be created.');
		      return null;
		    }
		  };
		  function createDOMPurify() {
		    var window = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : getGlobal();
		    var DOMPurify = function DOMPurify(root) {
		      return createDOMPurify(root);
		    };

		    /**
		     * Version label, exposed for easier checks
		     * if DOMPurify is up to date or not
		     */
		    DOMPurify.version = '2.5.8';

		    /**
		     * Array of elements that DOMPurify removed during sanitation.
		     * Empty if nothing was removed.
		     */
		    DOMPurify.removed = [];
		    if (!window || !window.document || window.document.nodeType !== 9) {
		      // Not running in a browser, provide a factory function
		      // so that you can pass your own Window
		      DOMPurify.isSupported = false;
		      return DOMPurify;
		    }
		    var originalDocument = window.document;
		    var document = window.document;
		    var DocumentFragment = window.DocumentFragment,
		      HTMLTemplateElement = window.HTMLTemplateElement,
		      Node = window.Node,
		      Element = window.Element,
		      NodeFilter = window.NodeFilter,
		      _window$NamedNodeMap = window.NamedNodeMap,
		      NamedNodeMap = _window$NamedNodeMap === void 0 ? window.NamedNodeMap || window.MozNamedAttrMap : _window$NamedNodeMap,
		      HTMLFormElement = window.HTMLFormElement,
		      DOMParser = window.DOMParser,
		      trustedTypes = window.trustedTypes;
		    var ElementPrototype = Element.prototype;
		    var cloneNode = lookupGetter(ElementPrototype, 'cloneNode');
		    var getNextSibling = lookupGetter(ElementPrototype, 'nextSibling');
		    var getChildNodes = lookupGetter(ElementPrototype, 'childNodes');
		    var getParentNode = lookupGetter(ElementPrototype, 'parentNode');

		    // As per issue #47, the web-components registry is inherited by a
		    // new document created via createHTMLDocument. As per the spec
		    // (http://w3c.github.io/webcomponents/spec/custom/#creating-and-passing-registries)
		    // a new empty registry is used when creating a template contents owner
		    // document, so we use that as our parent document to ensure nothing
		    // is inherited.
		    if (typeof HTMLTemplateElement === 'function') {
		      var template = document.createElement('template');
		      if (template.content && template.content.ownerDocument) {
		        document = template.content.ownerDocument;
		      }
		    }
		    var trustedTypesPolicy = _createTrustedTypesPolicy(trustedTypes, originalDocument);
		    var emptyHTML = trustedTypesPolicy ? trustedTypesPolicy.createHTML('') : '';
		    var _document = document,
		      implementation = _document.implementation,
		      createNodeIterator = _document.createNodeIterator,
		      createDocumentFragment = _document.createDocumentFragment,
		      getElementsByTagName = _document.getElementsByTagName;
		    var importNode = originalDocument.importNode;
		    var documentMode = {};
		    try {
		      documentMode = clone(document).documentMode ? document.documentMode : {};
		    } catch (_) {}
		    var hooks = {};

		    /**
		     * Expose whether this browser supports running the full DOMPurify.
		     */
		    DOMPurify.isSupported = typeof getParentNode === 'function' && implementation && implementation.createHTMLDocument !== undefined && documentMode !== 9;
		    var MUSTACHE_EXPR$1 = MUSTACHE_EXPR,
		      ERB_EXPR$1 = ERB_EXPR,
		      TMPLIT_EXPR$1 = TMPLIT_EXPR,
		      DATA_ATTR$1 = DATA_ATTR,
		      ARIA_ATTR$1 = ARIA_ATTR,
		      IS_SCRIPT_OR_DATA$1 = IS_SCRIPT_OR_DATA,
		      ATTR_WHITESPACE$1 = ATTR_WHITESPACE,
		      CUSTOM_ELEMENT$1 = CUSTOM_ELEMENT;
		    var IS_ALLOWED_URI$1 = IS_ALLOWED_URI;

		    /**
		     * We consider the elements and attributes below to be safe. Ideally
		     * don't add any new ones but feel free to remove unwanted ones.
		     */

		    /* allowed element names */
		    var ALLOWED_TAGS = null;
		    var DEFAULT_ALLOWED_TAGS = addToSet({}, [].concat(_toConsumableArray(html$1), _toConsumableArray(svg$1), _toConsumableArray(svgFilters), _toConsumableArray(mathMl$1), _toConsumableArray(text)));

		    /* Allowed attribute names */
		    var ALLOWED_ATTR = null;
		    var DEFAULT_ALLOWED_ATTR = addToSet({}, [].concat(_toConsumableArray(html), _toConsumableArray(svg), _toConsumableArray(mathMl), _toConsumableArray(xml)));

		    /*
		     * Configure how DOMPUrify should handle custom elements and their attributes as well as customized built-in elements.
		     * @property {RegExp|Function|null} tagNameCheck one of [null, regexPattern, predicate]. Default: `null` (disallow any custom elements)
		     * @property {RegExp|Function|null} attributeNameCheck one of [null, regexPattern, predicate]. Default: `null` (disallow any attributes not on the allow list)
		     * @property {boolean} allowCustomizedBuiltInElements allow custom elements derived from built-ins if they pass CUSTOM_ELEMENT_HANDLING.tagNameCheck. Default: `false`.
		     */
		    var CUSTOM_ELEMENT_HANDLING = Object.seal(Object.create(null, {
		      tagNameCheck: {
		        writable: true,
		        configurable: false,
		        enumerable: true,
		        value: null
		      },
		      attributeNameCheck: {
		        writable: true,
		        configurable: false,
		        enumerable: true,
		        value: null
		      },
		      allowCustomizedBuiltInElements: {
		        writable: true,
		        configurable: false,
		        enumerable: true,
		        value: false
		      }
		    }));

		    /* Explicitly forbidden tags (overrides ALLOWED_TAGS/ADD_TAGS) */
		    var FORBID_TAGS = null;

		    /* Explicitly forbidden attributes (overrides ALLOWED_ATTR/ADD_ATTR) */
		    var FORBID_ATTR = null;

		    /* Decide if ARIA attributes are okay */
		    var ALLOW_ARIA_ATTR = true;

		    /* Decide if custom data attributes are okay */
		    var ALLOW_DATA_ATTR = true;

		    /* Decide if unknown protocols are okay */
		    var ALLOW_UNKNOWN_PROTOCOLS = false;

		    /* Decide if self-closing tags in attributes are allowed.
		     * Usually removed due to a mXSS issue in jQuery 3.0 */
		    var ALLOW_SELF_CLOSE_IN_ATTR = true;

		    /* Output should be safe for common template engines.
		     * This means, DOMPurify removes data attributes, mustaches and ERB
		     */
		    var SAFE_FOR_TEMPLATES = false;

		    /* Output should be safe even for XML used within HTML and alike.
		     * This means, DOMPurify removes comments when containing risky content.
		     */
		    var SAFE_FOR_XML = true;

		    /* Decide if document with <html>... should be returned */
		    var WHOLE_DOCUMENT = false;

		    /* Track whether config is already set on this instance of DOMPurify. */
		    var SET_CONFIG = false;

		    /* Decide if all elements (e.g. style, script) must be children of
		     * document.body. By default, browsers might move them to document.head */
		    var FORCE_BODY = false;

		    /* Decide if a DOM `HTMLBodyElement` should be returned, instead of a html
		     * string (or a TrustedHTML object if Trusted Types are supported).
		     * If `WHOLE_DOCUMENT` is enabled a `HTMLHtmlElement` will be returned instead
		     */
		    var RETURN_DOM = false;

		    /* Decide if a DOM `DocumentFragment` should be returned, instead of a html
		     * string  (or a TrustedHTML object if Trusted Types are supported) */
		    var RETURN_DOM_FRAGMENT = false;

		    /* Try to return a Trusted Type object instead of a string, return a string in
		     * case Trusted Types are not supported  */
		    var RETURN_TRUSTED_TYPE = false;

		    /* Output should be free from DOM clobbering attacks?
		     * This sanitizes markups named with colliding, clobberable built-in DOM APIs.
		     */
		    var SANITIZE_DOM = true;

		    /* Achieve full DOM Clobbering protection by isolating the namespace of named
		     * properties and JS variables, mitigating attacks that abuse the HTML/DOM spec rules.
		     *
		     * HTML/DOM spec rules that enable DOM Clobbering:
		     *   - Named Access on Window (§7.3.3)
		     *   - DOM Tree Accessors (§3.1.5)
		     *   - Form Element Parent-Child Relations (§4.10.3)
		     *   - Iframe srcdoc / Nested WindowProxies (§4.8.5)
		     *   - HTMLCollection (§4.2.10.2)
		     *
		     * Namespace isolation is implemented by prefixing `id` and `name` attributes
		     * with a constant string, i.e., `user-content-`
		     */
		    var SANITIZE_NAMED_PROPS = false;
		    var SANITIZE_NAMED_PROPS_PREFIX = 'user-content-';

		    /* Keep element content when removing element? */
		    var KEEP_CONTENT = true;

		    /* If a `Node` is passed to sanitize(), then performs sanitization in-place instead
		     * of importing it into a new Document and returning a sanitized copy */
		    var IN_PLACE = false;

		    /* Allow usage of profiles like html, svg and mathMl */
		    var USE_PROFILES = {};

		    /* Tags to ignore content of when KEEP_CONTENT is true */
		    var FORBID_CONTENTS = null;
		    var DEFAULT_FORBID_CONTENTS = addToSet({}, ['annotation-xml', 'audio', 'colgroup', 'desc', 'foreignobject', 'head', 'iframe', 'math', 'mi', 'mn', 'mo', 'ms', 'mtext', 'noembed', 'noframes', 'noscript', 'plaintext', 'script', 'style', 'svg', 'template', 'thead', 'title', 'video', 'xmp']);

		    /* Tags that are safe for data: URIs */
		    var DATA_URI_TAGS = null;
		    var DEFAULT_DATA_URI_TAGS = addToSet({}, ['audio', 'video', 'img', 'source', 'image', 'track']);

		    /* Attributes safe for values like "javascript:" */
		    var URI_SAFE_ATTRIBUTES = null;
		    var DEFAULT_URI_SAFE_ATTRIBUTES = addToSet({}, ['alt', 'class', 'for', 'id', 'label', 'name', 'pattern', 'placeholder', 'role', 'summary', 'title', 'value', 'style', 'xmlns']);
		    var MATHML_NAMESPACE = 'http://www.w3.org/1998/Math/MathML';
		    var SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
		    var HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';
		    /* Document namespace */
		    var NAMESPACE = HTML_NAMESPACE;
		    var IS_EMPTY_INPUT = false;

		    /* Allowed XHTML+XML namespaces */
		    var ALLOWED_NAMESPACES = null;
		    var DEFAULT_ALLOWED_NAMESPACES = addToSet({}, [MATHML_NAMESPACE, SVG_NAMESPACE, HTML_NAMESPACE], stringToString);

		    /* Parsing of strict XHTML documents */
		    var PARSER_MEDIA_TYPE;
		    var SUPPORTED_PARSER_MEDIA_TYPES = ['application/xhtml+xml', 'text/html'];
		    var DEFAULT_PARSER_MEDIA_TYPE = 'text/html';
		    var transformCaseFunc;

		    /* Keep a reference to config to pass to hooks */
		    var CONFIG = null;

		    /* Ideally, do not touch anything below this line */
		    /* ______________________________________________ */

		    var formElement = document.createElement('form');
		    var isRegexOrFunction = function isRegexOrFunction(testValue) {
		      return testValue instanceof RegExp || testValue instanceof Function;
		    };

		    /**
		     * _parseConfig
		     *
		     * @param  {Object} cfg optional config literal
		     */
		    // eslint-disable-next-line complexity
		    var _parseConfig = function _parseConfig(cfg) {
		      if (CONFIG && CONFIG === cfg) {
		        return;
		      }

		      /* Shield configuration object from tampering */
		      if (!cfg || _typeof(cfg) !== 'object') {
		        cfg = {};
		      }

		      /* Shield configuration object from prototype pollution */
		      cfg = clone(cfg);
		      PARSER_MEDIA_TYPE =
		      // eslint-disable-next-line unicorn/prefer-includes
		      SUPPORTED_PARSER_MEDIA_TYPES.indexOf(cfg.PARSER_MEDIA_TYPE) === -1 ? PARSER_MEDIA_TYPE = DEFAULT_PARSER_MEDIA_TYPE : PARSER_MEDIA_TYPE = cfg.PARSER_MEDIA_TYPE;

		      // HTML tags and attributes are not case-sensitive, converting to lowercase. Keeping XHTML as is.
		      transformCaseFunc = PARSER_MEDIA_TYPE === 'application/xhtml+xml' ? stringToString : stringToLowerCase;

		      /* Set configuration parameters */
		      ALLOWED_TAGS = 'ALLOWED_TAGS' in cfg ? addToSet({}, cfg.ALLOWED_TAGS, transformCaseFunc) : DEFAULT_ALLOWED_TAGS;
		      ALLOWED_ATTR = 'ALLOWED_ATTR' in cfg ? addToSet({}, cfg.ALLOWED_ATTR, transformCaseFunc) : DEFAULT_ALLOWED_ATTR;
		      ALLOWED_NAMESPACES = 'ALLOWED_NAMESPACES' in cfg ? addToSet({}, cfg.ALLOWED_NAMESPACES, stringToString) : DEFAULT_ALLOWED_NAMESPACES;
		      URI_SAFE_ATTRIBUTES = 'ADD_URI_SAFE_ATTR' in cfg ? addToSet(clone(DEFAULT_URI_SAFE_ATTRIBUTES),
		      // eslint-disable-line indent
		      cfg.ADD_URI_SAFE_ATTR,
		      // eslint-disable-line indent
		      transformCaseFunc // eslint-disable-line indent
		      ) // eslint-disable-line indent
		      : DEFAULT_URI_SAFE_ATTRIBUTES;
		      DATA_URI_TAGS = 'ADD_DATA_URI_TAGS' in cfg ? addToSet(clone(DEFAULT_DATA_URI_TAGS),
		      // eslint-disable-line indent
		      cfg.ADD_DATA_URI_TAGS,
		      // eslint-disable-line indent
		      transformCaseFunc // eslint-disable-line indent
		      ) // eslint-disable-line indent
		      : DEFAULT_DATA_URI_TAGS;
		      FORBID_CONTENTS = 'FORBID_CONTENTS' in cfg ? addToSet({}, cfg.FORBID_CONTENTS, transformCaseFunc) : DEFAULT_FORBID_CONTENTS;
		      FORBID_TAGS = 'FORBID_TAGS' in cfg ? addToSet({}, cfg.FORBID_TAGS, transformCaseFunc) : {};
		      FORBID_ATTR = 'FORBID_ATTR' in cfg ? addToSet({}, cfg.FORBID_ATTR, transformCaseFunc) : {};
		      USE_PROFILES = 'USE_PROFILES' in cfg ? cfg.USE_PROFILES : false;
		      ALLOW_ARIA_ATTR = cfg.ALLOW_ARIA_ATTR !== false; // Default true
		      ALLOW_DATA_ATTR = cfg.ALLOW_DATA_ATTR !== false; // Default true
		      ALLOW_UNKNOWN_PROTOCOLS = cfg.ALLOW_UNKNOWN_PROTOCOLS || false; // Default false
		      ALLOW_SELF_CLOSE_IN_ATTR = cfg.ALLOW_SELF_CLOSE_IN_ATTR !== false; // Default true
		      SAFE_FOR_TEMPLATES = cfg.SAFE_FOR_TEMPLATES || false; // Default false
		      SAFE_FOR_XML = cfg.SAFE_FOR_XML !== false; // Default true
		      WHOLE_DOCUMENT = cfg.WHOLE_DOCUMENT || false; // Default false
		      RETURN_DOM = cfg.RETURN_DOM || false; // Default false
		      RETURN_DOM_FRAGMENT = cfg.RETURN_DOM_FRAGMENT || false; // Default false
		      RETURN_TRUSTED_TYPE = cfg.RETURN_TRUSTED_TYPE || false; // Default false
		      FORCE_BODY = cfg.FORCE_BODY || false; // Default false
		      SANITIZE_DOM = cfg.SANITIZE_DOM !== false; // Default true
		      SANITIZE_NAMED_PROPS = cfg.SANITIZE_NAMED_PROPS || false; // Default false
		      KEEP_CONTENT = cfg.KEEP_CONTENT !== false; // Default true
		      IN_PLACE = cfg.IN_PLACE || false; // Default false
		      IS_ALLOWED_URI$1 = cfg.ALLOWED_URI_REGEXP || IS_ALLOWED_URI$1;
		      NAMESPACE = cfg.NAMESPACE || HTML_NAMESPACE;
		      CUSTOM_ELEMENT_HANDLING = cfg.CUSTOM_ELEMENT_HANDLING || {};
		      if (cfg.CUSTOM_ELEMENT_HANDLING && isRegexOrFunction(cfg.CUSTOM_ELEMENT_HANDLING.tagNameCheck)) {
		        CUSTOM_ELEMENT_HANDLING.tagNameCheck = cfg.CUSTOM_ELEMENT_HANDLING.tagNameCheck;
		      }
		      if (cfg.CUSTOM_ELEMENT_HANDLING && isRegexOrFunction(cfg.CUSTOM_ELEMENT_HANDLING.attributeNameCheck)) {
		        CUSTOM_ELEMENT_HANDLING.attributeNameCheck = cfg.CUSTOM_ELEMENT_HANDLING.attributeNameCheck;
		      }
		      if (cfg.CUSTOM_ELEMENT_HANDLING && typeof cfg.CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements === 'boolean') {
		        CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = cfg.CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements;
		      }
		      if (SAFE_FOR_TEMPLATES) {
		        ALLOW_DATA_ATTR = false;
		      }
		      if (RETURN_DOM_FRAGMENT) {
		        RETURN_DOM = true;
		      }

		      /* Parse profile info */
		      if (USE_PROFILES) {
		        ALLOWED_TAGS = addToSet({}, _toConsumableArray(text));
		        ALLOWED_ATTR = [];
		        if (USE_PROFILES.html === true) {
		          addToSet(ALLOWED_TAGS, html$1);
		          addToSet(ALLOWED_ATTR, html);
		        }
		        if (USE_PROFILES.svg === true) {
		          addToSet(ALLOWED_TAGS, svg$1);
		          addToSet(ALLOWED_ATTR, svg);
		          addToSet(ALLOWED_ATTR, xml);
		        }
		        if (USE_PROFILES.svgFilters === true) {
		          addToSet(ALLOWED_TAGS, svgFilters);
		          addToSet(ALLOWED_ATTR, svg);
		          addToSet(ALLOWED_ATTR, xml);
		        }
		        if (USE_PROFILES.mathMl === true) {
		          addToSet(ALLOWED_TAGS, mathMl$1);
		          addToSet(ALLOWED_ATTR, mathMl);
		          addToSet(ALLOWED_ATTR, xml);
		        }
		      }

		      /* Merge configuration parameters */
		      if (cfg.ADD_TAGS) {
		        if (ALLOWED_TAGS === DEFAULT_ALLOWED_TAGS) {
		          ALLOWED_TAGS = clone(ALLOWED_TAGS);
		        }
		        addToSet(ALLOWED_TAGS, cfg.ADD_TAGS, transformCaseFunc);
		      }
		      if (cfg.ADD_ATTR) {
		        if (ALLOWED_ATTR === DEFAULT_ALLOWED_ATTR) {
		          ALLOWED_ATTR = clone(ALLOWED_ATTR);
		        }
		        addToSet(ALLOWED_ATTR, cfg.ADD_ATTR, transformCaseFunc);
		      }
		      if (cfg.ADD_URI_SAFE_ATTR) {
		        addToSet(URI_SAFE_ATTRIBUTES, cfg.ADD_URI_SAFE_ATTR, transformCaseFunc);
		      }
		      if (cfg.FORBID_CONTENTS) {
		        if (FORBID_CONTENTS === DEFAULT_FORBID_CONTENTS) {
		          FORBID_CONTENTS = clone(FORBID_CONTENTS);
		        }
		        addToSet(FORBID_CONTENTS, cfg.FORBID_CONTENTS, transformCaseFunc);
		      }

		      /* Add #text in case KEEP_CONTENT is set to true */
		      if (KEEP_CONTENT) {
		        ALLOWED_TAGS['#text'] = true;
		      }

		      /* Add html, head and body to ALLOWED_TAGS in case WHOLE_DOCUMENT is true */
		      if (WHOLE_DOCUMENT) {
		        addToSet(ALLOWED_TAGS, ['html', 'head', 'body']);
		      }

		      /* Add tbody to ALLOWED_TAGS in case tables are permitted, see #286, #365 */
		      if (ALLOWED_TAGS.table) {
		        addToSet(ALLOWED_TAGS, ['tbody']);
		        delete FORBID_TAGS.tbody;
		      }

		      // Prevent further manipulation of configuration.
		      // Not available in IE8, Safari 5, etc.
		      if (freeze) {
		        freeze(cfg);
		      }
		      CONFIG = cfg;
		    };
		    var MATHML_TEXT_INTEGRATION_POINTS = addToSet({}, ['mi', 'mo', 'mn', 'ms', 'mtext']);
		    var HTML_INTEGRATION_POINTS = addToSet({}, ['annotation-xml']);

		    // Certain elements are allowed in both SVG and HTML
		    // namespace. We need to specify them explicitly
		    // so that they don't get erroneously deleted from
		    // HTML namespace.
		    var COMMON_SVG_AND_HTML_ELEMENTS = addToSet({}, ['title', 'style', 'font', 'a', 'script']);

		    /* Keep track of all possible SVG and MathML tags
		     * so that we can perform the namespace checks
		     * correctly. */
		    var ALL_SVG_TAGS = addToSet({}, svg$1);
		    addToSet(ALL_SVG_TAGS, svgFilters);
		    addToSet(ALL_SVG_TAGS, svgDisallowed);
		    var ALL_MATHML_TAGS = addToSet({}, mathMl$1);
		    addToSet(ALL_MATHML_TAGS, mathMlDisallowed);

		    /**
		     *
		     *
		     * @param  {Element} element a DOM element whose namespace is being checked
		     * @returns {boolean} Return false if the element has a
		     *  namespace that a spec-compliant parser would never
		     *  return. Return true otherwise.
		     */
		    var _checkValidNamespace = function _checkValidNamespace(element) {
		      var parent = getParentNode(element);

		      // In JSDOM, if we're inside shadow DOM, then parentNode
		      // can be null. We just simulate parent in this case.
		      if (!parent || !parent.tagName) {
		        parent = {
		          namespaceURI: NAMESPACE,
		          tagName: 'template'
		        };
		      }
		      var tagName = stringToLowerCase(element.tagName);
		      var parentTagName = stringToLowerCase(parent.tagName);
		      if (!ALLOWED_NAMESPACES[element.namespaceURI]) {
		        return false;
		      }
		      if (element.namespaceURI === SVG_NAMESPACE) {
		        // The only way to switch from HTML namespace to SVG
		        // is via <svg>. If it happens via any other tag, then
		        // it should be killed.
		        if (parent.namespaceURI === HTML_NAMESPACE) {
		          return tagName === 'svg';
		        }

		        // The only way to switch from MathML to SVG is via`
		        // svg if parent is either <annotation-xml> or MathML
		        // text integration points.
		        if (parent.namespaceURI === MATHML_NAMESPACE) {
		          return tagName === 'svg' && (parentTagName === 'annotation-xml' || MATHML_TEXT_INTEGRATION_POINTS[parentTagName]);
		        }

		        // We only allow elements that are defined in SVG
		        // spec. All others are disallowed in SVG namespace.
		        return Boolean(ALL_SVG_TAGS[tagName]);
		      }
		      if (element.namespaceURI === MATHML_NAMESPACE) {
		        // The only way to switch from HTML namespace to MathML
		        // is via <math>. If it happens via any other tag, then
		        // it should be killed.
		        if (parent.namespaceURI === HTML_NAMESPACE) {
		          return tagName === 'math';
		        }

		        // The only way to switch from SVG to MathML is via
		        // <math> and HTML integration points
		        if (parent.namespaceURI === SVG_NAMESPACE) {
		          return tagName === 'math' && HTML_INTEGRATION_POINTS[parentTagName];
		        }

		        // We only allow elements that are defined in MathML
		        // spec. All others are disallowed in MathML namespace.
		        return Boolean(ALL_MATHML_TAGS[tagName]);
		      }
		      if (element.namespaceURI === HTML_NAMESPACE) {
		        // The only way to switch from SVG to HTML is via
		        // HTML integration points, and from MathML to HTML
		        // is via MathML text integration points
		        if (parent.namespaceURI === SVG_NAMESPACE && !HTML_INTEGRATION_POINTS[parentTagName]) {
		          return false;
		        }
		        if (parent.namespaceURI === MATHML_NAMESPACE && !MATHML_TEXT_INTEGRATION_POINTS[parentTagName]) {
		          return false;
		        }

		        // We disallow tags that are specific for MathML
		        // or SVG and should never appear in HTML namespace
		        return !ALL_MATHML_TAGS[tagName] && (COMMON_SVG_AND_HTML_ELEMENTS[tagName] || !ALL_SVG_TAGS[tagName]);
		      }

		      // For XHTML and XML documents that support custom namespaces
		      if (PARSER_MEDIA_TYPE === 'application/xhtml+xml' && ALLOWED_NAMESPACES[element.namespaceURI]) {
		        return true;
		      }

		      // The code should never reach this place (this means
		      // that the element somehow got namespace that is not
		      // HTML, SVG, MathML or allowed via ALLOWED_NAMESPACES).
		      // Return false just in case.
		      return false;
		    };

		    /**
		     * _forceRemove
		     *
		     * @param  {Node} node a DOM node
		     */
		    var _forceRemove = function _forceRemove(node) {
		      arrayPush(DOMPurify.removed, {
		        element: node
		      });
		      try {
		        // eslint-disable-next-line unicorn/prefer-dom-node-remove
		        node.parentNode.removeChild(node);
		      } catch (_) {
		        try {
		          node.outerHTML = emptyHTML;
		        } catch (_) {
		          node.remove();
		        }
		      }
		    };

		    /**
		     * _removeAttribute
		     *
		     * @param  {String} name an Attribute name
		     * @param  {Node} node a DOM node
		     */
		    var _removeAttribute = function _removeAttribute(name, node) {
		      try {
		        arrayPush(DOMPurify.removed, {
		          attribute: node.getAttributeNode(name),
		          from: node
		        });
		      } catch (_) {
		        arrayPush(DOMPurify.removed, {
		          attribute: null,
		          from: node
		        });
		      }
		      node.removeAttribute(name);

		      // We void attribute values for unremovable "is"" attributes
		      if (name === 'is' && !ALLOWED_ATTR[name]) {
		        if (RETURN_DOM || RETURN_DOM_FRAGMENT) {
		          try {
		            _forceRemove(node);
		          } catch (_) {}
		        } else {
		          try {
		            node.setAttribute(name, '');
		          } catch (_) {}
		        }
		      }
		    };

		    /**
		     * _initDocument
		     *
		     * @param  {String} dirty a string of dirty markup
		     * @return {Document} a DOM, filled with the dirty markup
		     */
		    var _initDocument = function _initDocument(dirty) {
		      /* Create a HTML document */
		      var doc;
		      var leadingWhitespace;
		      if (FORCE_BODY) {
		        dirty = '<remove></remove>' + dirty;
		      } else {
		        /* If FORCE_BODY isn't used, leading whitespace needs to be preserved manually */
		        var matches = stringMatch(dirty, /^[\r\n\t ]+/);
		        leadingWhitespace = matches && matches[0];
		      }
		      if (PARSER_MEDIA_TYPE === 'application/xhtml+xml' && NAMESPACE === HTML_NAMESPACE) {
		        // Root of XHTML doc must contain xmlns declaration (see https://www.w3.org/TR/xhtml1/normative.html#strict)
		        dirty = '<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>' + dirty + '</body></html>';
		      }
		      var dirtyPayload = trustedTypesPolicy ? trustedTypesPolicy.createHTML(dirty) : dirty;
		      /*
		       * Use the DOMParser API by default, fallback later if needs be
		       * DOMParser not work for svg when has multiple root element.
		       */
		      if (NAMESPACE === HTML_NAMESPACE) {
		        try {
		          doc = new DOMParser().parseFromString(dirtyPayload, PARSER_MEDIA_TYPE);
		        } catch (_) {}
		      }

		      /* Use createHTMLDocument in case DOMParser is not available */
		      if (!doc || !doc.documentElement) {
		        doc = implementation.createDocument(NAMESPACE, 'template', null);
		        try {
		          doc.documentElement.innerHTML = IS_EMPTY_INPUT ? emptyHTML : dirtyPayload;
		        } catch (_) {
		          // Syntax error if dirtyPayload is invalid xml
		        }
		      }
		      var body = doc.body || doc.documentElement;
		      if (dirty && leadingWhitespace) {
		        body.insertBefore(document.createTextNode(leadingWhitespace), body.childNodes[0] || null);
		      }

		      /* Work on whole document or just its body */
		      if (NAMESPACE === HTML_NAMESPACE) {
		        return getElementsByTagName.call(doc, WHOLE_DOCUMENT ? 'html' : 'body')[0];
		      }
		      return WHOLE_DOCUMENT ? doc.documentElement : body;
		    };

		    /**
		     * _createIterator
		     *
		     * @param  {Document} root document/fragment to create iterator for
		     * @return {Iterator} iterator instance
		     */
		    var _createIterator = function _createIterator(root) {
		      return createNodeIterator.call(root.ownerDocument || root, root,
		      // eslint-disable-next-line no-bitwise
		      NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT | NodeFilter.SHOW_PROCESSING_INSTRUCTION | NodeFilter.SHOW_CDATA_SECTION, null, false);
		    };

		    /**
		     * _isClobbered
		     *
		     * @param  {Node} elm element to check for clobbering attacks
		     * @return {Boolean} true if clobbered, false if safe
		     */
		    var _isClobbered = function _isClobbered(elm) {
		      return elm instanceof HTMLFormElement && (typeof elm.nodeName !== 'string' || typeof elm.textContent !== 'string' || typeof elm.removeChild !== 'function' || !(elm.attributes instanceof NamedNodeMap) || typeof elm.removeAttribute !== 'function' || typeof elm.setAttribute !== 'function' || typeof elm.namespaceURI !== 'string' || typeof elm.insertBefore !== 'function' || typeof elm.hasChildNodes !== 'function');
		    };

		    /**
		     * _isNode
		     *
		     * @param  {Node} obj object to check whether it's a DOM node
		     * @return {Boolean} true is object is a DOM node
		     */
		    var _isNode = function _isNode(object) {
		      return _typeof(Node) === 'object' ? object instanceof Node : object && _typeof(object) === 'object' && typeof object.nodeType === 'number' && typeof object.nodeName === 'string';
		    };

		    /**
		     * _executeHook
		     * Execute user configurable hooks
		     *
		     * @param  {String} entryPoint  Name of the hook's entry point
		     * @param  {Node} currentNode node to work on with the hook
		     * @param  {Object} data additional hook parameters
		     */
		    var _executeHook = function _executeHook(entryPoint, currentNode, data) {
		      if (!hooks[entryPoint]) {
		        return;
		      }
		      arrayForEach(hooks[entryPoint], function (hook) {
		        hook.call(DOMPurify, currentNode, data, CONFIG);
		      });
		    };

		    /**
		     * _sanitizeElements
		     *
		     * @protect nodeName
		     * @protect textContent
		     * @protect removeChild
		     *
		     * @param   {Node} currentNode to check for permission to exist
		     * @return  {Boolean} true if node was killed, false if left alive
		     */
		    var _sanitizeElements = function _sanitizeElements(currentNode) {
		      var content;

		      /* Execute a hook if present */
		      _executeHook('beforeSanitizeElements', currentNode, null);

		      /* Check if element is clobbered or can clobber */
		      if (_isClobbered(currentNode)) {
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Check if tagname contains Unicode */
		      if (regExpTest(/[\u0080-\uFFFF]/, currentNode.nodeName)) {
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Now let's check the element's type and name */
		      var tagName = transformCaseFunc(currentNode.nodeName);

		      /* Execute a hook if present */
		      _executeHook('uponSanitizeElement', currentNode, {
		        tagName: tagName,
		        allowedTags: ALLOWED_TAGS
		      });

		      /* Detect mXSS attempts abusing namespace confusion */
		      if (currentNode.hasChildNodes() && !_isNode(currentNode.firstElementChild) && (!_isNode(currentNode.content) || !_isNode(currentNode.content.firstElementChild)) && regExpTest(/<[/\w]/g, currentNode.innerHTML) && regExpTest(/<[/\w]/g, currentNode.textContent)) {
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Mitigate a problem with templates inside select */
		      if (tagName === 'select' && regExpTest(/<template/i, currentNode.innerHTML)) {
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Remove any ocurrence of processing instructions */
		      if (currentNode.nodeType === 7) {
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Remove any kind of possibly harmful comments */
		      if (SAFE_FOR_XML && currentNode.nodeType === 8 && regExpTest(/<[/\w]/g, currentNode.data)) {
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Remove element if anything forbids its presence */
		      if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
		        /* Check if we have a custom element to handle */
		        if (!FORBID_TAGS[tagName] && _basicCustomElementTest(tagName)) {
		          if (CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof RegExp && regExpTest(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName)) return false;
		          if (CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof Function && CUSTOM_ELEMENT_HANDLING.tagNameCheck(tagName)) return false;
		        }

		        /* Keep content except for bad-listed elements */
		        if (KEEP_CONTENT && !FORBID_CONTENTS[tagName]) {
		          var parentNode = getParentNode(currentNode) || currentNode.parentNode;
		          var childNodes = getChildNodes(currentNode) || currentNode.childNodes;
		          if (childNodes && parentNode) {
		            var childCount = childNodes.length;
		            for (var i = childCount - 1; i >= 0; --i) {
		              var childClone = cloneNode(childNodes[i], true);
		              childClone.__removalCount = (currentNode.__removalCount || 0) + 1;
		              parentNode.insertBefore(childClone, getNextSibling(currentNode));
		            }
		          }
		        }
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Check whether element has a valid namespace */
		      if (currentNode instanceof Element && !_checkValidNamespace(currentNode)) {
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Make sure that older browsers don't get fallback-tag mXSS */
		      if ((tagName === 'noscript' || tagName === 'noembed' || tagName === 'noframes') && regExpTest(/<\/no(script|embed|frames)/i, currentNode.innerHTML)) {
		        _forceRemove(currentNode);
		        return true;
		      }

		      /* Sanitize element content to be template-safe */
		      if (SAFE_FOR_TEMPLATES && currentNode.nodeType === 3) {
		        /* Get the element's text content */
		        content = currentNode.textContent;
		        content = stringReplace(content, MUSTACHE_EXPR$1, ' ');
		        content = stringReplace(content, ERB_EXPR$1, ' ');
		        content = stringReplace(content, TMPLIT_EXPR$1, ' ');
		        if (currentNode.textContent !== content) {
		          arrayPush(DOMPurify.removed, {
		            element: currentNode.cloneNode()
		          });
		          currentNode.textContent = content;
		        }
		      }

		      /* Execute a hook if present */
		      _executeHook('afterSanitizeElements', currentNode, null);
		      return false;
		    };

		    /**
		     * _isValidAttribute
		     *
		     * @param  {string} lcTag Lowercase tag name of containing element.
		     * @param  {string} lcName Lowercase attribute name.
		     * @param  {string} value Attribute value.
		     * @return {Boolean} Returns true if `value` is valid, otherwise false.
		     */
		    // eslint-disable-next-line complexity
		    var _isValidAttribute = function _isValidAttribute(lcTag, lcName, value) {
		      /* Make sure attribute cannot clobber */
		      if (SANITIZE_DOM && (lcName === 'id' || lcName === 'name') && (value in document || value in formElement)) {
		        return false;
		      }

		      /* Allow valid data-* attributes: At least one character after "-"
		          (https://html.spec.whatwg.org/multipage/dom.html#embedding-custom-non-visible-data-with-the-data-*-attributes)
		          XML-compatible (https://html.spec.whatwg.org/multipage/infrastructure.html#xml-compatible and http://www.w3.org/TR/xml/#d0e804)
		          We don't need to check the value; it's always URI safe. */
		      if (ALLOW_DATA_ATTR && !FORBID_ATTR[lcName] && regExpTest(DATA_ATTR$1, lcName)) ; else if (ALLOW_ARIA_ATTR && regExpTest(ARIA_ATTR$1, lcName)) ; else if (!ALLOWED_ATTR[lcName] || FORBID_ATTR[lcName]) {
		        if (
		        // First condition does a very basic check if a) it's basically a valid custom element tagname AND
		        // b) if the tagName passes whatever the user has configured for CUSTOM_ELEMENT_HANDLING.tagNameCheck
		        // and c) if the attribute name passes whatever the user has configured for CUSTOM_ELEMENT_HANDLING.attributeNameCheck
		        _basicCustomElementTest(lcTag) && (CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof RegExp && regExpTest(CUSTOM_ELEMENT_HANDLING.tagNameCheck, lcTag) || CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof Function && CUSTOM_ELEMENT_HANDLING.tagNameCheck(lcTag)) && (CUSTOM_ELEMENT_HANDLING.attributeNameCheck instanceof RegExp && regExpTest(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, lcName) || CUSTOM_ELEMENT_HANDLING.attributeNameCheck instanceof Function && CUSTOM_ELEMENT_HANDLING.attributeNameCheck(lcName)) ||
		        // Alternative, second condition checks if it's an `is`-attribute, AND
		        // the value passes whatever the user has configured for CUSTOM_ELEMENT_HANDLING.tagNameCheck
		        lcName === 'is' && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && (CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof RegExp && regExpTest(CUSTOM_ELEMENT_HANDLING.tagNameCheck, value) || CUSTOM_ELEMENT_HANDLING.tagNameCheck instanceof Function && CUSTOM_ELEMENT_HANDLING.tagNameCheck(value))) ; else {
		          return false;
		        }
		        /* Check value is safe. First, is attr inert? If so, is safe */
		      } else if (URI_SAFE_ATTRIBUTES[lcName]) ; else if (regExpTest(IS_ALLOWED_URI$1, stringReplace(value, ATTR_WHITESPACE$1, ''))) ; else if ((lcName === 'src' || lcName === 'xlink:href' || lcName === 'href') && lcTag !== 'script' && stringIndexOf(value, 'data:') === 0 && DATA_URI_TAGS[lcTag]) ; else if (ALLOW_UNKNOWN_PROTOCOLS && !regExpTest(IS_SCRIPT_OR_DATA$1, stringReplace(value, ATTR_WHITESPACE$1, ''))) ; else if (value) {
		        return false;
		      } else ;
		      return true;
		    };

		    /**
		     * _basicCustomElementCheck
		     * checks if at least one dash is included in tagName, and it's not the first char
		     * for more sophisticated checking see https://github.com/sindresorhus/validate-element-name
		     * @param {string} tagName name of the tag of the node to sanitize
		     */
		    var _basicCustomElementTest = function _basicCustomElementTest(tagName) {
		      return tagName !== 'annotation-xml' && stringMatch(tagName, CUSTOM_ELEMENT$1);
		    };

		    /**
		     * _sanitizeAttributes
		     *
		     * @protect attributes
		     * @protect nodeName
		     * @protect removeAttribute
		     * @protect setAttribute
		     *
		     * @param  {Node} currentNode to sanitize
		     */
		    var _sanitizeAttributes = function _sanitizeAttributes(currentNode) {
		      var attr;
		      var value;
		      var lcName;
		      var l;
		      /* Execute a hook if present */
		      _executeHook('beforeSanitizeAttributes', currentNode, null);
		      var attributes = currentNode.attributes;

		      /* Check if we have attributes; if not we might have a text node */
		      if (!attributes || _isClobbered(currentNode)) {
		        return;
		      }
		      var hookEvent = {
		        attrName: '',
		        attrValue: '',
		        keepAttr: true,
		        allowedAttributes: ALLOWED_ATTR
		      };
		      l = attributes.length;

		      /* Go backwards over all attributes; safely remove bad ones */
		      while (l--) {
		        attr = attributes[l];
		        var _attr = attr,
		          name = _attr.name,
		          namespaceURI = _attr.namespaceURI;
		        value = name === 'value' ? attr.value : stringTrim(attr.value);
		        lcName = transformCaseFunc(name);

		        /* Execute a hook if present */
		        hookEvent.attrName = lcName;
		        hookEvent.attrValue = value;
		        hookEvent.keepAttr = true;
		        hookEvent.forceKeepAttr = undefined; // Allows developers to see this is a property they can set
		        _executeHook('uponSanitizeAttribute', currentNode, hookEvent);
		        value = hookEvent.attrValue;

		        /* Did the hooks approve of the attribute? */
		        if (hookEvent.forceKeepAttr) {
		          continue;
		        }

		        /* Remove attribute */
		        _removeAttribute(name, currentNode);

		        /* Did the hooks approve of the attribute? */
		        if (!hookEvent.keepAttr) {
		          continue;
		        }

		        /* Work around a security issue in jQuery 3.0 */
		        if (!ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(/\/>/i, value)) {
		          _removeAttribute(name, currentNode);
		          continue;
		        }

		        /* Sanitize attribute content to be template-safe */
		        if (SAFE_FOR_TEMPLATES) {
		          value = stringReplace(value, MUSTACHE_EXPR$1, ' ');
		          value = stringReplace(value, ERB_EXPR$1, ' ');
		          value = stringReplace(value, TMPLIT_EXPR$1, ' ');
		        }

		        /* Is `value` valid for this attribute? */
		        var lcTag = transformCaseFunc(currentNode.nodeName);
		        if (!_isValidAttribute(lcTag, lcName, value)) {
		          continue;
		        }

		        /* Full DOM Clobbering protection via namespace isolation,
		         * Prefix id and name attributes with `user-content-`
		         */
		        if (SANITIZE_NAMED_PROPS && (lcName === 'id' || lcName === 'name')) {
		          // Remove the attribute with this value
		          _removeAttribute(name, currentNode);

		          // Prefix the value and later re-create the attribute with the sanitized value
		          value = SANITIZE_NAMED_PROPS_PREFIX + value;
		        }

		        /* Work around a security issue with comments inside attributes */
		        if (SAFE_FOR_XML && regExpTest(/((--!?|])>)|<\/(style|title)/i, value)) {
		          _removeAttribute(name, currentNode);
		          continue;
		        }

		        /* Handle attributes that require Trusted Types */
		        if (trustedTypesPolicy && _typeof(trustedTypes) === 'object' && typeof trustedTypes.getAttributeType === 'function') {
		          if (namespaceURI) ; else {
		            switch (trustedTypes.getAttributeType(lcTag, lcName)) {
		              case 'TrustedHTML':
		                {
		                  value = trustedTypesPolicy.createHTML(value);
		                  break;
		                }
		              case 'TrustedScriptURL':
		                {
		                  value = trustedTypesPolicy.createScriptURL(value);
		                  break;
		                }
		            }
		          }
		        }

		        /* Handle invalid data-* attribute set by try-catching it */
		        try {
		          if (namespaceURI) {
		            currentNode.setAttributeNS(namespaceURI, name, value);
		          } else {
		            /* Fallback to setAttribute() for browser-unrecognized namespaces e.g. "x-schema". */
		            currentNode.setAttribute(name, value);
		          }
		          if (_isClobbered(currentNode)) {
		            _forceRemove(currentNode);
		          } else {
		            arrayPop(DOMPurify.removed);
		          }
		        } catch (_) {}
		      }

		      /* Execute a hook if present */
		      _executeHook('afterSanitizeAttributes', currentNode, null);
		    };

		    /**
		     * _sanitizeShadowDOM
		     *
		     * @param  {DocumentFragment} fragment to iterate over recursively
		     */
		    var _sanitizeShadowDOM = function _sanitizeShadowDOM(fragment) {
		      var shadowNode;
		      var shadowIterator = _createIterator(fragment);

		      /* Execute a hook if present */
		      _executeHook('beforeSanitizeShadowDOM', fragment, null);
		      while (shadowNode = shadowIterator.nextNode()) {
		        /* Execute a hook if present */
		        _executeHook('uponSanitizeShadowNode', shadowNode, null);
		        /* Sanitize tags and elements */
		        _sanitizeElements(shadowNode);

		        /* Check attributes next */
		        _sanitizeAttributes(shadowNode);

		        /* Deep shadow DOM detected */
		        if (shadowNode.content instanceof DocumentFragment) {
		          _sanitizeShadowDOM(shadowNode.content);
		        }
		      }

		      /* Execute a hook if present */
		      _executeHook('afterSanitizeShadowDOM', fragment, null);
		    };

		    /**
		     * Sanitize
		     * Public method providing core sanitation functionality
		     *
		     * @param {String|Node} dirty string or DOM node
		     * @param {Object} configuration object
		     */
		    // eslint-disable-next-line complexity
		    DOMPurify.sanitize = function (dirty) {
		      var cfg = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
		      var body;
		      var importedNode;
		      var currentNode;
		      var oldNode;
		      var returnNode;
		      /* Make sure we have a string to sanitize.
		        DO NOT return early, as this will return the wrong type if
		        the user has requested a DOM object rather than a string */
		      IS_EMPTY_INPUT = !dirty;
		      if (IS_EMPTY_INPUT) {
		        dirty = '<!-->';
		      }

		      /* Stringify, in case dirty is an object */
		      if (typeof dirty !== 'string' && !_isNode(dirty)) {
		        if (typeof dirty.toString === 'function') {
		          dirty = dirty.toString();
		          if (typeof dirty !== 'string') {
		            throw typeErrorCreate('dirty is not a string, aborting');
		          }
		        } else {
		          throw typeErrorCreate('toString is not a function');
		        }
		      }

		      /* Check we can run. Otherwise fall back or ignore */
		      if (!DOMPurify.isSupported) {
		        if (_typeof(window.toStaticHTML) === 'object' || typeof window.toStaticHTML === 'function') {
		          if (typeof dirty === 'string') {
		            return window.toStaticHTML(dirty);
		          }
		          if (_isNode(dirty)) {
		            return window.toStaticHTML(dirty.outerHTML);
		          }
		        }
		        return dirty;
		      }

		      /* Assign config vars */
		      if (!SET_CONFIG) {
		        _parseConfig(cfg);
		      }

		      /* Clean up removed elements */
		      DOMPurify.removed = [];

		      /* Check if dirty is correctly typed for IN_PLACE */
		      if (typeof dirty === 'string') {
		        IN_PLACE = false;
		      }
		      if (IN_PLACE) {
		        /* Do some early pre-sanitization to avoid unsafe root nodes */
		        if (dirty.nodeName) {
		          var tagName = transformCaseFunc(dirty.nodeName);
		          if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
		            throw typeErrorCreate('root node is forbidden and cannot be sanitized in-place');
		          }
		        }
		      } else if (dirty instanceof Node) {
		        /* If dirty is a DOM element, append to an empty document to avoid
		           elements being stripped by the parser */
		        body = _initDocument('<!---->');
		        importedNode = body.ownerDocument.importNode(dirty, true);
		        if (importedNode.nodeType === 1 && importedNode.nodeName === 'BODY') {
		          /* Node is already a body, use as is */
		          body = importedNode;
		        } else if (importedNode.nodeName === 'HTML') {
		          body = importedNode;
		        } else {
		          // eslint-disable-next-line unicorn/prefer-dom-node-append
		          body.appendChild(importedNode);
		        }
		      } else {
		        /* Exit directly if we have nothing to do */
		        if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT &&
		        // eslint-disable-next-line unicorn/prefer-includes
		        dirty.indexOf('<') === -1) {
		          return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? trustedTypesPolicy.createHTML(dirty) : dirty;
		        }

		        /* Initialize the document to work on */
		        body = _initDocument(dirty);

		        /* Check we have a DOM node from the data */
		        if (!body) {
		          return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? emptyHTML : '';
		        }
		      }

		      /* Remove first element node (ours) if FORCE_BODY is set */
		      if (body && FORCE_BODY) {
		        _forceRemove(body.firstChild);
		      }

		      /* Get node iterator */
		      var nodeIterator = _createIterator(IN_PLACE ? dirty : body);

		      /* Now start iterating over the created document */
		      while (currentNode = nodeIterator.nextNode()) {
		        /* Fix IE's strange behavior with manipulated textNodes #89 */
		        if (currentNode.nodeType === 3 && currentNode === oldNode) {
		          continue;
		        }

		        /* Sanitize tags and elements */
		        _sanitizeElements(currentNode);

		        /* Check attributes next */
		        _sanitizeAttributes(currentNode);

		        /* Shadow DOM detected, sanitize it */
		        if (currentNode.content instanceof DocumentFragment) {
		          _sanitizeShadowDOM(currentNode.content);
		        }
		        oldNode = currentNode;
		      }
		      oldNode = null;

		      /* If we sanitized `dirty` in-place, return it. */
		      if (IN_PLACE) {
		        return dirty;
		      }

		      /* Return sanitized string or DOM */
		      if (RETURN_DOM) {
		        if (RETURN_DOM_FRAGMENT) {
		          returnNode = createDocumentFragment.call(body.ownerDocument);
		          while (body.firstChild) {
		            // eslint-disable-next-line unicorn/prefer-dom-node-append
		            returnNode.appendChild(body.firstChild);
		          }
		        } else {
		          returnNode = body;
		        }
		        if (ALLOWED_ATTR.shadowroot || ALLOWED_ATTR.shadowrootmod) {
		          /*
		            AdoptNode() is not used because internal state is not reset
		            (e.g. the past names map of a HTMLFormElement), this is safe
		            in theory but we would rather not risk another attack vector.
		            The state that is cloned by importNode() is explicitly defined
		            by the specs.
		          */
		          returnNode = importNode.call(originalDocument, returnNode, true);
		        }
		        return returnNode;
		      }
		      var serializedHTML = WHOLE_DOCUMENT ? body.outerHTML : body.innerHTML;

		      /* Serialize doctype if allowed */
		      if (WHOLE_DOCUMENT && ALLOWED_TAGS['!doctype'] && body.ownerDocument && body.ownerDocument.doctype && body.ownerDocument.doctype.name && regExpTest(DOCTYPE_NAME, body.ownerDocument.doctype.name)) {
		        serializedHTML = '<!DOCTYPE ' + body.ownerDocument.doctype.name + '>\n' + serializedHTML;
		      }

		      /* Sanitize final string template-safe */
		      if (SAFE_FOR_TEMPLATES) {
		        serializedHTML = stringReplace(serializedHTML, MUSTACHE_EXPR$1, ' ');
		        serializedHTML = stringReplace(serializedHTML, ERB_EXPR$1, ' ');
		        serializedHTML = stringReplace(serializedHTML, TMPLIT_EXPR$1, ' ');
		      }
		      return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? trustedTypesPolicy.createHTML(serializedHTML) : serializedHTML;
		    };

		    /**
		     * Public method to set the configuration once
		     * setConfig
		     *
		     * @param {Object} cfg configuration object
		     */
		    DOMPurify.setConfig = function (cfg) {
		      _parseConfig(cfg);
		      SET_CONFIG = true;
		    };

		    /**
		     * Public method to remove the configuration
		     * clearConfig
		     *
		     */
		    DOMPurify.clearConfig = function () {
		      CONFIG = null;
		      SET_CONFIG = false;
		    };

		    /**
		     * Public method to check if an attribute value is valid.
		     * Uses last set config, if any. Otherwise, uses config defaults.
		     * isValidAttribute
		     *
		     * @param  {string} tag Tag name of containing element.
		     * @param  {string} attr Attribute name.
		     * @param  {string} value Attribute value.
		     * @return {Boolean} Returns true if `value` is valid. Otherwise, returns false.
		     */
		    DOMPurify.isValidAttribute = function (tag, attr, value) {
		      /* Initialize shared config vars if necessary. */
		      if (!CONFIG) {
		        _parseConfig({});
		      }
		      var lcTag = transformCaseFunc(tag);
		      var lcName = transformCaseFunc(attr);
		      return _isValidAttribute(lcTag, lcName, value);
		    };

		    /**
		     * AddHook
		     * Public method to add DOMPurify hooks
		     *
		     * @param {String} entryPoint entry point for the hook to add
		     * @param {Function} hookFunction function to execute
		     */
		    DOMPurify.addHook = function (entryPoint, hookFunction) {
		      if (typeof hookFunction !== 'function') {
		        return;
		      }
		      hooks[entryPoint] = hooks[entryPoint] || [];
		      arrayPush(hooks[entryPoint], hookFunction);
		    };

		    /**
		     * RemoveHook
		     * Public method to remove a DOMPurify hook at a given entryPoint
		     * (pops it from the stack of hooks if more are present)
		     *
		     * @param {String} entryPoint entry point for the hook to remove
		     * @return {Function} removed(popped) hook
		     */
		    DOMPurify.removeHook = function (entryPoint) {
		      if (hooks[entryPoint]) {
		        return arrayPop(hooks[entryPoint]);
		      }
		    };

		    /**
		     * RemoveHooks
		     * Public method to remove all DOMPurify hooks at a given entryPoint
		     *
		     * @param  {String} entryPoint entry point for the hooks to remove
		     */
		    DOMPurify.removeHooks = function (entryPoint) {
		      if (hooks[entryPoint]) {
		        hooks[entryPoint] = [];
		      }
		    };

		    /**
		     * RemoveAllHooks
		     * Public method to remove all DOMPurify hooks
		     *
		     */
		    DOMPurify.removeAllHooks = function () {
		      hooks = {};
		    };
		    return DOMPurify;
		  }
		  var purify = createDOMPurify();

		  return purify;

		}));
		
	} (purify$1));
	return purify$1.exports;
}

var purifyExports = requirePurify();
var createDOMPurify = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(purifyExports);

var defaults = {exports: {}};

var hasRequiredDefaults;

function requireDefaults () {
	if (hasRequiredDefaults) return defaults.exports;
	hasRequiredDefaults = 1;
	function getDefaults() {
	  return {
	    baseUrl: null,
	    breaks: false,
	    gfm: true,
	    headerIds: true,
	    headerPrefix: '',
	    highlight: null,
	    langPrefix: 'language-',
	    mangle: true,
	    pedantic: false,
	    renderer: null,
	    sanitize: false,
	    sanitizer: null,
	    silent: false,
	    smartLists: false,
	    smartypants: false,
	    xhtml: false
	  };
	}

	function changeDefaults(newDefaults) {
	  defaults.exports.defaults = newDefaults;
	}

	defaults.exports = {
	  defaults: getDefaults(),
	  getDefaults,
	  changeDefaults
	};
	return defaults.exports;
}

/**
 * Helpers
 */

var helpers;
var hasRequiredHelpers;

function requireHelpers () {
	if (hasRequiredHelpers) return helpers;
	hasRequiredHelpers = 1;
	const escapeTest = /[&<>"']/;
	const escapeReplace = /[&<>"']/g;
	const escapeTestNoEncode = /[<>"']|&(?!#?\w+;)/;
	const escapeReplaceNoEncode = /[<>"']|&(?!#?\w+;)/g;
	const escapeReplacements = {
	  '&': '&amp;',
	  '<': '&lt;',
	  '>': '&gt;',
	  '"': '&quot;',
	  "'": '&#39;'
	};
	const getEscapeReplacement = (ch) => escapeReplacements[ch];
	function escape(html, encode) {
	  if (encode) {
	    if (escapeTest.test(html)) {
	      return html.replace(escapeReplace, getEscapeReplacement);
	    }
	  } else {
	    if (escapeTestNoEncode.test(html)) {
	      return html.replace(escapeReplaceNoEncode, getEscapeReplacement);
	    }
	  }

	  return html;
	}

	const unescapeTest = /&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/ig;

	function unescape(html) {
	  // explicitly match decimal, hex, and named HTML entities
	  return html.replace(unescapeTest, (_, n) => {
	    n = n.toLowerCase();
	    if (n === 'colon') return ':';
	    if (n.charAt(0) === '#') {
	      return n.charAt(1) === 'x'
	        ? String.fromCharCode(parseInt(n.substring(2), 16))
	        : String.fromCharCode(+n.substring(1));
	    }
	    return '';
	  });
	}

	const caret = /(^|[^\[])\^/g;
	function edit(regex, opt) {
	  regex = regex.source || regex;
	  opt = opt || '';
	  const obj = {
	    replace: (name, val) => {
	      val = val.source || val;
	      val = val.replace(caret, '$1');
	      regex = regex.replace(name, val);
	      return obj;
	    },
	    getRegex: () => {
	      return new RegExp(regex, opt);
	    }
	  };
	  return obj;
	}

	const nonWordAndColonTest = /[^\w:]/g;
	const originIndependentUrl = /^$|^[a-z][a-z0-9+.-]*:|^[?#]/i;
	function cleanUrl(sanitize, base, href) {
	  if (sanitize) {
	    let prot;
	    try {
	      prot = decodeURIComponent(unescape(href))
	        .replace(nonWordAndColonTest, '')
	        .toLowerCase();
	    } catch (e) {
	      return null;
	    }
	    if (prot.indexOf('javascript:') === 0 || prot.indexOf('vbscript:') === 0 || prot.indexOf('data:') === 0) {
	      return null;
	    }
	  }
	  if (base && !originIndependentUrl.test(href)) {
	    href = resolveUrl(base, href);
	  }
	  try {
	    href = encodeURI(href).replace(/%25/g, '%');
	  } catch (e) {
	    return null;
	  }
	  return href;
	}

	const baseUrls = {};
	const justDomain = /^[^:]+:\/*[^/]*$/;
	const protocol = /^([^:]+:)[\s\S]*$/;
	const domain = /^([^:]+:\/*[^/]*)[\s\S]*$/;

	function resolveUrl(base, href) {
	  if (!baseUrls[' ' + base]) {
	    // we can ignore everything in base after the last slash of its path component,
	    // but we might need to add _that_
	    // https://tools.ietf.org/html/rfc3986#section-3
	    if (justDomain.test(base)) {
	      baseUrls[' ' + base] = base + '/';
	    } else {
	      baseUrls[' ' + base] = rtrim(base, '/', true);
	    }
	  }
	  base = baseUrls[' ' + base];
	  const relativeBase = base.indexOf(':') === -1;

	  if (href.substring(0, 2) === '//') {
	    if (relativeBase) {
	      return href;
	    }
	    return base.replace(protocol, '$1') + href;
	  } else if (href.charAt(0) === '/') {
	    if (relativeBase) {
	      return href;
	    }
	    return base.replace(domain, '$1') + href;
	  } else {
	    return base + href;
	  }
	}

	const noopTest = { exec: function noopTest() {} };

	function merge(obj) {
	  let i = 1,
	    target,
	    key;

	  for (; i < arguments.length; i++) {
	    target = arguments[i];
	    for (key in target) {
	      if (Object.prototype.hasOwnProperty.call(target, key)) {
	        obj[key] = target[key];
	      }
	    }
	  }

	  return obj;
	}

	function splitCells(tableRow, count) {
	  // ensure that every cell-delimiting pipe has a space
	  // before it to distinguish it from an escaped pipe
	  const row = tableRow.replace(/\|/g, (match, offset, str) => {
	      let escaped = false,
	        curr = offset;
	      while (--curr >= 0 && str[curr] === '\\') escaped = !escaped;
	      if (escaped) {
	        // odd number of slashes means | is escaped
	        // so we leave it alone
	        return '|';
	      } else {
	        // add space before unescaped |
	        return ' |';
	      }
	    }),
	    cells = row.split(/ \|/);
	  let i = 0;

	  if (cells.length > count) {
	    cells.splice(count);
	  } else {
	    while (cells.length < count) cells.push('');
	  }

	  for (; i < cells.length; i++) {
	    // leading or trailing whitespace is ignored per the gfm spec
	    cells[i] = cells[i].trim().replace(/\\\|/g, '|');
	  }
	  return cells;
	}

	// Remove trailing 'c's. Equivalent to str.replace(/c*$/, '').
	// /c*$/ is vulnerable to REDOS.
	// invert: Remove suffix of non-c chars instead. Default falsey.
	function rtrim(str, c, invert) {
	  const l = str.length;
	  if (l === 0) {
	    return '';
	  }

	  // Length of suffix matching the invert condition.
	  let suffLen = 0;

	  // Step left until we fail to match the invert condition.
	  while (suffLen < l) {
	    const currChar = str.charAt(l - suffLen - 1);
	    if (currChar === c && !invert) {
	      suffLen++;
	    } else if (currChar !== c && invert) {
	      suffLen++;
	    } else {
	      break;
	    }
	  }

	  return str.substr(0, l - suffLen);
	}

	function findClosingBracket(str, b) {
	  if (str.indexOf(b[1]) === -1) {
	    return -1;
	  }
	  const l = str.length;
	  let level = 0,
	    i = 0;
	  for (; i < l; i++) {
	    if (str[i] === '\\') {
	      i++;
	    } else if (str[i] === b[0]) {
	      level++;
	    } else if (str[i] === b[1]) {
	      level--;
	      if (level < 0) {
	        return i;
	      }
	    }
	  }
	  return -1;
	}

	function checkSanitizeDeprecation(opt) {
	  if (opt && opt.sanitize && !opt.silent) {
	    console.warn('marked(): sanitize and sanitizer parameters are deprecated since version 0.7.0, should not be used and will be removed in the future. Read more here: https://marked.js.org/#/USING_ADVANCED.md#options');
	  }
	}

	helpers = {
	  escape,
	  unescape,
	  edit,
	  cleanUrl,
	  resolveUrl,
	  noopTest,
	  merge,
	  splitCells,
	  rtrim,
	  findClosingBracket,
	  checkSanitizeDeprecation
	};
	return helpers;
}

var rules;
var hasRequiredRules;

function requireRules () {
	if (hasRequiredRules) return rules;
	hasRequiredRules = 1;
	const {
	  noopTest,
	  edit,
	  merge
	} = requireHelpers();

	/**
	 * Block-Level Grammar
	 */
	const block = {
	  newline: /^\n+/,
	  code: /^( {4}[^\n]+\n*)+/,
	  fences: /^ {0,3}(`{3,}|~{3,})([^`~\n]*)\n(?:|([\s\S]*?)\n)(?: {0,3}\1[~`]* *(?:\n+|$)|$)/,
	  hr: /^ {0,3}((?:- *){3,}|(?:_ *){3,}|(?:\* *){3,})(?:\n+|$)/,
	  heading: /^ {0,3}(#{1,6}) +([^\n]*?)(?: +#+)? *(?:\n+|$)/,
	  blockquote: /^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/,
	  list: /^( {0,3})(bull) [\s\S]+?(?:hr|def|\n{2,}(?! )(?!\1bull )\n*|\s*$)/,
	  html: '^ {0,3}(?:' // optional indentation
	    + '<(script|pre|style)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)' // (1)
	    + '|comment[^\\n]*(\\n+|$)' // (2)
	    + '|<\\?[\\s\\S]*?\\?>\\n*' // (3)
	    + '|<![A-Z][\\s\\S]*?>\\n*' // (4)
	    + '|<!\\[CDATA\\[[\\s\\S]*?\\]\\]>\\n*' // (5)
	    + '|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:\\n{2,}|$)' // (6)
	    + '|<(?!script|pre|style)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:\\n{2,}|$)' // (7) open tag
	    + '|</(?!script|pre|style)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:\\n{2,}|$)' // (7) closing tag
	    + ')',
	  def: /^ {0,3}\[(label)\]: *\n? *<?([^\s>]+)>?(?:(?: +\n? *| *\n *)(title))? *(?:\n+|$)/,
	  nptable: noopTest,
	  table: noopTest,
	  lheading: /^([^\n]+)\n {0,3}(=+|-+) *(?:\n+|$)/,
	  // regex template, placeholders will be replaced according to different paragraph
	  // interruption rules of commonmark and the original markdown spec:
	  _paragraph: /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html)[^\n]+)*)/,
	  text: /^[^\n]+/
	};

	block._label = /(?!\s*\])(?:\\[\[\]]|[^\[\]])+/;
	block._title = /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/;
	block.def = edit(block.def)
	  .replace('label', block._label)
	  .replace('title', block._title)
	  .getRegex();

	block.bullet = /(?:[*+-]|\d{1,9}\.)/;
	block.item = /^( *)(bull) ?[^\n]*(?:\n(?!\1bull ?)[^\n]*)*/;
	block.item = edit(block.item, 'gm')
	  .replace(/bull/g, block.bullet)
	  .getRegex();

	block.list = edit(block.list)
	  .replace(/bull/g, block.bullet)
	  .replace('hr', '\\n+(?=\\1?(?:(?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$))')
	  .replace('def', '\\n+(?=' + block.def.source + ')')
	  .getRegex();

	block._tag = 'address|article|aside|base|basefont|blockquote|body|caption'
	  + '|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption'
	  + '|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe'
	  + '|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option'
	  + '|p|param|section|source|summary|table|tbody|td|tfoot|th|thead|title|tr'
	  + '|track|ul';
	block._comment = /<!--(?!-?>)[\s\S]*?-->/;
	block.html = edit(block.html, 'i')
	  .replace('comment', block._comment)
	  .replace('tag', block._tag)
	  .replace('attribute', / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/)
	  .getRegex();

	block.paragraph = edit(block._paragraph)
	  .replace('hr', block.hr)
	  .replace('heading', ' {0,3}#{1,6} +')
	  .replace('|lheading', '') // setex headings don't interrupt commonmark paragraphs
	  .replace('blockquote', ' {0,3}>')
	  .replace('fences', ' {0,3}(?:`{3,}|~{3,})[^`\\n]*\\n')
	  .replace('list', ' {0,3}(?:[*+-]|1[.)]) ') // only lists starting from 1 can interrupt
	  .replace('html', '</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|!--)')
	  .replace('tag', block._tag) // pars can be interrupted by type (6) html blocks
	  .getRegex();

	block.blockquote = edit(block.blockquote)
	  .replace('paragraph', block.paragraph)
	  .getRegex();

	/**
	 * Normal Block Grammar
	 */

	block.normal = merge({}, block);

	/**
	 * GFM Block Grammar
	 */

	block.gfm = merge({}, block.normal, {
	  nptable: /^ *([^|\n ].*\|.*)\n *([-:]+ *\|[-| :]*)(?:\n((?:.*[^>\n ].*(?:\n|$))*)\n*|$)/,
	  table: /^ *\|(.+)\n *\|?( *[-:]+[-| :]*)(?:\n((?: *[^>\n ].*(?:\n|$))*)\n*|$)/
	});

	/**
	 * Pedantic grammar (original John Gruber's loose markdown specification)
	 */

	block.pedantic = merge({}, block.normal, {
	  html: edit(
	    '^ *(?:comment *(?:\\n|\\s*$)'
	    + '|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)' // closed tag
	    + '|<tag(?:"[^"]*"|\'[^\']*\'|\\s[^\'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))')
	    .replace('comment', block._comment)
	    .replace(/tag/g, '(?!(?:'
	      + 'a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub'
	      + '|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)'
	      + '\\b)\\w+(?!:|[^\\w\\s@]*@)\\b')
	    .getRegex(),
	  def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
	  heading: /^ *(#{1,6}) *([^\n]+?) *(?:#+ *)?(?:\n+|$)/,
	  fences: noopTest, // fences not supported
	  paragraph: edit(block.normal._paragraph)
	    .replace('hr', block.hr)
	    .replace('heading', ' *#{1,6} *[^\n]')
	    .replace('lheading', block.lheading)
	    .replace('blockquote', ' {0,3}>')
	    .replace('|fences', '')
	    .replace('|list', '')
	    .replace('|html', '')
	    .getRegex()
	});

	/**
	 * Inline-Level Grammar
	 */
	const inline = {
	  escape: /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/,
	  autolink: /^<(scheme:[^\s\x00-\x1f<>]*|email)>/,
	  url: noopTest,
	  tag: '^comment'
	    + '|^</[a-zA-Z][\\w:-]*\\s*>' // self-closing tag
	    + '|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>' // open tag
	    + '|^<\\?[\\s\\S]*?\\?>' // processing instruction, e.g. <?php ?>
	    + '|^<![a-zA-Z]+\\s[\\s\\S]*?>' // declaration, e.g. <!DOCTYPE html>
	    + '|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>', // CDATA section
	  link: /^!?\[(label)\]\(\s*(href)(?:\s+(title))?\s*\)/,
	  reflink: /^!?\[(label)\]\[(?!\s*\])((?:\\[\[\]]?|[^\[\]\\])+)\]/,
	  nolink: /^!?\[(?!\s*\])((?:\[[^\[\]]*\]|\\[\[\]]|[^\[\]])*)\](?:\[\])?/,
	  strong: /^__([^\s_])__(?!_)|^\*\*([^\s*])\*\*(?!\*)|^__([^\s][\s\S]*?[^\s])__(?!_)|^\*\*([^\s][\s\S]*?[^\s])\*\*(?!\*)/,
	  em: /^_([^\s_])_(?!_)|^\*([^\s*<\[])\*(?!\*)|^_([^\s<][\s\S]*?[^\s_])_(?!_|[^\spunctuation])|^_([^\s_<][\s\S]*?[^\s])_(?!_|[^\spunctuation])|^\*([^\s<"][\s\S]*?[^\s\*])\*(?!\*|[^\spunctuation])|^\*([^\s*"<\[][\s\S]*?[^\s])\*(?!\*)/,
	  code: /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/,
	  br: /^( {2,}|\\)\n(?!\s*$)/,
	  del: noopTest,
	  text: /^(`+|[^`])(?:[\s\S]*?(?:(?=[\\<!\[`*]|\b_|$)|[^ ](?= {2,}\n))|(?= {2,}\n))/
	};

	// list of punctuation marks from common mark spec
	// without ` and ] to workaround Rule 17 (inline code blocks/links)
	inline._punctuation = '!"#$%&\'()*+,\\-./:;<=>?@\\[^_{|}~';
	inline.em = edit(inline.em).replace(/punctuation/g, inline._punctuation).getRegex();

	inline._escapes = /\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/g;

	inline._scheme = /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/;
	inline._email = /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/;
	inline.autolink = edit(inline.autolink)
	  .replace('scheme', inline._scheme)
	  .replace('email', inline._email)
	  .getRegex();

	inline._attribute = /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/;

	inline.tag = edit(inline.tag)
	  .replace('comment', block._comment)
	  .replace('attribute', inline._attribute)
	  .getRegex();

	inline._label = /(?:\[[^\[\]]*\]|\\.|`[^`]*`|[^\[\]\\`])*?/;
	inline._href = /<(?:\\[<>]?|[^\s<>\\])*>|[^\s\x00-\x1f]*/;
	inline._title = /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/;

	inline.link = edit(inline.link)
	  .replace('label', inline._label)
	  .replace('href', inline._href)
	  .replace('title', inline._title)
	  .getRegex();

	inline.reflink = edit(inline.reflink)
	  .replace('label', inline._label)
	  .getRegex();

	/**
	 * Normal Inline Grammar
	 */

	inline.normal = merge({}, inline);

	/**
	 * Pedantic Inline Grammar
	 */

	inline.pedantic = merge({}, inline.normal, {
	  strong: /^__(?=\S)([\s\S]*?\S)__(?!_)|^\*\*(?=\S)([\s\S]*?\S)\*\*(?!\*)/,
	  em: /^_(?=\S)([\s\S]*?\S)_(?!_)|^\*(?=\S)([\s\S]*?\S)\*(?!\*)/,
	  link: edit(/^!?\[(label)\]\((.*?)\)/)
	    .replace('label', inline._label)
	    .getRegex(),
	  reflink: edit(/^!?\[(label)\]\s*\[([^\]]*)\]/)
	    .replace('label', inline._label)
	    .getRegex()
	});

	/**
	 * GFM Inline Grammar
	 */

	inline.gfm = merge({}, inline.normal, {
	  escape: edit(inline.escape).replace('])', '~|])').getRegex(),
	  _extended_email: /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/,
	  url: /^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/,
	  _backpedal: /(?:[^?!.,:;*_~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_~)]+(?!$))+/,
	  del: /^~+(?=\S)([\s\S]*?\S)~+/,
	  text: /^(`+|[^`])(?:[\s\S]*?(?:(?=[\\<!\[`*~]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@))|(?= {2,}\n|[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@))/
	});

	inline.gfm.url = edit(inline.gfm.url, 'i')
	  .replace('email', inline.gfm._extended_email)
	  .getRegex();
	/**
	 * GFM + Line Breaks Inline Grammar
	 */

	inline.breaks = merge({}, inline.gfm, {
	  br: edit(inline.br).replace('{2,}', '*').getRegex(),
	  text: edit(inline.gfm.text)
	    .replace('\\b_', '\\b_| {2,}\\n')
	    .replace(/\{2,\}/g, '*')
	    .getRegex()
	});

	rules = {
	  block,
	  inline
	};
	return rules;
}

var Lexer_1;
var hasRequiredLexer;

function requireLexer () {
	if (hasRequiredLexer) return Lexer_1;
	hasRequiredLexer = 1;
	const { defaults } = requireDefaults();
	const { block } = requireRules();
	const {
	  rtrim,
	  splitCells,
	  escape
	} = requireHelpers();

	/**
	 * Block Lexer
	 */
	Lexer_1 = class Lexer {
	  constructor(options) {
	    this.tokens = [];
	    this.tokens.links = Object.create(null);
	    this.options = options || defaults;
	    this.rules = block.normal;

	    if (this.options.pedantic) {
	      this.rules = block.pedantic;
	    } else if (this.options.gfm) {
	      this.rules = block.gfm;
	    }
	  }

	  /**
	   * Expose Block Rules
	   */
	  static get rules() {
	    return block;
	  }

	  /**
	   * Static Lex Method
	   */
	  static lex(src, options) {
	    const lexer = new Lexer(options);
	    return lexer.lex(src);
	  };

	  /**
	   * Preprocessing
	   */
	  lex(src) {
	    src = src
	      .replace(/\r\n|\r/g, '\n')
	      .replace(/\t/g, '    ');

	    return this.token(src, true);
	  };

	  /**
	   * Lexing
	   */
	  token(src, top) {
	    src = src.replace(/^ +$/gm, '');
	    let next,
	      loose,
	      cap,
	      bull,
	      b,
	      item,
	      listStart,
	      listItems,
	      t,
	      space,
	      i,
	      tag,
	      l,
	      isordered,
	      istask,
	      ischecked;

	    while (src) {
	      // newline
	      if (cap = this.rules.newline.exec(src)) {
	        src = src.substring(cap[0].length);
	        if (cap[0].length > 1) {
	          this.tokens.push({
	            type: 'space'
	          });
	        }
	      }

	      // code
	      if (cap = this.rules.code.exec(src)) {
	        const lastToken = this.tokens[this.tokens.length - 1];
	        src = src.substring(cap[0].length);
	        // An indented code block cannot interrupt a paragraph.
	        if (lastToken && lastToken.type === 'paragraph') {
	          lastToken.text += '\n' + cap[0].trimRight();
	        } else {
	          cap = cap[0].replace(/^ {4}/gm, '');
	          this.tokens.push({
	            type: 'code',
	            codeBlockStyle: 'indented',
	            text: !this.options.pedantic
	              ? rtrim(cap, '\n')
	              : cap
	          });
	        }
	        continue;
	      }

	      // fences
	      if (cap = this.rules.fences.exec(src)) {
	        src = src.substring(cap[0].length);
	        this.tokens.push({
	          type: 'code',
	          lang: cap[2] ? cap[2].trim() : cap[2],
	          text: cap[3] || ''
	        });
	        continue;
	      }

	      // heading
	      if (cap = this.rules.heading.exec(src)) {
	        src = src.substring(cap[0].length);
	        this.tokens.push({
	          type: 'heading',
	          depth: cap[1].length,
	          text: cap[2]
	        });
	        continue;
	      }

	      // table no leading pipe (gfm)
	      if (cap = this.rules.nptable.exec(src)) {
	        item = {
	          type: 'table',
	          header: splitCells(cap[1].replace(/^ *| *\| *$/g, '')),
	          align: cap[2].replace(/^ *|\| *$/g, '').split(/ *\| */),
	          cells: cap[3] ? cap[3].replace(/\n$/, '').split('\n') : []
	        };

	        if (item.header.length === item.align.length) {
	          src = src.substring(cap[0].length);

	          for (i = 0; i < item.align.length; i++) {
	            if (/^ *-+: *$/.test(item.align[i])) {
	              item.align[i] = 'right';
	            } else if (/^ *:-+: *$/.test(item.align[i])) {
	              item.align[i] = 'center';
	            } else if (/^ *:-+ *$/.test(item.align[i])) {
	              item.align[i] = 'left';
	            } else {
	              item.align[i] = null;
	            }
	          }

	          for (i = 0; i < item.cells.length; i++) {
	            item.cells[i] = splitCells(item.cells[i], item.header.length);
	          }

	          this.tokens.push(item);

	          continue;
	        }
	      }

	      // hr
	      if (cap = this.rules.hr.exec(src)) {
	        src = src.substring(cap[0].length);
	        this.tokens.push({
	          type: 'hr'
	        });
	        continue;
	      }

	      // blockquote
	      if (cap = this.rules.blockquote.exec(src)) {
	        src = src.substring(cap[0].length);

	        this.tokens.push({
	          type: 'blockquote_start'
	        });

	        cap = cap[0].replace(/^ *> ?/gm, '');

	        // Pass `top` to keep the current
	        // "toplevel" state. This is exactly
	        // how markdown.pl works.
	        this.token(cap, top);

	        this.tokens.push({
	          type: 'blockquote_end'
	        });

	        continue;
	      }

	      // list
	      if (cap = this.rules.list.exec(src)) {
	        src = src.substring(cap[0].length);
	        bull = cap[2];
	        isordered = bull.length > 1;

	        listStart = {
	          type: 'list_start',
	          ordered: isordered,
	          start: isordered ? +bull : '',
	          loose: false
	        };

	        this.tokens.push(listStart);

	        // Get each top-level item.
	        cap = cap[0].match(this.rules.item);

	        listItems = [];
	        next = false;
	        l = cap.length;
	        i = 0;

	        for (; i < l; i++) {
	          item = cap[i];

	          // Remove the list item's bullet
	          // so it is seen as the next token.
	          space = item.length;
	          item = item.replace(/^ *([*+-]|\d+\.) */, '');

	          // Outdent whatever the
	          // list item contains. Hacky.
	          if (~item.indexOf('\n ')) {
	            space -= item.length;
	            item = !this.options.pedantic
	              ? item.replace(new RegExp('^ {1,' + space + '}', 'gm'), '')
	              : item.replace(/^ {1,4}/gm, '');
	          }

	          // Determine whether the next list item belongs here.
	          // Backpedal if it does not belong in this list.
	          if (i !== l - 1) {
	            b = block.bullet.exec(cap[i + 1])[0];
	            if (bull.length > 1 ? b.length === 1
	              : (b.length > 1 || (this.options.smartLists && b !== bull))) {
	              src = cap.slice(i + 1).join('\n') + src;
	              i = l - 1;
	            }
	          }

	          // Determine whether item is loose or not.
	          // Use: /(^|\n)(?! )[^\n]+\n\n(?!\s*$)/
	          // for discount behavior.
	          loose = next || /\n\n(?!\s*$)/.test(item);
	          if (i !== l - 1) {
	            next = item.charAt(item.length - 1) === '\n';
	            if (!loose) loose = next;
	          }

	          if (loose) {
	            listStart.loose = true;
	          }

	          // Check for task list items
	          istask = /^\[[ xX]\] /.test(item);
	          ischecked = undefined;
	          if (istask) {
	            ischecked = item[1] !== ' ';
	            item = item.replace(/^\[[ xX]\] +/, '');
	          }

	          t = {
	            type: 'list_item_start',
	            task: istask,
	            checked: ischecked,
	            loose: loose
	          };

	          listItems.push(t);
	          this.tokens.push(t);

	          // Recurse.
	          this.token(item, false);

	          this.tokens.push({
	            type: 'list_item_end'
	          });
	        }

	        if (listStart.loose) {
	          l = listItems.length;
	          i = 0;
	          for (; i < l; i++) {
	            listItems[i].loose = true;
	          }
	        }

	        this.tokens.push({
	          type: 'list_end'
	        });

	        continue;
	      }

	      // html
	      if (cap = this.rules.html.exec(src)) {
	        src = src.substring(cap[0].length);
	        this.tokens.push({
	          type: this.options.sanitize
	            ? 'paragraph'
	            : 'html',
	          pre: !this.options.sanitizer
	            && (cap[1] === 'pre' || cap[1] === 'script' || cap[1] === 'style'),
	          text: this.options.sanitize ? (this.options.sanitizer ? this.options.sanitizer(cap[0]) : escape(cap[0])) : cap[0]
	        });
	        continue;
	      }

	      // def
	      if (top && (cap = this.rules.def.exec(src))) {
	        src = src.substring(cap[0].length);
	        if (cap[3]) cap[3] = cap[3].substring(1, cap[3].length - 1);
	        tag = cap[1].toLowerCase().replace(/\s+/g, ' ');
	        if (!this.tokens.links[tag]) {
	          this.tokens.links[tag] = {
	            href: cap[2],
	            title: cap[3]
	          };
	        }
	        continue;
	      }

	      // table (gfm)
	      if (cap = this.rules.table.exec(src)) {
	        item = {
	          type: 'table',
	          header: splitCells(cap[1].replace(/^ *| *\| *$/g, '')),
	          align: cap[2].replace(/^ *|\| *$/g, '').split(/ *\| */),
	          cells: cap[3] ? cap[3].replace(/\n$/, '').split('\n') : []
	        };

	        if (item.header.length === item.align.length) {
	          src = src.substring(cap[0].length);

	          for (i = 0; i < item.align.length; i++) {
	            if (/^ *-+: *$/.test(item.align[i])) {
	              item.align[i] = 'right';
	            } else if (/^ *:-+: *$/.test(item.align[i])) {
	              item.align[i] = 'center';
	            } else if (/^ *:-+ *$/.test(item.align[i])) {
	              item.align[i] = 'left';
	            } else {
	              item.align[i] = null;
	            }
	          }

	          for (i = 0; i < item.cells.length; i++) {
	            item.cells[i] = splitCells(
	              item.cells[i].replace(/^ *\| *| *\| *$/g, ''),
	              item.header.length);
	          }

	          this.tokens.push(item);

	          continue;
	        }
	      }

	      // lheading
	      if (cap = this.rules.lheading.exec(src)) {
	        src = src.substring(cap[0].length);
	        this.tokens.push({
	          type: 'heading',
	          depth: cap[2].charAt(0) === '=' ? 1 : 2,
	          text: cap[1]
	        });
	        continue;
	      }

	      // top-level paragraph
	      if (top && (cap = this.rules.paragraph.exec(src))) {
	        src = src.substring(cap[0].length);
	        this.tokens.push({
	          type: 'paragraph',
	          text: cap[1].charAt(cap[1].length - 1) === '\n'
	            ? cap[1].slice(0, -1)
	            : cap[1]
	        });
	        continue;
	      }

	      // text
	      if (cap = this.rules.text.exec(src)) {
	        // Top-level should never reach here.
	        src = src.substring(cap[0].length);
	        this.tokens.push({
	          type: 'text',
	          text: cap[0]
	        });
	        continue;
	      }

	      if (src) {
	        throw new Error('Infinite loop on byte: ' + src.charCodeAt(0));
	      }
	    }

	    return this.tokens;
	  };
	};
	return Lexer_1;
}

var Renderer_1;
var hasRequiredRenderer;

function requireRenderer () {
	if (hasRequiredRenderer) return Renderer_1;
	hasRequiredRenderer = 1;
	const { defaults } = requireDefaults();
	const {
	  cleanUrl,
	  escape
	} = requireHelpers();

	/**
	 * Renderer
	 */
	Renderer_1 = class Renderer {
	  constructor(options) {
	    this.options = options || defaults;
	  }

	  code(code, infostring, escaped) {
	    const lang = (infostring || '').match(/\S*/)[0];
	    if (this.options.highlight) {
	      const out = this.options.highlight(code, lang);
	      if (out != null && out !== code) {
	        escaped = true;
	        code = out;
	      }
	    }

	    if (!lang) {
	      return '<pre><code>'
	        + (escaped ? code : escape(code, true))
	        + '</code></pre>';
	    }

	    return '<pre><code class="'
	      + this.options.langPrefix
	      + escape(lang, true)
	      + '">'
	      + (escaped ? code : escape(code, true))
	      + '</code></pre>\n';
	  };

	  blockquote(quote) {
	    return '<blockquote>\n' + quote + '</blockquote>\n';
	  };

	  html(html) {
	    return html;
	  };

	  heading(text, level, raw, slugger) {
	    if (this.options.headerIds) {
	      return '<h'
	        + level
	        + ' id="'
	        + this.options.headerPrefix
	        + slugger.slug(raw)
	        + '">'
	        + text
	        + '</h'
	        + level
	        + '>\n';
	    }
	    // ignore IDs
	    return '<h' + level + '>' + text + '</h' + level + '>\n';
	  };

	  hr() {
	    return this.options.xhtml ? '<hr/>\n' : '<hr>\n';
	  };

	  list(body, ordered, start) {
	    const type = ordered ? 'ol' : 'ul',
	      startatt = (ordered && start !== 1) ? (' start="' + start + '"') : '';
	    return '<' + type + startatt + '>\n' + body + '</' + type + '>\n';
	  };

	  listitem(text) {
	    return '<li>' + text + '</li>\n';
	  };

	  checkbox(checked) {
	    return '<input '
	      + (checked ? 'checked="" ' : '')
	      + 'disabled="" type="checkbox"'
	      + (this.options.xhtml ? ' /' : '')
	      + '> ';
	  };

	  paragraph(text) {
	    return '<p>' + text + '</p>\n';
	  };

	  table(header, body) {
	    if (body) body = '<tbody>' + body + '</tbody>';

	    return '<table>\n'
	      + '<thead>\n'
	      + header
	      + '</thead>\n'
	      + body
	      + '</table>\n';
	  };

	  tablerow(content) {
	    return '<tr>\n' + content + '</tr>\n';
	  };

	  tablecell(content, flags) {
	    const type = flags.header ? 'th' : 'td';
	    const tag = flags.align
	      ? '<' + type + ' align="' + flags.align + '">'
	      : '<' + type + '>';
	    return tag + content + '</' + type + '>\n';
	  };

	  // span level renderer
	  strong(text) {
	    return '<strong>' + text + '</strong>';
	  };

	  em(text) {
	    return '<em>' + text + '</em>';
	  };

	  codespan(text) {
	    return '<code>' + text + '</code>';
	  };

	  br() {
	    return this.options.xhtml ? '<br/>' : '<br>';
	  };

	  del(text) {
	    return '<del>' + text + '</del>';
	  };

	  link(href, title, text) {
	    href = cleanUrl(this.options.sanitize, this.options.baseUrl, href);
	    if (href === null) {
	      return text;
	    }
	    let out = '<a href="' + escape(href) + '"';
	    if (title) {
	      out += ' title="' + title + '"';
	    }
	    out += '>' + text + '</a>';
	    return out;
	  };

	  image(href, title, text) {
	    href = cleanUrl(this.options.sanitize, this.options.baseUrl, href);
	    if (href === null) {
	      return text;
	    }

	    let out = '<img src="' + href + '" alt="' + text + '"';
	    if (title) {
	      out += ' title="' + title + '"';
	    }
	    out += this.options.xhtml ? '/>' : '>';
	    return out;
	  };

	  text(text) {
	    return text;
	  };
	};
	return Renderer_1;
}

/**
 * Slugger generates header id
 */

var Slugger_1;
var hasRequiredSlugger;

function requireSlugger () {
	if (hasRequiredSlugger) return Slugger_1;
	hasRequiredSlugger = 1;
	Slugger_1 = class Slugger {
	  constructor() {
	    this.seen = {};
	  }

	  /**
	   * Convert string to unique id
	   */
	  slug(value) {
	    let slug = value
	      .toLowerCase()
	      .trim()
	      .replace(/[\u2000-\u206F\u2E00-\u2E7F\\'!"#$%&()*+,./:;<=>?@[\]^`{|}~]/g, '')
	      .replace(/\s/g, '-');

	    if (this.seen.hasOwnProperty(slug)) {
	      const originalSlug = slug;
	      do {
	        this.seen[originalSlug]++;
	        slug = originalSlug + '-' + this.seen[originalSlug];
	      } while (this.seen.hasOwnProperty(slug));
	    }
	    this.seen[slug] = 0;

	    return slug;
	  };
	};
	return Slugger_1;
}

var InlineLexer_1;
var hasRequiredInlineLexer;

function requireInlineLexer () {
	if (hasRequiredInlineLexer) return InlineLexer_1;
	hasRequiredInlineLexer = 1;
	const Renderer = requireRenderer();
	const { defaults } = requireDefaults();
	const { inline } = requireRules();
	const {
	  findClosingBracket,
	  escape
	} = requireHelpers();

	/**
	 * Inline Lexer & Compiler
	 */
	InlineLexer_1 = class InlineLexer {
	  constructor(links, options) {
	    this.options = options || defaults;
	    this.links = links;
	    this.rules = inline.normal;
	    this.options.renderer = this.options.renderer || new Renderer();
	    this.renderer = this.options.renderer;
	    this.renderer.options = this.options;

	    if (!this.links) {
	      throw new Error('Tokens array requires a `links` property.');
	    }

	    if (this.options.pedantic) {
	      this.rules = inline.pedantic;
	    } else if (this.options.gfm) {
	      if (this.options.breaks) {
	        this.rules = inline.breaks;
	      } else {
	        this.rules = inline.gfm;
	      }
	    }
	  }

	  /**
	   * Expose Inline Rules
	   */
	  static get rules() {
	    return inline;
	  }

	  /**
	   * Static Lexing/Compiling Method
	   */
	  static output(src, links, options) {
	    const inline = new InlineLexer(links, options);
	    return inline.output(src);
	  }

	  /**
	   * Lexing/Compiling
	   */
	  output(src) {
	    let out = '',
	      link,
	      text,
	      href,
	      title,
	      cap,
	      prevCapZero;

	    while (src) {
	      // escape
	      if (cap = this.rules.escape.exec(src)) {
	        src = src.substring(cap[0].length);
	        out += escape(cap[1]);
	        continue;
	      }

	      // tag
	      if (cap = this.rules.tag.exec(src)) {
	        if (!this.inLink && /^<a /i.test(cap[0])) {
	          this.inLink = true;
	        } else if (this.inLink && /^<\/a>/i.test(cap[0])) {
	          this.inLink = false;
	        }
	        if (!this.inRawBlock && /^<(pre|code|kbd|script)(\s|>)/i.test(cap[0])) {
	          this.inRawBlock = true;
	        } else if (this.inRawBlock && /^<\/(pre|code|kbd|script)(\s|>)/i.test(cap[0])) {
	          this.inRawBlock = false;
	        }

	        src = src.substring(cap[0].length);
	        out += this.options.sanitize
	          ? this.options.sanitizer
	            ? this.options.sanitizer(cap[0])
	            : escape(cap[0])
	          : cap[0];
	        continue;
	      }

	      // link
	      if (cap = this.rules.link.exec(src)) {
	        const lastParenIndex = findClosingBracket(cap[2], '()');
	        if (lastParenIndex > -1) {
	          const start = cap[0].indexOf('!') === 0 ? 5 : 4;
	          const linkLen = start + cap[1].length + lastParenIndex;
	          cap[2] = cap[2].substring(0, lastParenIndex);
	          cap[0] = cap[0].substring(0, linkLen).trim();
	          cap[3] = '';
	        }
	        src = src.substring(cap[0].length);
	        this.inLink = true;
	        href = cap[2];
	        if (this.options.pedantic) {
	          link = /^([^'"]*[^\s])\s+(['"])(.*)\2/.exec(href);

	          if (link) {
	            href = link[1];
	            title = link[3];
	          } else {
	            title = '';
	          }
	        } else {
	          title = cap[3] ? cap[3].slice(1, -1) : '';
	        }
	        href = href.trim().replace(/^<([\s\S]*)>$/, '$1');
	        out += this.outputLink(cap, {
	          href: InlineLexer.escapes(href),
	          title: InlineLexer.escapes(title)
	        });
	        this.inLink = false;
	        continue;
	      }

	      // reflink, nolink
	      if ((cap = this.rules.reflink.exec(src))
	          || (cap = this.rules.nolink.exec(src))) {
	        src = src.substring(cap[0].length);
	        link = (cap[2] || cap[1]).replace(/\s+/g, ' ');
	        link = this.links[link.toLowerCase()];
	        if (!link || !link.href) {
	          out += cap[0].charAt(0);
	          src = cap[0].substring(1) + src;
	          continue;
	        }
	        this.inLink = true;
	        out += this.outputLink(cap, link);
	        this.inLink = false;
	        continue;
	      }

	      // strong
	      if (cap = this.rules.strong.exec(src)) {
	        src = src.substring(cap[0].length);
	        out += this.renderer.strong(this.output(cap[4] || cap[3] || cap[2] || cap[1]));
	        continue;
	      }

	      // em
	      if (cap = this.rules.em.exec(src)) {
	        src = src.substring(cap[0].length);
	        out += this.renderer.em(this.output(cap[6] || cap[5] || cap[4] || cap[3] || cap[2] || cap[1]));
	        continue;
	      }

	      // code
	      if (cap = this.rules.code.exec(src)) {
	        src = src.substring(cap[0].length);
	        out += this.renderer.codespan(escape(cap[2].trim(), true));
	        continue;
	      }

	      // br
	      if (cap = this.rules.br.exec(src)) {
	        src = src.substring(cap[0].length);
	        out += this.renderer.br();
	        continue;
	      }

	      // del (gfm)
	      if (cap = this.rules.del.exec(src)) {
	        src = src.substring(cap[0].length);
	        out += this.renderer.del(this.output(cap[1]));
	        continue;
	      }

	      // autolink
	      if (cap = this.rules.autolink.exec(src)) {
	        src = src.substring(cap[0].length);
	        if (cap[2] === '@') {
	          text = escape(this.mangle(cap[1]));
	          href = 'mailto:' + text;
	        } else {
	          text = escape(cap[1]);
	          href = text;
	        }
	        out += this.renderer.link(href, null, text);
	        continue;
	      }

	      // url (gfm)
	      if (!this.inLink && (cap = this.rules.url.exec(src))) {
	        if (cap[2] === '@') {
	          text = escape(cap[0]);
	          href = 'mailto:' + text;
	        } else {
	          // do extended autolink path validation
	          do {
	            prevCapZero = cap[0];
	            cap[0] = this.rules._backpedal.exec(cap[0])[0];
	          } while (prevCapZero !== cap[0]);
	          text = escape(cap[0]);
	          if (cap[1] === 'www.') {
	            href = 'http://' + text;
	          } else {
	            href = text;
	          }
	        }
	        src = src.substring(cap[0].length);
	        out += this.renderer.link(href, null, text);
	        continue;
	      }

	      // text
	      if (cap = this.rules.text.exec(src)) {
	        src = src.substring(cap[0].length);
	        if (this.inRawBlock) {
	          out += this.renderer.text(this.options.sanitize ? (this.options.sanitizer ? this.options.sanitizer(cap[0]) : escape(cap[0])) : cap[0]);
	        } else {
	          out += this.renderer.text(escape(this.smartypants(cap[0])));
	        }
	        continue;
	      }

	      if (src) {
	        throw new Error('Infinite loop on byte: ' + src.charCodeAt(0));
	      }
	    }

	    return out;
	  }

	  static escapes(text) {
	    return text ? text.replace(InlineLexer.rules._escapes, '$1') : text;
	  }

	  /**
	   * Compile Link
	   */
	  outputLink(cap, link) {
	    const href = link.href,
	      title = link.title ? escape(link.title) : null;

	    return cap[0].charAt(0) !== '!'
	      ? this.renderer.link(href, title, this.output(cap[1]))
	      : this.renderer.image(href, title, escape(cap[1]));
	  }

	  /**
	   * Smartypants Transformations
	   */
	  smartypants(text) {
	    if (!this.options.smartypants) return text;
	    return text
	      // em-dashes
	      .replace(/---/g, '\u2014')
	      // en-dashes
	      .replace(/--/g, '\u2013')
	      // opening singles
	      .replace(/(^|[-\u2014/(\[{"\s])'/g, '$1\u2018')
	      // closing singles & apostrophes
	      .replace(/'/g, '\u2019')
	      // opening doubles
	      .replace(/(^|[-\u2014/(\[{\u2018\s])"/g, '$1\u201c')
	      // closing doubles
	      .replace(/"/g, '\u201d')
	      // ellipses
	      .replace(/\.{3}/g, '\u2026');
	  }

	  /**
	   * Mangle Links
	   */
	  mangle(text) {
	    if (!this.options.mangle) return text;
	    const l = text.length;
	    let out = '',
	      i = 0,
	      ch;

	    for (; i < l; i++) {
	      ch = text.charCodeAt(i);
	      if (Math.random() > 0.5) {
	        ch = 'x' + ch.toString(16);
	      }
	      out += '&#' + ch + ';';
	    }

	    return out;
	  }
	};
	return InlineLexer_1;
}

/**
 * TextRenderer
 * returns only the textual part of the token
 */

var TextRenderer_1;
var hasRequiredTextRenderer;

function requireTextRenderer () {
	if (hasRequiredTextRenderer) return TextRenderer_1;
	hasRequiredTextRenderer = 1;
	TextRenderer_1 = class TextRenderer {
	  // no need for block level renderers
	  strong(text) {
	    return text;
	  }

	  em(text) {
	    return text;
	  }

	  codespan(text) {
	    return text;
	  }

	  del(text) {
	    return text;
	  }

	  text(text) {
	    return text;
	  }

	  link(href, title, text) {
	    return '' + text;
	  }

	  image(href, title, text) {
	    return '' + text;
	  }

	  br() {
	    return '';
	  }
	};
	return TextRenderer_1;
}

var Parser_1;
var hasRequiredParser;

function requireParser () {
	if (hasRequiredParser) return Parser_1;
	hasRequiredParser = 1;
	const Renderer = requireRenderer();
	const Slugger = requireSlugger();
	const InlineLexer = requireInlineLexer();
	const TextRenderer = requireTextRenderer();
	const { defaults } = requireDefaults();
	const {
	  merge,
	  unescape
	} = requireHelpers();

	/**
	 * Parsing & Compiling
	 */
	Parser_1 = class Parser {
	  constructor(options) {
	    this.tokens = [];
	    this.token = null;
	    this.options = options || defaults;
	    this.options.renderer = this.options.renderer || new Renderer();
	    this.renderer = this.options.renderer;
	    this.renderer.options = this.options;
	    this.slugger = new Slugger();
	  }

	  /**
	   * Static Parse Method
	   */
	  static parse(tokens, options) {
	    const parser = new Parser(options);
	    return parser.parse(tokens);
	  };

	  /**
	   * Parse Loop
	   */
	  parse(tokens) {
	    this.inline = new InlineLexer(tokens.links, this.options);
	    // use an InlineLexer with a TextRenderer to extract pure text
	    this.inlineText = new InlineLexer(
	      tokens.links,
	      merge({}, this.options, { renderer: new TextRenderer() })
	    );
	    this.tokens = tokens.reverse();

	    let out = '';
	    while (this.next()) {
	      out += this.tok();
	    }

	    return out;
	  };

	  /**
	   * Next Token
	   */
	  next() {
	    this.token = this.tokens.pop();
	    return this.token;
	  };

	  /**
	   * Preview Next Token
	   */
	  peek() {
	    return this.tokens[this.tokens.length - 1] || 0;
	  };

	  /**
	   * Parse Text Tokens
	   */
	  parseText() {
	    let body = this.token.text;

	    while (this.peek().type === 'text') {
	      body += '\n' + this.next().text;
	    }

	    return this.inline.output(body);
	  };

	  /**
	   * Parse Current Token
	   */
	  tok() {
	    let body = '';
	    switch (this.token.type) {
	      case 'space': {
	        return '';
	      }
	      case 'hr': {
	        return this.renderer.hr();
	      }
	      case 'heading': {
	        return this.renderer.heading(
	          this.inline.output(this.token.text),
	          this.token.depth,
	          unescape(this.inlineText.output(this.token.text)),
	          this.slugger);
	      }
	      case 'code': {
	        return this.renderer.code(this.token.text,
	          this.token.lang,
	          this.token.escaped);
	      }
	      case 'table': {
	        let header = '',
	          i,
	          row,
	          cell,
	          j;

	        // header
	        cell = '';
	        for (i = 0; i < this.token.header.length; i++) {
	          cell += this.renderer.tablecell(
	            this.inline.output(this.token.header[i]),
	            { header: true, align: this.token.align[i] }
	          );
	        }
	        header += this.renderer.tablerow(cell);

	        for (i = 0; i < this.token.cells.length; i++) {
	          row = this.token.cells[i];

	          cell = '';
	          for (j = 0; j < row.length; j++) {
	            cell += this.renderer.tablecell(
	              this.inline.output(row[j]),
	              { header: false, align: this.token.align[j] }
	            );
	          }

	          body += this.renderer.tablerow(cell);
	        }
	        return this.renderer.table(header, body);
	      }
	      case 'blockquote_start': {
	        body = '';

	        while (this.next().type !== 'blockquote_end') {
	          body += this.tok();
	        }

	        return this.renderer.blockquote(body);
	      }
	      case 'list_start': {
	        body = '';
	        const ordered = this.token.ordered,
	          start = this.token.start;

	        while (this.next().type !== 'list_end') {
	          body += this.tok();
	        }

	        return this.renderer.list(body, ordered, start);
	      }
	      case 'list_item_start': {
	        body = '';
	        const loose = this.token.loose;
	        const checked = this.token.checked;
	        const task = this.token.task;

	        if (this.token.task) {
	          if (loose) {
	            if (this.peek().type === 'text') {
	              const nextToken = this.peek();
	              nextToken.text = this.renderer.checkbox(checked) + ' ' + nextToken.text;
	            } else {
	              this.tokens.push({
	                type: 'text',
	                text: this.renderer.checkbox(checked)
	              });
	            }
	          } else {
	            body += this.renderer.checkbox(checked);
	          }
	        }

	        while (this.next().type !== 'list_item_end') {
	          body += !loose && this.token.type === 'text'
	            ? this.parseText()
	            : this.tok();
	        }
	        return this.renderer.listitem(body, task, checked);
	      }
	      case 'html': {
	        // TODO parse inline content if parameter markdown=1
	        return this.renderer.html(this.token.text);
	      }
	      case 'paragraph': {
	        return this.renderer.paragraph(this.inline.output(this.token.text));
	      }
	      case 'text': {
	        return this.renderer.paragraph(this.parseText());
	      }
	      default: {
	        const errMsg = 'Token with "' + this.token.type + '" type was not found.';
	        if (this.options.silent) {
	          console.log(errMsg);
	        } else {
	          throw new Error(errMsg);
	        }
	      }
	    }
	  };
	};
	return Parser_1;
}

var marked_1;
var hasRequiredMarked;

function requireMarked () {
	if (hasRequiredMarked) return marked_1;
	hasRequiredMarked = 1;
	const Lexer = requireLexer();
	const Parser = requireParser();
	const Renderer = requireRenderer();
	const TextRenderer = requireTextRenderer();
	const InlineLexer = requireInlineLexer();
	const Slugger = requireSlugger();
	const {
	  merge,
	  checkSanitizeDeprecation,
	  escape
	} = requireHelpers();
	const {
	  getDefaults,
	  changeDefaults,
	  defaults
	} = requireDefaults();

	/**
	 * Marked
	 */
	function marked(src, opt, callback) {
	  // throw error in case of non string input
	  if (typeof src === 'undefined' || src === null) {
	    throw new Error('marked(): input parameter is undefined or null');
	  }
	  if (typeof src !== 'string') {
	    throw new Error('marked(): input parameter is of type '
	      + Object.prototype.toString.call(src) + ', string expected');
	  }

	  if (callback || typeof opt === 'function') {
	    if (!callback) {
	      callback = opt;
	      opt = null;
	    }

	    opt = merge({}, marked.defaults, opt || {});
	    checkSanitizeDeprecation(opt);
	    const highlight = opt.highlight;
	    let tokens,
	      pending,
	      i = 0;

	    try {
	      tokens = Lexer.lex(src, opt);
	    } catch (e) {
	      return callback(e);
	    }

	    pending = tokens.length;

	    const done = function(err) {
	      if (err) {
	        opt.highlight = highlight;
	        return callback(err);
	      }

	      let out;

	      try {
	        out = Parser.parse(tokens, opt);
	      } catch (e) {
	        err = e;
	      }

	      opt.highlight = highlight;

	      return err
	        ? callback(err)
	        : callback(null, out);
	    };

	    if (!highlight || highlight.length < 3) {
	      return done();
	    }

	    delete opt.highlight;

	    if (!pending) return done();

	    for (; i < tokens.length; i++) {
	      (function(token) {
	        if (token.type !== 'code') {
	          return --pending || done();
	        }
	        return highlight(token.text, token.lang, function(err, code) {
	          if (err) return done(err);
	          if (code == null || code === token.text) {
	            return --pending || done();
	          }
	          token.text = code;
	          token.escaped = true;
	          --pending || done();
	        });
	      })(tokens[i]);
	    }

	    return;
	  }
	  try {
	    opt = merge({}, marked.defaults, opt || {});
	    checkSanitizeDeprecation(opt);
	    return Parser.parse(Lexer.lex(src, opt), opt);
	  } catch (e) {
	    e.message += '\nPlease report this to https://github.com/markedjs/marked.';
	    if ((opt || marked.defaults).silent) {
	      return '<p>An error occurred:</p><pre>'
	        + escape(e.message + '', true)
	        + '</pre>';
	    }
	    throw e;
	  }
	}

	/**
	 * Options
	 */

	marked.options =
	marked.setOptions = function(opt) {
	  merge(marked.defaults, opt);
	  changeDefaults(marked.defaults);
	  return marked;
	};

	marked.getDefaults = getDefaults;

	marked.defaults = defaults;

	/**
	 * Expose
	 */

	marked.Parser = Parser;
	marked.parser = Parser.parse;

	marked.Renderer = Renderer;
	marked.TextRenderer = TextRenderer;

	marked.Lexer = Lexer;
	marked.lexer = Lexer.lex;

	marked.InlineLexer = InlineLexer;
	marked.inlineLexer = InlineLexer.output;

	marked.Slugger = Slugger;

	marked.parse = marked;

	marked_1 = marked;
	return marked_1;
}

var markedExports = requireMarked();
var marked = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(markedExports);

var temp$1 = {exports: {}};

var old = {};

var hasRequiredOld;

function requireOld () {
	if (hasRequiredOld) return old;
	hasRequiredOld = 1;
	// Copyright Joyent, Inc. and other Node contributors.
	//
	// Permission is hereby granted, free of charge, to any person obtaining a
	// copy of this software and associated documentation files (the
	// "Software"), to deal in the Software without restriction, including
	// without limitation the rights to use, copy, modify, merge, publish,
	// distribute, sublicense, and/or sell copies of the Software, and to permit
	// persons to whom the Software is furnished to do so, subject to the
	// following conditions:
	//
	// The above copyright notice and this permission notice shall be included
	// in all copies or substantial portions of the Software.
	//
	// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
	// OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
	// MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
	// NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
	// DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
	// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
	// USE OR OTHER DEALINGS IN THE SOFTWARE.

	var pathModule = path;
	var isWindows = process.platform === 'win32';
	var fs$1 = fs;

	// JavaScript implementation of realpath, ported from node pre-v6

	var DEBUG = process.env.NODE_DEBUG && /fs/.test(process.env.NODE_DEBUG);

	function rethrow() {
	  // Only enable in debug mode. A backtrace uses ~1000 bytes of heap space and
	  // is fairly slow to generate.
	  var callback;
	  if (DEBUG) {
	    var backtrace = new Error;
	    callback = debugCallback;
	  } else
	    callback = missingCallback;

	  return callback;

	  function debugCallback(err) {
	    if (err) {
	      backtrace.message = err.message;
	      err = backtrace;
	      missingCallback(err);
	    }
	  }

	  function missingCallback(err) {
	    if (err) {
	      if (process.throwDeprecation)
	        throw err;  // Forgot a callback but don't know where? Use NODE_DEBUG=fs
	      else if (!process.noDeprecation) {
	        var msg = 'fs: missing callback ' + (err.stack || err.message);
	        if (process.traceDeprecation)
	          console.trace(msg);
	        else
	          console.error(msg);
	      }
	    }
	  }
	}

	function maybeCallback(cb) {
	  return typeof cb === 'function' ? cb : rethrow();
	}

	pathModule.normalize;

	// Regexp that finds the next partion of a (partial) path
	// result is [base_with_slash, base], e.g. ['somedir/', 'somedir']
	if (isWindows) {
	  var nextPartRe = /(.*?)(?:[\/\\]+|$)/g;
	} else {
	  var nextPartRe = /(.*?)(?:[\/]+|$)/g;
	}

	// Regex to find the device root, including trailing slash. E.g. 'c:\\'.
	if (isWindows) {
	  var splitRootRe = /^(?:[a-zA-Z]:|[\\\/]{2}[^\\\/]+[\\\/][^\\\/]+)?[\\\/]*/;
	} else {
	  var splitRootRe = /^[\/]*/;
	}

	old.realpathSync = function realpathSync(p, cache) {
	  // make p is absolute
	  p = pathModule.resolve(p);

	  if (cache && Object.prototype.hasOwnProperty.call(cache, p)) {
	    return cache[p];
	  }

	  var original = p,
	      seenLinks = {},
	      knownHard = {};

	  // current character position in p
	  var pos;
	  // the partial path so far, including a trailing slash if any
	  var current;
	  // the partial path without a trailing slash (except when pointing at a root)
	  var base;
	  // the partial path scanned in the previous round, with slash
	  var previous;

	  start();

	  function start() {
	    // Skip over roots
	    var m = splitRootRe.exec(p);
	    pos = m[0].length;
	    current = m[0];
	    base = m[0];
	    previous = '';

	    // On windows, check that the root exists. On unix there is no need.
	    if (isWindows && !knownHard[base]) {
	      fs$1.lstatSync(base);
	      knownHard[base] = true;
	    }
	  }

	  // walk down the path, swapping out linked pathparts for their real
	  // values
	  // NB: p.length changes.
	  while (pos < p.length) {
	    // find the next part
	    nextPartRe.lastIndex = pos;
	    var result = nextPartRe.exec(p);
	    previous = current;
	    current += result[0];
	    base = previous + result[1];
	    pos = nextPartRe.lastIndex;

	    // continue if not a symlink
	    if (knownHard[base] || (cache && cache[base] === base)) {
	      continue;
	    }

	    var resolvedLink;
	    if (cache && Object.prototype.hasOwnProperty.call(cache, base)) {
	      // some known symbolic link.  no need to stat again.
	      resolvedLink = cache[base];
	    } else {
	      var stat = fs$1.lstatSync(base);
	      if (!stat.isSymbolicLink()) {
	        knownHard[base] = true;
	        if (cache) cache[base] = base;
	        continue;
	      }

	      // read the link if it wasn't read before
	      // dev/ino always return 0 on windows, so skip the check.
	      var linkTarget = null;
	      if (!isWindows) {
	        var id = stat.dev.toString(32) + ':' + stat.ino.toString(32);
	        if (seenLinks.hasOwnProperty(id)) {
	          linkTarget = seenLinks[id];
	        }
	      }
	      if (linkTarget === null) {
	        fs$1.statSync(base);
	        linkTarget = fs$1.readlinkSync(base);
	      }
	      resolvedLink = pathModule.resolve(previous, linkTarget);
	      // track this, if given a cache.
	      if (cache) cache[base] = resolvedLink;
	      if (!isWindows) seenLinks[id] = linkTarget;
	    }

	    // resolve the link, then start over
	    p = pathModule.resolve(resolvedLink, p.slice(pos));
	    start();
	  }

	  if (cache) cache[original] = p;

	  return p;
	};


	old.realpath = function realpath(p, cache, cb) {
	  if (typeof cb !== 'function') {
	    cb = maybeCallback(cache);
	    cache = null;
	  }

	  // make p is absolute
	  p = pathModule.resolve(p);

	  if (cache && Object.prototype.hasOwnProperty.call(cache, p)) {
	    return process.nextTick(cb.bind(null, null, cache[p]));
	  }

	  var original = p,
	      seenLinks = {},
	      knownHard = {};

	  // current character position in p
	  var pos;
	  // the partial path so far, including a trailing slash if any
	  var current;
	  // the partial path without a trailing slash (except when pointing at a root)
	  var base;
	  // the partial path scanned in the previous round, with slash
	  var previous;

	  start();

	  function start() {
	    // Skip over roots
	    var m = splitRootRe.exec(p);
	    pos = m[0].length;
	    current = m[0];
	    base = m[0];
	    previous = '';

	    // On windows, check that the root exists. On unix there is no need.
	    if (isWindows && !knownHard[base]) {
	      fs$1.lstat(base, function(err) {
	        if (err) return cb(err);
	        knownHard[base] = true;
	        LOOP();
	      });
	    } else {
	      process.nextTick(LOOP);
	    }
	  }

	  // walk down the path, swapping out linked pathparts for their real
	  // values
	  function LOOP() {
	    // stop if scanned past end of path
	    if (pos >= p.length) {
	      if (cache) cache[original] = p;
	      return cb(null, p);
	    }

	    // find the next part
	    nextPartRe.lastIndex = pos;
	    var result = nextPartRe.exec(p);
	    previous = current;
	    current += result[0];
	    base = previous + result[1];
	    pos = nextPartRe.lastIndex;

	    // continue if not a symlink
	    if (knownHard[base] || (cache && cache[base] === base)) {
	      return process.nextTick(LOOP);
	    }

	    if (cache && Object.prototype.hasOwnProperty.call(cache, base)) {
	      // known symbolic link.  no need to stat again.
	      return gotResolvedLink(cache[base]);
	    }

	    return fs$1.lstat(base, gotStat);
	  }

	  function gotStat(err, stat) {
	    if (err) return cb(err);

	    // if not a symlink, skip to the next path part
	    if (!stat.isSymbolicLink()) {
	      knownHard[base] = true;
	      if (cache) cache[base] = base;
	      return process.nextTick(LOOP);
	    }

	    // stat & read the link if not read before
	    // call gotTarget as soon as the link target is known
	    // dev/ino always return 0 on windows, so skip the check.
	    if (!isWindows) {
	      var id = stat.dev.toString(32) + ':' + stat.ino.toString(32);
	      if (seenLinks.hasOwnProperty(id)) {
	        return gotTarget(null, seenLinks[id], base);
	      }
	    }
	    fs$1.stat(base, function(err) {
	      if (err) return cb(err);

	      fs$1.readlink(base, function(err, target) {
	        if (!isWindows) seenLinks[id] = target;
	        gotTarget(err, target);
	      });
	    });
	  }

	  function gotTarget(err, target, base) {
	    if (err) return cb(err);

	    var resolvedLink = pathModule.resolve(previous, target);
	    if (cache) cache[base] = resolvedLink;
	    gotResolvedLink(resolvedLink);
	  }

	  function gotResolvedLink(resolvedLink) {
	    // resolve the link, then start over
	    p = pathModule.resolve(resolvedLink, p.slice(pos));
	    start();
	  }
	};
	return old;
}

var fs_realpath;
var hasRequiredFs_realpath;

function requireFs_realpath () {
	if (hasRequiredFs_realpath) return fs_realpath;
	hasRequiredFs_realpath = 1;
	fs_realpath = realpath;
	realpath.realpath = realpath;
	realpath.sync = realpathSync;
	realpath.realpathSync = realpathSync;
	realpath.monkeypatch = monkeypatch;
	realpath.unmonkeypatch = unmonkeypatch;

	var fs$1 = fs;
	var origRealpath = fs$1.realpath;
	var origRealpathSync = fs$1.realpathSync;

	var version = process.version;
	var ok = /^v[0-5]\./.test(version);
	var old = requireOld();

	function newError (er) {
	  return er && er.syscall === 'realpath' && (
	    er.code === 'ELOOP' ||
	    er.code === 'ENOMEM' ||
	    er.code === 'ENAMETOOLONG'
	  )
	}

	function realpath (p, cache, cb) {
	  if (ok) {
	    return origRealpath(p, cache, cb)
	  }

	  if (typeof cache === 'function') {
	    cb = cache;
	    cache = null;
	  }
	  origRealpath(p, cache, function (er, result) {
	    if (newError(er)) {
	      old.realpath(p, cache, cb);
	    } else {
	      cb(er, result);
	    }
	  });
	}

	function realpathSync (p, cache) {
	  if (ok) {
	    return origRealpathSync(p, cache)
	  }

	  try {
	    return origRealpathSync(p, cache)
	  } catch (er) {
	    if (newError(er)) {
	      return old.realpathSync(p, cache)
	    } else {
	      throw er
	    }
	  }
	}

	function monkeypatch () {
	  fs$1.realpath = realpath;
	  fs$1.realpathSync = realpathSync;
	}

	function unmonkeypatch () {
	  fs$1.realpath = origRealpath;
	  fs$1.realpathSync = origRealpathSync;
	}
	return fs_realpath;
}

var concatMap;
var hasRequiredConcatMap;

function requireConcatMap () {
	if (hasRequiredConcatMap) return concatMap;
	hasRequiredConcatMap = 1;
	concatMap = function (xs, fn) {
	    var res = [];
	    for (var i = 0; i < xs.length; i++) {
	        var x = fn(xs[i], i);
	        if (isArray(x)) res.push.apply(res, x);
	        else res.push(x);
	    }
	    return res;
	};

	var isArray = Array.isArray || function (xs) {
	    return Object.prototype.toString.call(xs) === '[object Array]';
	};
	return concatMap;
}

var balancedMatch;
var hasRequiredBalancedMatch;

function requireBalancedMatch () {
	if (hasRequiredBalancedMatch) return balancedMatch;
	hasRequiredBalancedMatch = 1;
	balancedMatch = balanced;
	function balanced(a, b, str) {
	  if (a instanceof RegExp) a = maybeMatch(a, str);
	  if (b instanceof RegExp) b = maybeMatch(b, str);

	  var r = range(a, b, str);

	  return r && {
	    start: r[0],
	    end: r[1],
	    pre: str.slice(0, r[0]),
	    body: str.slice(r[0] + a.length, r[1]),
	    post: str.slice(r[1] + b.length)
	  };
	}

	function maybeMatch(reg, str) {
	  var m = str.match(reg);
	  return m ? m[0] : null;
	}

	balanced.range = range;
	function range(a, b, str) {
	  var begs, beg, left, right, result;
	  var ai = str.indexOf(a);
	  var bi = str.indexOf(b, ai + 1);
	  var i = ai;

	  if (ai >= 0 && bi > 0) {
	    if(a===b) {
	      return [ai, bi];
	    }
	    begs = [];
	    left = str.length;

	    while (i >= 0 && !result) {
	      if (i == ai) {
	        begs.push(i);
	        ai = str.indexOf(a, i + 1);
	      } else if (begs.length == 1) {
	        result = [ begs.pop(), bi ];
	      } else {
	        beg = begs.pop();
	        if (beg < left) {
	          left = beg;
	          right = bi;
	        }

	        bi = str.indexOf(b, i + 1);
	      }

	      i = ai < bi && ai >= 0 ? ai : bi;
	    }

	    if (begs.length) {
	      result = [ left, right ];
	    }
	  }

	  return result;
	}
	return balancedMatch;
}

var braceExpansion;
var hasRequiredBraceExpansion;

function requireBraceExpansion () {
	if (hasRequiredBraceExpansion) return braceExpansion;
	hasRequiredBraceExpansion = 1;
	var concatMap = requireConcatMap();
	var balanced = requireBalancedMatch();

	braceExpansion = expandTop;

	var escSlash = '\0SLASH'+Math.random()+'\0';
	var escOpen = '\0OPEN'+Math.random()+'\0';
	var escClose = '\0CLOSE'+Math.random()+'\0';
	var escComma = '\0COMMA'+Math.random()+'\0';
	var escPeriod = '\0PERIOD'+Math.random()+'\0';

	function numeric(str) {
	  return parseInt(str, 10) == str
	    ? parseInt(str, 10)
	    : str.charCodeAt(0);
	}

	function escapeBraces(str) {
	  return str.split('\\\\').join(escSlash)
	            .split('\\{').join(escOpen)
	            .split('\\}').join(escClose)
	            .split('\\,').join(escComma)
	            .split('\\.').join(escPeriod);
	}

	function unescapeBraces(str) {
	  return str.split(escSlash).join('\\')
	            .split(escOpen).join('{')
	            .split(escClose).join('}')
	            .split(escComma).join(',')
	            .split(escPeriod).join('.');
	}


	// Basically just str.split(","), but handling cases
	// where we have nested braced sections, which should be
	// treated as individual members, like {a,{b,c},d}
	function parseCommaParts(str) {
	  if (!str)
	    return [''];

	  var parts = [];
	  var m = balanced('{', '}', str);

	  if (!m)
	    return str.split(',');

	  var pre = m.pre;
	  var body = m.body;
	  var post = m.post;
	  var p = pre.split(',');

	  p[p.length-1] += '{' + body + '}';
	  var postParts = parseCommaParts(post);
	  if (post.length) {
	    p[p.length-1] += postParts.shift();
	    p.push.apply(p, postParts);
	  }

	  parts.push.apply(parts, p);

	  return parts;
	}

	function expandTop(str) {
	  if (!str)
	    return [];

	  // I don't know why Bash 4.3 does this, but it does.
	  // Anything starting with {} will have the first two bytes preserved
	  // but *only* at the top level, so {},a}b will not expand to anything,
	  // but a{},b}c will be expanded to [a}c,abc].
	  // One could argue that this is a bug in Bash, but since the goal of
	  // this module is to match Bash's rules, we escape a leading {}
	  if (str.substr(0, 2) === '{}') {
	    str = '\\{\\}' + str.substr(2);
	  }

	  return expand(escapeBraces(str), true).map(unescapeBraces);
	}

	function embrace(str) {
	  return '{' + str + '}';
	}
	function isPadded(el) {
	  return /^-?0\d/.test(el);
	}

	function lte(i, y) {
	  return i <= y;
	}
	function gte(i, y) {
	  return i >= y;
	}

	function expand(str, isTop) {
	  var expansions = [];

	  var m = balanced('{', '}', str);
	  if (!m || /\$$/.test(m.pre)) return [str];

	  var isNumericSequence = /^-?\d+\.\.-?\d+(?:\.\.-?\d+)?$/.test(m.body);
	  var isAlphaSequence = /^[a-zA-Z]\.\.[a-zA-Z](?:\.\.-?\d+)?$/.test(m.body);
	  var isSequence = isNumericSequence || isAlphaSequence;
	  var isOptions = m.body.indexOf(',') >= 0;
	  if (!isSequence && !isOptions) {
	    // {a},b}
	    if (m.post.match(/,(?!,).*\}/)) {
	      str = m.pre + '{' + m.body + escClose + m.post;
	      return expand(str);
	    }
	    return [str];
	  }

	  var n;
	  if (isSequence) {
	    n = m.body.split(/\.\./);
	  } else {
	    n = parseCommaParts(m.body);
	    if (n.length === 1) {
	      // x{{a,b}}y ==> x{a}y x{b}y
	      n = expand(n[0], false).map(embrace);
	      if (n.length === 1) {
	        var post = m.post.length
	          ? expand(m.post, false)
	          : [''];
	        return post.map(function(p) {
	          return m.pre + n[0] + p;
	        });
	      }
	    }
	  }

	  // at this point, n is the parts, and we know it's not a comma set
	  // with a single entry.

	  // no need to expand pre, since it is guaranteed to be free of brace-sets
	  var pre = m.pre;
	  var post = m.post.length
	    ? expand(m.post, false)
	    : [''];

	  var N;

	  if (isSequence) {
	    var x = numeric(n[0]);
	    var y = numeric(n[1]);
	    var width = Math.max(n[0].length, n[1].length);
	    var incr = n.length == 3
	      ? Math.abs(numeric(n[2]))
	      : 1;
	    var test = lte;
	    var reverse = y < x;
	    if (reverse) {
	      incr *= -1;
	      test = gte;
	    }
	    var pad = n.some(isPadded);

	    N = [];

	    for (var i = x; test(i, y); i += incr) {
	      var c;
	      if (isAlphaSequence) {
	        c = String.fromCharCode(i);
	        if (c === '\\')
	          c = '';
	      } else {
	        c = String(i);
	        if (pad) {
	          var need = width - c.length;
	          if (need > 0) {
	            var z = new Array(need + 1).join('0');
	            if (i < 0)
	              c = '-' + z + c.slice(1);
	            else
	              c = z + c;
	          }
	        }
	      }
	      N.push(c);
	    }
	  } else {
	    N = concatMap(n, function(el) { return expand(el, false) });
	  }

	  for (var j = 0; j < N.length; j++) {
	    for (var k = 0; k < post.length; k++) {
	      var expansion = pre + N[j] + post[k];
	      if (!isTop || isSequence || expansion)
	        expansions.push(expansion);
	    }
	  }

	  return expansions;
	}
	return braceExpansion;
}

var minimatch_1;
var hasRequiredMinimatch;

function requireMinimatch () {
	if (hasRequiredMinimatch) return minimatch_1;
	hasRequiredMinimatch = 1;
	minimatch_1 = minimatch;
	minimatch.Minimatch = Minimatch;

	var path = (function () { try { return require('path') } catch (e) {}}()) || {
	  sep: '/'
	};
	minimatch.sep = path.sep;

	var GLOBSTAR = minimatch.GLOBSTAR = Minimatch.GLOBSTAR = {};
	var expand = requireBraceExpansion();

	var plTypes = {
	  '!': { open: '(?:(?!(?:', close: '))[^/]*?)'},
	  '?': { open: '(?:', close: ')?' },
	  '+': { open: '(?:', close: ')+' },
	  '*': { open: '(?:', close: ')*' },
	  '@': { open: '(?:', close: ')' }
	};

	// any single thing other than /
	// don't need to escape / when using new RegExp()
	var qmark = '[^/]';

	// * => any number of characters
	var star = qmark + '*?';

	// ** when dots are allowed.  Anything goes, except .. and .
	// not (^ or / followed by one or two dots followed by $ or /),
	// followed by anything, any number of times.
	var twoStarDot = '(?:(?!(?:\\\/|^)(?:\\.{1,2})($|\\\/)).)*?';

	// not a ^ or / followed by a dot,
	// followed by anything, any number of times.
	var twoStarNoDot = '(?:(?!(?:\\\/|^)\\.).)*?';

	// characters that need to be escaped in RegExp.
	var reSpecials = charSet('().*{}+?[]^$\\!');

	// "abc" -> { a:true, b:true, c:true }
	function charSet (s) {
	  return s.split('').reduce(function (set, c) {
	    set[c] = true;
	    return set
	  }, {})
	}

	// normalizes slashes.
	var slashSplit = /\/+/;

	minimatch.filter = filter;
	function filter (pattern, options) {
	  options = options || {};
	  return function (p, i, list) {
	    return minimatch(p, pattern, options)
	  }
	}

	function ext (a, b) {
	  b = b || {};
	  var t = {};
	  Object.keys(a).forEach(function (k) {
	    t[k] = a[k];
	  });
	  Object.keys(b).forEach(function (k) {
	    t[k] = b[k];
	  });
	  return t
	}

	minimatch.defaults = function (def) {
	  if (!def || typeof def !== 'object' || !Object.keys(def).length) {
	    return minimatch
	  }

	  var orig = minimatch;

	  var m = function minimatch (p, pattern, options) {
	    return orig(p, pattern, ext(def, options))
	  };

	  m.Minimatch = function Minimatch (pattern, options) {
	    return new orig.Minimatch(pattern, ext(def, options))
	  };
	  m.Minimatch.defaults = function defaults (options) {
	    return orig.defaults(ext(def, options)).Minimatch
	  };

	  m.filter = function filter (pattern, options) {
	    return orig.filter(pattern, ext(def, options))
	  };

	  m.defaults = function defaults (options) {
	    return orig.defaults(ext(def, options))
	  };

	  m.makeRe = function makeRe (pattern, options) {
	    return orig.makeRe(pattern, ext(def, options))
	  };

	  m.braceExpand = function braceExpand (pattern, options) {
	    return orig.braceExpand(pattern, ext(def, options))
	  };

	  m.match = function (list, pattern, options) {
	    return orig.match(list, pattern, ext(def, options))
	  };

	  return m
	};

	Minimatch.defaults = function (def) {
	  return minimatch.defaults(def).Minimatch
	};

	function minimatch (p, pattern, options) {
	  assertValidPattern(pattern);

	  if (!options) options = {};

	  // shortcut: comments match nothing.
	  if (!options.nocomment && pattern.charAt(0) === '#') {
	    return false
	  }

	  return new Minimatch(pattern, options).match(p)
	}

	function Minimatch (pattern, options) {
	  if (!(this instanceof Minimatch)) {
	    return new Minimatch(pattern, options)
	  }

	  assertValidPattern(pattern);

	  if (!options) options = {};

	  pattern = pattern.trim();

	  // windows support: need to use /, not \
	  if (!options.allowWindowsEscape && path.sep !== '/') {
	    pattern = pattern.split(path.sep).join('/');
	  }

	  this.options = options;
	  this.set = [];
	  this.pattern = pattern;
	  this.regexp = null;
	  this.negate = false;
	  this.comment = false;
	  this.empty = false;
	  this.partial = !!options.partial;

	  // make the set of regexps etc.
	  this.make();
	}

	Minimatch.prototype.debug = function () {};

	Minimatch.prototype.make = make;
	function make () {
	  var pattern = this.pattern;
	  var options = this.options;

	  // empty patterns and comments match nothing.
	  if (!options.nocomment && pattern.charAt(0) === '#') {
	    this.comment = true;
	    return
	  }
	  if (!pattern) {
	    this.empty = true;
	    return
	  }

	  // step 1: figure out negation, etc.
	  this.parseNegate();

	  // step 2: expand braces
	  var set = this.globSet = this.braceExpand();

	  if (options.debug) this.debug = function debug() { console.error.apply(console, arguments); };

	  this.debug(this.pattern, set);

	  // step 3: now we have a set, so turn each one into a series of path-portion
	  // matching patterns.
	  // These will be regexps, except in the case of "**", which is
	  // set to the GLOBSTAR object for globstar behavior,
	  // and will not contain any / characters
	  set = this.globParts = set.map(function (s) {
	    return s.split(slashSplit)
	  });

	  this.debug(this.pattern, set);

	  // glob --> regexps
	  set = set.map(function (s, si, set) {
	    return s.map(this.parse, this)
	  }, this);

	  this.debug(this.pattern, set);

	  // filter out everything that didn't compile properly.
	  set = set.filter(function (s) {
	    return s.indexOf(false) === -1
	  });

	  this.debug(this.pattern, set);

	  this.set = set;
	}

	Minimatch.prototype.parseNegate = parseNegate;
	function parseNegate () {
	  var pattern = this.pattern;
	  var negate = false;
	  var options = this.options;
	  var negateOffset = 0;

	  if (options.nonegate) return

	  for (var i = 0, l = pattern.length
	    ; i < l && pattern.charAt(i) === '!'
	    ; i++) {
	    negate = !negate;
	    negateOffset++;
	  }

	  if (negateOffset) this.pattern = pattern.substr(negateOffset);
	  this.negate = negate;
	}

	// Brace expansion:
	// a{b,c}d -> abd acd
	// a{b,}c -> abc ac
	// a{0..3}d -> a0d a1d a2d a3d
	// a{b,c{d,e}f}g -> abg acdfg acefg
	// a{b,c}d{e,f}g -> abdeg acdeg abdeg abdfg
	//
	// Invalid sets are not expanded.
	// a{2..}b -> a{2..}b
	// a{b}c -> a{b}c
	minimatch.braceExpand = function (pattern, options) {
	  return braceExpand(pattern, options)
	};

	Minimatch.prototype.braceExpand = braceExpand;

	function braceExpand (pattern, options) {
	  if (!options) {
	    if (this instanceof Minimatch) {
	      options = this.options;
	    } else {
	      options = {};
	    }
	  }

	  pattern = typeof pattern === 'undefined'
	    ? this.pattern : pattern;

	  assertValidPattern(pattern);

	  // Thanks to Yeting Li <https://github.com/yetingli> for
	  // improving this regexp to avoid a ReDOS vulnerability.
	  if (options.nobrace || !/\{(?:(?!\{).)*\}/.test(pattern)) {
	    // shortcut. no need to expand.
	    return [pattern]
	  }

	  return expand(pattern)
	}

	var MAX_PATTERN_LENGTH = 1024 * 64;
	var assertValidPattern = function (pattern) {
	  if (typeof pattern !== 'string') {
	    throw new TypeError('invalid pattern')
	  }

	  if (pattern.length > MAX_PATTERN_LENGTH) {
	    throw new TypeError('pattern is too long')
	  }
	};

	// parse a component of the expanded set.
	// At this point, no pattern may contain "/" in it
	// so we're going to return a 2d array, where each entry is the full
	// pattern, split on '/', and then turned into a regular expression.
	// A regexp is made at the end which joins each array with an
	// escaped /, and another full one which joins each regexp with |.
	//
	// Following the lead of Bash 4.1, note that "**" only has special meaning
	// when it is the *only* thing in a path portion.  Otherwise, any series
	// of * is equivalent to a single *.  Globstar behavior is enabled by
	// default, and can be disabled by setting options.noglobstar.
	Minimatch.prototype.parse = parse;
	var SUBPARSE = {};
	function parse (pattern, isSub) {
	  assertValidPattern(pattern);

	  var options = this.options;

	  // shortcuts
	  if (pattern === '**') {
	    if (!options.noglobstar)
	      return GLOBSTAR
	    else
	      pattern = '*';
	  }
	  if (pattern === '') return ''

	  var re = '';
	  var hasMagic = !!options.nocase;
	  var escaping = false;
	  // ? => one single character
	  var patternListStack = [];
	  var negativeLists = [];
	  var stateChar;
	  var inClass = false;
	  var reClassStart = -1;
	  var classStart = -1;
	  // . and .. never match anything that doesn't start with .,
	  // even when options.dot is set.
	  var patternStart = pattern.charAt(0) === '.' ? '' // anything
	  // not (start or / followed by . or .. followed by / or end)
	  : options.dot ? '(?!(?:^|\\\/)\\.{1,2}(?:$|\\\/))'
	  : '(?!\\.)';
	  var self = this;

	  function clearStateChar () {
	    if (stateChar) {
	      // we had some state-tracking character
	      // that wasn't consumed by this pass.
	      switch (stateChar) {
	        case '*':
	          re += star;
	          hasMagic = true;
	        break
	        case '?':
	          re += qmark;
	          hasMagic = true;
	        break
	        default:
	          re += '\\' + stateChar;
	        break
	      }
	      self.debug('clearStateChar %j %j', stateChar, re);
	      stateChar = false;
	    }
	  }

	  for (var i = 0, len = pattern.length, c
	    ; (i < len) && (c = pattern.charAt(i))
	    ; i++) {
	    this.debug('%s\t%s %s %j', pattern, i, re, c);

	    // skip over any that are escaped.
	    if (escaping && reSpecials[c]) {
	      re += '\\' + c;
	      escaping = false;
	      continue
	    }

	    switch (c) {
	      /* istanbul ignore next */
	      case '/': {
	        // completely not allowed, even escaped.
	        // Should already be path-split by now.
	        return false
	      }

	      case '\\':
	        clearStateChar();
	        escaping = true;
	      continue

	      // the various stateChar values
	      // for the "extglob" stuff.
	      case '?':
	      case '*':
	      case '+':
	      case '@':
	      case '!':
	        this.debug('%s\t%s %s %j <-- stateChar', pattern, i, re, c);

	        // all of those are literals inside a class, except that
	        // the glob [!a] means [^a] in regexp
	        if (inClass) {
	          this.debug('  in class');
	          if (c === '!' && i === classStart + 1) c = '^';
	          re += c;
	          continue
	        }

	        // if we already have a stateChar, then it means
	        // that there was something like ** or +? in there.
	        // Handle the stateChar, then proceed with this one.
	        self.debug('call clearStateChar %j', stateChar);
	        clearStateChar();
	        stateChar = c;
	        // if extglob is disabled, then +(asdf|foo) isn't a thing.
	        // just clear the statechar *now*, rather than even diving into
	        // the patternList stuff.
	        if (options.noext) clearStateChar();
	      continue

	      case '(':
	        if (inClass) {
	          re += '(';
	          continue
	        }

	        if (!stateChar) {
	          re += '\\(';
	          continue
	        }

	        patternListStack.push({
	          type: stateChar,
	          start: i - 1,
	          reStart: re.length,
	          open: plTypes[stateChar].open,
	          close: plTypes[stateChar].close
	        });
	        // negation is (?:(?!js)[^/]*)
	        re += stateChar === '!' ? '(?:(?!(?:' : '(?:';
	        this.debug('plType %j %j', stateChar, re);
	        stateChar = false;
	      continue

	      case ')':
	        if (inClass || !patternListStack.length) {
	          re += '\\)';
	          continue
	        }

	        clearStateChar();
	        hasMagic = true;
	        var pl = patternListStack.pop();
	        // negation is (?:(?!js)[^/]*)
	        // The others are (?:<pattern>)<type>
	        re += pl.close;
	        if (pl.type === '!') {
	          negativeLists.push(pl);
	        }
	        pl.reEnd = re.length;
	      continue

	      case '|':
	        if (inClass || !patternListStack.length || escaping) {
	          re += '\\|';
	          escaping = false;
	          continue
	        }

	        clearStateChar();
	        re += '|';
	      continue

	      // these are mostly the same in regexp and glob
	      case '[':
	        // swallow any state-tracking char before the [
	        clearStateChar();

	        if (inClass) {
	          re += '\\' + c;
	          continue
	        }

	        inClass = true;
	        classStart = i;
	        reClassStart = re.length;
	        re += c;
	      continue

	      case ']':
	        //  a right bracket shall lose its special
	        //  meaning and represent itself in
	        //  a bracket expression if it occurs
	        //  first in the list.  -- POSIX.2 2.8.3.2
	        if (i === classStart + 1 || !inClass) {
	          re += '\\' + c;
	          escaping = false;
	          continue
	        }

	        // handle the case where we left a class open.
	        // "[z-a]" is valid, equivalent to "\[z-a\]"
	        // split where the last [ was, make sure we don't have
	        // an invalid re. if so, re-walk the contents of the
	        // would-be class to re-translate any characters that
	        // were passed through as-is
	        // TODO: It would probably be faster to determine this
	        // without a try/catch and a new RegExp, but it's tricky
	        // to do safely.  For now, this is safe and works.
	        var cs = pattern.substring(classStart + 1, i);
	        try {
	          RegExp('[' + cs + ']');
	        } catch (er) {
	          // not a valid class!
	          var sp = this.parse(cs, SUBPARSE);
	          re = re.substr(0, reClassStart) + '\\[' + sp[0] + '\\]';
	          hasMagic = hasMagic || sp[1];
	          inClass = false;
	          continue
	        }

	        // finish up the class.
	        hasMagic = true;
	        inClass = false;
	        re += c;
	      continue

	      default:
	        // swallow any state char that wasn't consumed
	        clearStateChar();

	        if (escaping) {
	          // no need
	          escaping = false;
	        } else if (reSpecials[c]
	          && !(c === '^' && inClass)) {
	          re += '\\';
	        }

	        re += c;

	    } // switch
	  } // for

	  // handle the case where we left a class open.
	  // "[abc" is valid, equivalent to "\[abc"
	  if (inClass) {
	    // split where the last [ was, and escape it
	    // this is a huge pita.  We now have to re-walk
	    // the contents of the would-be class to re-translate
	    // any characters that were passed through as-is
	    cs = pattern.substr(classStart + 1);
	    sp = this.parse(cs, SUBPARSE);
	    re = re.substr(0, reClassStart) + '\\[' + sp[0];
	    hasMagic = hasMagic || sp[1];
	  }

	  // handle the case where we had a +( thing at the *end*
	  // of the pattern.
	  // each pattern list stack adds 3 chars, and we need to go through
	  // and escape any | chars that were passed through as-is for the regexp.
	  // Go through and escape them, taking care not to double-escape any
	  // | chars that were already escaped.
	  for (pl = patternListStack.pop(); pl; pl = patternListStack.pop()) {
	    var tail = re.slice(pl.reStart + pl.open.length);
	    this.debug('setting tail', re, pl);
	    // maybe some even number of \, then maybe 1 \, followed by a |
	    tail = tail.replace(/((?:\\{2}){0,64})(\\?)\|/g, function (_, $1, $2) {
	      if (!$2) {
	        // the | isn't already escaped, so escape it.
	        $2 = '\\';
	      }

	      // need to escape all those slashes *again*, without escaping the
	      // one that we need for escaping the | character.  As it works out,
	      // escaping an even number of slashes can be done by simply repeating
	      // it exactly after itself.  That's why this trick works.
	      //
	      // I am sorry that you have to see this.
	      return $1 + $1 + $2 + '|'
	    });

	    this.debug('tail=%j\n   %s', tail, tail, pl, re);
	    var t = pl.type === '*' ? star
	      : pl.type === '?' ? qmark
	      : '\\' + pl.type;

	    hasMagic = true;
	    re = re.slice(0, pl.reStart) + t + '\\(' + tail;
	  }

	  // handle trailing things that only matter at the very end.
	  clearStateChar();
	  if (escaping) {
	    // trailing \\
	    re += '\\\\';
	  }

	  // only need to apply the nodot start if the re starts with
	  // something that could conceivably capture a dot
	  var addPatternStart = false;
	  switch (re.charAt(0)) {
	    case '[': case '.': case '(': addPatternStart = true;
	  }

	  // Hack to work around lack of negative lookbehind in JS
	  // A pattern like: *.!(x).!(y|z) needs to ensure that a name
	  // like 'a.xyz.yz' doesn't match.  So, the first negative
	  // lookahead, has to look ALL the way ahead, to the end of
	  // the pattern.
	  for (var n = negativeLists.length - 1; n > -1; n--) {
	    var nl = negativeLists[n];

	    var nlBefore = re.slice(0, nl.reStart);
	    var nlFirst = re.slice(nl.reStart, nl.reEnd - 8);
	    var nlLast = re.slice(nl.reEnd - 8, nl.reEnd);
	    var nlAfter = re.slice(nl.reEnd);

	    nlLast += nlAfter;

	    // Handle nested stuff like *(*.js|!(*.json)), where open parens
	    // mean that we should *not* include the ) in the bit that is considered
	    // "after" the negated section.
	    var openParensBefore = nlBefore.split('(').length - 1;
	    var cleanAfter = nlAfter;
	    for (i = 0; i < openParensBefore; i++) {
	      cleanAfter = cleanAfter.replace(/\)[+*?]?/, '');
	    }
	    nlAfter = cleanAfter;

	    var dollar = '';
	    if (nlAfter === '' && isSub !== SUBPARSE) {
	      dollar = '$';
	    }
	    var newRe = nlBefore + nlFirst + nlAfter + dollar + nlLast;
	    re = newRe;
	  }

	  // if the re is not "" at this point, then we need to make sure
	  // it doesn't match against an empty path part.
	  // Otherwise a/* will match a/, which it should not.
	  if (re !== '' && hasMagic) {
	    re = '(?=.)' + re;
	  }

	  if (addPatternStart) {
	    re = patternStart + re;
	  }

	  // parsing just a piece of a larger pattern.
	  if (isSub === SUBPARSE) {
	    return [re, hasMagic]
	  }

	  // skip the regexp for non-magical patterns
	  // unescape anything in it, though, so that it'll be
	  // an exact match against a file etc.
	  if (!hasMagic) {
	    return globUnescape(pattern)
	  }

	  var flags = options.nocase ? 'i' : '';
	  try {
	    var regExp = new RegExp('^' + re + '$', flags);
	  } catch (er) /* istanbul ignore next - should be impossible */ {
	    // If it was an invalid regular expression, then it can't match
	    // anything.  This trick looks for a character after the end of
	    // the string, which is of course impossible, except in multi-line
	    // mode, but it's not a /m regex.
	    return new RegExp('$.')
	  }

	  regExp._glob = pattern;
	  regExp._src = re;

	  return regExp
	}

	minimatch.makeRe = function (pattern, options) {
	  return new Minimatch(pattern, options || {}).makeRe()
	};

	Minimatch.prototype.makeRe = makeRe;
	function makeRe () {
	  if (this.regexp || this.regexp === false) return this.regexp

	  // at this point, this.set is a 2d array of partial
	  // pattern strings, or "**".
	  //
	  // It's better to use .match().  This function shouldn't
	  // be used, really, but it's pretty convenient sometimes,
	  // when you just want to work with a regex.
	  var set = this.set;

	  if (!set.length) {
	    this.regexp = false;
	    return this.regexp
	  }
	  var options = this.options;

	  var twoStar = options.noglobstar ? star
	    : options.dot ? twoStarDot
	    : twoStarNoDot;
	  var flags = options.nocase ? 'i' : '';

	  var re = set.map(function (pattern) {
	    return pattern.map(function (p) {
	      return (p === GLOBSTAR) ? twoStar
	      : (typeof p === 'string') ? regExpEscape(p)
	      : p._src
	    }).join('\\\/')
	  }).join('|');

	  // must match entire pattern
	  // ending in a * or ** will make it less strict.
	  re = '^(?:' + re + ')$';

	  // can match anything, as long as it's not this.
	  if (this.negate) re = '^(?!' + re + ').*$';

	  try {
	    this.regexp = new RegExp(re, flags);
	  } catch (ex) /* istanbul ignore next - should be impossible */ {
	    this.regexp = false;
	  }
	  return this.regexp
	}

	minimatch.match = function (list, pattern, options) {
	  options = options || {};
	  var mm = new Minimatch(pattern, options);
	  list = list.filter(function (f) {
	    return mm.match(f)
	  });
	  if (mm.options.nonull && !list.length) {
	    list.push(pattern);
	  }
	  return list
	};

	Minimatch.prototype.match = function match (f, partial) {
	  if (typeof partial === 'undefined') partial = this.partial;
	  this.debug('match', f, this.pattern);
	  // short-circuit in the case of busted things.
	  // comments, etc.
	  if (this.comment) return false
	  if (this.empty) return f === ''

	  if (f === '/' && partial) return true

	  var options = this.options;

	  // windows: need to use /, not \
	  if (path.sep !== '/') {
	    f = f.split(path.sep).join('/');
	  }

	  // treat the test path as a set of pathparts.
	  f = f.split(slashSplit);
	  this.debug(this.pattern, 'split', f);

	  // just ONE of the pattern sets in this.set needs to match
	  // in order for it to be valid.  If negating, then just one
	  // match means that we have failed.
	  // Either way, return on the first hit.

	  var set = this.set;
	  this.debug(this.pattern, 'set', set);

	  // Find the basename of the path by looking for the last non-empty segment
	  var filename;
	  var i;
	  for (i = f.length - 1; i >= 0; i--) {
	    filename = f[i];
	    if (filename) break
	  }

	  for (i = 0; i < set.length; i++) {
	    var pattern = set[i];
	    var file = f;
	    if (options.matchBase && pattern.length === 1) {
	      file = [filename];
	    }
	    var hit = this.matchOne(file, pattern, partial);
	    if (hit) {
	      if (options.flipNegate) return true
	      return !this.negate
	    }
	  }

	  // didn't get any hits.  this is success if it's a negative
	  // pattern, failure otherwise.
	  if (options.flipNegate) return false
	  return this.negate
	};

	// set partial to true to test if, for example,
	// "/a/b" matches the start of "/*/b/*/d"
	// Partial means, if you run out of file before you run
	// out of pattern, then that's fine, as long as all
	// the parts match.
	Minimatch.prototype.matchOne = function (file, pattern, partial) {
	  var options = this.options;

	  this.debug('matchOne',
	    { 'this': this, file: file, pattern: pattern });

	  this.debug('matchOne', file.length, pattern.length);

	  for (var fi = 0,
	      pi = 0,
	      fl = file.length,
	      pl = pattern.length
	      ; (fi < fl) && (pi < pl)
	      ; fi++, pi++) {
	    this.debug('matchOne loop');
	    var p = pattern[pi];
	    var f = file[fi];

	    this.debug(pattern, p, f);

	    // should be impossible.
	    // some invalid regexp stuff in the set.
	    /* istanbul ignore if */
	    if (p === false) return false

	    if (p === GLOBSTAR) {
	      this.debug('GLOBSTAR', [pattern, p, f]);

	      // "**"
	      // a/**/b/**/c would match the following:
	      // a/b/x/y/z/c
	      // a/x/y/z/b/c
	      // a/b/x/b/x/c
	      // a/b/c
	      // To do this, take the rest of the pattern after
	      // the **, and see if it would match the file remainder.
	      // If so, return success.
	      // If not, the ** "swallows" a segment, and try again.
	      // This is recursively awful.
	      //
	      // a/**/b/**/c matching a/b/x/y/z/c
	      // - a matches a
	      // - doublestar
	      //   - matchOne(b/x/y/z/c, b/**/c)
	      //     - b matches b
	      //     - doublestar
	      //       - matchOne(x/y/z/c, c) -> no
	      //       - matchOne(y/z/c, c) -> no
	      //       - matchOne(z/c, c) -> no
	      //       - matchOne(c, c) yes, hit
	      var fr = fi;
	      var pr = pi + 1;
	      if (pr === pl) {
	        this.debug('** at the end');
	        // a ** at the end will just swallow the rest.
	        // We have found a match.
	        // however, it will not swallow /.x, unless
	        // options.dot is set.
	        // . and .. are *never* matched by **, for explosively
	        // exponential reasons.
	        for (; fi < fl; fi++) {
	          if (file[fi] === '.' || file[fi] === '..' ||
	            (!options.dot && file[fi].charAt(0) === '.')) return false
	        }
	        return true
	      }

	      // ok, let's see if we can swallow whatever we can.
	      while (fr < fl) {
	        var swallowee = file[fr];

	        this.debug('\nglobstar while', file, fr, pattern, pr, swallowee);

	        // XXX remove this slice.  Just pass the start index.
	        if (this.matchOne(file.slice(fr), pattern.slice(pr), partial)) {
	          this.debug('globstar found match!', fr, fl, swallowee);
	          // found a match.
	          return true
	        } else {
	          // can't swallow "." or ".." ever.
	          // can only swallow ".foo" when explicitly asked.
	          if (swallowee === '.' || swallowee === '..' ||
	            (!options.dot && swallowee.charAt(0) === '.')) {
	            this.debug('dot detected!', file, fr, pattern, pr);
	            break
	          }

	          // ** swallows a segment, and continue.
	          this.debug('globstar swallow a segment, and continue');
	          fr++;
	        }
	      }

	      // no match was found.
	      // However, in partial mode, we can't say this is necessarily over.
	      // If there's more *pattern* left, then
	      /* istanbul ignore if */
	      if (partial) {
	        // ran out of file
	        this.debug('\n>>> no match, partial?', file, fr, pattern, pr);
	        if (fr === fl) return true
	      }
	      return false
	    }

	    // something other than **
	    // non-magic patterns just have to match exactly
	    // patterns with magic have been turned into regexps.
	    var hit;
	    if (typeof p === 'string') {
	      hit = f === p;
	      this.debug('string match', p, f, hit);
	    } else {
	      hit = f.match(p);
	      this.debug('pattern match', p, f, hit);
	    }

	    if (!hit) return false
	  }

	  // Note: ending in / means that we'll get a final ""
	  // at the end of the pattern.  This can only match a
	  // corresponding "" at the end of the file.
	  // If the file ends in /, then it can only match a
	  // a pattern that ends in /, unless the pattern just
	  // doesn't have any more for it. But, a/b/ should *not*
	  // match "a/b/*", even though "" matches against the
	  // [^/]*? pattern, except in partial mode, where it might
	  // simply not be reached yet.
	  // However, a/b/ should still satisfy a/*

	  // now either we fell off the end of the pattern, or we're done.
	  if (fi === fl && pi === pl) {
	    // ran out of pattern and filename at the same time.
	    // an exact hit!
	    return true
	  } else if (fi === fl) {
	    // ran out of file, but still had pattern left.
	    // this is ok if we're doing the match as part of
	    // a glob fs traversal.
	    return partial
	  } else /* istanbul ignore else */ if (pi === pl) {
	    // ran out of pattern, still have file left.
	    // this is only acceptable if we're on the very last
	    // empty segment of a file with a trailing slash.
	    // a/* should match a/b/
	    return (fi === fl - 1) && (file[fi] === '')
	  }

	  // should be unreachable.
	  /* istanbul ignore next */
	  throw new Error('wtf?')
	};

	// replace stuff like \* with *
	function globUnescape (s) {
	  return s.replace(/\\(.)/g, '$1')
	}

	function regExpEscape (s) {
	  return s.replace(/[-[\]{}()*+?.,\\^$|#\s]/g, '\\$&')
	}
	return minimatch_1;
}

var inherits_browser = {exports: {}};

var hasRequiredInherits_browser;

function requireInherits_browser () {
	if (hasRequiredInherits_browser) return inherits_browser.exports;
	hasRequiredInherits_browser = 1;
	if (typeof Object.create === 'function') {
	  // implementation from standard node.js 'util' module
	  inherits_browser.exports = function inherits(ctor, superCtor) {
	    if (superCtor) {
	      ctor.super_ = superCtor;
	      ctor.prototype = Object.create(superCtor.prototype, {
	        constructor: {
	          value: ctor,
	          enumerable: false,
	          writable: true,
	          configurable: true
	        }
	      });
	    }
	  };
	} else {
	  // old school shim for old browsers
	  inherits_browser.exports = function inherits(ctor, superCtor) {
	    if (superCtor) {
	      ctor.super_ = superCtor;
	      var TempCtor = function () {};
	      TempCtor.prototype = superCtor.prototype;
	      ctor.prototype = new TempCtor();
	      ctor.prototype.constructor = ctor;
	    }
	  };
	}
	return inherits_browser.exports;
}

var pathIsAbsolute = {exports: {}};

var hasRequiredPathIsAbsolute;

function requirePathIsAbsolute () {
	if (hasRequiredPathIsAbsolute) return pathIsAbsolute.exports;
	hasRequiredPathIsAbsolute = 1;

	function posix(path) {
		return path.charAt(0) === '/';
	}

	function win32(path) {
		// https://github.com/nodejs/node/blob/b3fcc245fb25539909ef1d5eaa01dbf92e168633/lib/path.js#L56
		var splitDeviceRe = /^([a-zA-Z]:|[\\\/]{2}[^\\\/]+[\\\/]+[^\\\/]+)?([\\\/])?([\s\S]*?)$/;
		var result = splitDeviceRe.exec(path);
		var device = result[1] || '';
		var isUnc = Boolean(device && device.charAt(1) !== ':');

		// UNC paths are always absolute
		return Boolean(result[2] || isUnc);
	}

	pathIsAbsolute.exports = process.platform === 'win32' ? win32 : posix;
	pathIsAbsolute.exports.posix = posix;
	pathIsAbsolute.exports.win32 = win32;
	return pathIsAbsolute.exports;
}

var common = {};

var hasRequiredCommon;

function requireCommon () {
	if (hasRequiredCommon) return common;
	hasRequiredCommon = 1;
	common.setopts = setopts;
	common.ownProp = ownProp;
	common.makeAbs = makeAbs;
	common.finish = finish;
	common.mark = mark;
	common.isIgnored = isIgnored;
	common.childrenIgnored = childrenIgnored;

	function ownProp (obj, field) {
	  return Object.prototype.hasOwnProperty.call(obj, field)
	}

	var fs$1 = fs;
	var path$1 = path;
	var minimatch = requireMinimatch();
	var isAbsolute = requirePathIsAbsolute();
	var Minimatch = minimatch.Minimatch;

	function alphasort (a, b) {
	  return a.localeCompare(b, 'en')
	}

	function setupIgnores (self, options) {
	  self.ignore = options.ignore || [];

	  if (!Array.isArray(self.ignore))
	    self.ignore = [self.ignore];

	  if (self.ignore.length) {
	    self.ignore = self.ignore.map(ignoreMap);
	  }
	}

	// ignore patterns are always in dot:true mode.
	function ignoreMap (pattern) {
	  var gmatcher = null;
	  if (pattern.slice(-3) === '/**') {
	    var gpattern = pattern.replace(/(\/\*\*)+$/, '');
	    gmatcher = new Minimatch(gpattern, { dot: true });
	  }

	  return {
	    matcher: new Minimatch(pattern, { dot: true }),
	    gmatcher: gmatcher
	  }
	}

	function setopts (self, pattern, options) {
	  if (!options)
	    options = {};

	  // base-matching: just use globstar for that.
	  if (options.matchBase && -1 === pattern.indexOf("/")) {
	    if (options.noglobstar) {
	      throw new Error("base matching requires globstar")
	    }
	    pattern = "**/" + pattern;
	  }

	  self.silent = !!options.silent;
	  self.pattern = pattern;
	  self.strict = options.strict !== false;
	  self.realpath = !!options.realpath;
	  self.realpathCache = options.realpathCache || Object.create(null);
	  self.follow = !!options.follow;
	  self.dot = !!options.dot;
	  self.mark = !!options.mark;
	  self.nodir = !!options.nodir;
	  if (self.nodir)
	    self.mark = true;
	  self.sync = !!options.sync;
	  self.nounique = !!options.nounique;
	  self.nonull = !!options.nonull;
	  self.nosort = !!options.nosort;
	  self.nocase = !!options.nocase;
	  self.stat = !!options.stat;
	  self.noprocess = !!options.noprocess;
	  self.absolute = !!options.absolute;
	  self.fs = options.fs || fs$1;

	  self.maxLength = options.maxLength || Infinity;
	  self.cache = options.cache || Object.create(null);
	  self.statCache = options.statCache || Object.create(null);
	  self.symlinks = options.symlinks || Object.create(null);

	  setupIgnores(self, options);

	  self.changedCwd = false;
	  var cwd = process.cwd();
	  if (!ownProp(options, "cwd"))
	    self.cwd = cwd;
	  else {
	    self.cwd = path$1.resolve(options.cwd);
	    self.changedCwd = self.cwd !== cwd;
	  }

	  self.root = options.root || path$1.resolve(self.cwd, "/");
	  self.root = path$1.resolve(self.root);
	  if (process.platform === "win32")
	    self.root = self.root.replace(/\\/g, "/");

	  // TODO: is an absolute `cwd` supposed to be resolved against `root`?
	  // e.g. { cwd: '/test', root: __dirname } === path.join(__dirname, '/test')
	  self.cwdAbs = isAbsolute(self.cwd) ? self.cwd : makeAbs(self, self.cwd);
	  if (process.platform === "win32")
	    self.cwdAbs = self.cwdAbs.replace(/\\/g, "/");
	  self.nomount = !!options.nomount;

	  // disable comments and negation in Minimatch.
	  // Note that they are not supported in Glob itself anyway.
	  options.nonegate = true;
	  options.nocomment = true;
	  // always treat \ in patterns as escapes, not path separators
	  options.allowWindowsEscape = false;

	  self.minimatch = new Minimatch(pattern, options);
	  self.options = self.minimatch.options;
	}

	function finish (self) {
	  var nou = self.nounique;
	  var all = nou ? [] : Object.create(null);

	  for (var i = 0, l = self.matches.length; i < l; i ++) {
	    var matches = self.matches[i];
	    if (!matches || Object.keys(matches).length === 0) {
	      if (self.nonull) {
	        // do like the shell, and spit out the literal glob
	        var literal = self.minimatch.globSet[i];
	        if (nou)
	          all.push(literal);
	        else
	          all[literal] = true;
	      }
	    } else {
	      // had matches
	      var m = Object.keys(matches);
	      if (nou)
	        all.push.apply(all, m);
	      else
	        m.forEach(function (m) {
	          all[m] = true;
	        });
	    }
	  }

	  if (!nou)
	    all = Object.keys(all);

	  if (!self.nosort)
	    all = all.sort(alphasort);

	  // at *some* point we statted all of these
	  if (self.mark) {
	    for (var i = 0; i < all.length; i++) {
	      all[i] = self._mark(all[i]);
	    }
	    if (self.nodir) {
	      all = all.filter(function (e) {
	        var notDir = !(/\/$/.test(e));
	        var c = self.cache[e] || self.cache[makeAbs(self, e)];
	        if (notDir && c)
	          notDir = c !== 'DIR' && !Array.isArray(c);
	        return notDir
	      });
	    }
	  }

	  if (self.ignore.length)
	    all = all.filter(function(m) {
	      return !isIgnored(self, m)
	    });

	  self.found = all;
	}

	function mark (self, p) {
	  var abs = makeAbs(self, p);
	  var c = self.cache[abs];
	  var m = p;
	  if (c) {
	    var isDir = c === 'DIR' || Array.isArray(c);
	    var slash = p.slice(-1) === '/';

	    if (isDir && !slash)
	      m += '/';
	    else if (!isDir && slash)
	      m = m.slice(0, -1);

	    if (m !== p) {
	      var mabs = makeAbs(self, m);
	      self.statCache[mabs] = self.statCache[abs];
	      self.cache[mabs] = self.cache[abs];
	    }
	  }

	  return m
	}

	// lotta situps...
	function makeAbs (self, f) {
	  var abs = f;
	  if (f.charAt(0) === '/') {
	    abs = path$1.join(self.root, f);
	  } else if (isAbsolute(f) || f === '') {
	    abs = f;
	  } else if (self.changedCwd) {
	    abs = path$1.resolve(self.cwd, f);
	  } else {
	    abs = path$1.resolve(f);
	  }

	  if (process.platform === 'win32')
	    abs = abs.replace(/\\/g, '/');

	  return abs
	}


	// Return true, if pattern ends with globstar '**', for the accompanying parent directory.
	// Ex:- If node_modules/** is the pattern, add 'node_modules' to ignore list along with it's contents
	function isIgnored (self, path) {
	  if (!self.ignore.length)
	    return false

	  return self.ignore.some(function(item) {
	    return item.matcher.match(path) || !!(item.gmatcher && item.gmatcher.match(path))
	  })
	}

	function childrenIgnored (self, path) {
	  if (!self.ignore.length)
	    return false

	  return self.ignore.some(function(item) {
	    return !!(item.gmatcher && item.gmatcher.match(path))
	  })
	}
	return common;
}

var sync;
var hasRequiredSync;

function requireSync () {
	if (hasRequiredSync) return sync;
	hasRequiredSync = 1;
	sync = globSync;
	globSync.GlobSync = GlobSync;

	var rp = requireFs_realpath();
	var minimatch = requireMinimatch();
	minimatch.Minimatch;
	requireGlob().Glob;
	var path$1 = path;
	var assert = require$$5;
	var isAbsolute = requirePathIsAbsolute();
	var common = requireCommon();
	var setopts = common.setopts;
	var ownProp = common.ownProp;
	var childrenIgnored = common.childrenIgnored;
	var isIgnored = common.isIgnored;

	function globSync (pattern, options) {
	  if (typeof options === 'function' || arguments.length === 3)
	    throw new TypeError('callback provided to sync glob\n'+
	                        'See: https://github.com/isaacs/node-glob/issues/167')

	  return new GlobSync(pattern, options).found
	}

	function GlobSync (pattern, options) {
	  if (!pattern)
	    throw new Error('must provide pattern')

	  if (typeof options === 'function' || arguments.length === 3)
	    throw new TypeError('callback provided to sync glob\n'+
	                        'See: https://github.com/isaacs/node-glob/issues/167')

	  if (!(this instanceof GlobSync))
	    return new GlobSync(pattern, options)

	  setopts(this, pattern, options);

	  if (this.noprocess)
	    return this

	  var n = this.minimatch.set.length;
	  this.matches = new Array(n);
	  for (var i = 0; i < n; i ++) {
	    this._process(this.minimatch.set[i], i, false);
	  }
	  this._finish();
	}

	GlobSync.prototype._finish = function () {
	  assert.ok(this instanceof GlobSync);
	  if (this.realpath) {
	    var self = this;
	    this.matches.forEach(function (matchset, index) {
	      var set = self.matches[index] = Object.create(null);
	      for (var p in matchset) {
	        try {
	          p = self._makeAbs(p);
	          var real = rp.realpathSync(p, self.realpathCache);
	          set[real] = true;
	        } catch (er) {
	          if (er.syscall === 'stat')
	            set[self._makeAbs(p)] = true;
	          else
	            throw er
	        }
	      }
	    });
	  }
	  common.finish(this);
	};


	GlobSync.prototype._process = function (pattern, index, inGlobStar) {
	  assert.ok(this instanceof GlobSync);

	  // Get the first [n] parts of pattern that are all strings.
	  var n = 0;
	  while (typeof pattern[n] === 'string') {
	    n ++;
	  }
	  // now n is the index of the first one that is *not* a string.

	  // See if there's anything else
	  var prefix;
	  switch (n) {
	    // if not, then this is rather simple
	    case pattern.length:
	      this._processSimple(pattern.join('/'), index);
	      return

	    case 0:
	      // pattern *starts* with some non-trivial item.
	      // going to readdir(cwd), but not include the prefix in matches.
	      prefix = null;
	      break

	    default:
	      // pattern has some string bits in the front.
	      // whatever it starts with, whether that's 'absolute' like /foo/bar,
	      // or 'relative' like '../baz'
	      prefix = pattern.slice(0, n).join('/');
	      break
	  }

	  var remain = pattern.slice(n);

	  // get the list of entries.
	  var read;
	  if (prefix === null)
	    read = '.';
	  else if (isAbsolute(prefix) ||
	      isAbsolute(pattern.map(function (p) {
	        return typeof p === 'string' ? p : '[*]'
	      }).join('/'))) {
	    if (!prefix || !isAbsolute(prefix))
	      prefix = '/' + prefix;
	    read = prefix;
	  } else
	    read = prefix;

	  var abs = this._makeAbs(read);

	  //if ignored, skip processing
	  if (childrenIgnored(this, read))
	    return

	  var isGlobStar = remain[0] === minimatch.GLOBSTAR;
	  if (isGlobStar)
	    this._processGlobStar(prefix, read, abs, remain, index, inGlobStar);
	  else
	    this._processReaddir(prefix, read, abs, remain, index, inGlobStar);
	};


	GlobSync.prototype._processReaddir = function (prefix, read, abs, remain, index, inGlobStar) {
	  var entries = this._readdir(abs, inGlobStar);

	  // if the abs isn't a dir, then nothing can match!
	  if (!entries)
	    return

	  // It will only match dot entries if it starts with a dot, or if
	  // dot is set.  Stuff like @(.foo|.bar) isn't allowed.
	  var pn = remain[0];
	  var negate = !!this.minimatch.negate;
	  var rawGlob = pn._glob;
	  var dotOk = this.dot || rawGlob.charAt(0) === '.';

	  var matchedEntries = [];
	  for (var i = 0; i < entries.length; i++) {
	    var e = entries[i];
	    if (e.charAt(0) !== '.' || dotOk) {
	      var m;
	      if (negate && !prefix) {
	        m = !e.match(pn);
	      } else {
	        m = e.match(pn);
	      }
	      if (m)
	        matchedEntries.push(e);
	    }
	  }

	  var len = matchedEntries.length;
	  // If there are no matched entries, then nothing matches.
	  if (len === 0)
	    return

	  // if this is the last remaining pattern bit, then no need for
	  // an additional stat *unless* the user has specified mark or
	  // stat explicitly.  We know they exist, since readdir returned
	  // them.

	  if (remain.length === 1 && !this.mark && !this.stat) {
	    if (!this.matches[index])
	      this.matches[index] = Object.create(null);

	    for (var i = 0; i < len; i ++) {
	      var e = matchedEntries[i];
	      if (prefix) {
	        if (prefix.slice(-1) !== '/')
	          e = prefix + '/' + e;
	        else
	          e = prefix + e;
	      }

	      if (e.charAt(0) === '/' && !this.nomount) {
	        e = path$1.join(this.root, e);
	      }
	      this._emitMatch(index, e);
	    }
	    // This was the last one, and no stats were needed
	    return
	  }

	  // now test all matched entries as stand-ins for that part
	  // of the pattern.
	  remain.shift();
	  for (var i = 0; i < len; i ++) {
	    var e = matchedEntries[i];
	    var newPattern;
	    if (prefix)
	      newPattern = [prefix, e];
	    else
	      newPattern = [e];
	    this._process(newPattern.concat(remain), index, inGlobStar);
	  }
	};


	GlobSync.prototype._emitMatch = function (index, e) {
	  if (isIgnored(this, e))
	    return

	  var abs = this._makeAbs(e);

	  if (this.mark)
	    e = this._mark(e);

	  if (this.absolute) {
	    e = abs;
	  }

	  if (this.matches[index][e])
	    return

	  if (this.nodir) {
	    var c = this.cache[abs];
	    if (c === 'DIR' || Array.isArray(c))
	      return
	  }

	  this.matches[index][e] = true;

	  if (this.stat)
	    this._stat(e);
	};


	GlobSync.prototype._readdirInGlobStar = function (abs) {
	  // follow all symlinked directories forever
	  // just proceed as if this is a non-globstar situation
	  if (this.follow)
	    return this._readdir(abs, false)

	  var entries;
	  var lstat;
	  try {
	    lstat = this.fs.lstatSync(abs);
	  } catch (er) {
	    if (er.code === 'ENOENT') {
	      // lstat failed, doesn't exist
	      return null
	    }
	  }

	  var isSym = lstat && lstat.isSymbolicLink();
	  this.symlinks[abs] = isSym;

	  // If it's not a symlink or a dir, then it's definitely a regular file.
	  // don't bother doing a readdir in that case.
	  if (!isSym && lstat && !lstat.isDirectory())
	    this.cache[abs] = 'FILE';
	  else
	    entries = this._readdir(abs, false);

	  return entries
	};

	GlobSync.prototype._readdir = function (abs, inGlobStar) {

	  if (inGlobStar && !ownProp(this.symlinks, abs))
	    return this._readdirInGlobStar(abs)

	  if (ownProp(this.cache, abs)) {
	    var c = this.cache[abs];
	    if (!c || c === 'FILE')
	      return null

	    if (Array.isArray(c))
	      return c
	  }

	  try {
	    return this._readdirEntries(abs, this.fs.readdirSync(abs))
	  } catch (er) {
	    this._readdirError(abs, er);
	    return null
	  }
	};

	GlobSync.prototype._readdirEntries = function (abs, entries) {
	  // if we haven't asked to stat everything, then just
	  // assume that everything in there exists, so we can avoid
	  // having to stat it a second time.
	  if (!this.mark && !this.stat) {
	    for (var i = 0; i < entries.length; i ++) {
	      var e = entries[i];
	      if (abs === '/')
	        e = abs + e;
	      else
	        e = abs + '/' + e;
	      this.cache[e] = true;
	    }
	  }

	  this.cache[abs] = entries;

	  // mark and cache dir-ness
	  return entries
	};

	GlobSync.prototype._readdirError = function (f, er) {
	  // handle errors, and cache the information
	  switch (er.code) {
	    case 'ENOTSUP': // https://github.com/isaacs/node-glob/issues/205
	    case 'ENOTDIR': // totally normal. means it *does* exist.
	      var abs = this._makeAbs(f);
	      this.cache[abs] = 'FILE';
	      if (abs === this.cwdAbs) {
	        var error = new Error(er.code + ' invalid cwd ' + this.cwd);
	        error.path = this.cwd;
	        error.code = er.code;
	        throw error
	      }
	      break

	    case 'ENOENT': // not terribly unusual
	    case 'ELOOP':
	    case 'ENAMETOOLONG':
	    case 'UNKNOWN':
	      this.cache[this._makeAbs(f)] = false;
	      break

	    default: // some unusual error.  Treat as failure.
	      this.cache[this._makeAbs(f)] = false;
	      if (this.strict)
	        throw er
	      if (!this.silent)
	        console.error('glob error', er);
	      break
	  }
	};

	GlobSync.prototype._processGlobStar = function (prefix, read, abs, remain, index, inGlobStar) {

	  var entries = this._readdir(abs, inGlobStar);

	  // no entries means not a dir, so it can never have matches
	  // foo.txt/** doesn't match foo.txt
	  if (!entries)
	    return

	  // test without the globstar, and with every child both below
	  // and replacing the globstar.
	  var remainWithoutGlobStar = remain.slice(1);
	  var gspref = prefix ? [ prefix ] : [];
	  var noGlobStar = gspref.concat(remainWithoutGlobStar);

	  // the noGlobStar pattern exits the inGlobStar state
	  this._process(noGlobStar, index, false);

	  var len = entries.length;
	  var isSym = this.symlinks[abs];

	  // If it's a symlink, and we're in a globstar, then stop
	  if (isSym && inGlobStar)
	    return

	  for (var i = 0; i < len; i++) {
	    var e = entries[i];
	    if (e.charAt(0) === '.' && !this.dot)
	      continue

	    // these two cases enter the inGlobStar state
	    var instead = gspref.concat(entries[i], remainWithoutGlobStar);
	    this._process(instead, index, true);

	    var below = gspref.concat(entries[i], remain);
	    this._process(below, index, true);
	  }
	};

	GlobSync.prototype._processSimple = function (prefix, index) {
	  // XXX review this.  Shouldn't it be doing the mounting etc
	  // before doing stat?  kinda weird?
	  var exists = this._stat(prefix);

	  if (!this.matches[index])
	    this.matches[index] = Object.create(null);

	  // If it doesn't exist, then just mark the lack of results
	  if (!exists)
	    return

	  if (prefix && isAbsolute(prefix) && !this.nomount) {
	    var trail = /[\/\\]$/.test(prefix);
	    if (prefix.charAt(0) === '/') {
	      prefix = path$1.join(this.root, prefix);
	    } else {
	      prefix = path$1.resolve(this.root, prefix);
	      if (trail)
	        prefix += '/';
	    }
	  }

	  if (process.platform === 'win32')
	    prefix = prefix.replace(/\\/g, '/');

	  // Mark this as a match
	  this._emitMatch(index, prefix);
	};

	// Returns either 'DIR', 'FILE', or false
	GlobSync.prototype._stat = function (f) {
	  var abs = this._makeAbs(f);
	  var needDir = f.slice(-1) === '/';

	  if (f.length > this.maxLength)
	    return false

	  if (!this.stat && ownProp(this.cache, abs)) {
	    var c = this.cache[abs];

	    if (Array.isArray(c))
	      c = 'DIR';

	    // It exists, but maybe not how we need it
	    if (!needDir || c === 'DIR')
	      return c

	    if (needDir && c === 'FILE')
	      return false

	    // otherwise we have to stat, because maybe c=true
	    // if we know it exists, but not what it is.
	  }
	  var stat = this.statCache[abs];
	  if (!stat) {
	    var lstat;
	    try {
	      lstat = this.fs.lstatSync(abs);
	    } catch (er) {
	      if (er && (er.code === 'ENOENT' || er.code === 'ENOTDIR')) {
	        this.statCache[abs] = false;
	        return false
	      }
	    }

	    if (lstat && lstat.isSymbolicLink()) {
	      try {
	        stat = this.fs.statSync(abs);
	      } catch (er) {
	        stat = lstat;
	      }
	    } else {
	      stat = lstat;
	    }
	  }

	  this.statCache[abs] = stat;

	  var c = true;
	  if (stat)
	    c = stat.isDirectory() ? 'DIR' : 'FILE';

	  this.cache[abs] = this.cache[abs] || c;

	  if (needDir && c === 'FILE')
	    return false

	  return c
	};

	GlobSync.prototype._mark = function (p) {
	  return common.mark(this, p)
	};

	GlobSync.prototype._makeAbs = function (f) {
	  return common.makeAbs(this, f)
	};
	return sync;
}

var wrappy_1;
var hasRequiredWrappy;

function requireWrappy () {
	if (hasRequiredWrappy) return wrappy_1;
	hasRequiredWrappy = 1;
	// Returns a wrapper function that returns a wrapped callback
	// The wrapper function should do some stuff, and return a
	// presumably different callback function.
	// This makes sure that own properties are retained, so that
	// decorations and such are not lost along the way.
	wrappy_1 = wrappy;
	function wrappy (fn, cb) {
	  if (fn && cb) return wrappy(fn)(cb)

	  if (typeof fn !== 'function')
	    throw new TypeError('need wrapper function')

	  Object.keys(fn).forEach(function (k) {
	    wrapper[k] = fn[k];
	  });

	  return wrapper

	  function wrapper() {
	    var args = new Array(arguments.length);
	    for (var i = 0; i < args.length; i++) {
	      args[i] = arguments[i];
	    }
	    var ret = fn.apply(this, args);
	    var cb = args[args.length-1];
	    if (typeof ret === 'function' && ret !== cb) {
	      Object.keys(cb).forEach(function (k) {
	        ret[k] = cb[k];
	      });
	    }
	    return ret
	  }
	}
	return wrappy_1;
}

var once = {exports: {}};

var hasRequiredOnce;

function requireOnce () {
	if (hasRequiredOnce) return once.exports;
	hasRequiredOnce = 1;
	var wrappy = requireWrappy();
	once.exports = wrappy(once$1);
	once.exports.strict = wrappy(onceStrict);

	once$1.proto = once$1(function () {
	  Object.defineProperty(Function.prototype, 'once', {
	    value: function () {
	      return once$1(this)
	    },
	    configurable: true
	  });

	  Object.defineProperty(Function.prototype, 'onceStrict', {
	    value: function () {
	      return onceStrict(this)
	    },
	    configurable: true
	  });
	});

	function once$1 (fn) {
	  var f = function () {
	    if (f.called) return f.value
	    f.called = true;
	    return f.value = fn.apply(this, arguments)
	  };
	  f.called = false;
	  return f
	}

	function onceStrict (fn) {
	  var f = function () {
	    if (f.called)
	      throw new Error(f.onceError)
	    f.called = true;
	    return f.value = fn.apply(this, arguments)
	  };
	  var name = fn.name || 'Function wrapped with `once`';
	  f.onceError = name + " shouldn't be called more than once";
	  f.called = false;
	  return f
	}
	return once.exports;
}

var inflight_1;
var hasRequiredInflight;

function requireInflight () {
	if (hasRequiredInflight) return inflight_1;
	hasRequiredInflight = 1;
	var wrappy = requireWrappy();
	var reqs = Object.create(null);
	var once = requireOnce();

	inflight_1 = wrappy(inflight);

	function inflight (key, cb) {
	  if (reqs[key]) {
	    reqs[key].push(cb);
	    return null
	  } else {
	    reqs[key] = [cb];
	    return makeres(key)
	  }
	}

	function makeres (key) {
	  return once(function RES () {
	    var cbs = reqs[key];
	    var len = cbs.length;
	    var args = slice(arguments);

	    // XXX It's somewhat ambiguous whether a new callback added in this
	    // pass should be queued for later execution if something in the
	    // list of callbacks throws, or if it should just be discarded.
	    // However, it's such an edge case that it hardly matters, and either
	    // choice is likely as surprising as the other.
	    // As it happens, we do go ahead and schedule it for later execution.
	    try {
	      for (var i = 0; i < len; i++) {
	        cbs[i].apply(null, args);
	      }
	    } finally {
	      if (cbs.length > len) {
	        // added more in the interim.
	        // de-zalgo, just in case, but don't call again.
	        cbs.splice(0, len);
	        process.nextTick(function () {
	          RES.apply(null, args);
	        });
	      } else {
	        delete reqs[key];
	      }
	    }
	  })
	}

	function slice (args) {
	  var length = args.length;
	  var array = [];

	  for (var i = 0; i < length; i++) array[i] = args[i];
	  return array
	}
	return inflight_1;
}

var glob_1;
var hasRequiredGlob;

function requireGlob () {
	if (hasRequiredGlob) return glob_1;
	hasRequiredGlob = 1;
	// Approach:
	//
	// 1. Get the minimatch set
	// 2. For each pattern in the set, PROCESS(pattern, false)
	// 3. Store matches per-set, then uniq them
	//
	// PROCESS(pattern, inGlobStar)
	// Get the first [n] items from pattern that are all strings
	// Join these together.  This is PREFIX.
	//   If there is no more remaining, then stat(PREFIX) and
	//   add to matches if it succeeds.  END.
	//
	// If inGlobStar and PREFIX is symlink and points to dir
	//   set ENTRIES = []
	// else readdir(PREFIX) as ENTRIES
	//   If fail, END
	//
	// with ENTRIES
	//   If pattern[n] is GLOBSTAR
	//     // handle the case where the globstar match is empty
	//     // by pruning it out, and testing the resulting pattern
	//     PROCESS(pattern[0..n] + pattern[n+1 .. $], false)
	//     // handle other cases.
	//     for ENTRY in ENTRIES (not dotfiles)
	//       // attach globstar + tail onto the entry
	//       // Mark that this entry is a globstar match
	//       PROCESS(pattern[0..n] + ENTRY + pattern[n .. $], true)
	//
	//   else // not globstar
	//     for ENTRY in ENTRIES (not dotfiles, unless pattern[n] is dot)
	//       Test ENTRY against pattern[n]
	//       If fails, continue
	//       If passes, PROCESS(pattern[0..n] + item + pattern[n+1 .. $])
	//
	// Caveat:
	//   Cache all stats and readdirs results to minimize syscall.  Since all
	//   we ever care about is existence and directory-ness, we can just keep
	//   `true` for files, and [children,...] for directories, or `false` for
	//   things that don't exist.

	glob_1 = glob;

	var rp = requireFs_realpath();
	var minimatch = requireMinimatch();
	minimatch.Minimatch;
	var inherits = requireInherits_browser();
	var EE = require$$3.EventEmitter;
	var path$1 = path;
	var assert = require$$5;
	var isAbsolute = requirePathIsAbsolute();
	var globSync = requireSync();
	var common = requireCommon();
	var setopts = common.setopts;
	var ownProp = common.ownProp;
	var inflight = requireInflight();
	var childrenIgnored = common.childrenIgnored;
	var isIgnored = common.isIgnored;

	var once = requireOnce();

	function glob (pattern, options, cb) {
	  if (typeof options === 'function') cb = options, options = {};
	  if (!options) options = {};

	  if (options.sync) {
	    if (cb)
	      throw new TypeError('callback provided to sync glob')
	    return globSync(pattern, options)
	  }

	  return new Glob(pattern, options, cb)
	}

	glob.sync = globSync;
	var GlobSync = glob.GlobSync = globSync.GlobSync;

	// old api surface
	glob.glob = glob;

	function extend (origin, add) {
	  if (add === null || typeof add !== 'object') {
	    return origin
	  }

	  var keys = Object.keys(add);
	  var i = keys.length;
	  while (i--) {
	    origin[keys[i]] = add[keys[i]];
	  }
	  return origin
	}

	glob.hasMagic = function (pattern, options_) {
	  var options = extend({}, options_);
	  options.noprocess = true;

	  var g = new Glob(pattern, options);
	  var set = g.minimatch.set;

	  if (!pattern)
	    return false

	  if (set.length > 1)
	    return true

	  for (var j = 0; j < set[0].length; j++) {
	    if (typeof set[0][j] !== 'string')
	      return true
	  }

	  return false
	};

	glob.Glob = Glob;
	inherits(Glob, EE);
	function Glob (pattern, options, cb) {
	  if (typeof options === 'function') {
	    cb = options;
	    options = null;
	  }

	  if (options && options.sync) {
	    if (cb)
	      throw new TypeError('callback provided to sync glob')
	    return new GlobSync(pattern, options)
	  }

	  if (!(this instanceof Glob))
	    return new Glob(pattern, options, cb)

	  setopts(this, pattern, options);
	  this._didRealPath = false;

	  // process each pattern in the minimatch set
	  var n = this.minimatch.set.length;

	  // The matches are stored as {<filename>: true,...} so that
	  // duplicates are automagically pruned.
	  // Later, we do an Object.keys() on these.
	  // Keep them as a list so we can fill in when nonull is set.
	  this.matches = new Array(n);

	  if (typeof cb === 'function') {
	    cb = once(cb);
	    this.on('error', cb);
	    this.on('end', function (matches) {
	      cb(null, matches);
	    });
	  }

	  var self = this;
	  this._processing = 0;

	  this._emitQueue = [];
	  this._processQueue = [];
	  this.paused = false;

	  if (this.noprocess)
	    return this

	  if (n === 0)
	    return done()

	  var sync = true;
	  for (var i = 0; i < n; i ++) {
	    this._process(this.minimatch.set[i], i, false, done);
	  }
	  sync = false;

	  function done () {
	    --self._processing;
	    if (self._processing <= 0) {
	      if (sync) {
	        process.nextTick(function () {
	          self._finish();
	        });
	      } else {
	        self._finish();
	      }
	    }
	  }
	}

	Glob.prototype._finish = function () {
	  assert(this instanceof Glob);
	  if (this.aborted)
	    return

	  if (this.realpath && !this._didRealpath)
	    return this._realpath()

	  common.finish(this);
	  this.emit('end', this.found);
	};

	Glob.prototype._realpath = function () {
	  if (this._didRealpath)
	    return

	  this._didRealpath = true;

	  var n = this.matches.length;
	  if (n === 0)
	    return this._finish()

	  var self = this;
	  for (var i = 0; i < this.matches.length; i++)
	    this._realpathSet(i, next);

	  function next () {
	    if (--n === 0)
	      self._finish();
	  }
	};

	Glob.prototype._realpathSet = function (index, cb) {
	  var matchset = this.matches[index];
	  if (!matchset)
	    return cb()

	  var found = Object.keys(matchset);
	  var self = this;
	  var n = found.length;

	  if (n === 0)
	    return cb()

	  var set = this.matches[index] = Object.create(null);
	  found.forEach(function (p, i) {
	    // If there's a problem with the stat, then it means that
	    // one or more of the links in the realpath couldn't be
	    // resolved.  just return the abs value in that case.
	    p = self._makeAbs(p);
	    rp.realpath(p, self.realpathCache, function (er, real) {
	      if (!er)
	        set[real] = true;
	      else if (er.syscall === 'stat')
	        set[p] = true;
	      else
	        self.emit('error', er); // srsly wtf right here

	      if (--n === 0) {
	        self.matches[index] = set;
	        cb();
	      }
	    });
	  });
	};

	Glob.prototype._mark = function (p) {
	  return common.mark(this, p)
	};

	Glob.prototype._makeAbs = function (f) {
	  return common.makeAbs(this, f)
	};

	Glob.prototype.abort = function () {
	  this.aborted = true;
	  this.emit('abort');
	};

	Glob.prototype.pause = function () {
	  if (!this.paused) {
	    this.paused = true;
	    this.emit('pause');
	  }
	};

	Glob.prototype.resume = function () {
	  if (this.paused) {
	    this.emit('resume');
	    this.paused = false;
	    if (this._emitQueue.length) {
	      var eq = this._emitQueue.slice(0);
	      this._emitQueue.length = 0;
	      for (var i = 0; i < eq.length; i ++) {
	        var e = eq[i];
	        this._emitMatch(e[0], e[1]);
	      }
	    }
	    if (this._processQueue.length) {
	      var pq = this._processQueue.slice(0);
	      this._processQueue.length = 0;
	      for (var i = 0; i < pq.length; i ++) {
	        var p = pq[i];
	        this._processing--;
	        this._process(p[0], p[1], p[2], p[3]);
	      }
	    }
	  }
	};

	Glob.prototype._process = function (pattern, index, inGlobStar, cb) {
	  assert(this instanceof Glob);
	  assert(typeof cb === 'function');

	  if (this.aborted)
	    return

	  this._processing++;
	  if (this.paused) {
	    this._processQueue.push([pattern, index, inGlobStar, cb]);
	    return
	  }

	  //console.error('PROCESS %d', this._processing, pattern)

	  // Get the first [n] parts of pattern that are all strings.
	  var n = 0;
	  while (typeof pattern[n] === 'string') {
	    n ++;
	  }
	  // now n is the index of the first one that is *not* a string.

	  // see if there's anything else
	  var prefix;
	  switch (n) {
	    // if not, then this is rather simple
	    case pattern.length:
	      this._processSimple(pattern.join('/'), index, cb);
	      return

	    case 0:
	      // pattern *starts* with some non-trivial item.
	      // going to readdir(cwd), but not include the prefix in matches.
	      prefix = null;
	      break

	    default:
	      // pattern has some string bits in the front.
	      // whatever it starts with, whether that's 'absolute' like /foo/bar,
	      // or 'relative' like '../baz'
	      prefix = pattern.slice(0, n).join('/');
	      break
	  }

	  var remain = pattern.slice(n);

	  // get the list of entries.
	  var read;
	  if (prefix === null)
	    read = '.';
	  else if (isAbsolute(prefix) ||
	      isAbsolute(pattern.map(function (p) {
	        return typeof p === 'string' ? p : '[*]'
	      }).join('/'))) {
	    if (!prefix || !isAbsolute(prefix))
	      prefix = '/' + prefix;
	    read = prefix;
	  } else
	    read = prefix;

	  var abs = this._makeAbs(read);

	  //if ignored, skip _processing
	  if (childrenIgnored(this, read))
	    return cb()

	  var isGlobStar = remain[0] === minimatch.GLOBSTAR;
	  if (isGlobStar)
	    this._processGlobStar(prefix, read, abs, remain, index, inGlobStar, cb);
	  else
	    this._processReaddir(prefix, read, abs, remain, index, inGlobStar, cb);
	};

	Glob.prototype._processReaddir = function (prefix, read, abs, remain, index, inGlobStar, cb) {
	  var self = this;
	  this._readdir(abs, inGlobStar, function (er, entries) {
	    return self._processReaddir2(prefix, read, abs, remain, index, inGlobStar, entries, cb)
	  });
	};

	Glob.prototype._processReaddir2 = function (prefix, read, abs, remain, index, inGlobStar, entries, cb) {

	  // if the abs isn't a dir, then nothing can match!
	  if (!entries)
	    return cb()

	  // It will only match dot entries if it starts with a dot, or if
	  // dot is set.  Stuff like @(.foo|.bar) isn't allowed.
	  var pn = remain[0];
	  var negate = !!this.minimatch.negate;
	  var rawGlob = pn._glob;
	  var dotOk = this.dot || rawGlob.charAt(0) === '.';

	  var matchedEntries = [];
	  for (var i = 0; i < entries.length; i++) {
	    var e = entries[i];
	    if (e.charAt(0) !== '.' || dotOk) {
	      var m;
	      if (negate && !prefix) {
	        m = !e.match(pn);
	      } else {
	        m = e.match(pn);
	      }
	      if (m)
	        matchedEntries.push(e);
	    }
	  }

	  //console.error('prd2', prefix, entries, remain[0]._glob, matchedEntries)

	  var len = matchedEntries.length;
	  // If there are no matched entries, then nothing matches.
	  if (len === 0)
	    return cb()

	  // if this is the last remaining pattern bit, then no need for
	  // an additional stat *unless* the user has specified mark or
	  // stat explicitly.  We know they exist, since readdir returned
	  // them.

	  if (remain.length === 1 && !this.mark && !this.stat) {
	    if (!this.matches[index])
	      this.matches[index] = Object.create(null);

	    for (var i = 0; i < len; i ++) {
	      var e = matchedEntries[i];
	      if (prefix) {
	        if (prefix !== '/')
	          e = prefix + '/' + e;
	        else
	          e = prefix + e;
	      }

	      if (e.charAt(0) === '/' && !this.nomount) {
	        e = path$1.join(this.root, e);
	      }
	      this._emitMatch(index, e);
	    }
	    // This was the last one, and no stats were needed
	    return cb()
	  }

	  // now test all matched entries as stand-ins for that part
	  // of the pattern.
	  remain.shift();
	  for (var i = 0; i < len; i ++) {
	    var e = matchedEntries[i];
	    if (prefix) {
	      if (prefix !== '/')
	        e = prefix + '/' + e;
	      else
	        e = prefix + e;
	    }
	    this._process([e].concat(remain), index, inGlobStar, cb);
	  }
	  cb();
	};

	Glob.prototype._emitMatch = function (index, e) {
	  if (this.aborted)
	    return

	  if (isIgnored(this, e))
	    return

	  if (this.paused) {
	    this._emitQueue.push([index, e]);
	    return
	  }

	  var abs = isAbsolute(e) ? e : this._makeAbs(e);

	  if (this.mark)
	    e = this._mark(e);

	  if (this.absolute)
	    e = abs;

	  if (this.matches[index][e])
	    return

	  if (this.nodir) {
	    var c = this.cache[abs];
	    if (c === 'DIR' || Array.isArray(c))
	      return
	  }

	  this.matches[index][e] = true;

	  var st = this.statCache[abs];
	  if (st)
	    this.emit('stat', e, st);

	  this.emit('match', e);
	};

	Glob.prototype._readdirInGlobStar = function (abs, cb) {
	  if (this.aborted)
	    return

	  // follow all symlinked directories forever
	  // just proceed as if this is a non-globstar situation
	  if (this.follow)
	    return this._readdir(abs, false, cb)

	  var lstatkey = 'lstat\0' + abs;
	  var self = this;
	  var lstatcb = inflight(lstatkey, lstatcb_);

	  if (lstatcb)
	    self.fs.lstat(abs, lstatcb);

	  function lstatcb_ (er, lstat) {
	    if (er && er.code === 'ENOENT')
	      return cb()

	    var isSym = lstat && lstat.isSymbolicLink();
	    self.symlinks[abs] = isSym;

	    // If it's not a symlink or a dir, then it's definitely a regular file.
	    // don't bother doing a readdir in that case.
	    if (!isSym && lstat && !lstat.isDirectory()) {
	      self.cache[abs] = 'FILE';
	      cb();
	    } else
	      self._readdir(abs, false, cb);
	  }
	};

	Glob.prototype._readdir = function (abs, inGlobStar, cb) {
	  if (this.aborted)
	    return

	  cb = inflight('readdir\0'+abs+'\0'+inGlobStar, cb);
	  if (!cb)
	    return

	  //console.error('RD %j %j', +inGlobStar, abs)
	  if (inGlobStar && !ownProp(this.symlinks, abs))
	    return this._readdirInGlobStar(abs, cb)

	  if (ownProp(this.cache, abs)) {
	    var c = this.cache[abs];
	    if (!c || c === 'FILE')
	      return cb()

	    if (Array.isArray(c))
	      return cb(null, c)
	  }

	  var self = this;
	  self.fs.readdir(abs, readdirCb(this, abs, cb));
	};

	function readdirCb (self, abs, cb) {
	  return function (er, entries) {
	    if (er)
	      self._readdirError(abs, er, cb);
	    else
	      self._readdirEntries(abs, entries, cb);
	  }
	}

	Glob.prototype._readdirEntries = function (abs, entries, cb) {
	  if (this.aborted)
	    return

	  // if we haven't asked to stat everything, then just
	  // assume that everything in there exists, so we can avoid
	  // having to stat it a second time.
	  if (!this.mark && !this.stat) {
	    for (var i = 0; i < entries.length; i ++) {
	      var e = entries[i];
	      if (abs === '/')
	        e = abs + e;
	      else
	        e = abs + '/' + e;
	      this.cache[e] = true;
	    }
	  }

	  this.cache[abs] = entries;
	  return cb(null, entries)
	};

	Glob.prototype._readdirError = function (f, er, cb) {
	  if (this.aborted)
	    return

	  // handle errors, and cache the information
	  switch (er.code) {
	    case 'ENOTSUP': // https://github.com/isaacs/node-glob/issues/205
	    case 'ENOTDIR': // totally normal. means it *does* exist.
	      var abs = this._makeAbs(f);
	      this.cache[abs] = 'FILE';
	      if (abs === this.cwdAbs) {
	        var error = new Error(er.code + ' invalid cwd ' + this.cwd);
	        error.path = this.cwd;
	        error.code = er.code;
	        this.emit('error', error);
	        this.abort();
	      }
	      break

	    case 'ENOENT': // not terribly unusual
	    case 'ELOOP':
	    case 'ENAMETOOLONG':
	    case 'UNKNOWN':
	      this.cache[this._makeAbs(f)] = false;
	      break

	    default: // some unusual error.  Treat as failure.
	      this.cache[this._makeAbs(f)] = false;
	      if (this.strict) {
	        this.emit('error', er);
	        // If the error is handled, then we abort
	        // if not, we threw out of here
	        this.abort();
	      }
	      if (!this.silent)
	        console.error('glob error', er);
	      break
	  }

	  return cb()
	};

	Glob.prototype._processGlobStar = function (prefix, read, abs, remain, index, inGlobStar, cb) {
	  var self = this;
	  this._readdir(abs, inGlobStar, function (er, entries) {
	    self._processGlobStar2(prefix, read, abs, remain, index, inGlobStar, entries, cb);
	  });
	};


	Glob.prototype._processGlobStar2 = function (prefix, read, abs, remain, index, inGlobStar, entries, cb) {
	  //console.error('pgs2', prefix, remain[0], entries)

	  // no entries means not a dir, so it can never have matches
	  // foo.txt/** doesn't match foo.txt
	  if (!entries)
	    return cb()

	  // test without the globstar, and with every child both below
	  // and replacing the globstar.
	  var remainWithoutGlobStar = remain.slice(1);
	  var gspref = prefix ? [ prefix ] : [];
	  var noGlobStar = gspref.concat(remainWithoutGlobStar);

	  // the noGlobStar pattern exits the inGlobStar state
	  this._process(noGlobStar, index, false, cb);

	  var isSym = this.symlinks[abs];
	  var len = entries.length;

	  // If it's a symlink, and we're in a globstar, then stop
	  if (isSym && inGlobStar)
	    return cb()

	  for (var i = 0; i < len; i++) {
	    var e = entries[i];
	    if (e.charAt(0) === '.' && !this.dot)
	      continue

	    // these two cases enter the inGlobStar state
	    var instead = gspref.concat(entries[i], remainWithoutGlobStar);
	    this._process(instead, index, true, cb);

	    var below = gspref.concat(entries[i], remain);
	    this._process(below, index, true, cb);
	  }

	  cb();
	};

	Glob.prototype._processSimple = function (prefix, index, cb) {
	  // XXX review this.  Shouldn't it be doing the mounting etc
	  // before doing stat?  kinda weird?
	  var self = this;
	  this._stat(prefix, function (er, exists) {
	    self._processSimple2(prefix, index, er, exists, cb);
	  });
	};
	Glob.prototype._processSimple2 = function (prefix, index, er, exists, cb) {

	  //console.error('ps2', prefix, exists)

	  if (!this.matches[index])
	    this.matches[index] = Object.create(null);

	  // If it doesn't exist, then just mark the lack of results
	  if (!exists)
	    return cb()

	  if (prefix && isAbsolute(prefix) && !this.nomount) {
	    var trail = /[\/\\]$/.test(prefix);
	    if (prefix.charAt(0) === '/') {
	      prefix = path$1.join(this.root, prefix);
	    } else {
	      prefix = path$1.resolve(this.root, prefix);
	      if (trail)
	        prefix += '/';
	    }
	  }

	  if (process.platform === 'win32')
	    prefix = prefix.replace(/\\/g, '/');

	  // Mark this as a match
	  this._emitMatch(index, prefix);
	  cb();
	};

	// Returns either 'DIR', 'FILE', or false
	Glob.prototype._stat = function (f, cb) {
	  var abs = this._makeAbs(f);
	  var needDir = f.slice(-1) === '/';

	  if (f.length > this.maxLength)
	    return cb()

	  if (!this.stat && ownProp(this.cache, abs)) {
	    var c = this.cache[abs];

	    if (Array.isArray(c))
	      c = 'DIR';

	    // It exists, but maybe not how we need it
	    if (!needDir || c === 'DIR')
	      return cb(null, c)

	    if (needDir && c === 'FILE')
	      return cb()

	    // otherwise we have to stat, because maybe c=true
	    // if we know it exists, but not what it is.
	  }
	  var stat = this.statCache[abs];
	  if (stat !== undefined) {
	    if (stat === false)
	      return cb(null, stat)
	    else {
	      var type = stat.isDirectory() ? 'DIR' : 'FILE';
	      if (needDir && type === 'FILE')
	        return cb()
	      else
	        return cb(null, type, stat)
	    }
	  }

	  var self = this;
	  var statcb = inflight('stat\0' + abs, lstatcb_);
	  if (statcb)
	    self.fs.lstat(abs, statcb);

	  function lstatcb_ (er, lstat) {
	    if (lstat && lstat.isSymbolicLink()) {
	      // If it's a symlink, then treat it as the target, unless
	      // the target does not exist, then treat it as a file.
	      return self.fs.stat(abs, function (er, stat) {
	        if (er)
	          self._stat2(f, abs, null, lstat, cb);
	        else
	          self._stat2(f, abs, er, stat, cb);
	      })
	    } else {
	      self._stat2(f, abs, er, lstat, cb);
	    }
	  }
	};

	Glob.prototype._stat2 = function (f, abs, er, stat, cb) {
	  if (er && (er.code === 'ENOENT' || er.code === 'ENOTDIR')) {
	    this.statCache[abs] = false;
	    return cb()
	  }

	  var needDir = f.slice(-1) === '/';
	  this.statCache[abs] = stat;

	  if (abs.slice(-1) === '/' && stat && !stat.isDirectory())
	    return cb(null, false, stat)

	  var c = true;
	  if (stat)
	    c = stat.isDirectory() ? 'DIR' : 'FILE';
	  this.cache[abs] = this.cache[abs] || c;

	  if (needDir && c === 'FILE')
	    return cb()

	  return cb(null, c, stat)
	};
	return glob_1;
}

var rimraf_1;
var hasRequiredRimraf;

function requireRimraf () {
	if (hasRequiredRimraf) return rimraf_1;
	hasRequiredRimraf = 1;
	rimraf_1 = rimraf;
	rimraf.sync = rimrafSync;

	var assert = require$$5;
	var path$1 = path;
	var fs$1 = fs;
	var glob = requireGlob();
	var _0666 = parseInt('666', 8);

	var defaultGlobOpts = {
	  nosort: true,
	  silent: true
	};

	// for EMFILE handling
	var timeout = 0;

	var isWindows = (process.platform === "win32");

	function defaults (options) {
	  var methods = [
	    'unlink',
	    'chmod',
	    'stat',
	    'lstat',
	    'rmdir',
	    'readdir'
	  ];
	  methods.forEach(function(m) {
	    options[m] = options[m] || fs$1[m];
	    m = m + 'Sync';
	    options[m] = options[m] || fs$1[m];
	  });

	  options.maxBusyTries = options.maxBusyTries || 3;
	  options.emfileWait = options.emfileWait || 1000;
	  if (options.glob === false) {
	    options.disableGlob = true;
	  }
	  options.disableGlob = options.disableGlob || false;
	  options.glob = options.glob || defaultGlobOpts;
	}

	function rimraf (p, options, cb) {
	  if (typeof options === 'function') {
	    cb = options;
	    options = {};
	  }

	  assert(p, 'rimraf: missing path');
	  assert.equal(typeof p, 'string', 'rimraf: path should be a string');
	  assert.equal(typeof cb, 'function', 'rimraf: callback function required');
	  assert(options, 'rimraf: invalid options argument provided');
	  assert.equal(typeof options, 'object', 'rimraf: options should be object');

	  defaults(options);

	  var busyTries = 0;
	  var errState = null;
	  var n = 0;

	  if (options.disableGlob || !glob.hasMagic(p))
	    return afterGlob(null, [p])

	  options.lstat(p, function (er, stat) {
	    if (!er)
	      return afterGlob(null, [p])

	    glob(p, options.glob, afterGlob);
	  });

	  function next (er) {
	    errState = errState || er;
	    if (--n === 0)
	      cb(errState);
	  }

	  function afterGlob (er, results) {
	    if (er)
	      return cb(er)

	    n = results.length;
	    if (n === 0)
	      return cb()

	    results.forEach(function (p) {
	      rimraf_(p, options, function CB (er) {
	        if (er) {
	          if ((er.code === "EBUSY" || er.code === "ENOTEMPTY" || er.code === "EPERM") &&
	              busyTries < options.maxBusyTries) {
	            busyTries ++;
	            var time = busyTries * 100;
	            // try again, with the same exact callback as this one.
	            return setTimeout(function () {
	              rimraf_(p, options, CB);
	            }, time)
	          }

	          // this one won't happen if graceful-fs is used.
	          if (er.code === "EMFILE" && timeout < options.emfileWait) {
	            return setTimeout(function () {
	              rimraf_(p, options, CB);
	            }, timeout ++)
	          }

	          // already gone
	          if (er.code === "ENOENT") er = null;
	        }

	        timeout = 0;
	        next(er);
	      });
	    });
	  }
	}

	// Two possible strategies.
	// 1. Assume it's a file.  unlink it, then do the dir stuff on EPERM or EISDIR
	// 2. Assume it's a directory.  readdir, then do the file stuff on ENOTDIR
	//
	// Both result in an extra syscall when you guess wrong.  However, there
	// are likely far more normal files in the world than directories.  This
	// is based on the assumption that a the average number of files per
	// directory is >= 1.
	//
	// If anyone ever complains about this, then I guess the strategy could
	// be made configurable somehow.  But until then, YAGNI.
	function rimraf_ (p, options, cb) {
	  assert(p);
	  assert(options);
	  assert(typeof cb === 'function');

	  // sunos lets the root user unlink directories, which is... weird.
	  // so we have to lstat here and make sure it's not a dir.
	  options.lstat(p, function (er, st) {
	    if (er && er.code === "ENOENT")
	      return cb(null)

	    // Windows can EPERM on stat.  Life is suffering.
	    if (er && er.code === "EPERM" && isWindows)
	      fixWinEPERM(p, options, er, cb);

	    if (st && st.isDirectory())
	      return rmdir(p, options, er, cb)

	    options.unlink(p, function (er) {
	      if (er) {
	        if (er.code === "ENOENT")
	          return cb(null)
	        if (er.code === "EPERM")
	          return (isWindows)
	            ? fixWinEPERM(p, options, er, cb)
	            : rmdir(p, options, er, cb)
	        if (er.code === "EISDIR")
	          return rmdir(p, options, er, cb)
	      }
	      return cb(er)
	    });
	  });
	}

	function fixWinEPERM (p, options, er, cb) {
	  assert(p);
	  assert(options);
	  assert(typeof cb === 'function');
	  if (er)
	    assert(er instanceof Error);

	  options.chmod(p, _0666, function (er2) {
	    if (er2)
	      cb(er2.code === "ENOENT" ? null : er);
	    else
	      options.stat(p, function(er3, stats) {
	        if (er3)
	          cb(er3.code === "ENOENT" ? null : er);
	        else if (stats.isDirectory())
	          rmdir(p, options, er, cb);
	        else
	          options.unlink(p, cb);
	      });
	  });
	}

	function fixWinEPERMSync (p, options, er) {
	  assert(p);
	  assert(options);
	  if (er)
	    assert(er instanceof Error);

	  try {
	    options.chmodSync(p, _0666);
	  } catch (er2) {
	    if (er2.code === "ENOENT")
	      return
	    else
	      throw er
	  }

	  try {
	    var stats = options.statSync(p);
	  } catch (er3) {
	    if (er3.code === "ENOENT")
	      return
	    else
	      throw er
	  }

	  if (stats.isDirectory())
	    rmdirSync(p, options, er);
	  else
	    options.unlinkSync(p);
	}

	function rmdir (p, options, originalEr, cb) {
	  assert(p);
	  assert(options);
	  if (originalEr)
	    assert(originalEr instanceof Error);
	  assert(typeof cb === 'function');

	  // try to rmdir first, and only readdir on ENOTEMPTY or EEXIST (SunOS)
	  // if we guessed wrong, and it's not a directory, then
	  // raise the original error.
	  options.rmdir(p, function (er) {
	    if (er && (er.code === "ENOTEMPTY" || er.code === "EEXIST" || er.code === "EPERM"))
	      rmkids(p, options, cb);
	    else if (er && er.code === "ENOTDIR")
	      cb(originalEr);
	    else
	      cb(er);
	  });
	}

	function rmkids(p, options, cb) {
	  assert(p);
	  assert(options);
	  assert(typeof cb === 'function');

	  options.readdir(p, function (er, files) {
	    if (er)
	      return cb(er)
	    var n = files.length;
	    if (n === 0)
	      return options.rmdir(p, cb)
	    var errState;
	    files.forEach(function (f) {
	      rimraf(path$1.join(p, f), options, function (er) {
	        if (errState)
	          return
	        if (er)
	          return cb(errState = er)
	        if (--n === 0)
	          options.rmdir(p, cb);
	      });
	    });
	  });
	}

	// this looks simpler, and is strictly *faster*, but will
	// tie up the JavaScript thread and fail on excessively
	// deep directory trees.
	function rimrafSync (p, options) {
	  options = options || {};
	  defaults(options);

	  assert(p, 'rimraf: missing path');
	  assert.equal(typeof p, 'string', 'rimraf: path should be a string');
	  assert(options, 'rimraf: missing options');
	  assert.equal(typeof options, 'object', 'rimraf: options should be object');

	  var results;

	  if (options.disableGlob || !glob.hasMagic(p)) {
	    results = [p];
	  } else {
	    try {
	      options.lstatSync(p);
	      results = [p];
	    } catch (er) {
	      results = glob.sync(p, options.glob);
	    }
	  }

	  if (!results.length)
	    return

	  for (var i = 0; i < results.length; i++) {
	    var p = results[i];

	    try {
	      var st = options.lstatSync(p);
	    } catch (er) {
	      if (er.code === "ENOENT")
	        return

	      // Windows can EPERM on stat.  Life is suffering.
	      if (er.code === "EPERM" && isWindows)
	        fixWinEPERMSync(p, options, er);
	    }

	    try {
	      // sunos lets the root user unlink directories, which is... weird.
	      if (st && st.isDirectory())
	        rmdirSync(p, options, null);
	      else
	        options.unlinkSync(p);
	    } catch (er) {
	      if (er.code === "ENOENT")
	        return
	      if (er.code === "EPERM")
	        return isWindows ? fixWinEPERMSync(p, options, er) : rmdirSync(p, options, er)
	      if (er.code !== "EISDIR")
	        throw er

	      rmdirSync(p, options, er);
	    }
	  }
	}

	function rmdirSync (p, options, originalEr) {
	  assert(p);
	  assert(options);
	  if (originalEr)
	    assert(originalEr instanceof Error);

	  try {
	    options.rmdirSync(p);
	  } catch (er) {
	    if (er.code === "ENOENT")
	      return
	    if (er.code === "ENOTDIR")
	      throw originalEr
	    if (er.code === "ENOTEMPTY" || er.code === "EEXIST" || er.code === "EPERM")
	      rmkidsSync(p, options);
	  }
	}

	function rmkidsSync (p, options) {
	  assert(p);
	  assert(options);
	  options.readdirSync(p).forEach(function (f) {
	    rimrafSync(path$1.join(p, f), options);
	  });

	  // We only end up here once we got ENOTEMPTY at least once, and
	  // at this point, we are guaranteed to have removed all the kids.
	  // So, we know that it won't be ENOENT or ENOTDIR or anything else.
	  // try really hard to delete stuff on windows, because it has a
	  // PROFOUNDLY annoying habit of not closing handles promptly when
	  // files are deleted, resulting in spurious ENOTEMPTY errors.
	  var retries = isWindows ? 100 : 1;
	  var i = 0;
	  do {
	    var threw = true;
	    try {
	      var ret = options.rmdirSync(p, options);
	      threw = false;
	      return ret
	    } finally {
	      if (++i < retries && threw)
	        continue
	    }
	  } while (true)
	}
	return rimraf_1;
}

var mkdirp;
var hasRequiredMkdirp;

function requireMkdirp () {
	if (hasRequiredMkdirp) return mkdirp;
	hasRequiredMkdirp = 1;
	var path$1 = path;
	var fs$1 = fs;
	var _0777 = parseInt('0777', 8);

	mkdirp = mkdirP.mkdirp = mkdirP.mkdirP = mkdirP;

	function mkdirP (p, opts, f, made) {
	    if (typeof opts === 'function') {
	        f = opts;
	        opts = {};
	    }
	    else if (!opts || typeof opts !== 'object') {
	        opts = { mode: opts };
	    }
	    
	    var mode = opts.mode;
	    var xfs = opts.fs || fs$1;
	    
	    if (mode === undefined) {
	        mode = _0777;
	    }
	    if (!made) made = null;
	    
	    var cb = f || /* istanbul ignore next */ function () {};
	    p = path$1.resolve(p);
	    
	    xfs.mkdir(p, mode, function (er) {
	        if (!er) {
	            made = made || p;
	            return cb(null, made);
	        }
	        switch (er.code) {
	            case 'ENOENT':
	                /* istanbul ignore if */
	                if (path$1.dirname(p) === p) return cb(er);
	                mkdirP(path$1.dirname(p), opts, function (er, made) {
	                    /* istanbul ignore if */
	                    if (er) cb(er, made);
	                    else mkdirP(p, opts, cb, made);
	                });
	                break;

	            // In the case of any other error, just see if there's a dir
	            // there already.  If so, then hooray!  If not, then something
	            // is borked.
	            default:
	                xfs.stat(p, function (er2, stat) {
	                    // if the stat fails, then that's super weird.
	                    // let the original error be the failure reason.
	                    if (er2 || !stat.isDirectory()) cb(er, made);
	                    else cb(null, made);
	                });
	                break;
	        }
	    });
	}

	mkdirP.sync = function sync (p, opts, made) {
	    if (!opts || typeof opts !== 'object') {
	        opts = { mode: opts };
	    }
	    
	    var mode = opts.mode;
	    var xfs = opts.fs || fs$1;
	    
	    if (mode === undefined) {
	        mode = _0777;
	    }
	    if (!made) made = null;

	    p = path$1.resolve(p);

	    try {
	        xfs.mkdirSync(p, mode);
	        made = made || p;
	    }
	    catch (err0) {
	        switch (err0.code) {
	            case 'ENOENT' :
	                made = sync(path$1.dirname(p), opts, made);
	                sync(p, opts, made);
	                break;

	            // In the case of any other error, just see if there's a dir
	            // there already.  If so, then hooray!  If not, then something
	            // is borked.
	            default:
	                var stat;
	                try {
	                    stat = xfs.statSync(p);
	                }
	                catch (err1) /* istanbul ignore next */ {
	                    throw err0;
	                }
	                /* istanbul ignore if */
	                if (!stat.isDirectory()) throw err0;
	                break;
	        }
	    }

	    return made;
	};
	return mkdirp;
}

var hasRequiredTemp;

function requireTemp () {
	if (hasRequiredTemp) return temp$1.exports;
	hasRequiredTemp = 1;
	(function (module, exports) {
		let fs$1   = fs;
		let path$1 = path;
		let cnst = require$$0;

		let os$1         = os;
		let rimraf     = requireRimraf();
		let mkdirp     = requireMkdirp();
		os.tmpdir();

		const rimrafSync = rimraf.sync;

		//== helpers
		//
		let dir = path$1.resolve(os$1.tmpdir());

		let RDWR_EXCL = cnst.O_CREAT | cnst.O_TRUNC | cnst.O_RDWR | cnst.O_EXCL;

		let promisify = function(callback) {
		  if (typeof callback === 'function') {
		    return [undefined, callback];
		  }

		  var promiseCallback;
		  var promise = new Promise(function(resolve, reject) {
		    promiseCallback = function() {
		      var args = Array.from(arguments);
		      var err = args.shift();

		      process.nextTick(function() {
		        if (err) {
		          reject(err);
		        } else if (args.length === 1) {
		          resolve(args[0]);
		        } else {
		          resolve(args);
		        }
		      });
		    };
		  });

		  return [promise, promiseCallback];
		};

		var generateName = function(rawAffixes, defaultPrefix) {
		  var affixes = parseAffixes(rawAffixes, defaultPrefix);
		  var now = new Date();
		  var name = [affixes.prefix,
		              now.getFullYear(), now.getMonth(), now.getDate(),
		              '-',
		              process.pid,
		              '-',
		              (Math.random() * 0x100000000 + 1).toString(36),
		              affixes.suffix].join('');
		  return path$1.join(affixes.dir || dir, name);
		};

		var parseAffixes = function(rawAffixes, defaultPrefix) {
		  var affixes = {prefix: null, suffix: null};
		  if(rawAffixes) {
		    switch (typeof(rawAffixes)) {
		    case 'string':
		      affixes.prefix = rawAffixes;
		      break;
		    case 'object':
		      affixes = rawAffixes;
		      break;
		    default:
		      throw new Error("Unknown affix declaration: " + affixes);
		    }
		  } else {
		    affixes.prefix = defaultPrefix;
		  }
		  return affixes;
		};

		/* -------------------------------------------------------------------------
		 * Don't forget to call track() if you want file tracking and exit handlers!
		 * -------------------------------------------------------------------------
		 * When any temp file or directory is created, it is added to filesToDelete
		 * or dirsToDelete. The first time any temp file is created, a listener is
		 * added to remove all temp files and directories at exit.
		 */
		var tracking = false;
		var track = function(value) {
		  tracking = (value !== false);
		  return module.exports; // chainable
		};
		var exitListenerAttached = false;
		var filesToDelete = [];
		var dirsToDelete = [];

		function deleteFileOnExit(filePath) {
		  if (!tracking) return false;
		  attachExitListener();
		  filesToDelete.push(filePath);
		}

		function deleteDirOnExit(dirPath) {
		  if (!tracking) return false;
		  attachExitListener();
		  dirsToDelete.push(dirPath);
		}

		function attachExitListener() {
		  if (!tracking) return false;
		  if (!exitListenerAttached) {
		    process.addListener('exit', function() {
		        try {
		            cleanupSync();
		        } catch(err) {
		            console.warn("Fail to clean temporary files on exit : ", err);
		            throw err;
		        }
		    });
		    exitListenerAttached = true;
		  }
		}

		function cleanupFilesSync() {
		  if (!tracking) {
		    return false;
		  }
		  var count = 0;
		  var toDelete;
		  while ((toDelete = filesToDelete.shift()) !== undefined) {
		    rimrafSync(toDelete, { maxBusyTries: 6 });
		    count++;
		  }
		  return count;
		}

		function cleanupFiles(callback) {
		  var p = promisify(callback);
		  var promise = p[0];
		  callback = p[1];

		  if (!tracking) {
		    callback(new Error("not tracking"));
		    return promise;
		  }
		  var count = 0;
		  var left = filesToDelete.length;
		  if (!left) {
		    callback(null, count);
		    return promise;
		  }
		  var toDelete;
		  var rimrafCallback = function(err) {
		    if (!left) {
		      // Prevent processing if aborted
		      return;
		    }
		    if (err) {
		      // This shouldn't happen; pass error to callback and abort
		      // processing
		      callback(err);
		      left = 0;
		      return;
		    } else {
		      count++;
		    }
		    left--;
		    if (!left) {
		      callback(null, count);
		    }
		  };
		  while ((toDelete = filesToDelete.shift()) !== undefined) {
		    rimraf(toDelete, { maxBusyTries: 6 }, rimrafCallback);
		  }
		  return promise;
		}

		function cleanupDirsSync() {
		  if (!tracking) {
		    return false;
		  }
		  var count = 0;
		  var toDelete;
		  while ((toDelete = dirsToDelete.shift()) !== undefined) {
		    rimrafSync(toDelete, { maxBusyTries: 6 });
		    count++;
		  }
		  return count;
		}

		function cleanupDirs(callback) {
		  var p = promisify(callback);
		  var promise = p[0];
		  callback = p[1];

		  if (!tracking) {
		    callback(new Error("not tracking"));
		    return promise;
		  }
		  var count = 0;
		  var left = dirsToDelete.length;
		  if (!left) {
		    callback(null, count);
		    return promise;
		  }
		  var toDelete;
		  var rimrafCallback = function (err) {
		    if (!left) {
		      // Prevent processing if aborted
		      return;
		    }
		    if (err) {
		      // rimraf handles most "normal" errors; pass the error to the
		      // callback and abort processing
		      callback(err, count);
		      left = 0;
		      return;
		    } else {
		      count++;
		    }
		    left--;
		    if (!left) {
		      callback(null, count);
		    }
		  };
		  while ((toDelete = dirsToDelete.shift()) !== undefined) {
		    rimraf(toDelete, { maxBusyTries: 6 }, rimrafCallback);
		  }
		  return promise;
		}

		function cleanupSync() {
		  if (!tracking) {
		    return false;
		  }
		  var fileCount = cleanupFilesSync();
		  var dirCount  = cleanupDirsSync();
		  return {files: fileCount, dirs: dirCount};
		}

		function cleanup(callback) {
		  var p = promisify(callback);
		  var promise = p[0];
		  callback = p[1];

		  if (!tracking) {
		    callback(new Error("not tracking"));
		    return promise;
		  }
		  cleanupFiles(function(fileErr, fileCount) {
		    if (fileErr) {
		      callback(fileErr, {files: fileCount});
		    } else {
		      cleanupDirs(function(dirErr, dirCount) {
		        callback(dirErr, {files: fileCount, dirs: dirCount});
		      });
		    }
		  });
		  return promise;
		}

		//== directories
		//
		const mkdir = (affixes, callback) => {
		  const p = promisify(callback);
		  const promise = p[0];
		  callback = p[1];

		  let dirPath = generateName(affixes, 'd-');
		  mkdirp(dirPath, 0o700, (err) => {
		    if (!err) {
		      deleteDirOnExit(dirPath);
		    }
		    callback(err, dirPath);
		  });
		  return promise;
		};

		const mkdirSync = (affixes) => {
		  let dirPath = generateName(affixes, 'd-');
		  mkdirp.sync(dirPath, 0o700);
		  deleteDirOnExit(dirPath);
		  return dirPath;
		};

		//== files
		//
		const open = (affixes, callback) => {
		  const p = promisify(callback);
		  const promise = p[0];
		  callback = p[1];

		  const path = generateName(affixes, 'f-');
		  fs$1.open(path, RDWR_EXCL, 0o600, (err, fd) => {
		    if (!err) {
		      deleteFileOnExit(path);
		    }
		    callback(err, { path, fd });
		  });
		  return promise;
		};

		const openSync = (affixes) => {
		  const path = generateName(affixes, 'f-');
		  let fd = fs$1.openSync(path, RDWR_EXCL, 0o600);
		  deleteFileOnExit(path);
		  return { path, fd };
		};

		const createWriteStream =  (affixes) => {
		  const path = generateName(affixes, 's-');
		  let stream = fs$1.createWriteStream(path, { flags: RDWR_EXCL, mode: 0o600 });
		  deleteFileOnExit(path);
		  return stream;
		};

		//== settings
		//
		exports.dir = dir;
		exports.track = track;

		//== functions
		//
		exports.mkdir = mkdir;
		exports.mkdirSync = mkdirSync;
		exports.open = open;
		exports.openSync = openSync;
		exports.path = generateName;
		exports.cleanup = cleanup;
		exports.cleanupSync = cleanupSync;
		exports.createWriteStream = createWriteStream; 
	} (temp$1, temp$1.exports));
	return temp$1.exports;
}

var tempExports = requireTemp();
var temp = /*@__PURE__*/_commonjsHelpers.getDefaultExportFromCjs(tempExports);

var _tmpl$$5 = /*#__PURE__*/web.template(`<div class=github-AtomTextEditor-container>`);
// Props on the view component that correspond exactly to properties on the
// `TextEditor` instance. When any of these change, we should automatically
// update the corresponding property on our `TextEditor`.
const MODEL_PROPS = ['mini', 'readOnly', 'placeholderText', 'lineNumberGutterVisible', 'autoHeight', 'autoWidth', 'softWrapped'];
const EMPTY_CLASS = 'github-AtomTextEditor-empty';
const TextEditorContext = solid.createContext();
/**
 * Construct an instance of `TextEditor`.
 *
 * To populate it with text content, create a {@link TextBuffer} and set its
 * content to some text.
 *
 * You can specify markers, marker layers, and decorations within the editor
 * by using the {@link Marker}, {@link MarkerLayer}, and {@link Decoration}
 * components as descendants of `AtomTextEditor`.
 */
function AtomTextEditor(rawProps) {
  const props = solid.mergeProps({
    didChangeCursorPosition: EMPTY_FUNCTION,
    didAddSelection: EMPTY_FUNCTION,
    didChangeSelectionRange: EMPTY_FUNCTION,
    didDestroySelection: EMPTY_FUNCTION,
    hideEmptiness: false,
    preselect: false,
    tabIndex: 0
  }, rawProps);
  // Split off the props that can be updated directly via `TextEditor#update`.
  const [modelProps] = solid.splitProps(props, MODEL_PROPS);
  const subs = new atom$1.CompositeDisposable();
  let refParent;
  let refElement;
  let refModel;
  const observeSelections = selection => {
    let selectionSubs = new atom$1.CompositeDisposable(selection.onDidChangeRange(props.didChangeSelectionRange), selection.onDidDestroy(() => {
      selectionSubs.dispose();
      subs.remove(selectionSubs);
      props.didDestroySelection(selection);
    }));
    subs.add(selectionSubs);
    props.didAddSelection(selection);
  };
  const observeEmptiness = () => {
    if (!refModel || !refElement) return;
    if (refModel.isEmpty() && props.hideEmptiness) {
      refElement.classList.add(EMPTY_CLASS);
    } else {
      refElement.classList.remove(EMPTY_CLASS);
    }
  };
  // const contains = (element) => {
  //   return elementRef?.contains(element) ?? false;
  // };
  //
  // const focus = () => {
  //   requestAnimationFrame(() => elementRef?.focus());
  // };
  // `buffer` can be specified at construction time, but it cannot be passed
  // to `TextEditor#update`.
  refModel = new atom$1.TextEditor({
    ...modelProps,
    buffer: props.buffer
  });
  if (props.refModel) {
    assignRef(props.refModel, refModel);
  }
  refModel.getElement().tabIndex = props.tabIndex;
  refElement = refModel.getElement();
  if (props.ref) {
    assignRef(props.ref, refElement);
  }
  if (props.class) {
    refElement.classList.add(props.class);
  }
  if (props.preselect) {
    refModel.selectAll();
  }
  subs.add(refModel.onDidChangeCursorPosition(props.didChangeCursorPosition), refModel.observeSelections(observeSelections), refModel.onDidChange(observeEmptiness));
  if (props.hideEmptiness) {
    if (refModel.isEmpty()) {
      refElement.classList.add(EMPTY_CLASS);
    } else {
      refElement.classList.remove(EMPTY_CLASS);
    }
  }
  solid.onMount(() => {
    refParent.appendChild(refModel.getElement());
  });
  // Update the `TextEditor` instance whenever the model props themselves
  // change.
  solid.createEffect(() => refModel.update(modelProps));
  solid.onCleanup(() => {
    refModel?.destroy();
    subs?.dispose();
  });
  // We render a container into which we inject the `TextEditor`’s element upon
  // mount.
  //
  // We also render a context provider that all of this component’s children
  // render into. This allows, e.g., a `Marker` component to describe a marker
  // for this specific editor without redundantly requiring a separate `editor`
  // prop.
  return [(() => {
    var _el$ = _tmpl$$5();
    var _ref$ = refParent;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refParent = _el$;
    return _el$;
  })(), solid.createComponent(TextEditorContext.Provider, {
    value: {
      editor: refModel
    },
    get children() {
      return props.children;
    }
  })];
}

const MARKER_LAYER_PROPS = ['maintainHistory', 'persistent'];
function BareMarkerLayer(rawProps) {
  const props = solid.mergeProps({
    handleID: EMPTY_FUNCTION,
    handleLayer: EMPTY_FUNCTION
  }, rawProps);
  let [markerLayerProps] = solid.splitProps(props, MARKER_LAYER_PROPS);
  let subs = new atom$1.CompositeDisposable();
  let layerSub;
  let layerRef;
  const createLayer = () => {
    if (!props.editor) return;
    // TODO: Support adoption of this layer by a different `TextEditor`. Not
    // done yet because I'm not sure we need it.
    if (layerRef) return;
    if (layerSub) {
      subs.remove(layerSub);
      layerSub.dispose();
    }
    if (props.external !== undefined) {
      layerRef = props.editor.getMarkerLayer(Number(props.external.id));
      if (!layerRef) return null;
      // @ts-ignore internal property
      if (layerRef !== props.external && layerRef.bufferMarkerLayer !== props.external) {
        // Oops, same layer ID on a different TextEditor.
        return null;
      }
      layerSub = new atom$1.Disposable();
    } else {
      layerRef = props.editor.addMarkerLayer(markerLayerProps);
      layerSub = new atom$1.Disposable(() => {
        layerRef?.destroy();
        assignRef(props.handleLayer, undefined);
        props.handleID(undefined);
      });
    }
    assignRef(props.handleLayer, layerRef);
    props.handleID(Number(layerRef.id));
    subs.add(layerSub);
  };
  // Try creating the layer immediately just in case we have an editor
  // reference already…
  createLayer();
  // …otherwise wait until after initial render.
  solid.createEffect(() => createLayer());
  const decorableContextValue = () => ({
    layerRef,
    decorateMethod: 'decorateMarkerLayer'
  });
  return solid.createComponent(MarkerLayerContext.Provider, {
    value: layerRef,
    get children() {
      return solid.createComponent(DecorableContext.Provider, {
        get value() {
          return decorableContextValue();
        },
        get children() {
          return props.children;
        }
      });
    }
  });
}
/**
 * Create a `MarkerLayer` within the nearest `TextEditor` ancestor.
 *
 * This marker layer can be decorated in one fell swoop by including a
 * {@link Decoration} component as a direct child of this component.
 */
function MarkerLayer(props) {
  const editorContextValue = solid.useContext(TextEditorContext);
  if (!editorContextValue) {
    throw new Error('MarkerLayer must descend from an AtomTextEditor component');
  }
  const {
    editor
  } = editorContextValue;
  solid.createEffect(() => {
    console.log('In MarkerLayer with handleLayer value:', props.handleLayer);
  });
  return solid.createComponent(BareMarkerLayer, solid.mergeProps({
    editor: editor
  }, props));
}
const MarkerLayerContext = solid.createContext();

const MARKER_PROPS = ['exclusive', 'reversed', 'invalidate'];
const MarkerContext = solid.createContext();
const DecorableContext = solid.createContext();
function BareMarker(rawProps) {
  const props = solid.mergeProps({
    onDidChange: EMPTY_FUNCTION,
    handleID: EMPTY_FUNCTION,
    handleMarker: EMPTY_FUNCTION
  }, rawProps);
  console.log('[BareMarker] props:', props);
  let markerRef;
  const [marker, setMarker] = solid.createSignal(undefined);
  let markerSubs = new atom$1.CompositeDisposable();
  let subs = new atom$1.CompositeDisposable();
  solid.createEffect(() => {
    if (!markerRef) return;
    props.handleMarker(markerRef);
  });
  const didChange = event => {
    let reversed = markerRef?.isReversed() ?? false;
    let oldBufferStartPosition = reversed ? event.oldHeadBufferPosition : event.oldTailBufferPosition;
    let oldBufferEndPosition = reversed ? event.oldTailBufferPosition : event.oldHeadBufferPosition;
    let newBufferStartPosition = reversed ? event.newHeadBufferPosition : event.newTailBufferPosition;
    let newBufferEndPosition = reversed ? event.newTailBufferPosition : event.newHeadBufferPosition;
    props.onDidChange({
      oldRange: new atom$1.Range(oldBufferStartPosition, oldBufferEndPosition),
      newRange: new atom$1.Range(newBufferStartPosition, newBufferEndPosition),
      ...event
    });
  };
  const createMarker = () => {
    if (!props.markable) return;
    markerSubs?.dispose();
    markerSubs = new atom$1.CompositeDisposable();
    subs.add(markerSubs);
    let [options] = solid.splitProps(props, MARKER_PROPS);
    let newMarker;
    if (props.id !== undefined) {
      // The `id` property references an existing marker. So we'll look it up…
      newMarker = props.markable.getMarker(props.id);
      // …but if it doesn't exist, we can't proceed.
      if (!newMarker) {
        throw new Error(`Invalid marker ID: ${props.id}`);
      }
      newMarker.setProperties(options);
    } else {
      if (!props.bufferRange) return;
      // No `id` property given, so we'll create a new `Marker`.
      newMarker = props.markable.markBufferRange(props.bufferRange, options);
      markerSubs.add(new atom$1.Disposable(() => newMarker?.destroy()));
    }
    markerSubs.add(newMarker.onDidChange(didChange));
    markerRef = newMarker;
    setMarker(newMarker);
    // @ts-ignore
    props.handleID(newMarker.id);
  };
  if (props.markable) {
    // We don't need to wait until mount in order to attach this marker.
    createMarker();
  }
  // This will run every time `props.markable` changes on or after mount. We
  // can use this as another chance to create the marker if `props.markable`
  // wasn't ready before mount. It's also our chance to recreate the marker if
  // `props.markable` changes later on.
  solid.createEffect(() => {
    if (marker()) return;
    if (!props.markable) return;
    createMarker();
  });
  solid.onCleanup(() => subs?.dispose());
  // Keep the marker itself in sync if `props.bufferRange` changes
  // later.
  solid.createEffect(() => markerRef?.setBufferRange(props.bufferRange));
  // createEffect(
  //   on(
  //     () => props.bufferRange,
  //     (current, prev) => {
  //       if (!prev || !current.isEqual(prev)) {
  //         markerRef?.setBufferRange(current);
  //       }
  //     }
  //   )
  // );
  let decorableContextValue = () => ({
    markerRef: marker(),
    decorateMethod: 'decorateMarker'
  });
  return solid.createComponent(MarkerContext.Provider, {
    get value() {
      return marker();
    },
    get children() {
      return solid.createComponent(DecorableContext.Provider, {
        get value() {
          return decorableContextValue();
        },
        get children() {
          return props.children;
        }
      });
    }
  });
}
/**
 * Create a marker within the given context.
 *
 * The marker will attach to the nearest applicable ancestor — either
 * {@link AtomTextEditor} or {@link MarkerLayer}. It is invalid to
 * use this component anywhere it _does not_ eventually descend from
 * one of these two ancestors.
 */
function Marker(props) {
  const layer = solid.useContext(MarkerLayerContext);
  const editorContextValue = solid.useContext(TextEditorContext);
  if (!editorContextValue) {
    throw new Error(`Marker must descend from AtomTextEditor component`);
  }
  let {
    editor
  } = editorContextValue;
  const markable = () => layer ?? editor;
  return solid.createComponent(BareMarker, solid.mergeProps(props, {
    get markable() {
      return markable();
    }
  }));
}

var _tmpl$$4 = /*#__PURE__*/web.template(`<div class=atom-solidjs-portal-dummy>`);
const DECORATION_PROPS = ['type', 'class', 'style', 'onlyHead', 'onlyEmpty', 'onlyNonEmpty', 'omitEmptyLastRow', 'position', 'order', 'avoidOverflow', 'gutterName'];
function buildDecorationOptions(props) {
  let result = {};
  for (let prop of DECORATION_PROPS) {
    result[prop] = props[prop];
  }
  return result;
}
function markerLayersAreEqual(markerLayer, comparisonLayer) {
  return markerLayer === comparisonLayer;
}
function displayMarkerLayersAreEqual(displayMarkerLayer, comparisonLayer) {
  if (comparisonLayer.constructor.name !== 'DisplayMarkerLayer') {
    return markerLayersAreEqual(displayMarkerLayer.bufferMarkerLayer, comparisonLayer);
  }
  if (displayMarkerLayer.id !== comparisonLayer.id) return false;
  if (displayMarkerLayer.displayLayer !== comparisonLayer.displayLayer) return false;
  return true;
}
/**
 * Check whether a `DisplayMarkerLayer` belongs to a `TextEditor`.
 */
function layerBelongsToEditor(layer, editor) {
  let comparisonLayer = editor.getMarkerLayer(Number(layer.id));
  if (!comparisonLayer) return false;
  return displayMarkerLayersAreEqual(layer, comparisonLayer);
}
/**
 * Check whether a `DisplayMarker` belongs to a `DisplayMarkerLayer`.
 */
function markerBelongsToLayer(marker, layer) {
  // @ts-ignore TODO: Fix in `@pulsar/types`
  let comparisonMarker = layer.getMarker(marker.id);
  if (!comparisonMarker) return false;
  return comparisonMarker === marker;
}
/**
 * Check whether a `DisplayMarker` belongs to a `TextEditor` — either directly
 * or via membership in a layer that belongs to the editor.
 */
function markerBelongsToEditor(marker, editor, layer) {
  // @ts-ignore
  let comparisonMarker = editor.getMarker(marker.id);
  if (comparisonMarker) {
    return comparisonMarker === marker;
  } else if (layer) {
    return markerBelongsToLayer(marker, layer) && layerBelongsToEditor(layer, editor);
  }
  return false;
}
function BareDecoration(rawProps) {
  let props = solid.mergeProps({
    decorateMethod: 'decorateMarker'
  }, rawProps);
  let decoration;
  let subEditor = new eventKit.eventKitExports.Disposable();
  let subDecorable = new eventKit.eventKitExports.Disposable();
  let subGutter = new eventKit.eventKitExports.Disposable();
  let node;
  if (props.type && ['gutter', 'overlay', 'block'].includes(props.type)) {
    node = document.createElement('div');
    node.className = index.classnames('react-atom-decoration', props.class);
  }
  // Some kinds of decorations just apply a class name to an empty element.
  // Others inject arbitrary content into the editor.
  const usesItem = () => node !== null;
  const observeParents = () => {
    let {
      editor,
      marker,
      layer,
      decorateMethod
    } = props;
    decoration?.destroy();
    // @ts-ignore
    let editorIsValid = !(editor?.isDestroyed() ?? true);
    let decorableIsValid = true;
    if (layer) {
      decorableIsValid = !layer.isDestroyed();
    } else if (marker) {
      decorableIsValid = !marker.isDestroyed();
    }
    // Ensure the `Marker` or `MarkerLayer` corresponds to the context's
    // `TextEditor`.
    let decorableMatches = false;
    if (editor) {
      // Sanity check: if we've been given a layer or marker (or both), assert
      // that this is the correct editor.
      if (layer) {
        if (layerBelongsToEditor(layer, editor)) {
          // console.debug('[BareDecoration] Layer belongs to this editor!');
          decorableMatches = true;
        }
      } else if (marker) {
        if (markerBelongsToEditor(marker, editor, layer)) {
          // console.debug('[BareDecoration] Marker belongs to this editor!');
          decorableMatches = true;
        }
      }
    }
    // If we have a marker, that's what we're decorating. Otherwise we're
    // decorating all the markers of a given layer.
    let decorationTarget = marker ?? layer;
    if (!editorIsValid || !decorableIsValid || !decorableMatches) {
      return;
    }
    // console.warn('[BareDecoration] Proceeding to creation!', decorationTarget);
    // Delay decoration creation when it's a gutter type; instead wait for the
    // `Gutter` to be added to the editor first.
    if (props.type === 'gutter') {
      if (!props.gutterName) {
        throw new Error('You are trying to decorate a gutter but did not supply the `gutterName` prop.');
      }
      subGutter = editor.observeGutters(gutter => {
        // @ts-ignore
        if (gutter.name && gutter.name === props.gutterName) {
          createDecoration(editor, decorateMethod, decorationTarget);
        }
      });
      return;
    }
    createDecoration(editor, decorateMethod, decorationTarget);
  };
  const createDecoration = (editor, decorateMethod, target) => {
    let opts = buildDecorationOptions(props);
    if (usesItem() && node) opts.item = node;
    decoration = editor[decorateMethod](target, opts);
  };
  solid.onCleanup(() => {
    decoration?.destroy();
    subEditor?.dispose();
    subDecorable?.dispose();
    subGutter?.dispose();
  });
  // Decoration shouldn't happen until an editor is visible.
  solid.createEffect(() => observeParents());
  // TODO: Create convenience class around SolidJS’s `Portal` that
  // automatically wraps the inner content in a `div` with a known class name.
  //
  // If we don't do this, SolidJS will wrap the content in its own bare `div`
  // (for confusing internal reasons), so if we do it ourselves, we can at
  // least have more control over its styling.
  //
  // Such a wrapper `div` would have its own class name that we could target in
  // the CSS; we'd want it to do `display: contents` cases so we could pretend
  // the `div` isn't even there.
  return solid.createComponent(solid.Show, {
    get when() {
      return node && usesItem();
    },
    get children() {
      return solid.createComponent(web.Portal, {
        mount: node,
        get children() {
          var _el$ = _tmpl$$4();
          web.insert(_el$, () => props.children);
          return _el$;
        }
      });
    }
  });
}
/**
 * Apply decorations to the nearest ancestor {@link DisplayMarker} or
 * {@link DisplayMarkerLayer}.
 *
 * You may also apply a decoration to a pre-existing {@link DisplayMarker} or
 * {@link DisplayMarkerLayer} by passing it as the `decorable` prop.
 */
function Decoration(props) {
  const editorContextValue = solid.useContext(TextEditorContext);
  const decorable = solid.useContext(DecorableContext);
  const markerLayer = solid.useContext(MarkerLayerContext);
  const {
    editor: editorFromContext
  } = editorContextValue ?? {};
  let {
    layerRef,
    markerRef,
    decorateMethod: decorateMethodFromContext
  } = decorable ?? {};
  let layer = () => markerLayer ?? layerRef;
  let editor = () => editorFromContext ?? props.editor;
  let marker = () => {
    if (isDisplayMarker(props.decorable)) {
      return props.decorable;
    } else if (markerRef) {
      return markerRef;
    }
  };
  if (!editor) {
    throw new Error('Decoration must designate a TextEditor via either props or context');
  }
  const decorateMethod = () => {
    if (decorateMethodFromContext) {
      return decorateMethodFromContext;
    } else if (layer()) {
      return 'decorateMarkerLayer';
    } else {
      return 'decorateMarker';
    }
  };
  return solid.createComponent(BareDecoration, solid.mergeProps(props, {
    get editor() {
      return editor();
    },
    get layer() {
      return layer();
    },
    get marker() {
      return marker();
    },
    get decorateMethod() {
      return decorateMethod();
    }
  }));
}
function isDisplayMarker(decorable) {
  if (!decorable) return false;
  return decorable.constructor.name === 'DisplayMarker';
}

const GUTTER_PROPS = ['name', 'priority', 'visible', 'type', 'labelFn', 'onMouseDown', 'onMouseMove', 'class'];
function buildGutterOptions(props) {
  let result = {
    name: ''
  };
  for (let prop of GUTTER_PROPS) {
    result[prop] = props[prop];
  }
  if (typeof result.name !== 'string') {
    throw new Error('Invalid gutter options!');
  }
  if (!('priority' in result) || !('type' in result)) {
    console.log('[Gutter] RESULT:', result);
    throw new Error('Missing required properties!');
  }
  return result;
}
function BareGutter(rawProps) {
  let props = solid.mergeProps({
    visible: true,
    type: 'decorated',
    labelFn: EMPTY_FUNCTION
  }, rawProps);
  console.log('[BareGutter] props:', props);
  let [gutterProps] = solid.splitProps(props, GUTTER_PROPS);
  const [gutter, setGutter] = solid.createSignal(null);
  let sub = new eventKit.eventKitExports.Disposable();
  solid.onCleanup(() => {
    try {
      sub.dispose();
    } catch (e) {
      // Gutter already destroyed; disregard.
    }
  });
  // Attach this gutter to the current editor.
  solid.createEffect(() => {
    sub.dispose();
    sub = observeEditor(props.editor);
  });
  const observeEditor = editor => {
    setGutter(prev => {
      prev?.destroy();
      let options = buildGutterOptions(gutterProps);
      return editor.addGutter(options);
    });
    return new eventKit.eventKitExports.Disposable(() => gutter()?.destroy());
  };
  return null;
}
function Gutter(props) {
  const editorContextValue = solid.useContext(TextEditorContext);
  if (!editorContextValue) {
    throw new Error(`Gutter must be a descendant of an AtomTextEditor`);
  }
  const {
    editor
  } = editorContextValue;
  return solid.createComponent(BareGutter, solid.mergeProps(props, {
    editor: editor
  }));
}

var _tmpl$$3 = /*#__PURE__*/web.template(`<button class="icon icon-comment">`);
function CommentGutterDecorationController(rawProps) {
  let props = solid.mergeProps({
    extraClasses: []
  }, rawProps);
  let range = () => atom$1.Range.fromObject([[props.commentRow, 0], [props.commentRow, Infinity]]);
  const openReviewThread = async _threadId => {
    // TODO
    // const uri = ReviewsItem.buildURI({
    //   host: props.endpoint.getHost(),
    //   owner: props.owner,
    //   repo: props.repo,
    //   number: props.number,
    //   workdir: props.workdir
    // });
    // const reviewsItem = await props.workspace.open(uri, { searchAllPanes: true });
    // reviewsItem.jumpToThread(threadId);
  };
  return solid.createComponent(Marker, {
    get editor() {
      return props.editor;
    },
    exclusive: true,
    invalidate: "surround",
    get bufferRange() {
      return range();
    },
    get children() {
      return solid.createComponent(Decoration, {
        get editor() {
          return props.editor;
        },
        type: "gutter",
        gutterName: "github-comment-icon",
        get ["class"]() {
          return `github-editorCommentGutterIcon ${props.extraClasses.join(' ')}`;
        },
        get children() {
          var _el$ = _tmpl$$3();
          _el$.$$click = () => openReviewThread(props.threadId);
          return _el$;
        }
      });
    }
  });
}
web.delegateEvents(["click"]);

var _tmpl$$2 = /*#__PURE__*/web.template(`<span class=github-FilePatchHeaderView-basename>`),
  _tmpl$2$2 = /*#__PURE__*/web.template(`<span><span class=github-FilePatchHeaderView-basename>`),
  _tmpl$3$2 = /*#__PURE__*/web.template(`<span><span>→`),
  _tmpl$4$1 = /*#__PURE__*/web.template(`<button class=github-FilePatchView-collapseButton>`),
  _tmpl$5$1 = /*#__PURE__*/web.template(`<span>Changes for `),
  _tmpl$6$1 = /*#__PURE__*/web.template(`<header class=github-FilePatchView-header><span class=github-FilePatchView-title>`);
function Path(props) {
  let dirname = () => path.dirname(props.filePath);
  let basename = () => path.basename(props.filePath);
  let isDot = () => dirname() === '.';
  return [solid.createComponent(solid.Show, {
    get when() {
      return isDot();
    },
    get children() {
      var _el$ = _tmpl$$2();
      web.insert(_el$, basename);
      return _el$;
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return !isDot();
    },
    get children() {
      var _el$2 = _tmpl$2$2(),
        _el$3 = _el$2.firstChild;
      web.insert(_el$2, dirname, _el$3);
      web.insert(_el$2, () => path.sep, _el$3);
      web.insert(_el$3, basename);
      return _el$2;
    }
  })];
}
function DisplayPath(props) {
  let hasTwoPaths = () => props.newPath && props.newPath !== props.relPath;
  return [solid.createComponent(solid.Show, {
    get when() {
      return hasTwoPaths();
    },
    get children() {
      var _el$4 = _tmpl$3$2(),
        _el$5 = _el$4.firstChild;
      web.insert(_el$4, solid.createComponent(Path, {
        get filePath() {
          return props.relPath;
        }
      }), _el$5);
      web.insert(_el$4, solid.createComponent(Path, {
        get filePath() {
          return props.newPath;
        }
      }), null);
      return _el$4;
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return !hasTwoPaths();
    },
    get children() {
      return solid.createComponent(Path, {
        get filePath() {
          return props.relPath;
        }
      });
    }
  })];
}
function FilePatchHeaderView(props) {
  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };
  const isChangedFileItem = () => props.itemType === 'ChangedFileItem';
  const hasUnstagedChangedFileItem = () => {
    return props.itemType === 'ChangedFileItem' && props.stagingStatus === 'unstaged';
  };
  const togglePatchCollapse = () => {
    if (props.isCollapsed) {
      props.triggerExpand();
    } else {
      props.triggerCollapse();
    }
  };
  return (() => {
    var _el$6 = _tmpl$6$1(),
      _el$8 = _el$6.firstChild;
    web.insert(_el$6, solid.createComponent(solid.Show, {
      get when() {
        return !isChangedFileItem();
      },
      get children() {
        var _el$7 = _tmpl$4$1();
        _el$7.$$click = togglePatchCollapse;
        web.insert(_el$7, solid.createComponent(lib_atom_octicon, {
          "class": "github-FilePatchView-collapseButtonIcon",
          get icon() {
            return props.isCollapsed ? 'chevron-right' : 'chevron-down';
          }
        }));
        return _el$7;
      }
    }), _el$8);
    web.insert(_el$8, solid.createComponent(solid.Show, {
      get when() {
        return isChangedFileItem();
      },
      get children() {
        var _el$9 = _tmpl$5$1(),
          _el$0 = _el$9.firstChild;
        web.insert(_el$9, () => titleize(props.stagingStatus), _el$0);
        web.insert(_el$9, solid.createComponent(DisplayPath, {
          get relPath() {
            return props.relPath;
          },
          get newPath() {
            return props.newPath;
          }
        }), null);
        return _el$9;
      }
    }), null);
    web.insert(_el$8, solid.createComponent(solid.Show, {
      get when() {
        return !isChangedFileItem();
      },
      get children() {
        return solid.createComponent(DisplayPath, {
          get relPath() {
            return props.relPath;
          },
          get newPath() {
            return props.newPath;
          }
        });
      }
    }), null);
    web.insert(_el$6, solid.createComponent(solid.Show, {
      get when() {
        return !isCommitOrIssueishDetailItem();
      },
      get children() {
        return solid.createComponent(lib_atom_button.ButtonGroup, {
          get children() {
            return [solid.createComponent(solid.Show, {
              get when() {
                return hasUnstagedChangedFileItem();
              },
              get children() {
                return solid.createComponent(lib_atom_button.default, {
                  icon: "history",
                  get onClick() {
                    return props.undoLastDiscard;
                  },
                  children: "Undo Discard"
                });
              }
            }), solid.createComponent(solid.Show, {
              get when() {
                return props.isPartiallyStaged;
              },
              get children() {
                return solid.createComponent(lib_atom_button.default, {
                  get icon() {
                    return props.stagingStatus === 'unstaged' ? 'tasklist' : 'list-unordered';
                  },
                  get onClick() {
                    return props.diveIntoMirrorPatch;
                  },
                  get children() {
                    return props.stagingStatus === 'unstaged' ? 'View Staged' : 'View Unstaged';
                  }
                });
              }
            }), solid.createComponent(lib_atom_button.default, {
              "class": "github-FilePatchHeaderView-jumpToFileButton",
              icon: "code",
              get ["on:click"]() {
                return props.openFile;
              },
              get children() {
                return pluralizeWord(props.hasMultipleFileSelections ? 0 : 1, 'Jump To File', 'Jump To Files');
              }
            }), solid.createComponent(lib_atom_button.default, {
              get icon() {
                return props.stagingStatus === 'unstaged' ? 'move-down' : 'move-up';
              },
              get onClick() {
                return props.toggleFile;
              },
              get children() {
                return props.stagingStatus === 'unstaged' ? 'Stage File' : 'Unstage File';
              }
            })];
          }
        });
      }
    }), null);
    return _el$6;
  })();
}
web.delegateEvents(["click"]);

const VERBATIM_OPTION_PROPS = ['title', 'html', 'placement', 'trigger', 'keyBindingCommand', 'keyBindingTarget'];
function Tooltip(rawProps) {
  let props = solid.mergeProps({
    getItemComponent: EMPTY_FUNCTION
  }, rawProps);
  console.log('[Tooltip] props:', props);
  let tipSub = new atom$1.Disposable();
  let node = document.createElement('div');
  node.classList.add('react-atom-tooltip');
  const setupTooltip = () => {
    if (!props.target) return new atom$1.Disposable();
    const [verbatimOptionProps] = solid.splitProps(props, VERBATIM_OPTION_PROPS);
    let options = verbatimOptionProps;
    if (props.class !== undefined) {
      options.class = props.class;
    }
    if (props.showDelay !== undefined || props.hideDelay !== undefined) {
      const delayDefaults = props.trigger === 'hover' || props.trigger === undefined ? {
        show: 1000,
        hide: 100
      } : {
        show: 0,
        hide: 0
      };
      options.delay = {
        show: props.showDelay ?? delayDefaults.show,
        hide: props.hideDelay ?? delayDefaults.hide
      };
    }
    if (props.children) {
      options.item = node;
    }
    return props.manager.add(props.target, options);
  };
  solid.createEffect(() => {
    tipSub.dispose();
    if (props.target === null) return;
    tipSub = setupTooltip();
  });
  solid.onCleanup(() => tipSub.dispose());
  return solid.createComponent(solid.Show, {
    get when() {
      return !!props.children;
    },
    get children() {
      return solid.createComponent(web.Portal, {
        mount: node,
        get children() {
          return props.children;
        }
      });
    }
  });
}

var _tmpl$$1 = /*#__PURE__*/web.template(`<button class=github-HunkHeaderView-stageButton>`),
  _tmpl$2$1 = /*#__PURE__*/web.template(`<button class="icon-trashcan github-HunkHeaderView-discardButton">`),
  _tmpl$3$1 = /*#__PURE__*/web.template(`<div><span class=github-HunkHeaderView-title> `);
function stopPropagation(e) {
  e.stopPropagation();
}
function HunkHeaderView(props) {
  let rootClassNames = index.classnames('github-HunkHeaderView', {
    'github-HunkHeaderView--isSelected': props.isSelected,
    'github-HunkHeaderView--isHunkMode': props.selectionMode === 'hunk'
  });
  console.log('[HunkHeaderView] props:', props, props.refTarget);
  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };
  const didMouseDown = event => props.mouseDown(event, props.hunk);
  let refDiscardButton;
  return (() => {
    var _el$ = _tmpl$3$1(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild;
    _el$.$$mousedown = didMouseDown;
    web.className(_el$, rootClassNames);
    web.insert(_el$2, () => props.hunk.getHeader().trim(), _el$3);
    web.insert(_el$2, () => props.hunk.getSectionHeading().trim(), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return !isCommitOrIssueishDetailItem();
      },
      get children() {
        return [(() => {
          var _el$4 = _tmpl$$1();
          _el$4.$$mousedown = stopPropagation;
          web.addEventListener(_el$4, "click", props.toggleSelection, true);
          web.insert(_el$4, solid.createComponent(lib_atom_keystroke, {
            get keymaps() {
              return props.keymaps;
            },
            command: "core:confirm",
            get target() {
              return props.refTarget;
            }
          }), null);
          web.insert(_el$4, () => props.toggleSelectionLabel, null);
          return _el$4;
        })(), solid.createComponent(solid.Show, {
          get when() {
            return props.stagingStatus === 'unstaged';
          },
          get children() {
            return [(() => {
              var _el$5 = _tmpl$2$1();
              _el$5.$$mousedown = stopPropagation;
              web.addEventListener(_el$5, "click", props.discardSelection, true);
              var _ref$ = refDiscardButton;
              typeof _ref$ === "function" ? web.use(_ref$, _el$5) : refDiscardButton = _el$5;
              return _el$5;
            })(), solid.createComponent(Tooltip, {
              get manager() {
                return props.tooltips;
              },
              target: refDiscardButton,
              get title() {
                return props.discardSelectionLabel;
              }
            })];
          }
        })];
      }
    }), null);
    return _el$;
  })();
}
web.delegateEvents(["mousedown", "click"]);

var _tmpl$ = /*#__PURE__*/web.template(`<p class="github-FilePatchView-message icon icon-info">No changes to display`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div><main class=github-FilePatchView-container>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span>from <code>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<span>to <code>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">to <code>`),
  _tmpl$6 = /*#__PURE__*/web.template(`<span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--added">to <code>`),
  _tmpl$7 = /*#__PURE__*/web.template(`<span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--removed">from <!> <code>`),
  _tmpl$8 = /*#__PURE__*/web.template(`<span class="github-FilePatchView-metaDiff github-FilePatchView-metaDiff--added">to <!> <code>`),
  _tmpl$9 = /*#__PURE__*/web.template(`<p class="github-FilePatchView-message icon icon-info">Large diffs are collapsed by default for performance reasons.<br><button class=github-FilePatchView-showDiffButton> Load Diff`),
  _tmpl$0 = /*#__PURE__*/web.template(`<p class="github-FilePatchView-message icon icon-warning">This diff is too large to load at all. Use the command line to view it.`);
const IS_WINDOWS = process.platform === 'win32';
const DEBUG = true;
const CONSOLE = new lib_utils_console('[MultiFilePatchView]', {
  enabled: DEBUG
});
const executableText = {
  [lib_models_patch_file.default.modes.NORMAL]: 'non executable',
  [lib_models_patch_file.default.modes.EXECUTABLE]: 'executable'
};
const EMPTY_RANGE_AT_START_OF_BUFFER = new atom$1.Range([0, 0], [0, 0]).freeze();
function DecorationsForLayer(props) {
  let [{
    layer
  }, others] = solid.splitProps(props, ['layer']);
  if (layer.getMarkerCount() === 0) return null;
  return solid.createComponent(MarkerLayer, {
    external: layer,
    get children() {
      return solid.createComponent(MiscellaneousDecorations, others);
    }
  });
}
function MiscellaneousDecorations(props) {
  return [solid.createComponent(solid.Show, {
    get when() {
      return props.line;
    },
    get children() {
      return solid.createComponent(Decoration, {
        type: "line",
        get ["class"]() {
          return props.class;
        },
        omitEmptyLastRow: false
      });
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return props.gutter;
    },
    get children() {
      return [solid.createComponent(Decoration, {
        type: "line-number",
        gutterName: "old-line-numbers",
        get ["class"]() {
          return props.class;
        },
        omitEmptyLastRow: false
      }), solid.createComponent(Decoration, {
        type: "line-number",
        gutterName: "new-line-numbers",
        get ["class"]() {
          return props.class;
        },
        omitEmptyLastRow: false
      }), solid.createComponent(Decoration, {
        type: "gutter",
        gutterName: "github-comment-icon",
        get ["class"]() {
          return `github-editorCommentGutterIcon empty ${props.class}`;
        },
        omitEmptyLastRow: false
      })];
    }
  }), solid.createComponent(solid.Show, {
    get when() {
      return props.icon;
    },
    get children() {
      return solid.createComponent(Decoration, {
        type: "line-number",
        gutterName: "diff-icons",
        get ["class"]() {
          return props.class;
        },
        omitEmptyLastRow: false
      });
    }
  })];
}
const ISSUISH_DETAIL_ITEM_REQUIRED_PROPS = ['endpoint', 'owner', 'repo', 'number', 'workdirPath'];
function isMultiFilePatchViewPropsForIssueishDetailItem(props) {
  return ISSUISH_DETAIL_ITEM_REQUIRED_PROPS.every(propName => {
    return props[propName] !== undefined;
  });
}
function MultiFilePatchView(rawProps) {
  const props = solid.mergeProps({
    onWillUpdatePatch: () => new eventKit.eventKitExports.Disposable(),
    onDidUpdatePatch: () => new eventKit.eventKitExports.Disposable(),
    reviewCommentsLoading: false,
    reviewCommentThreads: []
  }, rawProps);
  const hasRequiredPropsForIssueishDetailItem = () => {
    return isMultiFilePatchViewPropsForIssueishDetailItem(props);
  };
  let [showDiffIconGutter, setShowDiffIconGutter] = solid.createSignal(false);
  // let [editor, setEditor] = createSignal<TextEditor>();
  // The root `div` of this component.
  let refRoot;
  const [refEditor, setRefEditor] = solid.createSignal();
  // let refEditor: TextEditor | undefined;
  let subs = new eventKit.eventKitExports.CompositeDisposable();
  let mouseSelectionInProgress = false;
  let lastMouseMoveLine = null;
  let nextSelectionMode = null;
  // Synchronously maintain the editor's scroll position and logical selection
  // across buffer updates.
  let suppressChanges = false;
  let lastScrollTop = null;
  let lastScrollLeft = null;
  let lastSelectionIndex = null;
  solid.onMount(() => {
    window.addEventListener('mouseup', didMouseUp);
    let [firstPatch] = props.multiFilePatch.getFilePatches();
    let [firstHunk] = firstPatch.getHunks();
    if (!firstHunk) return null;
    nextSelectionMode = 'hunk';
    let editor = refEditor();
    editor?.setSelectedBufferRange(firstHunk.getRange());
    subs.add(props.config.onDidChange('github.showDiffIconGutter', ({
      newValue
    }) => setShowDiffIconGutter(newValue)));
    if (props.initChangedFilePath && (props.initChangedFilePosition ?? 0) >= 0) {
      scrollToFile({
        changedFilePath: props.initChangedFilePath,
        changedFilePosition: props.initChangedFilePosition ?? 0
      });
    }
    if (props.onOpenFilesTab) {
      subs.add(props.onOpenFilesTab(scrollToFile));
    }
    if (props.refEditor && !!editor) {
      assignRef(props.refEditor, editor);
    }
  });
  solid.onCleanup(() => {
    window.removeEventListener('mouseup', didMouseUp);
    subs.dispose();
    performance.clearMarks();
    performance.clearMeasures();
  });
  // TODO: The React version had the ability to assign a marker layer to a
  // `RefHolder`. I don't see where this was actually used. So I might take
  // this out if I can't figure out a purpose for it.
  const [_lineDecorationsLayer, setLineDecorationsLayer] = solid.createSignal();
  solid.createEffect(solid.on(() => props.multiFilePatch, (prev, curr) => {
    if (prev !== curr) nextSelectionMode = null;
  }));
  subs.add(props.onWillUpdatePatch(() => {
    if (!refEditor) return;
    suppressChanges = true;
    lastSelectionIndex = props.multiFilePatch.getMaxSelectionIndex(props.selectedRows);
    // @ts-ignore
    lastScrollTop = refEditor().getElement().getScrollTop();
    // @ts-ignore
    lastScrollLeft = refEditor().getElement().getScrollLeft();
  }), props.onDidUpdatePatch(nextPatch => {
    let editor = refEditor();
    if (!editor) return;
    if (lastSelectionIndex !== null) {
      const nextSelectionRange = nextPatch.getSelectionRangeForIndex(lastSelectionIndex);
      if (props.selectionMode === 'line') {
        nextSelectionMode = 'line';
        editor.setSelectedBufferRange(nextSelectionRange);
      } else {
        let nextHunks = new Set(atom$1.Range.fromObject(nextSelectionRange).getRows().map(row => nextPatch.getHunkAt(row)).filter(item => item !== undefined));
        let nextRanges = nextHunks.size > 0 ? Array.from(nextHunks, hunk => hunk.getRange()) : [EMPTY_RANGE_AT_START_OF_BUFFER];
        nextSelectionMode = 'hunk';
        editor.setSelectedBufferRanges(nextRanges);
      }
    }
    if (lastScrollTop !== null) {
      // @ts-ignore
      refEditor().getElement().setScrollTop(lastScrollTop);
    }
    if (lastScrollLeft !== null) {
      // @ts-ignore
      refEditor().getElement().setScrollLeft(lastScrollLeft);
    }
    suppressChanges = false;
    didChangeSelectedRows();
  }));
  const rootClassNames = () => index.classnames('github-FilePatchView', {
    [`github-FilePatchView--${props.stagingStatus}`]: props.stagingStatus,
    'github-FilePatchView--blank': !props.multiFilePatch.anyPresent(),
    'github-FilePatchView--hunkMode': props.selectionMode === 'hunk'
  });
  const titleForFilePatchSymlinkView = filePatch => {
    let oldSymlink = filePatch.getOldSymlink();
    let newSymlink = filePatch.getNewSymlink();
    if (oldSymlink && newSymlink) {
      return 'Symlink changed';
    } else if (oldSymlink && !newSymlink) {
      return 'Symlink deleted';
    } else {
      return 'Symlink created';
    }
  };
  let stageModeCommand = () => {
    if (!props.multiFilePatch.didAnyChangeExecutableMode()) {
      return null;
    }
    const command = props.stagingStatus === 'unstaged' ? 'github:stage-file-mode-change' : 'github:unstage-file-mode-change';
    return solid.createComponent(lib_atom_commands.Command, {
      command: command,
      callback: didToggleModeChange
    });
  };
  let stageSymlinkCommand = () => {
    if (!props.multiFilePatch.anyHaveTypechange()) {
      return null;
    }
    const command = props.stagingStatus === 'unstaged' ? 'github:stage-symlink-change' : 'github:unstage-symlink-change';
    return solid.createComponent(lib_atom_commands.Command, {
      command: command,
      callback: didToggleSymlinkChange
    });
  };
  let devModeCommands = () => {
    if (!atom.inDevMode) return null;
    return [solid.createComponent(lib_atom_commands.Command, {
      command: "github-solidjs:inspect-patch",
      callback: () => {
        // eslint-disable-next-line no-console
        console.log(props.multiFilePatch.getPatchBuffer().inspect({
          layerNames: ['patch', 'hunk']
        }));
      }
    }), solid.createComponent(lib_atom_commands.Command, {
      command: "github-solidjs:inspect-regions",
      callback: () => {
        // eslint-disable-next-line no-console
        console.log(props.multiFilePatch.getPatchBuffer().inspect({
          layerNames: ['unchanged', 'deletion', 'addition', 'nonewline']
        }));
      }
    }), solid.createComponent(lib_atom_commands.Command, {
      command: "github-solidjs:inspect-mfp",
      callback: () => {
        // eslint-disable-next-line no-console
        console.log(props.multiFilePatch.inspect());
      }
    })];
  };
  let isCommitOrIssueishDetailItem = () => ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  let lineDecorationRanges = () => {
    return Array.from(props.selectedRows, row => atom$1.Range.fromObject([[row, 0], [row, Infinity]]));
  };
  const undoLastDiscardFromCoreUndo = () => {
    if (!props.hasUndoHistory) return;
    let selectedFilePatches = Array.from(getSelectedFilePatches());
    if (props.itemType === 'ChangedFileItem') {
      props.undoLastDiscard?.(selectedFilePatches[0]);
    }
  };
  const undoLastDiscardFromButton = filePatch => props.undoLastDiscard?.(filePatch);
  const discardSelectionFromCommand = () => {
    return props.discardRows?.(props.selectedRows, props.selectionMode);
  };
  const toggleHunkSelection = (hunk, containsSelection) => {
    if (containsSelection) {
      return props.toggleRows?.(props.selectedRows, props.selectionMode);
    } else {
      let changeRows = new Set(hunk.getChanges().reduce((rows, change) => {
        rows.push(...change.getBufferRows());
        return rows;
      }, []));
      return props.toggleRows?.(changeRows, 'hunk');
    }
  };
  const discardHunkSelection = (hunk, containsSelection) => {
    if (containsSelection) {
      return props.discardRows?.(props.selectedRows, props.selectionMode);
    } else {
      let changeRows = new Set(hunk.getChanges().reduce((rows, change) => {
        rows.push(...change.getBufferRows());
        return rows;
      }, []));
      return props.discardRows?.(changeRows, 'hunk');
    }
  };
  const didMouseDownOnHeader = (event, hunk) => {
    nextSelectionMode = 'hunk';
    handleSelectionEvent(event, hunk.getRange());
  };
  const didMouseDownOnLineNumber = event => {
    let line = event.bufferRow;
    if (line === undefined || isNaN(line)) return;
    nextSelectionMode = 'line';
    if (handleSelectionEvent(event.domEvent, [[line, 0], [line, Infinity]])) {
      mouseSelectionInProgress = true;
    }
  };
  const didMouseMoveOnLineNumber = event => {
    if (!mouseSelectionInProgress) return;
    let line = event.bufferRow;
    if (lastMouseMoveLine === line || line === undefined || isNaN(line)) return;
    lastMouseMoveLine = line;
    nextSelectionMode = 'line';
    handleSelectionEvent(event.domEvent, [[line, 0], [line, Infinity]], {
      add: true
    });
  };
  const didMouseUp = () => mouseSelectionInProgress = false;
  const handleSelectionEvent = (event, rangeLike, opts = {}) => {
    if (event.button !== 0) return false;
    if (event.ctrlKey && !IS_WINDOWS) {
      // Allow the context menu to open.
      return false;
    }
    let editor = refEditor();
    let options = {
      add: false,
      ...opts
    };
    // Normalize the target selection range.
    let converted = atom$1.Range.fromObject(rangeLike);
    let range = editor ? editor.clipBufferRange(converted) : converted;
    if ((event.metaKey || event.ctrlKey && IS_WINDOWS) && editor) {
      let intersects = false;
      let without = null;
      for (let selection of editor.getSelections()) {
        if (!selection.intersectsBufferRange(range)) continue;
        // Remove range from this selection by truncating it to the "near
        // edge" of the range and creating a new selection from the "far
        // edge" to the previous end. Omit either side if it is empty.
        intersects = true;
        const selectionRange = selection.getBufferRange();
        const newRanges = [];
        if (!range.start.isEqual(selectionRange.start)) {
          // Include the bit from the selection's previous start to the range's
          // start.
          let nudged = range.start;
          if (range.start.column === 0) {
            const lastColumn = editor.getBuffer().lineLengthForRow(range.start.row - 1);
            nudged = [range.start.row - 1, lastColumn];
          }
          // @ts-ignore
          newRanges.push([selectionRange.start, nudged]);
        }
        if (!range.end.isEqual(selectionRange.end)) {
          // Include the bit from the range's end to the selection's end.
          let nudged = range.end;
          const lastColumn = editor.getBuffer().lineLengthForRow(range.end.row);
          if (range.end.column === lastColumn) {
            nudged = [range.end.row + 1, 0];
          }
          // @ts-ignore
          newRanges.push([nudged, selectionRange.end]);
        }
        if (newRanges.length !== 2) {
          throw new Error('Invalid!');
        }
        if (newRanges.length > 0) {
          selection.setBufferRange(newRanges[0]);
          for (const newRange of newRanges.slice(1)) {
            editor.addSelectionForBufferRange(newRange, {
              reversed: selection.isReversed()
            });
          }
        } else {
          without = selection;
        }
      }
      if (without !== null) {
        const replacementRanges = editor.getSelections().filter(each => each !== without).map(each => each.getBufferRange());
        if (replacementRanges.length > 0) {
          editor.setSelectedBufferRanges(replacementRanges);
        }
      }
      if (!intersects) {
        // Add this range as a new, distinct selection.
        editor.addSelectionForBufferRange(range);
      }
    } else if ((options.add || event.shiftKey) && editor) {
      const lastSelection = editor.getLastSelection();
      const lastSelectionRange = lastSelection.getBufferRange();
      // You are now entering the wall of ternery operators. This is your last exit before the tollbooth
      const isBefore = range.start.isLessThan(lastSelectionRange.start);
      const farEdge = isBefore ? range.start : range.end;
      const newRange = isBefore ? [farEdge, lastSelectionRange.end] : [lastSelectionRange.start, farEdge];
      lastSelection.setBufferRange(newRange, {
        reversed: isBefore
      });
    } else if (editor) {
      editor.setSelectedBufferRange(range);
    } else {
      console.error('[MultiFilePatchView] No editor reference!');
    }
    return true;
  };
  const didConfirm = () => {
    props.toggleRows?.(props.selectedRows, props.selectionMode);
  };
  const didToggleSelectionMode = () => {
    let editor = refEditor();
    let selectedHunks = getSelectedHunks();
    withSelectionMode({
      line() {
        let hunkRanges = selectedHunks.map(hunk => hunk.getRange());
        nextSelectionMode = 'hunk';
        editor?.setSelectedBufferRanges(hunkRanges);
      },
      hunk() {
        let firstChangeRow = Infinity;
        for (let hunk of selectedHunks) {
          let [firstChange] = hunk.getChanges();
          if (firstChange && (!firstChangeRow || firstChange.getStartBufferRow() < firstChangeRow)) {
            firstChangeRow = firstChange.getStartBufferRow();
          }
        }
        nextSelectionMode = 'line';
        editor?.setSelectedBufferRanges([[[firstChangeRow, 0], [firstChangeRow, Infinity]]]);
      }
    });
  };
  const didToggleModeChange = async () => {
    let patchesThatChangedExecutableMode = Array.from(getSelectedFilePatches()).reduce((acc, fp) => {
      if (fp.didChangeExecutableMode()) {
        acc.push(fp);
      }
      return acc;
    }, []);
    let promises = patchesThatChangedExecutableMode.map(fp => props.toggleModeChange?.(fp));
    await Promise.all(promises);
  };
  const didToggleSymlinkChange = async () => {
    let promises = Array.from(getSelectedFilePatches()).filter(fp => fp.hasTypechange()).map(fp => props.toggleSymlinkChange?.(fp));
    await Promise.all(promises);
  };
  const selectNextHunk = () => {
    let editor = refEditor();
    if (!editor) return;
    let nextHunks = new Set(withSelectedHunks(hunk => getHunkAfter(hunk) ?? hunk));
    let nextRanges = Array.from(nextHunks, hunk => hunk.getRange());
    nextSelectionMode = 'hunk';
    editor.setSelectedBufferRanges(nextRanges);
  };
  const selectPreviousHunk = () => {
    let editor = refEditor();
    if (!editor) return;
    const nextHunks = new Set(withSelectedHunks(hunk => getHunkBefore(hunk) ?? hunk));
    const nextRanges = Array.from(nextHunks, hunk => hunk.getRange());
    nextSelectionMode = 'hunk';
    editor.setSelectedBufferRanges(nextRanges);
  };
  const didOpenFile = selectedFilePatch => {
    CONSOLE.warn('Did open file:', selectedFilePatch, refEditor);
    let editor = refEditor();
    if (!editor) return;
    let cursorsByFilePatch = new Map();
    let placedRows = new Set();
    for (let cursor of editor.getCursors()) {
      let cursorRow = cursor.getBufferPosition().row;
      const hunk = props.multiFilePatch.getHunkAt(cursorRow);
      const filePatch = props.multiFilePatch.getFilePatchAt(cursorRow);
      if (!hunk) continue;
      let newRow = hunk.getNewRowAt(cursorRow);
      let newColumn = cursor.getBufferPosition().column;
      if (newRow === null) {
        let nearestRow = hunk.getNewStartRow();
        for (const region of hunk.getRegions()) {
          if (!region.includesBufferRow(cursorRow)) {
            region.when({
              unchanged: () => {
                nearestRow += region.bufferRowCount();
              },
              addition: () => {
                nearestRow += region.bufferRowCount();
              },
              default: () => {
                // No-op
              }
            });
          } else {
            break;
          }
        }
        if (!placedRows.has(nearestRow)) {
          newRow = nearestRow;
          newColumn = 0;
          placedRows.add(nearestRow);
        }
      }
      if (newRow !== null) {
        // Why is this needed? I _think_ everything is in terms of buffer
        // position so there shouldn't be an off-by-one issue.
        newRow -= 1;
        const cursors = cursorsByFilePatch.get(filePatch);
        if (!cursors) {
          cursorsByFilePatch.set(filePatch, [[newRow, newColumn]]);
        } else {
          cursors.push([newRow, newColumn]);
        }
      }
    }
    const filePatchesWithCursors = new Set(cursorsByFilePatch.keys());
    if (selectedFilePatch && !filePatchesWithCursors.has(selectedFilePatch)) {
      const [firstHunk] = selectedFilePatch.getHunks();
      const cursorRow = firstHunk ? firstHunk.getNewStartRow() - 1 : 0;
      return props.openFile?.(selectedFilePatch, [[cursorRow, 0]], true);
    } else {
      const pending = cursorsByFilePatch.size === 1;
      return Promise.all(Array.from(cursorsByFilePatch, value => {
        const [filePatch, cursors] = value;
        return props.openFile?.(filePatch, cursors, pending);
      }));
    }
  };
  const getSelectedRows = () => {
    let editor = refEditor();
    if (!editor) return new Set();
    let selections = editor.getSelections().map(s => s.getBufferRange()).reduce((acc, range) => {
      for (let row of range.getRows()) {
        if (isChangeRow(row)) acc.push(row);
      }
      return acc;
    }, []);
    return new Set(selections);
  };
  const didAddSelection = () => didChangeSelectedRows();
  const didDestroySelection = () => didChangeSelectedRows();
  const didChangeSelectionRange = event => {
    if (!event || event.oldBufferRange.start.row !== event.newBufferRange.start.row || event.oldBufferRange.end.row !== event.newBufferRange.end.row) {
      return didChangeSelectedRows();
    }
  };
  const didChangeSelectedRows = () => {
    let editor = refEditor();
    if (suppressChanges) return;
    let nextCursorRows = editor?.getCursorBufferPositions().map(p => p.row) ?? [];
    let hasMultipleFileSelections = props.multiFilePatch.spansMultipleFiles(nextCursorRows);
    props.selectedRowsChanged(getSelectedRows(), nextSelectionMode || 'line', hasMultipleFileSelections);
  };
  const oldLineNumberLabel = ({
    bufferRow,
    softWrapped
  }) => {
    const hunk = props.multiFilePatch.getHunkAt(bufferRow);
    if (hunk === undefined) {
      return pad('');
    }
    const oldRow = hunk.getOldRowAt(bufferRow);
    if (softWrapped) {
      return pad(oldRow === null ? '' : '•');
    }
    return pad(oldRow);
  };
  const newLineNumberLabel = ({
    bufferRow,
    softWrapped
  }) => {
    const hunk = props.multiFilePatch.getHunkAt(bufferRow);
    if (hunk === undefined) {
      return pad('');
    }
    const newRow = hunk.getNewRowAt(bufferRow);
    if (softWrapped) {
      return pad(newRow === null ? '' : '•');
    }
    return pad(newRow);
  };
  // Return a `Set` of the hunks that include at least one editor selection.
  // The selection need not contain an actual change row.
  const getSelectedHunks = () => withSelectedHunks(each => each);
  const withSelectedHunks = callback => {
    let editor = refEditor();
    if (!editor) return [];
    let seen = new Set();
    return editor.getSelectedBufferRanges().reduce((acc, range) => {
      for (let row of range.getRows()) {
        let hunk = props.multiFilePatch.getHunkAt(row);
        if (!hunk || seen.has(hunk)) continue;
        seen.add(hunk);
        acc.push(callback(hunk));
      }
      return acc;
    }, []);
  };
  const getSelectedFilePatches = () => {
    let editor = refEditor();
    if (!editor) return new Set();
    let patches = new Set();
    for (let range of editor.getSelectedBufferRanges()) {
      for (let row of range.getRows()) {
        let patch = props.multiFilePatch.getFilePatchAt(row);
        if (!patch) continue;
        patches.add(patch);
      }
    }
    return patches;
  };
  const getHunkBefore = hunk => {
    let prevRow = hunk.getRange().start.row - 1;
    return props.multiFilePatch.getHunkAt(prevRow);
  };
  const getHunkAfter = hunk => {
    let nextRow = hunk.getRange().start.row + 1;
    return props.multiFilePatch.getHunkAt(nextRow);
  };
  const isChangeRow = bufferRow => {
    const changeLayers = [props.multiFilePatch.getAdditionLayer(), props.multiFilePatch.getDeletionLayer()];
    return changeLayers.some(layer => layer.findMarkers({
      intersectsRow: bufferRow
    }).length > 0);
  };
  const withSelectionMode = callbacks => {
    let callback = callbacks[props.selectionMode];
    if (!callback) {
      throw new Error(`Unknown selection mode: ${props.selectionMode}`);
    }
    return callback();
  };
  const pad = num => {
    const maxDigits = props.multiFilePatch.getMaxLineNumberWidth();
    if (num === null) {
      return NBSP_CHARACTER.repeat(maxDigits);
    } else {
      return NBSP_CHARACTER.repeat(maxDigits - num.toString().length) + num.toString();
    }
  };
  const scrollToFile = ({
    changedFilePath,
    changedFilePosition
  }) => {
    let editor = refEditor();
    if (!editor) return;
    let row = props.multiFilePatch.getBufferRowForDiffPosition(changedFilePath, changedFilePosition);
    if (row === null) return null;
    editor.scrollToBufferPosition({
      row,
      column: 0
    }, {
      center: true
    });
    editor.setCursorBufferPosition({
      row,
      column: 0
    });
  };
  // const measurePerformance = (action) => {
  //   // if (
  //   //   action !== 'update' && action !== 'mount'
  //   //   && performance.getEntriesByName(`MultiFilePatchView-${action}-start`).length === 0
  //   // ) return;
  //   //
  //   // performance.mark(`MultiFilePatchView-${action}-end`);
  //   // performance.measure(
  //   //   `MultiFilePatchView-${action}`,
  //   //   `MultiFilePatchView-${action}-start`,
  //   //   `MultiFilePatchView-${action}-end`
  //   // );
  //   // performance.clearMarks(`MultiFilePatchView-${action}-start`);
  //   // performance.clearMarks(`MultiFilePatchView-${action}-end`);
  //   // performance.clearMeasures(`MultiFilePatchView-${action}`);
  // };
  return (() => {
    var _el$ = _tmpl$2(),
      _el$2 = _el$.firstChild;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return isCommitOrIssueishDetailItem() && refRoot;
      },
      get children() {
        return solid.createComponent(lib_atom_commands.default, {
          get registry() {
            return props.commands;
          },
          target: refRoot,
          get children() {
            return [solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:select-next-hunk",
              callback: selectNextHunk
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:select-previous-hunk",
              callback: selectPreviousHunk
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:toggle-patch-selection-mode",
              callback: didToggleSelectionMode
            })];
          }
        });
      }
    }), _el$2);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return !isCommitOrIssueishDetailItem();
      },
      get children() {
        return solid.createComponent(lib_atom_commands.default, {
          get registry() {
            return props.commands;
          },
          target: refRoot,
          get children() {
            return [solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:select-next-hunk",
              callback: selectNextHunk
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:select-previous-hunk",
              callback: selectPreviousHunk
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "core:confirm",
              callback: didConfirm
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "core:undo",
              callback: undoLastDiscardFromCoreUndo
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:discard-selected-lines",
              callback: discardSelectionFromCommand
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:jump-to-file",
              callback: () => void didOpenFile()
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:surface",
              callback: () => void props.surface?.()
            }), solid.createComponent(lib_atom_commands.Command, {
              command: "github-solidjs:toggle-patch-selection-mode",
              callback: didToggleSelectionMode
            }), web.memo(() => stageModeCommand()), web.memo(() => stageSymlinkCommand()), web.memo(() => devModeCommands())];
          }
        });
      }
    }), _el$2);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return props.multiFilePatch.anyPresent();
      },
      get children() {
        return solid.createComponent(AtomTextEditor, {
          refModel: setRefEditor,
          get workspace() {
            return props.workspace;
          },
          get buffer() {
            return props.multiFilePatch.getBuffer();
          },
          lineNumberGutterVisible: false,
          autoWidth: false,
          autoHeight: false,
          readOnly: true,
          softWrapped: true,
          didAddSelection: didAddSelection,
          didChangeSelectionRange: didChangeSelectionRange,
          didDestroySelection: didDestroySelection,
          hideEmptiness: true,
          get children() {
            return [solid.createComponent(Gutter, {
              name: "old-line-numbers",
              priority: 1,
              "class": "old",
              type: "line-number",
              labelFn: oldLineNumberLabel,
              onMouseDown: didMouseDownOnLineNumber,
              onMouseMove: didMouseMoveOnLineNumber
            }), solid.createComponent(Gutter, {
              name: "new-line-numbers",
              priority: 2,
              "class": "new",
              type: "line-number",
              labelFn: newLineNumberLabel,
              onMouseDown: didMouseDownOnLineNumber,
              onMouseMove: didMouseMoveOnLineNumber
            }), solid.createComponent(Gutter, {
              name: "github-comment-icon",
              priority: 3,
              "class": "comment",
              type: "decorated"
            }), solid.createComponent(solid.Show, {
              get when() {
                return showDiffIconGutter();
              },
              get children() {
                return solid.createComponent(Gutter, {
                  name: "diff-icons",
                  priority: 4,
                  type: "line-number",
                  "class": "icons",
                  labelFn: blankLabel,
                  onMouseDown: didMouseDownOnLineNumber,
                  onMouseMove: didMouseMoveOnLineNumber
                });
              }
            }), solid.createComponent(solid.Show, {
              get when() {
                return web.memo(() => !!(props.itemType === 'IssueishDetailItem' && !props.reviewCommentsLoading))() && hasRequiredPropsForIssueishDetailItem();
              },
              get children() {
                return solid.createComponent(solid.For, {
                  get each() {
                    return props.reviewCommentThreads;
                  },
                  children: ({
                    comments,
                    thread
                  }) => {
                    let {
                      path,
                      position
                    } = comments[0];
                    if (props.multiFilePatch.getPatchForPath(path)) {
                      return null;
                    }
                    let row = props.multiFilePatch.getBufferRowForDiffPosition(path, position);
                    if (row === null) return null;
                    let isRowSelected = props.selectedRows.has(row);
                    return solid.createComponent(CommentGutterDecorationController, {
                      commentRow: row,
                      get threadId() {
                        return thread.id;
                      },
                      get workspace() {
                        return props.workspace;
                      },
                      get endpoint() {
                        return props.endpoint;
                      },
                      get owner() {
                        return props.owner;
                      },
                      get repo() {
                        return props.repo;
                      },
                      get number() {
                        return props.number;
                      },
                      get workdir() {
                        return props.workdirPath;
                      },
                      extraClasses: isRowSelected ? ['github-FilePatchView-line--selected'] : []
                    });
                  }
                });
              }
            }), solid.createComponent(solid.For, {
              get each() {
                return props.multiFilePatch.getFilePatches();
              },
              children: (filePatch, orderOffset) => {
                let rs = filePatch.getRenderStatus();
                let isCollapsed = !rs.isVisible();
                let isExpandable = rs.isExpandable();
                let isUnavailable = isCollapsed && !isExpandable;
                let isEmpty = filePatch.getMarker().getRange().isEmpty();
                let atEnd = filePatch.getStartRange().start.isEqual(props.multiFilePatch.getBuffer().getEndPosition());
                let position = isEmpty && atEnd ? 'after' : 'before';
                let symlinkRemovedClassNames = index.classnames('github-FilePatchView-metaDiff', 'github-FilePatchView-metaDiff--fullWidth', 'github-FilePatchView-metaDiff--removed');
                let symlinkAddedClassNames = index.classnames('github-FilePatchView-metaDiff', 'github-FilePatchView-metaDiff--fullWidth', 'github-FilePatchView-metaDiff--added');
                const toggleVerb = props.stagingStatus === 'unstaged' ? 'Stage' : 'Unstage';
                let selectedHunks = new Set(Array.from(props.selectedRows, row => props.multiFilePatch.getHunkAt(row)));
                const showDiff = () => props.multiFilePatch.expandFilePatch(filePatch);
                const oldSymlink = () => filePatch.getOldSymlink();
                const newSymlink = () => filePatch.getNewSymlink();
                return [solid.createComponent(Marker, {
                  invalidate: "never",
                  get bufferRange() {
                    return filePatch.getStartRange();
                  },
                  get children() {
                    return solid.createComponent(Decoration, {
                      type: "block",
                      position: position,
                      get order() {
                        return orderOffset();
                      },
                      "class": "github-FilePatchView-controlBlock",
                      get children() {
                        return [solid.createComponent(FilePatchHeaderView, {
                          get itemType() {
                            return props.itemType;
                          },
                          get relPath() {
                            return filePatch.getPath();
                          },
                          get newPath() {
                            return web.memo(() => filePatch.getStatus() === 'renamed')() ? filePatch.getNewPath() ?? undefined : undefined;
                          },
                          get stagingStatus() {
                            return props.stagingStatus;
                          },
                          get isPartiallyStaged() {
                            return props.isPartiallyStaged;
                          },
                          get hasUndoHistory() {
                            return props.hasUndoHistory;
                          },
                          get hasMultipleFileSelections() {
                            return props.hasMultipleFileSelections;
                          },
                          get tooltips() {
                            return props.tooltips;
                          },
                          undoLastDiscard: () => undoLastDiscardFromButton(filePatch),
                          diveIntoMirrorPatch: () => props.diveIntoMirrorPatch?.(filePatch),
                          openFile: event => {
                            event.stopImmediatePropagation();
                            didOpenFile(filePatch);
                          },
                          toggleFile: () => props.toggleFile?.(filePatch),
                          isCollapsed: isCollapsed,
                          triggerCollapse: () => props.multiFilePatch.collapseFilePatch(filePatch),
                          triggerExpand: () => props.multiFilePatch.expandFilePatch(filePatch)
                        }), solid.createComponent(solid.Show, {
                          get when() {
                            return filePatch.hasSymlink();
                          },
                          get children() {
                            return solid.createComponent(lib_views_filePatchMetaView, {
                              get title() {
                                return titleForFilePatchSymlinkView(filePatch);
                              },
                              get actionIcon() {
                                return props.stagingStatus === 'unstaged' ? 'icon-move-down' : 'icon-move-up';
                              },
                              get actionText() {
                                return props.stagingStatus === 'unstaged' ? 'Stage Symlink Change' : 'Unstage Symlink Change';
                              },
                              get itemType() {
                                return props.itemType;
                              },
                              action: () => props.toggleSymlinkChange?.(filePatch),
                              get children() {
                                return [solid.createComponent(solid.Show, {
                                  get when() {
                                    return web.memo(() => !!oldSymlink())() && newSymlink();
                                  },
                                  get children() {
                                    return ["Symlink changed", (() => {
                                      var _el$4 = _tmpl$3(),
                                        _el$5 = _el$4.firstChild,
                                        _el$6 = _el$5.nextSibling;
                                      web.className(_el$4, symlinkRemovedClassNames);
                                      web.insert(_el$6, oldSymlink);
                                      return _el$4;
                                    })(), (() => {
                                      var _el$7 = _tmpl$4(),
                                        _el$8 = _el$7.firstChild,
                                        _el$9 = _el$8.nextSibling;
                                      web.className(_el$7, symlinkAddedClassNames);
                                      web.insert(_el$9, newSymlink);
                                      return _el$7;
                                    })(), "."];
                                  }
                                }), solid.createComponent(solid.Show, {
                                  get when() {
                                    return web.memo(() => !!oldSymlink())() && !newSymlink();
                                  },
                                  get children() {
                                    return ["Symlink", (() => {
                                      var _el$0 = _tmpl$5(),
                                        _el$1 = _el$0.firstChild,
                                        _el$10 = _el$1.nextSibling;
                                      web.insert(_el$10, oldSymlink);
                                      return _el$0;
                                    })(), "deleted."];
                                  }
                                }), solid.createComponent(solid.Show, {
                                  get when() {
                                    return web.memo(() => !!!oldSymlink())() && newSymlink();
                                  },
                                  get children() {
                                    return ["Symlink", (() => {
                                      var _el$11 = _tmpl$6(),
                                        _el$12 = _el$11.firstChild,
                                        _el$13 = _el$12.nextSibling;
                                      web.insert(_el$13, newSymlink);
                                      return _el$11;
                                    })(), "created."];
                                  }
                                })];
                              }
                            });
                          }
                        }), solid.createComponent(solid.Show, {
                          get when() {
                            return filePatch.didChangeExecutableMode();
                          },
                          get children() {
                            return solid.createComponent(lib_views_filePatchMetaView, {
                              title: "Mode change",
                              get actionIcon() {
                                return props.stagingStatus === 'unstaged' ? 'icom-move-down' : 'icon-move-up';
                              },
                              get actionText() {
                                return props.stagingStatus === 'unstaged' ? 'Stage Mode Change' : 'Unstage Mode Change';
                              },
                              get itemType() {
                                return props.itemType;
                              },
                              action: () => props.toggleModeChange?.(filePatch),
                              get children() {
                                return ["File changed mode", (() => {
                                  var _el$14 = _tmpl$7(),
                                    _el$15 = _el$14.firstChild,
                                    _el$18 = _el$15.nextSibling,
                                    _el$16 = _el$18.nextSibling,
                                    _el$17 = _el$16.nextSibling;
                                  web.insert(_el$14, () => executableText[filePatch.getOldMode()], _el$18);
                                  web.insert(_el$17, () => filePatch.getOldMode());
                                  return _el$14;
                                })(), (() => {
                                  var _el$19 = _tmpl$8(),
                                    _el$20 = _el$19.firstChild,
                                    _el$23 = _el$20.nextSibling,
                                    _el$21 = _el$23.nextSibling,
                                    _el$22 = _el$21.nextSibling;
                                  web.insert(_el$19, () => executableText[filePatch.getNewMode()], _el$23);
                                  web.insert(_el$22, () => filePatch.getNewMode());
                                  return _el$19;
                                })()];
                              }
                            });
                          }
                        })];
                      }
                    });
                  }
                }), solid.createComponent(solid.Show, {
                  when: isExpandable,
                  get children() {
                    return solid.createComponent(Marker, {
                      invalidate: "never",
                      get bufferRange() {
                        return filePatch.getStartRange();
                      },
                      get children() {
                        return solid.createComponent(Decoration, {
                          type: "block",
                          get order() {
                            return orderOffset() + 0.1;
                          },
                          position: position,
                          "class": "github-FilePatchView-controlBlock",
                          get children() {
                            var _el$24 = _tmpl$9(),
                              _el$25 = _el$24.firstChild,
                              _el$26 = _el$25.nextSibling,
                              _el$27 = _el$26.nextSibling;
                            _el$27.$$click = showDiff;
                            return _el$24;
                          }
                        });
                      }
                    });
                  }
                }), solid.createComponent(solid.Show, {
                  when: isUnavailable,
                  get children() {
                    return solid.createComponent(Marker, {
                      invalidate: "never",
                      get bufferRange() {
                        return filePatch.getStartRange();
                      },
                      get children() {
                        return solid.createComponent(Decoration, {
                          type: "block",
                          get order() {
                            return orderOffset() + 0.1;
                          },
                          position: position,
                          "class": "github-FilePatchView-controlBlock",
                          get children() {
                            return _tmpl$0();
                          }
                        });
                      }
                    });
                  }
                }), solid.createComponent(MarkerLayer, {
                  get children() {
                    return solid.createComponent(solid.For, {
                      get each() {
                        return filePatch.getHunks();
                      },
                      children: (hunk, index) => {
                        let containsSelection = props.selectionMode === 'line' && selectedHunks.has(hunk);
                        let isSelected = props.selectionMode === 'hunk' && selectedHunks.has(hunk);
                        let buttonSuffix = '';
                        if (containsSelection) {
                          buttonSuffix = pluralizeWord(props.selectedRows.size, 'Selected Line', 'Selected Lines');
                        } else {
                          // When there are zero selections, we want the
                          // button to say "Stage Hunk" rather than "Stage
                          // Hunks" — so we pretend zero and one are the
                          // same.
                          buttonSuffix = pluralizeWord(selectedHunks.size || 1, 'Hunk', 'Hunks');
                        }
                        let toggleSelectionLabel = `${toggleVerb} ${buttonSuffix}`;
                        let discardSelectionLabel = `Discard ${buttonSuffix}`;
                        let startPoint = hunk.getRange().start;
                        let startRange = new atom$1.Range(startPoint, startPoint);
                        return solid.createComponent(Marker, {
                          get ["data-key"]() {
                            return `hunkHeader-${index()}`;
                          },
                          bufferRange: startRange,
                          invalidate: "never",
                          get children() {
                            return solid.createComponent(Decoration, {
                              type: "block",
                              get order() {
                                return orderOffset() + 0.2;
                              },
                              "class": "github-FilePatchView-controlBlock github-FilePatchView-controlBlockHunk",
                              get children() {
                                return solid.createComponent(HunkHeaderView, {
                                  get refTarget() {
                                    return refEditor()?.getElement();
                                  },
                                  hunk: hunk,
                                  isSelected: isSelected,
                                  get stagingStatus() {
                                    return props.stagingStatus;
                                  },
                                  selectionMode: "line",
                                  toggleSelectionLabel: toggleSelectionLabel,
                                  discardSelectionLabel: discardSelectionLabel,
                                  get tooltips() {
                                    return props.tooltips;
                                  },
                                  get keymaps() {
                                    return props.keymaps;
                                  },
                                  toggleSelection: () => toggleHunkSelection(hunk, containsSelection),
                                  discardSelection: () => discardHunkSelection(hunk, containsSelection),
                                  mouseDown: didMouseDownOnHeader,
                                  get itemType() {
                                    return props.itemType;
                                  }
                                });
                              }
                            });
                          }
                        });
                      }
                    });
                  }
                })];
              }
            }), solid.createComponent(solid.Show, {
              get when() {
                return lineDecorationRanges().length > 0;
              },
              get children() {
                return solid.createComponent(MarkerLayer, {
                  handleLayer: setLineDecorationsLayer,
                  get children() {
                    return [solid.createComponent(solid.For, {
                      get each() {
                        return lineDecorationRanges();
                      },
                      children: range => solid.createComponent(Marker, {
                        bufferRange: range,
                        invalidate: "never"
                      })
                    }), solid.createComponent(MiscellaneousDecorations, {
                      "class": "github-FilePatchView-line--selected",
                      line: true,
                      gutter: true,
                      icon: true
                    })];
                  }
                });
              }
            }), solid.createComponent(DecorationsForLayer, {
              get layer() {
                return /** @type {import('atom').MarkerLayer} */props.multiFilePatch.getAdditionLayer();
              },
              "class": "github-FilePatchView-line--added",
              icon: true,
              line: true
            }), solid.createComponent(DecorationsForLayer, {
              get layer() {
                return props.multiFilePatch.getDeletionLayer();
              },
              "class": "github-FilePatchView-line--deleted",
              icon: true,
              line: true
            }), solid.createComponent(DecorationsForLayer, {
              get layer() {
                return props.multiFilePatch.getNoNewlineLayer();
              },
              "class": "github-FilePatchView-line--nonewline",
              icon: true,
              line: true
            })];
          }
        });
      }
    }), null);
    web.insert(_el$2, solid.createComponent(solid.Show, {
      get when() {
        return !props.multiFilePatch.anyPresent();
      },
      get children() {
        return [_tmpl$(), ";"];
      }
    }), null);
    solid.createRenderEffect(() => web.className(_el$, rootClassNames()));
    return _el$;
  })();
}
web.delegateEvents(["click"]);

function MultiFilePatchController(props) {
  const [selectionMode, setSelectionMode] = solid.createSignal('hunk');
  const [selectedRows, setSelectedRows] = solid.createSignal(new Set());
  const [hasMultipleFileSelections, setHasMultipleFileSelections] = solid.createSignal(false);
  let stagingOperationInProgress = false;
  let patchChangePromise = new Promise(r => r);
  const undoLastDiscard = filePatch => {
    return props.undoLastDiscard?.(filePatch.getPath(), props.repository);
  };
  const diveIntoMirrorPatch = filePatch => {
    const mirrorStatus = withStagingStatus({
      staged: 'unstaged',
      unstaged: 'staged'
    });
    const workingDirectory = props.repository.getWorkingDirectoryPath();
    const uri = ChangedFileItemObj.buildURI(filePatch.getPath() ?? '', workingDirectory ?? '', mirrorStatus);
    props.destroy?.();
    return props.workspace.open(uri);
  };
  const openFile = async (filePatch, positions, pending) => {
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) {
      throw new Error('No workdir for repository');
    }
    let filePath = filePatch.getPath();
    if (!filePath) {
      throw new Error('File has no path');
    }
    const absolutePath = path.join(workdir, filePath);
    const editor = await props.workspace.open(absolutePath, {
      pending
    });
    if (!isTextEditor(editor)) {
      throw new Error(`Could not open text editor for path: ${absolutePath}`);
    }
    if (positions.length > 0) {
      editor.setCursorBufferPosition(positions[0], {
        autoscroll: false
      });
      for (const position of positions.slice(1)) {
        editor.addCursorAtBufferPosition(position);
      }
      editor.scrollToBufferPosition(positions[positions.length - 1], {
        center: true
      });
    }
    return editor;
  };
  const toggleFile = filePatch => {
    return stagingOperation(() => {
      let filePath = filePatch.getPath();
      if (!filePath) throw new Error('Invalid file path');
      let paths = [filePath];
      const methodName = withStagingStatus({
        staged: 'unstageFiles',
        unstaged: 'stageFiles'
      });
      if (methodName === 'unstageFiles') {
        return props.repository.unstageFiles(paths);
      } else {
        return props.repository.stageFiles(paths);
      }
    });
  };
  const toggleRows = (rowSet, nextSelectionMode) => {
    let chosenRows = rowSet;
    if (chosenRows) {
      let nextMultipleFileSelections = props.multiFilePatch.spansMultipleFiles(chosenRows);
      selectedRowsChanged(chosenRows, nextSelectionMode, nextMultipleFileSelections);
    } else {
      chosenRows = selectedRows();
    }
    if (chosenRows.size === 0) return Promise.resolve();
    return stagingOperation(() => {
      let mfp = props.multiFilePatch;
      const patch = withStagingStatus({
        staged: () => mfp.getUnstagePatchForLines(chosenRows),
        unstaged: () => mfp.getStagePatchForLines(chosenRows)
      });
      return props.repository.applyPatchToIndex(patch);
    });
  };
  const toggleModeChange = filePatch => {
    let filePatchPath = filePatch.getPath();
    if (!filePatchPath) {
      throw new Error('File patch must have path');
    }
    return stagingOperation(() => {
      let targetMode = withStagingStatus({
        unstaged: filePatch.getNewMode(),
        staged: filePatch.getOldMode()
      });
      return props.repository.stageFileModeChange(filePatchPath, targetMode);
    });
  };
  const toggleSymlinkChange = filePatch => {
    return stagingOperation(() => {
      let relPath = filePatch.getPath();
      if (!relPath) {
        throw new Error('File patch must have path');
      }
      let repo = props.repository;
      return withStagingStatus({
        unstaged() {
          if (filePatch.hasTypechange() && filePatch.getStatus() === 'added') {
            return repo.stageFileSymlinkChange(relPath);
          }
          return repo.stageFiles([relPath]);
        },
        staged() {
          if (filePatch.hasTypechange() && filePatch.getStatus() === 'deleted') {
            return repo.stageFileSymlinkChange(relPath);
          }
          return repo.unstageFiles([relPath]);
        }
      });
    });
  };
  const discardRows = async (rowSet, nextSelectionMode) => {
    // (kuychaco) For now we only support discarding rows for
    // `MultiFilePatches` that contain a single file patch.
    //
    // The only way to access this method from the UI is to be in a
    // `ChangedFileItem`, which only has a single file patch. This check is
    // duplicated in `RootController#discardLines`. We also want it here to
    // prevent us from sending metrics unnecessarily.
    if (props.multiFilePatch.getFilePatches().length !== 1) {
      return Promise.resolve(null);
    }
    let chosenRows = rowSet;
    if (chosenRows) {
      const nextMultipleFileSelections = props.multiFilePatch.spansMultipleFiles(chosenRows);
      selectedRowsChanged(chosenRows, nextSelectionMode, nextMultipleFileSelections);
    } else {
      chosenRows = selectedRows();
    }
    return props.discardLines?.(props.multiFilePatch, chosenRows, props.repository);
  };
  const selectedRowsChanged = (rows, nextSelectionMode, nextMultipleFileSelections) => {
    if (equalSets(selectedRows(), rows) && selectionMode() === nextSelectionMode && hasMultipleFileSelections() === nextMultipleFileSelections) {
      return;
    }
    setSelectedRows(rows);
    setSelectionMode(nextSelectionMode);
    setHasMultipleFileSelections(nextMultipleFileSelections);
  };
  const withStagingStatus = callbacks => {
    if (!props.stagingStatus) {
      throw new Error('No staging status present');
    }
    let callback = callbacks[props.stagingStatus];
    if (!callback) {
      throw new Error(`Unknown staging status: ${props.stagingStatus}`);
    }
    return isStagingStatusCallback(callback) ? callback() : callback;
  };
  const stagingOperation = fn => {
    if (stagingOperationInProgress) return null;
    stagingOperationInProgress = true;
    props.multiFilePatch.toString();
    let operationPromise = fn();
    operationPromise.then(() => patchChangePromise).then(() => {
      stagingOperationInProgress = false;
    });
    return operationPromise;
  };
  return solid.createComponent(MultiFilePatchView, solid.mergeProps(props, {
    get selectedRows() {
      return selectedRows();
    },
    get selectionMode() {
      return selectionMode();
    },
    get hasMultipleFileSelections() {
      return hasMultipleFileSelections();
    },
    selectedRowsChanged: selectedRowsChanged,
    diveIntoMirrorPatch: diveIntoMirrorPatch,
    openFile: openFile,
    toggleFile: toggleFile,
    toggleRows: toggleRows,
    toggleModeChange: toggleModeChange,
    toggleSymlinkChange: toggleSymlinkChange,
    undoLastDiscard: undoLastDiscard,
    discardRows: discardRows,
    get switchToIssueish() {
      return props.switchToIssueish;
    }
  }));
}

function ChangedFileController(props) {
  console.log('[ChangedFileController] props:', props);
  const surface = () => {
    props.surfaceFileAtPath(props.relPath, props.stagingStatus);
  };
  return (// Wait until the patch exists so that we don't have to pass the optional
    // nature of `multiFilePatch` any further down the line.
    solid.createComponent(solid.Show, {
      get when() {
        return props.multiFilePatch;
      },
      get children() {
        return solid.createComponent(MultiFilePatchController, solid.mergeProps({
          surface: surface
        }, props));
      }
    })
  );
}

function ChangedFileContainer(props) {
  const [renderStatusOverride, setRenderStatusOverride] = solid.createSignal(null);
  const [data, setData] = solid.createSignal(null);
  let sub = new eventKit.eventKitExports.CompositeDisposable();
  const patchBuffer = new lib_models_patch_patchBuffer();
  console.log('[ChangedFileContainer] props:', props);
  solid.createEffect(solid.on(
  // When the data changes…
  () => data(), (current, prev) => {
    // …keep this component's `renderStatusOverride` synchronized with the
    // `FilePatch` we're rendering.
    if (current?.multiFilePatch !== prev?.multiFilePatch) {
      sub?.dispose();
      if (current?.multiFilePatch) {
        let disposables = current.multiFilePatch.getFilePatches().map(fp => {
          return fp.onDidChangeRenderStatus(() => setRenderStatusOverride(fp.getRenderStatus()));
        });
        sub = new eventKit.eventKitExports.CompositeDisposable(...disposables);
      }
    }
  }));
  const emitter = new eventKit.eventKitExports.Emitter();
  solid.onCleanup(() => emitter.dispose());
  const fetchData = async () => {
    console.log('[ChangedFileContainer] fetchData:', props.repository);
    let repo = props.repository;
    let staged = props.stagingStatus === 'staged';
    let builderOpts = {};
    let override = renderStatusOverride();
    if (override !== null) {
      builderOpts.renderStatusOverrides = {
        [props.relPath]: override
      };
    }
    if (props.largeDiffThreshold !== undefined) {
      builderOpts.largeDiffThreshold = props.largeDiffThreshold;
    }
    const before = () => emitter.emit('will-update-patch');
    const after = patch => emitter.emit('did-update-patch', patch);
    return await index$1.pProps({
      multiFilePatch: repo.getFilePatchForPath(props.relPath, {
        staged,
        patchBuffer: patchBuffer,
        builder: builderOpts,
        before,
        after
      }),
      isPartiallyStaged: repo.isPartiallyStaged(props.relPath),
      hasUndoHistory: repo.hasDiscardHistory(props.relPath)
    });
  };
  const didUpdate = () => {
    let newData = observer.getActiveModelData();
    console.log('[ChangedFileContainer] didUpdate:', newData);
    setData(newData);
  };
  // Update the `ModelObserver` when the model changes.
  const observer = new lib_models_modelObserver({
    fetchData,
    didUpdate
  });
  observer.setActiveModel(props.repository);
  solid.createEffect(() => {
    console.log('setActiveModel:', props.repository);
    observer.setActiveModel(props.repository);
  });
  const onWillUpdatePatch = cb => {
    return emitter.on('will-update-patch', cb);
  };
  const onDidUpdatePatch = cb => {
    return emitter.on('did-update-patch', cb);
  };
  return solid.createComponent(solid.Switch, {
    get fallback() {
      return solid.createComponent(lib_views_loadingView, {});
    },
    get children() {
      return solid.createComponent(solid.Match, {
        get when() {
          return !!data();
        },
        get children() {
          return solid.createComponent(ChangedFileController, solid.mergeProps({
            onWillUpdatePatch: onWillUpdatePatch,
            onDidUpdatePatch: onDidUpdatePatch
          }, data, props));
        }
      });
    }
  });
}

function ChangedFileItemView(props) {
  const paneItemContextValue = solid.useContext(lib_atom_paneItem.PaneItemContext);
  if (paneItemContextValue === undefined) {
    throw new Error('Must have PaneItem component as ancestor');
  }
  const subs = new atom$1.CompositeDisposable();
  const {
    openItem,
    item: _item,
    params
  } = paneItemContextValue;
  let [item, setItem] = solid.createSignal(_item);
  subs.add(openItem.onDidChangePaneItem(newItem => {
    setItem(newItem);
  }));
  solid.createEffect(() => {
    let paneItem = item();
    if (!paneItem) return;
    paneItem.setTitle(getTitle());
    paneItem.buildURI = buildURI;
  });
  const relPath = () => path__namespace.join(...params.relPath);
  const buildURI = () => {
    return ChangedFileItemObj.buildURI(params.relPath, params.workingDirectory, params.stagingStatus);
  };
  const getTitle = () => {
    let adjective = params.stagingStatus === 'staged' ? 'Staged' : 'Unstaged';
    return `${adjective} Changes: ${relPath()}`;
  };
  // @ts-ignore
  // item.setSerializer(() => {
  //   return {
  //     deserializer: 'github-solidjs:FilePatchControlView',
  //     uri: buildURI()
  //   }
  // });
  const repository = () => {
    let context = props.workdirContextPool.getContext(params.workingDirectory);
    return context.getRepository();
  };
  const destroy = () => {
    item()?.destroy();
  };
  const [embeddedEditor, setEmbeddedEditor] = solid.createSignal(null);
  const refEditor = editor => {
    setEmbeddedEditor(editor);
    item()?.didEmbedTextEditor(editor);
  };
  solid.createEffect(solid.on(item, current => {
    if (embeddedEditor()) {
      current?.didEmbedTextEditor(embeddedEditor());
    }
  }));
  return solid.createComponent(ChangedFileContainer, solid.mergeProps({
    itemType: 'ChangedFileItem',
    get repository() {
      return repository();
    },
    destroy: destroy,
    refEditor: refEditor,
    get relPath() {
      return relPath();
    },
    get workingDirectory() {
      return params.workingDirectory;
    },
    get stagingStatus() {
      return toStagingStatus(params.stagingStatus);
    }
  }, props));
}
const ChangedFileItemObj = {
  is(item) {
    // TODO: How do we detect whether an arbitrary pane item matches this? We
    // should consider extending a base class instead of building a static
    // object here.
    if (typeof item !== 'object' || item == null) return false;
    return 'isChangedFileItem' in item && item.isChangedFileItem;
  },
  URI_PATTERN: 'atomx-github-solidjs://file-patch/{relPath...}?workdir={workingDirectory}&stagingStatus={stagingStatus}',
  buildURI(relPath, workingDirectory, stagingStatus) {
    return 'atomx-github-solidjs://file-patch/' + encodeURIComponent(relPath) + `?workdir=${encodeURIComponent(workingDirectory)}` + `&stagingStatus=${encodeURIComponent(stagingStatus)}`;
  },
  OVERRIDES: item => {
    return {
      isChangedFileItem: true,
      isFilePatchItem() {
        return true;
      },
      embeddedEditor: null,
      isDestroyed: false,
      hasTerminatedPendingState: false,
      terminatePendingState() {
        if (!this.hasTerminatedPendingState) {
          this.hasTerminatedPendingState = true;
        }
      },
      onDidTerminatePendingState(callback) {
        return item.emitter.on('did-terminate-pending-state', callback);
      },
      destroy() {
        if (item.destroyed) return;
        item.emitter.emit('did-destroy');
        item.destroyed = true;
      },
      onDidDestroy(callback) {
        return item.emitter.on('did-destroy', callback);
      },
      didEmbedTextEditor(textEditor) {
        console.log('[!!??!?] in didEmbedTextEditor:', textEditor);
        item.embeddedEditor = textEditor;
        item.emitter.emit('did-change-embedded-text-editor', textEditor);
      },
      observeEmbeddedTextEditor(callback) {
        if (item.embeddedEditor) {
          callback(item.embeddedEditor);
        }
        // @ts-ignore
        return this.emitter.on('did-change-embedded-text-editor', callback);
      },
      setSerializer(serializer) {
        item.serializer = serializer;
      },
      // TODO
      serialize() {
        return item.serializer?.();
      }
    };
  },
  View: ChangedFileItemView
};
function isStagingStatus(str) {
  return str === 'staged' || str === 'unstaged';
}
function assertIsStagingStatus(str) {
  if (!isStagingStatus(str)) {
    throw new Error(`Expected value of 'staged' or 'unstaged'; got '${str}'`);
  }
}
function toStagingStatus(str) {
  assertIsStagingStatus(str);
  return str;
}

const domPurify = createDOMPurify();
marked.setOptions({
  silent: true,
  sanitize: true,
  sanitizer: html => domPurify.sanitize(html)
});
let DUGITE_PATH;
const SHARED_MODULE_PATHS = new Map();
// STUB!
class RefHolder {
  constructor() {}
}
async function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}
function descriptorsFromProto(proto) {
  return Object.getOwnPropertyNames(proto).reduce((acc, name) => {
    Object.assign(acc, {
      [name]: Reflect.getOwnPropertyDescriptor(proto, name)
    });
    return acc;
  }, {});
}
function isRoot(dir) {
  return path__namespace.resolve(dir, '..') === dir;
}
function EMPTY_FUNCTION() {}
const LINE_ENDING_REGEX = /\r?\n/;
const CO_AUTHOR_REGEX = /^co-authored-by. (.+?) <(.+?)>$/i;
const PAGE_SIZE = 50;
const PAGINATION_WAIT_TIME_MS = 100;
const CHECK_SUITE_PAGE_SIZE = 10;
const CHECK_RUN_PAGE_SIZE = 20;
const NBSP_CHARACTER = '\u00a0';
const GHOST_USER = {
  login: 'ghost',
  avatarUrl: 'https://avatars1.githubusercontent.com/u/10137?v=4',
  url: 'https://github.com/ghost'
};
const classNameForStatus = {
  added: 'added',
  deleted: 'removed',
  modified: 'modified',
  typechange: 'modified',
  equivalent: 'ignored'
};
function isPresentInClassNameForStatus(status) {
  if (!(status in classNameForStatus)) {
    return false;
  }
  return true;
}
function getClassNameForStatus(status) {
  if (!isPresentInClassNameForStatus(status)) return '';
  return classNameForStatus[status];
}
const reactionTypeToEmoji = {
  THUMBS_UP: '👍',
  THUMBS_DOWN: '👎',
  LAUGH: '😆',
  HOORAY: '🎉',
  CONFUSED: '😕',
  HEART: '❤️',
  ROCKET: '🚀',
  EYES: '👀'
};
function autobind(self, ...methods) {
  for (const method of methods) {
    if (typeof self[method] !== 'function') {
      throw new Error(`Unable to autobind method ${method}`);
    }
    self[method] = self[method].bind(self);
  }
}
function getPackageRoot() {
  const {
    resourcePath
  } = atom.getLoadSettings();
  const currentFileWasRequiredFromSnapshot = !path__namespace.isAbsolute(__dirname);
  if (currentFileWasRequiredFromSnapshot) {
    return path__namespace.join(resourcePath, 'node_modules', 'github');
  } else {
    const packageRoot = path__namespace.resolve(__dirname, '..');
    if (path__namespace.extname(resourcePath) === '.asar') {
      if (packageRoot.indexOf(resourcePath) === 0) {
        return path__namespace.join(`${resourcePath}.unpacked`, 'node_modules', 'github');
      }
    }
    return packageRoot;
  }
}
function getAtomAppName() {
  /*
  // Old Atom logic (restore this if we make release channel specific binaries)
  const match = atom.getVersion().match(/-([A-Za-z]+)(\d+|-)/);
  if (match) {
    const channel = match[1];
    return `Pulsar ${channel.charAt(0).toUpperCase() + channel.slice(1)} Helper`;
  }
     return 'Pulsar Helper';
  */
  return `${atom?.branding?.name ?? 'Pulsar'} Helper`;
}
function getAtomHelperPath() {
  if (process.platform === 'darwin') {
    const appName = getAtomAppName();
    // @ts-ignore `resourcesPath` is Electron-specific
    return path__namespace.resolve(process.resourcesPath, '..', 'Frameworks', `${appName}.app`, 'Contents', 'MacOS', appName);
  } else {
    return process.execPath;
  }
}
function getDugitePath() {
  if (!DUGITE_PATH) {
    DUGITE_PATH = require.resolve('dugite');
    if (!path__namespace.isAbsolute(DUGITE_PATH)) {
      // Assume we're snapshotted
      const {
        resourcePath
      } = atom.getLoadSettings();
      if (path__namespace.extname(resourcePath) === '.asar') {
        DUGITE_PATH = path__namespace.join(`${resourcePath}.unpacked`, 'node_modules', 'dugite');
      } else {
        DUGITE_PATH = path__namespace.join(resourcePath, 'node_modules', 'dugite');
      }
    }
  }
  return DUGITE_PATH;
}
function getSharedModulePath(relPath) {
  let initialPath = path__namespace.resolve(__dirname);
  while (path__namespace.basename(initialPath) !== 'dist') {
    initialPath = path__namespace.resolve(initialPath, '..');
  }
  let modulePath = SHARED_MODULE_PATHS.get(relPath);
  if (!modulePath) {
    modulePath = require.resolve(path__namespace.join(__dirname, 'lib', 'shared', relPath));
    if (!path__namespace.isAbsolute(modulePath)) {
      // Assume we're snapshotted
      const {
        resourcePath
      } = atom.getLoadSettings();
      modulePath = path__namespace.join(resourcePath, modulePath);
    }
    SHARED_MODULE_PATHS.set(relPath, modulePath);
  }
  return modulePath;
}
function isBinary(data) {
  for (let i = 0; i < 50; i++) {
    const code = data.charCodeAt(i);
    // Char code 65533 is the "replacement character";
    // 8 and below are control characters.
    if (code === 65533 || code < 9) {
      return true;
    }
  }
  return false;
}
/**
 * Takes an array of targets and returns a proxy. The proxy intercepts
 * property accessor calls and returns the value of that property on the
 * first object in `targets` where the target implements that property.
 */
function firstImplementer(...targets) {
  let result = new Proxy({
    __implementations: targets
  }, {
    get(target, name) {
      // A special method that can be used to retrieve all the targets.
      if (name === 'getImplementers') {
        return () => targets;
      }
      if (Reflect.has(target, name)) {
        return Reflect.get(target, name);
      }
      const firstValidTarget = targets.find(t => Reflect.has(t, name));
      if (firstValidTarget) {
        return firstValidTarget[name];
      } else {
        return undefined;
      }
    },
    set(target, name, value) {
      const firstValidTarget = targets.find(t => Reflect.has(t, name));
      if (firstValidTarget) {
        return firstValidTarget[name] = value;
      } else {
        return Reflect.set(target, name, value);
      }
    },
    // Used by sinon
    has(_target, name) {
      if (name === 'getImplementers') {
        return true;
      }
      return targets.some(t => Reflect.has(t, name));
    },
    // Used by sinon
    getOwnPropertyDescriptor(target, name) {
      const firstValidTarget = targets.find(t => Reflect.getOwnPropertyDescriptor(t, name));
      const compositeOwnPropertyDescriptor = Reflect.getOwnPropertyDescriptor(target, name);
      if (firstValidTarget) {
        return Reflect.getOwnPropertyDescriptor(firstValidTarget, name);
      } else if (compositeOwnPropertyDescriptor) {
        return compositeOwnPropertyDescriptor;
      } else {
        return undefined;
      }
    },
    // Used by sinon
    getPrototypeOf(_target) {
      return targets.reduceRight((acc, t) => {
        return Object.create(acc, descriptorsFromProto(Object.getPrototypeOf(t)));
      }, Object.prototype);
    }
  });
  return result;
}
function isValidWorkdir(dir) {
  return dir !== os__namespace.homedir() && !isRoot(dir);
}
function getTempDir(options = {}) {
  temp.track();
  return new Promise((resolve, reject) => {
    temp.mkdir(options, (tempError, folder) => {
      if (tempError) {
        reject(tempError);
        return;
      }
      if (options.symlinkOk) {
        resolve(folder);
      } else {
        index$2.libExports.realpath(folder, (realError, rpath) => realError ? reject(realError) : resolve(rpath));
      }
    });
  });
}
async function fileExists(absoluteFilePath) {
  try {
    await index$2.libExports.access(absoluteFilePath);
    return true;
  } catch (e) {
    if (!isErrorWithCode(e)) throw e;
    if (e.code === 'ENOENT') {
      return false;
    }
    throw e;
  }
}
async function isFileExecutable(absoluteFilePath) {
  const stat = await index$2.libExports.stat(absoluteFilePath);
  return stat.mode & index$2.libExports.constants.S_IXUSR; // eslint-disable-line no-bitwise
}
async function isFileSymlink(absoluteFilePath) {
  const stat = await index$2.libExports.lstat(absoluteFilePath);
  return stat.isSymbolicLink();
}
function shortenSha(sha) {
  return sha.slice(0, 8);
}
/**
 * Apply any platform-specific munging to a path before presenting it as a
 * git environment variable or option.
 *
 * Convert a Windows-style "C:\foo\bar\baz" path to a "/c/foo/bar/baz" UNIX-y
 * path that the sh.exe used to execute git's credential helpers will
 * understand.
 */
function normalizeGitHelperPath(inPath) {
  if (process.platform === 'win32') {
    return inPath.replace(/\\/g, '/').replace(/^([^:]+):/, '/$1');
  } else {
    return inPath;
  }
}
/**
 * On Windows, git commands report paths with / delimiters. Convert them to
 * \-delimited paths so that Atom unifromly treats paths with native path
 * separators.
 */
function toNativePathSep(rawPath) {
  if (process.platform !== 'win32') {
    return rawPath;
  } else {
    return rawPath.split('/').join(path__namespace.sep);
  }
}
/**
 * Convert Windows paths back to /-delimited paths to be presented to git.
 */
function toGitPathSep(rawPath) {
  if (!rawPath) return '';
  if (process.platform !== 'win32') {
    return rawPath;
  } else {
    return rawPath.split(path__namespace.sep).join('/');
  }
}
function filePathEndsWith(filePath, ...segments) {
  return filePath.endsWith(path__namespace.join(...segments));
}
/**
 * Turns an array of things @kuychaco cannot eat
 * into a sentence containing things @kuychaco cannot eat
 *
 * ['toast'] => 'toast'
 * ['toast', 'eggs'] => 'toast and eggs'
 * ['toast', 'eggs', 'cheese'] => 'toast, eggs, and cheese'
 *
 * Oxford comma included because you're wrong, shut up.
 */
function toSentence(array) {
  const len = array.length;
  if (len === 1) {
    return `${array[0]}`;
  } else if (len === 2) {
    return `${array[0]} and ${array[1]}`;
  }
  return array.reduce((acc, item, idx) => {
    if (idx === 0) {
      return `${item}`;
    } else if (idx === len - 1) {
      return `${acc}, and ${item}`;
    } else {
      return `${acc}, ${item}`;
    }
  }, '');
}
function pushAtKey(map, key, value) {
  let existing = map.get(key);
  if (!existing) {
    existing = [];
    map.set(key, existing);
  }
  existing.push(value);
}
// Repository and workspace helpers
function getCommitMessagePath(repository) {
  let workdir = repository.getGitDirectoryPath();
  if (!workdir) throw new Error('No path for git repository');
  return path__namespace.join(workdir, 'ATOM_COMMIT_EDITMSG');
}
function getCommitMessageEditors(repository, workspace) {
  if (!repository.isPresent()) {
    return [];
  }
  return workspace.getTextEditors().filter(editor => editor.getPath() === getCommitMessagePath(repository));
}
function getFilePatchPaneItems({
  onlyStaged,
  empty
} = {}, workspace) {
  return workspace.getPaneItems().filter(item => {
    // TEMP
    const isFilePatchItem = ChangedFileItemObj.is(item);
    if (onlyStaged) {
      return isFilePatchItem && item.stagingStatus === 'staged';
    } else if (empty) {
      return isFilePatchItem ? item.isEmpty() : false;
    } else {
      return isFilePatchItem;
    }
  });
}
function destroyFilePatchPaneItems({
  onlyStaged = true
} = {}, workspace) {
  const itemsToDestroy = getFilePatchPaneItems({
    onlyStaged
  }, workspace);
  itemsToDestroy.forEach(item => item.destroy());
}
function destroyEmptyFilePatchPaneItems(workspace) {
  const itemsToDestroy = getFilePatchPaneItems({
    empty: true
  }, workspace);
  itemsToDestroy.forEach(item => item.destroy());
}
function extractCoAuthorsAndRawCommitMessage(commitMessage) {
  const messageLines = [];
  const coAuthors = [];
  for (const line of commitMessage.split(LINE_ENDING_REGEX)) {
    const match = line.match(CO_AUTHOR_REGEX);
    if (match) {
      // eslint-disable-next-line no-unused-vars
      const [_, name, email] = match;
      coAuthors.push(new lib_models_author.default(email, name));
    } else {
      messageLines.push(line);
    }
  }
  return {
    message: messageLines.join('\n'),
    coAuthors
  };
}
// Set functions
function equalSets(left, right) {
  if (left.size !== right.size) {
    return false;
  }
  for (const each of left) {
    if (!right.has(each)) {
      return false;
    }
  }
  return true;
}
function blankLabel() {
  return NBSP_CHARACTER;
}
// Markdown
function renderMarkdown(md) {
  return marked(md);
}
// Text
function pluralize(count, singular, plural) {
  let noun = count === 1 ? singular : plural;
  return `${count} ${noun}`;
}
function pluralizeWord(count, singular, plural) {
  return count === 1 ? singular : plural;
}
function titleize(str) {
  return `${str[0].toUpperCase()}${str.slice(1)}`;
}
function isErrorWithCode(item) {
  if (!(item instanceof Error)) return false;
  if (!('code' in item) || typeof item.code !== 'string' && typeof item.code !== 'number') return false;
  return true;
}
function isTextEditor(item) {
  return item instanceof atom$1.TextEditor;
}
function isRefSetter(ref) {
  return typeof ref === 'function' && ref.length === 1;
}
function assignRef(ref, value) {
  if (isRefSetter(ref)) {
    ref(value);
  } else {
    ref = value;
  }
}
function debounce(fn, waitMs) {
  let timeout;
  return (...args) => {
    return new Promise(resolve => {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        resolve(fn(...args));
      }, waitMs);
    });
  };
}

exports.AtomTextEditor = AtomTextEditor;
exports.CHECK_RUN_PAGE_SIZE = CHECK_RUN_PAGE_SIZE;
exports.CHECK_SUITE_PAGE_SIZE = CHECK_SUITE_PAGE_SIZE;
exports.CO_AUTHOR_REGEX = CO_AUTHOR_REGEX;
exports.ChangedFileContainer = ChangedFileContainer;
exports.ChangedFileController = ChangedFileController;
exports.ChangedFileItemObj = ChangedFileItemObj;
exports.CommentGutterDecorationController = CommentGutterDecorationController;
exports.DecorableContext = DecorableContext;
exports.Decoration = Decoration;
exports.EMPTY_FUNCTION = EMPTY_FUNCTION;
exports.FilePatchHeaderView = FilePatchHeaderView;
exports.GHOST_USER = GHOST_USER;
exports.Gutter = Gutter;
exports.HunkHeaderView = HunkHeaderView;
exports.LINE_ENDING_REGEX = LINE_ENDING_REGEX;
exports.Marker = Marker;
exports.MarkerContext = MarkerContext;
exports.MarkerLayer = MarkerLayer;
exports.MarkerLayerContext = MarkerLayerContext;
exports.MultiFilePatchController = MultiFilePatchController;
exports.MultiFilePatchView = MultiFilePatchView;
exports.NBSP_CHARACTER = NBSP_CHARACTER;
exports.PAGE_SIZE = PAGE_SIZE;
exports.PAGINATION_WAIT_TIME_MS = PAGINATION_WAIT_TIME_MS;
exports.RefHolder = RefHolder;
exports.TextEditorContext = TextEditorContext;
exports.Tooltip = Tooltip;
exports.assignRef = assignRef;
exports.autobind = autobind;
exports.blankLabel = blankLabel;
exports.classNameForStatus = classNameForStatus;
exports.debounce = debounce;
exports.destroyEmptyFilePatchPaneItems = destroyEmptyFilePatchPaneItems;
exports.destroyFilePatchPaneItems = destroyFilePatchPaneItems;
exports.equalSets = equalSets;
exports.extractCoAuthorsAndRawCommitMessage = extractCoAuthorsAndRawCommitMessage;
exports.fileExists = fileExists;
exports.filePathEndsWith = filePathEndsWith;
exports.firstImplementer = firstImplementer;
exports.getAtomAppName = getAtomAppName;
exports.getAtomHelperPath = getAtomHelperPath;
exports.getClassNameForStatus = getClassNameForStatus;
exports.getCommitMessageEditors = getCommitMessageEditors;
exports.getCommitMessagePath = getCommitMessagePath;
exports.getDugitePath = getDugitePath;
exports.getFilePatchPaneItems = getFilePatchPaneItems;
exports.getPackageRoot = getPackageRoot;
exports.getSharedModulePath = getSharedModulePath;
exports.getTempDir = getTempDir;
exports.isBinary = isBinary;
exports.isErrorWithCode = isErrorWithCode;
exports.isFileExecutable = isFileExecutable;
exports.isFileSymlink = isFileSymlink;
exports.isTextEditor = isTextEditor;
exports.isValidWorkdir = isValidWorkdir;
exports.normalizeGitHelperPath = normalizeGitHelperPath;
exports.pluralize = pluralize;
exports.pluralizeWord = pluralizeWord;
exports.pushAtKey = pushAtKey;
exports.reactionTypeToEmoji = reactionTypeToEmoji;
exports.renderMarkdown = renderMarkdown;
exports.requireMkdirp = requireMkdirp;
exports.shortenSha = shortenSha;
exports.temp = temp;
exports.titleize = titleize;
exports.toGitPathSep = toGitPathSep;
exports.toNativePathSep = toNativePathSep;
exports.toSentence = toSentence;
exports.wait = wait;
