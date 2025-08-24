'use strict';

var lib_models_patch_builder = require('./builder.js');
require('../../utils/console.js');
require('../../../tslib.es6.js');
require('./file.js');
require('./file-patch.js');
require('../../../event-kit.js');
require('../../../helpers.js');
require('atom');
require('../../../_commonjsHelpers.js');
require('../../../index2.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../../solid.js');
require('../../atom/pane-item.js');
require('../../../web.js');
require('../../atom/uri-pattern.js');
require('url');
require('../../items/stub-item.js');
require('../../../index3.js');
require('../../views/loading-view.js');
require('../author.js');
require('../../../index4.js');
require('../../atom/commands.js');
require('../../atom/button.js');
require('../../atom/octicon.js');
require('../../views/file-patch-meta-view.js');
require('../../atom/keystroke.js');
require('../model-observer.js');
require('./patch-buffer.js');
require('./patch.js');
require('./hunk.js');
require('./region.js');
require('./multi-file-patch.js');



exports.buildFilePatch = lib_models_patch_builder.buildFilePatch;
exports.buildMultiFilePatch = lib_models_patch_builder.buildMultiFilePatch;
