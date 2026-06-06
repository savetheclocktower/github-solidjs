'use strict';

var lib_views_reactionPickerView = require('../views/reaction-picker-view.js');
var solid = require('../../solid.js');
require('../../web.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../../worker-manager.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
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
require('../atom/octicon.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');

function ReactionPickerController(props) {
  const addReactionAndClose = async content => {
    await props.addReaction(content);
    props.tooltipHolder()?.dispose();
  };
  const removeReactionAndClose = async content => {
    await props.removeReaction(content);
    props.tooltipHolder()?.dispose();
  };
  return solid.createComponent(lib_views_reactionPickerView, solid.mergeProps({
    addReactionAndClose: addReactionAndClose,
    removeReactionAndClose: removeReactionAndClose
  }, props));
}

module.exports = ReactionPickerController;
