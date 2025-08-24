'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var eventKit = require('../../event-kit.js');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_utils_console = require('../utils/console.js');
require('../../_commonjsHelpers.js');
require('atom');
require('electron');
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
require('url');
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
require('../../tslib.es6.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div><span></span><span class=github-FilePatchListView-path>`);
const DEBUG = true;
const CONSOLE = new lib_utils_console('[FilePatchListItemView]', {
  enabled: DEBUG
});
function FilePatchListItemView(rawProps) {
  let props = solid.mergeProps({
    registerItemElement: lib_gitPromptServer.EMPTY_FUNCTION
  }, rawProps);
  let [{
    filePatch,
    selected
  }, others] = solid.splitProps(props, ['filePatch', 'selected', 'registerItemElement']);
  const [itemRef, setItemRef] = solid.createSignal(null);
  let sub;
  solid.createEffect(() => {
    if (!itemRef) return;
    sub?.dispose();
    CONSOLE.log('Registering element', itemRef(), 'for item', props.filePatch);
    sub = new eventKit.eventKitExports.CompositeDisposable(props.registerItemElement(props.filePatch, itemRef()));
  });
  solid.onCleanup(() => sub?.dispose());
  const status = () => lib_gitPromptServer.getClassNameForStatus(filePatch.status);
  let rootClassNames = index.classnames('github-FilePatchListView-item', `is-${status()}`, {
    'is-selected': selected
  });
  let iconClassNames = index.classnames('github-FilePatchListView-icon', 'icon', `icon-diff-${status()}`, `status-${status()}`);
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling;
    web.use(setItemRef, _el$);
    web.spread(_el$, solid.mergeProps(others, {
      "class": rootClassNames
    }), false, true);
    web.className(_el$2, iconClassNames);
    web.insert(_el$3, () => filePatch.filePath);
    return _el$;
  })();
}

module.exports = FilePatchListItemView;
