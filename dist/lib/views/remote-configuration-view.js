'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var lib_views_tabbable = require('./tabbable.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../atom/commands.js');
require('atom');
require('../../worker-manager.js');
require('electron');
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
require('../../index3.js');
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
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');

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
