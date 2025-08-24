'use strict';

var web = require('../../web-A_fTijwr.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
var solid = require('../../solid-z-Hc6QoT.js');
require('atom');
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
require('../atom/commands.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-GitIdentity><h1 class=github-GitIdentity-title>Git Identity</h1><p class=github-GitIdentity-explanation>Please set the username and email address that you wish to use to author git commits. This will write to the<code>user.name</code> and <code>user.email</code> values in your git configuration at the chosen scope.</p><div class=github-GitIdentity-text></div><div class=github-GitIdentity-buttons><button class=btn>Cancel</button><button class="btn btn-primary"title="Configure git for this repository">Use for this repository</button><button class="btn btn-primary"title="Configure git globally for your operating system user account">Use for all repositories`);
function GitIdentityView(props) {
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.nextSibling,
      _el$8 = _el$7.nextSibling;
    web.insert(_el$4, solid.createComponent(lib_atom_atomTextEditor.AtomTextEditor, {
      mini: true,
      placeholderText: "name",
      get buffer() {
        return props.usernameBuffer;
      }
    }), null);
    web.insert(_el$4, solid.createComponent(lib_atom_atomTextEditor.AtomTextEditor, {
      mini: true,
      placeholderText: "email address",
      get buffer() {
        return props.emailBuffer;
      }
    }), null);
    web.addEventListener(_el$6, "click", props.close, true);
    web.addEventListener(_el$7, "click", props.setLocal, true);
    web.addEventListener(_el$8, "click", props.setGlobal, true);
    solid.createRenderEffect(() => _el$7.disabled = !props.canWriteLocal);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = GitIdentityView;
