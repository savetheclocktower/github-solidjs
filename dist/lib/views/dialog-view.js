'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_commands = require('../atom/commands.js');
var lib_atom_panel = require('../atom/panel.js');
var lib_views_tabbable = require('./tabbable.js');
require('atom');
require('../../helpers-DimZuspN.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<header class=github-DialogPrompt>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span class="inline-block loading loading-spinner-small">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<span class=github-DialogProgress-message>`),
  _tmpl$4 = /*#__PURE__*/web.template(`<ul class=error-messages><li>`),
  _tmpl$5 = /*#__PURE__*/web.template(`<div class=github-Dialog><main class=github-DialogForm></main><footer class=github-DialogFooter><div class=github-DialogInfo></div><div class=github-DialogButtons>`);
function DialogView(rawProps) {
  let props = solid.mergeProps({
    acceptEnabled: true,
    acceptText: 'Accept'
  }, rawProps);
  return solid.createComponent(lib_atom_panel, {
    get workspace() {
      return props.workspace;
    },
    location: "modal",
    get children() {
      var _el$ = _tmpl$5(),
        _el$3 = _el$.firstChild,
        _el$4 = _el$3.nextSibling,
        _el$5 = _el$4.firstChild,
        _el$0 = _el$5.nextSibling;
      web.insert(_el$, solid.createComponent(lib_atom_commands.default, {
        get registry() {
          return props.commands;
        },
        target: ".github-Dialog",
        get children() {
          return [solid.createComponent(lib_atom_commands.Command, {
            command: "core:confirm",
            callback: () => void props.accept()
          }), solid.createComponent(lib_atom_commands.Command, {
            command: "core:cancel",
            callback: () => void props.cancel()
          })];
        }
      }), _el$3);
      web.insert(_el$, solid.createComponent(solid.Show, {
        get when() {
          return props.prompt;
        },
        get children() {
          var _el$2 = _tmpl$();
          web.insert(_el$2, () => props.prompt);
          return _el$2;
        }
      }), _el$3);
      web.insert(_el$3, () => props.children);
      web.insert(_el$5, solid.createComponent(solid.Show, {
        get when() {
          return props.progressMessage && props.inProgress;
        },
        get children() {
          return [_tmpl$2(), (() => {
            var _el$7 = _tmpl$3();
            web.insert(_el$7, () => props.progressMessage);
            return _el$7;
          })()];
        }
      }), null);
      web.insert(_el$5, solid.createComponent(solid.Show, {
        get when() {
          return !!props.error;
        },
        get children() {
          var _el$8 = _tmpl$4(),
            _el$9 = _el$8.firstChild;
          web.insert(_el$9, () => props.error.userMessage ?? props.error.message);
          return _el$8;
        }
      }), null);
      web.insert(_el$0, solid.createComponent(lib_views_tabbable.TabbableButton, {
        get tabGroup() {
          return props.tabGroup;
        },
        get commands() {
          return props.commands;
        },
        "class": "btn github-Dialog-cancelButton",
        get onClick() {
          return props.cancel;
        },
        children: "Cancel"
      }), null);
      web.insert(_el$0, solid.createComponent(lib_views_tabbable.TabbableButton, {
        get tabGroup() {
          return props.tabGroup;
        },
        get commands() {
          return props.commands;
        },
        get ["class"]() {
          return `btn btn-primary github-Dialog-acceptButton ${props.acceptClassName ?? ''}`;
        },
        get children() {
          return props.acceptText;
        }
      }), null);
      return _el$;
    }
  });
}

module.exports = DialogView;
