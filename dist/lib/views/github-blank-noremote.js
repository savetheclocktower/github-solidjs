'use strict';

var web = require('../../web.js');
require('../../solid.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class="github-Local-NoRemotes github-Blank"><div class="github-Blank-LargeIcon icon icon-mark-github"></div><p class=github-Blank-context>This repository has no remotes on GitHub.</p><p class="github-Blank-option github-Blank-option--explained"><button class="github-Blank-actionBtn btn icon icon-globe">Publish on GitHub...</button></p><p class=github-Blank-explanation>Create a new GitHub repository and configure this git repository to push there.`);
/** The GitHub tab's view for a git repository with no GitHub remote. */
function GitHubBlankNoRemote(props) {
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.firstChild;
    _el$5.$$click = event => props.openBoundPublishDialog(event);
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = GitHubBlankNoRemote;
