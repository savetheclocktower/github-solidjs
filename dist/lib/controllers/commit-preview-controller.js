'use strict';

var lib_atom_atomTextEditor = require('../../helpers.js');
var solid = require('../../solid.js');
require('atom');
require('../../_commonjsHelpers.js');
require('../../index2.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../web.js');
require('../../event-kit.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index3.js');
require('../views/loading-view.js');
require('../models/author.js');
require('../../index4.js');
require('../atom/commands.js');
require('../models/patch/file.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../atom/button.js');
require('../atom/octicon.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');

function CommitPreviewController(props) {
  return solid.createComponent(lib_atom_atomTextEditor.MultiFilePatchController, solid.mergeProps({
    get surface() {
      return props.surfaceToCommitPreviewButton;
    }
  }, props));
}

module.exports = CommitPreviewController;
