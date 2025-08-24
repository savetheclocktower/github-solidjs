'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var path = require('path');
var lib_atom_octicon = require('../atom/octicon.js');
require('../../index-Br9Te2i6.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');

var _tmpl$ = /*#__PURE__*/web.template(`<header class=github-Project><button class=github-Project-avatarBtn><img class=github-Project-avatar></button><select class="github-Project-path input-select"></select><button class="github-Project-lock btn btn-small">`),
  _tmpl$2 = /*#__PURE__*/web.template(`<option>`);
function GitTabHeaderView(props) {
  let lockIcon = () => props.contextLocked ? 'lock' : 'unlock';
  let lockToggleTitle = () => props.contextLocked ? 'Change repository with the dropdown' : 'Follow the active pane item';
  let email = () => props.committer.getEmail();
  let avatarUrl = () => props.committer.getAvatarUrl();
  let name = () => props.committer.getFullName();
  solid.createEffect(() => {
    console.log('[GitTabHeaderView] workdirs:', Array.from(props.workdirs));
  });
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$2.nextSibling,
      _el$5 = _el$4.nextSibling;
    web.addEventListener(_el$2, "click", props.handleAvatarClick, true);
    web.addEventListener(_el$4, "change", props.handleWorkDirSelect);
    web.insert(_el$4, solid.createComponent(solid.For, {
      get each() {
        return Array.from(props.workdirs);
      },
      children: workdir => (() => {
        var _el$6 = _tmpl$2();
        web.insert(_el$6, () => path.basename(workdir));
        solid.createRenderEffect(() => _el$6.value = path.normalize(workdir));
        return _el$6;
      })()
    }));
    web.addEventListener(_el$5, "click", props.handleLockToggle, true);
    web.insert(_el$5, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return lockIcon();
      }
    }));
    solid.createRenderEffect(_p$ => {
      var _v$ = avatarUrl() || 'atom://github/img/avatar.svg',
        _v$2 = `${name()} ${email()}`,
        _v$3 = `${name()}'s avatar`,
        _v$4 = props.changingWorkDir,
        _v$5 = props.changingLock,
        _v$6 = lockToggleTitle();
      _v$ !== _p$.e && web.setAttribute(_el$3, "src", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$3, "title", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$3, "alt", _p$.a = _v$3);
      _v$4 !== _p$.o && (_el$4.disabled = _p$.o = _v$4);
      _v$5 !== _p$.i && (_el$5.disabled = _p$.i = _v$5);
      _v$6 !== _p$.n && web.setAttribute(_el$5, "title", _p$.n = _v$6);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined,
      i: undefined,
      n: undefined
    });
    solid.createRenderEffect(() => _el$4.value = props.workdir || '');
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = GitTabHeaderView;
