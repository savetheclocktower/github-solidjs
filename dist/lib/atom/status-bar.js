'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../_commonjsHelpers.js');
require('../../index.js');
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
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('./octicon.js');
require('../../index4.js');
require('./commands.js');
require('./button.js');
require('../views/file-patch-meta-view.js');
require('./keystroke.js');
require('../models/model-observer.js');

function StatusBar(rawProps) {
  const props = solid.mergeProps({
    onConsumeStatusBar: lib_gitPromptServer.EMPTY_FUNCTION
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
