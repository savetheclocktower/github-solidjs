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
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('./base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

function StatusBar(rawProps) {
  const props = solid.mergeProps({
    onConsumeStatusBar: lib_helpers.EMPTY_FUNCTION,
    position: 'right',
    priority: -50
  }, rawProps);
  const node = document.createElement('div');
  node.classList.add('github-status-bar');
  // The status bar service usually arrives after this component mounts
  // (Pulsar connects services after `activate`), so add the tile whenever a
  // status bar shows up. Changing the side or priority moves the tile.
  solid.createEffect(() => {
    const statusBar = props.statusBar;
    if (!statusBar) return;
    const options = {
      item: node,
      priority: props.priority
    };
    const tile = props.position === 'left' ? statusBar.addLeftTile(options) : statusBar.addRightTile(options);
    solid.untrack(() => props.onConsumeStatusBar(statusBar));
    solid.onCleanup(() => tile.destroy());
  });
  solid.createEffect(() => {
    // Read once: the cleanup runs after `class` has changed, so reading the
    // prop there would remove the new class instead of the old one.
    let className = props.class;
    if (!className) return;
    node.classList.add(className);
    solid.onCleanup(() => node.classList.remove(className));
  });
  return solid.createComponent(web.Portal, {
    mount: node,
    get children() {
      return props.children;
    }
  });
}

module.exports = StatusBar;
