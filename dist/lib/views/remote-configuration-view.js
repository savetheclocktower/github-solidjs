'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var lib_views_tabbable = require('./tabbable.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../index6.js');
require('../atom/atom-text-editor.js');
require('atom');
require('../../helpers.js');
require('../../index.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../atom/commands.js');

var _tmpl$ = /*#__PURE__*/web.template(`<details class="github-RemoteConfiguration-details block"><main><div class="github-RemoteConfiguration-protocol block"><span class=github-RemoteConfiguration-protocolHeading>Protocol:</span><label>HTTPS</label><label>SSH</label></div><div class="github-RemoteConfiguration-sourceRemote block"><label class=input-label>Source remote name:`);
function RemoteConfigurationView(props) {
  const httpsClassNames = () => index.classnames('github-RemoteConfiguration-protocolOption', 'github-RemoteConfiguration-protocolOption--https', 'input-label');
  const sshClassNames = () => index.classnames('github-RemoteConfiguration-protocolOption', 'github-RemoteConfiguration-protocolOption--ssh', 'input-label');
  const handleProtocolChange = event => {
    if (!(event.target instanceof HTMLInputElement)) return;
    props.didChangeProtocol(event.target.value);
  };
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.firstChild,
      _el$5 = _el$4.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$5.nextSibling,
      _el$8 = _el$7.firstChild,
      _el$9 = _el$3.nextSibling,
      _el$0 = _el$9.firstChild;
      _el$0.firstChild;
    web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableSummary, {
      get tabGroup() {
        return props.tabGroup;
      },
      get commands() {
        return props.commands;
      },
      children: "Advanced"
    }), _el$2);
    web.insert(_el$5, solid.createComponent(lib_views_tabbable.TabbableInput, {
      get tabGroup() {
        return props.tabGroup;
      },
      get commands() {
        return props.commands;
      },
      "class": "input-radio",
      type: "radio",
      name: "protocol",
      value: "https",
      get checked() {
        return props.currentProtocol === 'https';
      },
      onChange: handleProtocolChange
    }), _el$6);
    web.insert(_el$7, solid.createComponent(lib_views_tabbable.TabbableInput, {
      get tabGroup() {
        return props.tabGroup;
      },
      get commands() {
        return props.commands;
      },
      "class": "input-radio",
      type: "radio",
      name: "protocol",
      value: "https",
      get checked() {
        return props.currentProtocol === 'ssh';
      },
      onChange: handleProtocolChange
    }), _el$8);
    web.insert(_el$0, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
      "class": "github-RemoteConfiguration-sourceRemoteName",
      get tabGroup() {
        return props.tabGroup;
      },
      get commands() {
        return props.commands;
      },
      mini: true,
      autoWidth: false,
      get buffer() {
        return props.sourceRemoteBuffer;
      }
    }), null);
    solid.createRenderEffect(_p$ => {
      var _v$ = httpsClassNames(),
        _v$2 = sshClassNames();
      _v$ !== _p$.e && web.className(_el$5, _p$.e = _v$);
      _v$2 !== _p$.t && web.className(_el$7, _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$;
  })();
}

module.exports = RemoteConfigurationView;
