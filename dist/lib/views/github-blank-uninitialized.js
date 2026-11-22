'use strict';

var web = require('../../web.js');
var lib_atom_octicon = require('../atom/octicon.js');
var solid = require('../../solid.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-Local-Uninit github-Blank"><main class=github-Blank-body><div class="github-Blank-LargeIcon icon icon-mark-github"></div><p class=github-Blank-context>This repository is not yet version controlled by git.</p><p class=github-Blank-option><button class="github-Blank-actionBtn btn icon icon-globe">Initialize and publish on GitHub...</button></p><p class=github-Blank-explanation>Create a new GitHub repository, then track the existing content within this directory as a git repository configured to push there.</p><p class="github-Blank-footer github-Blank-explanation">To initialize this directory as a git repository without publishing it to GitHub, visit the<button class=github-Blank-tabLink>Git tab.`);
function GitHubBlankUninitialized(props) {
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$5.nextSibling,
      _el$8 = _el$7.nextSibling,
      _el$9 = _el$8.firstChild,
      _el$0 = _el$9.nextSibling,
      _el$1 = _el$0.firstChild;
    web.addEventListener(_el$6, "click", props.openBoundPublishDialog, true);
    web.addEventListener(_el$0, "click", props.openGitTab, true);
    web.insert(_el$0, solid.createComponent(lib_atom_octicon, {
      icon: "git-commit"
    }), _el$1);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = GitHubBlankUninitialized;
