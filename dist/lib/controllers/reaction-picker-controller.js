'use strict';

var lib_views_reactionPickerView = require('../views/reaction-picker-view.js');
var solid = require('../../solid.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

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
