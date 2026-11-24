'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
require('atom');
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
require('../items/file-patch-pane-item.js');
require('./base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

function StatusBar(rawProps) {
  const props = solid.mergeProps({
    onConsumeStatusBar: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  const node = document.createElement('div');
  node.classList.add('github-status-bar');
  let tile;
  const consumeStatusBar = () => {
    if (tile) return;
    if (!props.statusBar) return;
    tile = props.statusBar.addRightTile({
      item: node,
      priority: -50
    });
    props.onConsumeStatusBar(props.statusBar);
  };
  solid.onCleanup(() => tile?.destroy());
  solid.onMount(() => consumeStatusBar());
  return solid.createComponent(web.Portal, {
    mount: node,
    get children() {
      return props.children;
    }
  });
}

module.exports = StatusBar;
