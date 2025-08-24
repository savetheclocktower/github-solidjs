'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var index = require('../../index-Br9Te2i6.js');
require('url');
require('electron');
require('../items/issueish-detail-item.js');
var lib_atom_atomTextEditor = require('../../helpers-DimZuspN.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('atom');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../event-kit-C8-2dERA.js');
require('../atom/uri-pattern.js');
require('../items/stub-item.js');
require('../../index-Cpnpdtc7.js');
require('./loading-view.js');
require('../models/author.js');
require('../atom/commands.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('./observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('./commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div tabindex=-1>`);
function GithubDotcomMarkdown(rawProps) {
  let props = solid.mergeProps({
    class: ''
  }, rawProps);
  // const [lastMarkdown, setLastMarkdown] = createSignal(null);
  let html = solid.createMemo(() => {
    return lib_atom_atomTextEditor.renderMarkdown(props.markdown);
  });
  let rootClassNames = () => index.classnames('github-DotComMarkdownHtml', 'native-key-bindings', props.class);
  let refRoot;
  return (() => {
    var _el$ = _tmpl$();
    var _ref$ = refRoot;
    typeof _ref$ === "function" ? web.use(_ref$, _el$) : refRoot = _el$;
    solid.createRenderEffect(_p$ => {
      var _v$ = rootClassNames(),
        _v$2 = html();
      _v$ !== _p$.e && web.className(_el$, _p$.e = _v$);
      _v$2 !== _p$.t && (_el$.innerHTML = _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$;
  })();
}

exports.GithubDotcomMarkdown = GithubDotcomMarkdown;
