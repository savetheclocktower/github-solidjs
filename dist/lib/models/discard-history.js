'use strict';

require('../../index.js');
var lib_models_discardHistory = require('../../discard-history.js');
require('os');
require('path');
require('../../helpers.js');
require('./discard-history-stores.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('./author.js');



module.exports = lib_models_discardHistory.DiscardHistory;
