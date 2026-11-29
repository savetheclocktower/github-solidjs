'use strict';

var web = require('../../web.js');
var atom = require('atom');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_tabGroup = require('../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
var solid = require('../../solid.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../atom/panel.js');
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
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class=github-DialogLabel>Initialize git repository in directory`);
function InitDialog(props) {
  const tabGroup = new lib_tabGroup();
  const destinationPathBuffer = new atom.TextBuffer({
    text: props.request.getParams().dirPath
  });
  const destinationValue = lib_hooks_useModelValue.useModelValue(() => destinationPathBuffer, buffer => buffer.getText(), (buffer, cb) => buffer.onDidChange(cb));
  let accept = () => {
    if (destinationValue().length === 0) {
      return Promise.resolve();
    }
    return props.request.accept(destinationValue());
  };
  let acceptEnabled = () => destinationValue().trim().length > 0;
  return solid.createComponent(lib_views_dialogView, {
    progressMessage: "Initializing\u2026",
    get acceptEnabled() {
      return acceptEnabled();
    },
    acceptClassName: "icon icon-repo-create",
    acceptText: "Init",
    accept: accept,
    get cancel() {
      return props.request.cancel;
    },
    tabGroup: tabGroup,
    get inProgress() {
      return props.inProgress ?? false;
    },
    get error() {
      return props.error;
    },
    get children() {
      var _el$ = _tmpl$();
        _el$.firstChild;
      web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
        tabGroup: tabGroup,
        autofocus: true,
        mini: true,
        preselect: true,
        get readOnly() {
          return props.inProgress;
        },
        buffer: destinationPathBuffer
      }), null);
      return _el$;
    }
  });
}

module.exports = InitDialog;
