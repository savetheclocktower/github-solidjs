'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-RemoteSelector><div class="github-GitHub-LargeIcon icon icon-mirror"></div><h1>Select a Remote</h1><div class=initialize-repo-description><span>This repository has multiple remotes hosted at GitHub.com. Select a remote to see pull requests associated with the <strong></strong> branch:</span></div><ul>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<li><button class="btn btn-primary"> (<!>/<!>)`);
/**
 * The GitHub tab's view for a repository with several GitHub remotes and none
 * chosen yet. Choosing one records it in `atomGithub.currentRemote`.
 */
function RemoteSelectorView(props) {
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.firstChild,
      _el$6 = _el$5.firstChild,
      _el$8 = _el$6.nextSibling,
      _el$9 = _el$4.nextSibling;
    web.insert(_el$8, () => props.currentBranch.getName());
    web.insert(_el$9, solid.createComponent(solid.For, {
      get each() {
        return Array.from(props.remotes);
      },
      children: remote => (() => {
        var _el$0 = _tmpl$2(),
          _el$1 = _el$0.firstChild,
          _el$10 = _el$1.firstChild,
          _el$13 = _el$10.nextSibling,
          _el$11 = _el$13.nextSibling,
          _el$14 = _el$11.nextSibling;
          _el$14.nextSibling;
        _el$1.$$click = event => props.selectRemote(event, remote);
        web.insert(_el$1, () => remote.getName(), _el$10);
        web.insert(_el$1, () => remote.getOwner(), _el$13);
        web.insert(_el$1, () => remote.getRepo(), _el$14);
        return _el$0;
      })()
    }));
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = RemoteSelectorView;
