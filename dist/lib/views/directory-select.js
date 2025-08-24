'use strict';

var web = require('../../web.js');
var index = require('../../index3.js');
var lib_views_tabbable = require('./tabbable.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('electron');
require('../atom/commands.js');
require('atom');
require('../../worker-manager.js');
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
require('./loading-view.js');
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
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-Dialog-row>`);
const {
  dialog
} = index.remote;
function DirectorySelect(rawProps) {
  const props = solid.mergeProps({
    disabled: false,
    showOpenDialog: (...args) => dialog.showOpenDialog(...args)
  }, rawProps);
  const chooseDirectory = async () => {
    let {
      filePaths
    } = await props.showOpenDialog(props.currentWindow, {
      defaultPath: props.buffer.getText(),
      properties: ['openDirectory', 'createDirectory', 'promptToCreate']
    });
    if (filePaths.length) {
      props.buffer.setText(filePaths[0]);
    }
  };
  return (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
      "class": "github-DirectorySelect-destinationPath",
      mini: true,
      get tabGroup() {
        return props.tabGroup;
      },
      get commands() {
        return props.commands;
      },
      get readOnly() {
        return props.disabled;
      },
      get buffer() {
        return props.buffer;
      }
    }), null);
    web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableButton, {
      "class": "btn icon icon-file-directory github-Dialog-rightBumper",
      get tabGroup() {
        return props.tabGroup;
      },
      get commands() {
        return props.commands;
      },
      get disabled() {
        return props.disabled;
      },
      onClick: chooseDirectory
    }), null);
    return _el$;
  })();
}

module.exports = DirectorySelect;
