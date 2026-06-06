'use strict';

var web = require('../../web.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_atom_octicon = require('../atom/octicon.js');
var lib_utils_console = require('../../console.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

var _tmpl$ = /*#__PURE__*/web.template(`<header class=github-Project><img class=github-Project-avatar><select class="github-Project-path input-select"></select><button class="github-Project-lock btn btn-small">`),
  _tmpl$2 = /*#__PURE__*/web.template(`<option>`);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[GithubTabHeaderView]', {
  enabled: DEBUG
});
function GithubTabHeaderView(props) {
  let login = () => props.user.getLogin();
  let avatarUrl = () => props.user.getAvatarUrl();
  const lockIcon = () => props.contextLocked ? 'lock' : 'unlock';
  const lockToggleTitle = () => props.contextLocked ? 'Change repository with the dropdown' : 'Follow the active pane item';
  solid.createEffect(() => {
    CONSOLE.log('Workdirs?', props.workdirs);
  });
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling,
      _el$4 = _el$3.nextSibling;
    web.addEventListener(_el$3, "change", props.handleWorkDirChange);
    web.insert(_el$3, solid.createComponent(solid.For, {
      get each() {
        return Array.from(props.workdirs);
      },
      children: workdir => (() => {
        var _el$5 = _tmpl$2();
        web.insert(_el$5, () => path__namespace.basename(workdir));
        solid.createRenderEffect(() => _el$5.value = path__namespace.normalize(workdir));
        return _el$5;
      })()
    }));
    web.addEventListener(_el$4, "click", props.handleLockToggle, true);
    web.insert(_el$4, solid.createComponent(lib_atom_octicon, {
      get icon() {
        return lockIcon();
      }
    }));
    solid.createRenderEffect(_p$ => {
      var _v$ = avatarUrl() ?? 'atom://github/img/avatar.svg',
        _v$2 = `@${login()}`,
        _v$3 = `@${login()}’s avatar`,
        _v$4 = props.changingWorkDir,
        _v$5 = props.changingLock,
        _v$6 = lockToggleTitle();
      _v$ !== _p$.e && web.setAttribute(_el$2, "src", _p$.e = _v$);
      _v$2 !== _p$.t && web.setAttribute(_el$2, "title", _p$.t = _v$2);
      _v$3 !== _p$.a && web.setAttribute(_el$2, "alt", _p$.a = _v$3);
      _v$4 !== _p$.o && (_el$3.disabled = _p$.o = _v$4);
      _v$5 !== _p$.i && (_el$4.disabled = _p$.i = _v$5);
      _v$6 !== _p$.n && web.setAttribute(_el$4, "title", _p$.n = _v$6);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined,
      o: undefined,
      i: undefined,
      n: undefined
    });
    solid.createRenderEffect(() => _el$3.value = props.workdir || '');
    return _el$;
  })();
}
web.delegateEvents(["click"]);

module.exports = GithubTabHeaderView;
