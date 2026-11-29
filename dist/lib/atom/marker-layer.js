'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

require('../../solid.js');
require('./atom-text-editor.js');
var lib_atom_markerLayer = require('../../marker.js');
require('../../web.js');
require('atom');
require('../../helpers.js');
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



exports.MarkerLayerContext = lib_atom_markerLayer.MarkerLayerContext;
exports.default = lib_atom_markerLayer.MarkerLayer;
