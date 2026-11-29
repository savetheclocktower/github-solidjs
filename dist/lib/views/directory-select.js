'use strict';

var web = require('../../web.js');
var remote = require('@electron/remote');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_views_tabbable = require('./tabbable.js');
require('../atom/atom-text-editor.js');
require('atom');
require('../../helpers.js');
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
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../atom/commands.js');
require('../atom/ui/select.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-Dialog-row>`);
const {
  dialog
} = remote;
function DirectorySelect(rawProps) {
  const {
    getCurrentWindow
  } = lib_atomEnvironment.useAtom();
  const currentWindow = getCurrentWindow();
  const props = solid.mergeProps({
    disabled: false,
    showOpenDialog: (window, options) => dialog.showOpenDialog(window, options)
  }, rawProps);
  const chooseDirectory = async () => {
    let result = await props.showOpenDialog(currentWindow, {
      defaultPath: props.buffer.getText(),
      properties: ['openDirectory', 'createDirectory', 'promptToCreate']
    });
    let {
      filePaths
    } = result;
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
      get disabled() {
        return props.disabled;
      },
      onClick: chooseDirectory
    }), null);
    return _el$;
  })();
}

module.exports = DirectorySelect;
