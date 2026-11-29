'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

require('atom');
require('../../solid.js');
require('../../helpers.js');
require('./atom-text-editor.js');
var lib_atom_markerLayer = require('../../marker.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('./uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('./base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../web.js');



exports.DecorableContext = lib_atom_markerLayer.DecorableContext;
exports.MarkerContext = lib_atom_markerLayer.MarkerContext;
exports.default = lib_atom_markerLayer.Marker;
