'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
var lib_tabGroup = require('../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('atom');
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
require('../atom-environment.js');
require('../atom/panel.js');
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class="github-DialogLabel github-DialogLabel--horizontal">Username:`),
  _tmpl$2 = /*#__PURE__*/web.template(`<label class="github-DialogLabel github-DialogLabel--horizontal">Password:`),
  _tmpl$3 = /*#__PURE__*/web.template(`<label class="github-DialogLabel github-DialogLabel--horizontal github-Credential-rememberLabel">Remember`);
function CredentialDialog(props) {
  const tabGroup = new lib_tabGroup();
  let [username, setUsername] = solid.createSignal('');
  let [password, setPassword] = solid.createSignal('');
  let [remember, setRemember] = solid.createSignal(false);
  let [showPassword, setShowPassword] = solid.createSignal(false);
  let canSignIn = () => {
    if (!props.request.getParams().includeUsername) return true;
    if (username().length > 0) return true;
    return false;
  };
  solid.onMount(() => tabGroup.autofocus());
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
  const handleUsernameChange = event => {
    if (!lib_helpers.eventHasTargetValue(event)) return;
    setUsername(event.target.value);
  };
  const handlePasswordChange = event => {
    if (!lib_helpers.eventHasTargetValue(event)) return;
    setPassword(event.target.value);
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
    tabGroup: tabGroup,
    get inProgress() {
      return props.inProgress ?? false;
    },
    get error() {
      return props.error;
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
            tabGroup: tabGroup,
            autofocus: true,
            type: "text",
            "class": "input-text native-key-bindings github-Credential-username",
            get value() {
              return username();
            },
            onInput: handleUsernameChange
          }), null);
          return _el$;
        }
      }), (() => {
        var _el$3 = _tmpl$2();
          _el$3.firstChild;
        web.insert(_el$3, solid.createComponent(lib_views_tabbable.TabbableInput, {
          tabGroup: tabGroup,
          autofocus: true,
          get type() {
            return showPassword() ? 'text' : 'password';
          },
          "class": "input-text native-key-bindings github-Credential-password",
          get value() {
            return password();
          },
          onInput: handlePasswordChange
        }), null);
        web.insert(_el$3, solid.createComponent(lib_views_tabbable.TabbableButton, {
          tabGroup: tabGroup,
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
            tabGroup: tabGroup,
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
