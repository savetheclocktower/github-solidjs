'use strict';

var web = require('../../web.js');
var solid = require('../../solid.js');
var index = require('../../index4.js');
require('url');
require('electron');
require('../items/issueish-detail-item.js');
var lib_gitPromptServer = require('../../worker-manager.js');
require('../../_commonjsHelpers.js');
require('atom');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('../../index2.js');
require('./loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('./git-timings-view.js');
require('../atom/octicon.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../models/model-observer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div tabindex=-1>`);
function GithubDotcomMarkdown(rawProps) {
  let props = solid.mergeProps({
    class: ''
  }, rawProps);
  // const [lastMarkdown, setLastMarkdown] = createSignal(null);
  let html = solid.createMemo(() => {
    return lib_gitPromptServer.renderMarkdown(props.markdown);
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
