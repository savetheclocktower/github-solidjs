'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_helpers = require('../../helpers.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('atom');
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
require('../../file-patch-pane-item.js');
require('../../base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-IssueishTooltip><div class=issueish-avatar-and-title><img class=author-avatar><h3 class=issueish-title></h3></div><div class=issueish-badge-and-link><span></span><span class=issueish-link>/<!>#`);
const typeAndStateToIcon = {
  Issue: {
    OPEN: 'issue-opened',
    CLOSED: 'issue-closed'
  },
  PullRequest: {
    OPEN: 'git-pull-request',
    CLOSED: 'git-pull-request',
    MERGED: 'git-merge'
  }
};
function IssueishTooltipContainer(props) {
  let author = props.resource.author || lib_helpers.GHOST_USER;
  let {
    repository,
    state,
    number,
    title,
    __typename
  } = props.resource;
  let icons = typeAndStateToIcon[__typename];
  const icon = icons[state] ?? '';
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$2.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.nextSibling,
      _el$8 = _el$7.firstChild,
      _el$0 = _el$8.nextSibling;
      _el$0.nextSibling;
    web.insert(_el$4, title);
    web.insert(_el$6, solid.createComponent(lib_atom_octicon, {
      icon: icon
    }), null);
    web.insert(_el$6, () => state.toLowerCase(), null);
    web.insert(_el$7, () => repository.owner.login, _el$8);
    web.insert(_el$7, () => repository.name, _el$0);
    web.insert(_el$7, number, null);
    solid.createRenderEffect(_p$ => {
      var _v$ = author.avatarUrl,
        _v$2 = author.login,
        _v$3 = author.login,
        _v$4 = index.classnames('issueish-badge', 'badge', state.toLowerCase());
      _v$ !== _p$.e && web.setAttribute(_el$3, "src", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$3, "title", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$3, "alt", _p$.a = _v$3);
      _v$4 !== _p$.o && web.className(_el$6, _p$.o = _v$4);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined
    });
    return _el$;
  })();
}

module.exports = IssueishTooltipContainer;
