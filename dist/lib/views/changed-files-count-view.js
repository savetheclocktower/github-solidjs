'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_octicon = require('../atom/octicon.js');
require('../../index-Br9Te2i6.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button type=button class="github-ChangedFilesCount inline-block">Git (<!>)`);
function ChangedFilesCountView(rawProps) {
  const props = solid.mergeProps({
    changedFilesCount: 0,
    mergeConflictsPresent: false,
    didClick: () => {}
  }, rawProps);
  const handleClick = () => props.didClick();
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$4 = _el$2.nextSibling;
      _el$4.nextSibling;
    _el$.$$click = handleClick;
    web.insert(_el$, solid.createComponent(lib_atom_octicon, {
      icon: "git-commit"
    }), _el$2);
    web.insert(_el$, () => props.changedFilesCount, _el$4);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return props.mergeConflictsPresent;
      },
      get children() {
        return solid.createComponent(lib_atom_octicon, {
          icon: "alert"
        });
      }
    }), null);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = ChangedFilesCountView;
