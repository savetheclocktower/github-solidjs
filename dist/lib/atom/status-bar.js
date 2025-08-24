'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_atom_atomTextEditor = require('../../helpers.js');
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
require('./pane-item.js');
require('../../event-kit.js');
require('./uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index3.js');
require('../views/loading-view.js');
require('../models/author.js');
require('../../index4.js');
require('./commands.js');
require('../models/patch/file.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('./button.js');
require('./octicon.js');
require('../views/file-patch-meta-view.js');
require('./keystroke.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');

function StatusBar(rawProps) {
  const props = solid.mergeProps({
    onConsumeStatusBar: lib_atom_atomTextEditor.EMPTY_FUNCTION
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
