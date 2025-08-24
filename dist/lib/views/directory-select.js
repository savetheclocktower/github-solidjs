'use strict';

var web = require('../../web-A_fTijwr.js');
var index = require('../../index-CIp3_uWr.js');
var lib_views_tabbable = require('./tabbable.js');
var solid = require('../../solid-z-Hc6QoT.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('electron');
require('../atom/commands.js');
require('atom');
require('../../helpers-DimZuspN.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../event-kit-C8-2dERA.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('./loading-view.js');
require('../models/author.js');
require('../../index-Br9Te2i6.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('./observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('./commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');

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
