'use strict';

var web = require('../../web.js');
require('../../solid.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-NoLocal github-Blank"><div class="github-Blank-LargeIcon icon icon-mark-github"></div><h1 class=github-Blank-banner>Welcome</h1><p class=github-Blank-context>How would you like to get started today?</p><p class=github-Blank-option><button class="github-Blank-actionBtn btn icon icon-repo-create">Create a new GitHub repository...</button></p><p class=github-Blank-option><button class="github-Blank-actionBtn btn icon icon-repo-clone">Clone an existing GitHub repository...`);
function GitHubBlankNoLocal(props) {
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$5.nextSibling,
      _el$8 = _el$7.firstChild;
    web.addEventListener(_el$6, "click", props.openCreateDialog, true);
    web.addEventListener(_el$8, "click", props.openCloneDialog, true);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = GitHubBlankNoLocal;
