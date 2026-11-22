'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div><span class="icon icon-git-branch"></span><span class=branch-label>`);
function BranchView(props) {
  let classNames = () => index.classnames('github-branch', 'inline-block', {
    'github-branch-detached': props.currentBranch.isDetached()
  });
  let ref;
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling;
    var _ref$ = ref;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : ref = _el$;
    web.insert(_el$3, () => props.currentBranch.getName());
    solid.createRenderEffect(() => web.className(_el$, classNames()));
    return _el$;
  })();
}

module.exports = BranchView;
