'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var eventKit = require('../../event-kit.js');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
var lib_utils_console = require('../../console.js');
require('../../_commonjsHelpers.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div><span></span><span class=github-FilePatchListView-path>`);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[FilePatchListItemView]', {
  enabled: DEBUG
});
function FilePatchListItemView(rawProps) {
  let props = solid.mergeProps({
    registerItemElement: lib_helpers.EMPTY_FUNCTION
  }, rawProps);
  // Don't destructure `local`; reading its properties lazily keeps them
  // reactive.
  let [local, others] = solid.splitProps(props, ['filePatch', 'selected', 'registerItemElement']);
  const [itemRef, setItemRef] = solid.createSignal(null);
  let sub;
  solid.createEffect(() => {
    let element = itemRef();
    if (!element) return;
    sub?.dispose();
    CONSOLE.log('Registering element', element, 'for item', local.filePatch);
    sub = new eventKit.eventKitExports.CompositeDisposable(local.registerItemElement(local.filePatch, element));
  });
  solid.onCleanup(() => sub?.dispose());
  const status = () => lib_helpers.getClassNameForStatus(local.filePatch.status);
  const rootClassNames = () => index.classnames('github-FilePatchListView-item', `is-${status()}`, {
    'is-selected': local.selected
  });
  const iconClassNames = () => index.classnames('github-FilePatchListView-icon', 'icon', `icon-diff-${status()}`, `status-${status()}`);
  return (() => {
    var _el$ = _tmpl$(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.nextSibling;
    web.use(setItemRef, _el$);
    web.spread(_el$, solid.mergeProps(others, {
      get ["class"]() {
        return rootClassNames();
      }
    }), false, true);
    web.insert(_el$3, () => local.filePatch.filePath);
    solid.createRenderEffect(() => web.className(_el$2, iconClassNames()));
    return _el$;
  })();
}

module.exports = FilePatchListItemView;
