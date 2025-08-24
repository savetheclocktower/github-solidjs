'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
require('../../_commonjsHelpers.js');
require('atom');
require('electron');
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

var _tmpl$ = /*#__PURE__*/web.template(`<span class="icon icon-check github-RemainingConflicts text-success">ready`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span class="github-RemainingConflicts text-warning"> remaining`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div><div class="github-FilePatchListView-item github-FilePatchListView-pathItem"><span></span><span class=github-FilePatchListView-path></span><span class="github-FilePatchListView ours-theirs-info"><span></span><span></span></span></div><div class="github-FilePatchListView-item github-FilePatchListView-resolutionItem">`),
  _tmpl$4 = /*#__PURE__*/web.template(`<span class="github-RemainingConflicts text-subtle">calculating`);
function MergeConflictListItemView(props) {
  let [{
    mergeConflict,
    selected
  }, _unwanted, others] = solid.splitProps(props, ['mergeConflict', 'selected'], ['remainingConflicts', 'registerItemElement']);
  const [itemRef, setItemRef] = solid.createSignal();
  solid.createEffect(() => {
    let div = itemRef();
    if (!div) return;
    props.registerItemElement(props.mergeConflict, div);
  });
  const fileStatus = () => lib_gitPromptServer.getClassNameForStatus(mergeConflict.status.file);
  const oursStatus = () => lib_gitPromptServer.getClassNameForStatus(mergeConflict.status.ours);
  const theirsStatus = () => lib_gitPromptServer.getClassNameForStatus(mergeConflict.status.theirs);
  let itemClassNames = index.classnames('github-MergeConflictListView-item', `is-${fileStatus()}`, {
    'is-selected': selected
  });
  let statusClassNames = index.classnames('github-FilePatchListView-icon', 'icon', `icon-diff-${fileStatus()}`, `status-${fileStatus()}`);
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild,
      _el$4 = _el$3.nextSibling,
      _el$5 = _el$4.nextSibling,
      _el$6 = _el$5.firstChild,
      _el$7 = _el$6.nextSibling,
      _el$8 = _el$2.nextSibling;
    web.use(setItemRef, _el$);
    web.spread(_el$, solid.mergeProps(others, {
      "class": itemClassNames
    }), false, true);
    web.className(_el$3, statusClassNames);
    web.insert(_el$4, () => mergeConflict.filePath);
    web.insert(_el$8, solid.createComponent(solid.Switch, {
      get fallback() {
        return _tmpl$4();
      },
      get children() {
        return [solid.createComponent(solid.Match, {
          get when() {
            return props.remainingConflicts === 0;
          },
          get children() {
            return _tmpl$();
          }
        }), solid.createComponent(solid.Match, {
          get when() {
            return props.remainingConflicts !== undefined;
          },
          get children() {
            var _el$0 = _tmpl$2(),
              _el$1 = _el$0.firstChild;
            web.insert(_el$0, () => lib_gitPromptServer.pluralize(props.remainingConflicts, 'conflict', 'conflicts'), _el$1);
            return _el$0;
          }
        })];
      }
    }));
    solid.createRenderEffect(_p$ => {
      var _v$ = `github-FilePatchListView-icon icon icon-diff-${oursStatus()}`,
        _v$2 = `github-FilePatchListView-icon icon icon-diff-${theirsStatus()}`;
      _v$ !== _p$.e && web.className(_el$6, _p$.e = _v$);
      _v$2 !== _p$.t && web.className(_el$7, _p$.t = _v$2);
      return _p$;
    }, {
      e: undefined,
      t: undefined
    });
    return _el$;
  })();
}

module.exports = MergeConflictListItemView;
