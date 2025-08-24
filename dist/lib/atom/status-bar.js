'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
require('atom');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('./pane-item.js');
require('../../event-kit-C8-2dERA.js');
require('./uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('./commands.js');
require('./octicon.js');
require('./button.js');
require('../views/file-patch-meta-view.js');
require('./keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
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
