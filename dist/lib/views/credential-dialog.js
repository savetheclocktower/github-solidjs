'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var tabGroup = require('../../tab-group-CL6j4xG9.js');
var lib_views_tabbable = require('./tabbable.js');
var lib_views_dialogView = require('./dialog-view.js');
require('../atom/commands.js');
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
require('../atom/panel.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class="github-DialogLabel github-DialogLabel--horizontal">Username:`),
  _tmpl$2 = /*#__PURE__*/web.template(`<label class="github-DialogLabel github-DialogLabel--horizontal">Password:`),
  _tmpl$3 = /*#__PURE__*/web.template(`<label class="github-DialogLabel github-DialogLabel--horizontal github-Credential-rememberLabel">Remember`);
function CredentialDialog(props) {
  const tabGroup$1 = new tabGroup.TabGroup();
  let [username, setUsername] = solid.createSignal('');
  let [password, setPassword] = solid.createSignal('');
  let [remember, setRemember] = solid.createSignal(false);
  let [showPassword, setShowPassword] = solid.createSignal(false);
  let canSignIn = () => {
    if (!props.request.getParams().includeUsername) return true;
    if (username().length > 0) return true;
    return false;
  };
  solid.onMount(() => tabGroup$1.autofocus());
  let accept = () => {
    if (!canSignIn()) return Promise.resolve();
    let params = props.request.getParams();
    let payload = {
      password: password()
    };
    if (params.includeUsername) {
      payload.username = username();
    }
    if (params.includeRemember) {
      payload.remember = remember();
    }
    return props.request.accept(payload);
  };
  let params = () => props.request.getParams();
  return solid.createComponent(lib_views_dialogView, {
    get prompt() {
      return params().prompt;
    },
    get acceptEnabled() {
      return canSignIn();
    },
    acceptText: "Sign in",
    accept: accept,
    get cancel() {
      return props.request.cancel;
    },
    tabGroup: tabGroup$1,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get children() {
      return [solid.createComponent(solid.Show, {
        get when() {
          return props.request.getParams().includeUsername;
        },
        get children() {
          var _el$ = _tmpl$();
            _el$.firstChild;
          web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableInput, {
            tabGroup: tabGroup$1,
            get commands() {
              return props.commands;
            },
            autofocus: true,
            type: "text",
            "class": "input-text native-key-bindings github-Credential-username",
            get value() {
              return username();
            },
            onChange: e => setUsername(e.target.value)
          }), null);
          return _el$;
        }
      }), (() => {
        var _el$3 = _tmpl$2();
          _el$3.firstChild;
        web.insert(_el$3, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: tabGroup$1,
          get commands() {
            return props.commands;
          },
          autofocus: true,
          get type() {
            return showPassword() ? 'text' : 'password';
          },
          "class": "input-text native-key-bindings github-Credential-password",
          get value() {
            return password();
          },
          onChange: e => setPassword(e.target.value)
        }), null);
        web.insert(_el$3, solid.createComponent(lib_views_tabbable.TabbableButton, {
          tabGroup: tabGroup$1,
          get commands() {
            return props.commands;
          },
          "class": "github-Dialog--insetButton github-Credential-visibility",
          onClick: () => setShowPassword(!showPassword()),
          get children() {
            return showPassword() ? 'Hide' : 'Show';
          }
        }), null);
        return _el$3;
      })(), solid.createComponent(solid.Show, {
        get when() {
          return props.request.getParams().includeRemember;
        },
        get children() {
          var _el$5 = _tmpl$3(),
            _el$6 = _el$5.firstChild;
          web.insert(_el$5, solid.createComponent(lib_views_tabbable.TabbableInput, {
            tabGroup: tabGroup$1,
            get commands() {
              return props.commands;
            },
            "class": "input-checkbox github-Credential-remember",
            type: "checkbox",
            get checked() {
              return remember();
            },
            onChange: () => setRemember(!remember())
          }), _el$6);
          return _el$5;
        }
      })];
    }
  });
}

module.exports = CredentialDialog;
