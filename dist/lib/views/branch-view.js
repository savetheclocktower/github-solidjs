'use strict';

var web = require('../../web-A_fTijwr.js');
var index = require('../../index-Br9Te2i6.js');
var solid = require('../../solid-z-Hc6QoT.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div><span class="icon icon-git-branch"></span><span class=branch-label>`);
function BranchView(rawProps) {
  const props = solid.mergeProps({
    refRoot: _root => {}
  }, rawProps);
  let classNames = () => index.classnames('github-branch', 'inline-block', {
    'github-branch-detached': props.currentBranch.isDetached()
  });
  let refRoot;
  solid.onMount(() => {
    if (refRoot && props.refRoot) {
      if (typeof props.refRoot === 'function') {
        props.refRoot(refRoot);
      } else {
        props.refRoot = refRoot;
      }
    }
  });
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling;
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    web.insert(_el$3, () => props.currentBranch.getName());
    solid.createRenderEffect(() => web.className(_el$, classNames()));
    return _el$;
  })();
}

module.exports = BranchView;
