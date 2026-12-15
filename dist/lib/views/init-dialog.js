'use strict';

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_hooks_useModelValue = require('../hooks/use-model-value.js');
var lib_objectFormat = require('../object-format.js');
var lib_tabGroup = require('../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('os');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../atom/commands.js');
require('../atom-environment.js');
require('../atom/panel.js');
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class=github-DialogLabel>Initialize git repository in directory`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class="github-Init-objectFormat block"><span class=github-Init-objectFormatHeading>Hash algorithm:`),
  _tmpl$3 = /*#__PURE__*/web.template(`<label class="github-Init-objectFormatOption input-label">`);
const OBJECT_FORMAT_LABELS = [['sha1', 'SHA-1'], ['sha256', 'SHA-256']];
function InitDialog(props) {
  const tabGroup = new lib_tabGroup();
  const params = solid.untrack(() => props.request.getParams());
  const destinationPathBuffer = new atom.TextBuffer({
    text: params.dirPath
  });
  // Preselect the hash algorithm a bare `git init` would use.
  const [objectFormat, setObjectFormat] = solid.createSignal(lib_objectFormat.isObjectFormat(params.defaultObjectFormat) ? params.defaultObjectFormat : 'sha1');
  const didChangeObjectFormat = event => {
    const value = event.target?.value;
    if (lib_objectFormat.isObjectFormat(value)) setObjectFormat(value);
  };
  const destinationValue = lib_hooks_useModelValue.useModelValue(() => destinationPathBuffer, buffer => buffer.getText(), (buffer, cb) => buffer.onDidChange(cb));
  let accept = () => {
    if (destinationValue().length === 0) {
      return Promise.resolve();
    }
    return props.request.accept(destinationValue(), objectFormat());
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
      return [(() => {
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
      })(), (() => {
        var _el$3 = _tmpl$2();
          _el$3.firstChild;
        web.insert(_el$3, solid.createComponent(solid.For, {
          each: OBJECT_FORMAT_LABELS,
          children: ([value, label]) => (() => {
            var _el$5 = _tmpl$3();
            web.insert(_el$5, solid.createComponent(lib_views_tabbable.TabbableInput, {
              tabGroup: tabGroup,
              "class": "input-radio",
              type: "radio",
              name: "objectFormat",
              value: value,
              get checked() {
                return objectFormat() === value;
              },
              get disabled() {
                return props.inProgress;
              },
              onChange: didChangeObjectFormat
            }), null);
            web.insert(_el$5, label, null);
            return _el$5;
          })()
        }), null);
        return _el$3;
      })()];
    }
  });
}

module.exports = InitDialog;
