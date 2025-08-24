'use strict';

var web = require('../../web-A_fTijwr.js');
var solid = require('../../solid-z-Hc6QoT.js');
var index = require('../../index-Br9Te2i6.js');
var eventKit = require('../../event-kit-C8-2dERA.js');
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
require('../atom/uri-pattern.js');
require('url');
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
require('../items/issueish-detail-item.js');
require('../models/patch/file.js');
require('../models/patch/patch-buffer.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div><span></span><span class=github-FilePatchListView-path>`);
function FilePatchListItemView(rawProps) {
  let props = solid.mergeProps({
    registerItemElement: lib_atom_atomTextEditor.EMPTY_FUNCTION
  }, rawProps);
  let [{
    filePatch,
    selected
  }, others] = solid.splitProps(props, ['filePatch', 'selected']);
  const [itemRef, setItemRef] = solid.createSignal(null);
  let sub;
  solid.createEffect(() => {
    if (!itemRef) return;
    sub?.dispose();
    sub = new eventKit.eventKitExports.CompositeDisposable(props.registerItemElement(props.filePatch, itemRef()));
  });
  solid.onCleanup(() => sub?.dispose());
  const status = () => lib_atom_atomTextEditor.getClassNameForStatus(filePatch.status);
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
