'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

require('../../web.js');
require('atom');
require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('./pane-item.js');
require('../items/stub-item.js');
require('./uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('./octicon.js');
require('../../index4.js');
require('./commands.js');
require('./button.js');
require('../views/file-patch-meta-view.js');
require('./keystroke.js');
require('../views/loading-view.js');



exports.TextEditorContext = lib_gitPromptServer.TextEditorContext;
exports.default = lib_gitPromptServer.AtomTextEditor;
