'use strict';

var solid = require('../../solid.js');
var lib_views_commitDetailView = require('../views/commit-detail-view.js');
require('../../web.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('../../index5.js');
require('../atom/commands.js');
require('atom');
require('../../worker-manager.js');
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
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');

function CommitDetailController(props) {
  const isCollapsible = () => props.commit.isBodyLong();
  const [open, setOpen] = solid.createSignal(!props.commit.isBodyLong());
  const toggleMessage = () => setOpen(!open);
  return solid.createComponent(lib_views_commitDetailView, solid.mergeProps({
    get messageCollapsible() {
      return isCollapsible();
    },
    get messageOpen() {
      return open();
    },
    toggleMessage: toggleMessage
  }, props));
}

module.exports = CommitDetailController;
