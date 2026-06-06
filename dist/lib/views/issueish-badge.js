'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
require('../../_commonjsHelpers.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span>`);
const TYPE_AND_STATE_TO_ICON = {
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
function IssueishBadge(props) {
  let icon = () => {
    let group = TYPE_AND_STATE_TO_ICON[props.type] ?? {};
    return group[props.state] ?? 'question';
  };
  let [_, otherProps] = solid.splitProps(props, ['type', 'class', 'state']);
  let classNames = () => index.classnames(props.class ?? '', 'github-IssueishBadge', props.state.toLowerCase());
  return (() => {
    var _el$ = _tmpl$();
    web.spread(_el$, solid.mergeProps({
      get ["class"]() {
        return classNames();
      }
    }, otherProps), false, true);
    web.insert(_el$, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return icon();
      }
    }), null);
    web.insert(_el$, () => props.state.toLowerCase(), null);
    return _el$;
  })();
}

module.exports = IssueishBadge;
