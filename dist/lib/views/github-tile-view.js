'use strict';

var web = require('../../web.js');
var lib_atom_octicon = require('../atom/octicon.js');
var solid = require('../../solid.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button class="github-StatusBarTile inline-block">GitHub`);
/** The status bar button that toggles the GitHub tab. */
function GithubTileView(props) {
  console.log('[???] Aha!');
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild;
    _el$.$$click = () => props.didClick();
    web.insert(_el$, solid.createComponent(lib_atom_octicon, {
      icon: "mark-github"
    }), _el$2);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = GithubTileView;
