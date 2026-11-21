'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

require('../../web.js');
require('../../package-config.js');
require('@electron/remote');
require('../../index2.js');
require('../../event-kit.js');
require('../../index.js');
require('path');
require('../../solid.js');
require('../atom/commands.js');
require('../models/composite-list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../focusable-group.js');
require('../../helpers.js');
require('../items/changed-file-item.js');
var lib_views_stagingView = require('../../staging-view.js');
require('../../console.js');
require('./file-patch-list-item-view.js');
require('./merge-conflict-list-item-view.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('../models/list-selection.js');
require('os');
require('events');
require('../atom/uri-pattern.js');
require('url');
require('../../file-patch-pane-item.js');
require('../../base-pane-item.js');
require('../models/author.js');



exports.STAGING = lib_views_stagingView.STAGING;
exports.default = lib_views_stagingView.StagingView;
