'use strict';

var web = require('../../web.js');
var atom = require('atom');
var path = require('path');
var solid = require('../../solid.js');
var url = require('url');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_tabGroup = require('../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);
var url__namespace = /*#__PURE__*/_interopNamespaceDefault(url);

var _tmpl$ = /*#__PURE__*/web.template(`<label class=dialog>Clone from`),
  _tmpl$2 = /*#__PURE__*/web.template(`<label class=github-DialogLabel>To directory`);
function CloneDialog(props) {
  const {
    config
  } = lib_atomEnvironment.useAtom();
  let params = solid.untrack(() => props.request.getParams());
  let sourceUrlBuffer = new atom.TextBuffer({
    text: params.sourceURL
  });
  let destinationPathBuffer = new atom.TextBuffer({
    // `||`: an empty destination also means the project home.
    text: params.destPath || config.get('core.projectHome')
  });
  const sourceUrlText = lib_hooks_useModelValue.useModelValue(() => sourceUrlBuffer, b => b.getText(), (b, onChange) => b.onDidChange(onChange));
  const sourceUrlHasText = lib_hooks_useModelValue.useModelValue(() => sourceUrlBuffer, buffer => !buffer.isEmpty(), (buffer, cb) => buffer.onDidChange(cb));
  const destinationPathHasText = lib_hooks_useModelValue.useModelValue(() => destinationPathBuffer, buffer => !buffer.isEmpty(), (buffer, cb) => buffer.onDidChange(cb));
  const acceptEnabled = () => sourceUrlHasText() && destinationPathHasText();
  // What the dialog last filled in. While the destination still holds exactly
  // this, the user hasn't touched it, and we may replace it.
  let lastProposedPath = destinationPathBuffer.getText();
  solid.createEffect(solid.on(sourceUrlText, sourceUrl => {
    // Read the buffer directly: this should run when the URL changes, not
    // when the destination does.
    if (destinationPathBuffer.getText() !== lastProposedPath) return;
    const name = path__namespace.basename(url__namespace.parse(sourceUrl).pathname ?? '', '.git');
    if (!name) return;
    lastProposedPath = path__namespace.join(config.get('core.projectHome'), name);
    destinationPathBuffer.setText(lastProposedPath);
  }, {
    defer: true
  }));
  let tabGroup = new lib_tabGroup();
  const accept = async () => {
    let newSourceURL = sourceUrlBuffer.getText();
    let newDestinationPath = destinationPathBuffer.getText();
    if (newSourceURL === '' || newDestinationPath === '') {
      return;
    }
    return await props.request.accept(newSourceURL, newDestinationPath);
  };
  solid.onMount(() => tabGroup.autofocus());
  return solid.createComponent(lib_views_dialogView, {
    progressMessage: "cloning...",
    get acceptEnabled() {
      return acceptEnabled();
    },
    acceptClassName: "icon icon-repo-clone",
    acceptText: "Clone",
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
      return [(() => {
        var _el$ = _tmpl$();
          _el$.firstChild;
        web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
          autofocus: true,
          mini: true,
          tabGroup: tabGroup,
          "class": "github-Clone-sourceURL",
          get readOnly() {
            return props.inProgress;
          },
          buffer: sourceUrlBuffer
        }), null);
        return _el$;
      })(), (() => {
        var _el$3 = _tmpl$2();
          _el$3.firstChild;
        web.insert(_el$3, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
          tabGroup: tabGroup,
          "class": "github-Clone-destinationPath",
          mini: true,
          get readOnly() {
            return props.inProgress;
          },
          buffer: destinationPathBuffer
        }), null);
        return _el$3;
      })()];
    }
  });
}

module.exports = CloneDialog;
