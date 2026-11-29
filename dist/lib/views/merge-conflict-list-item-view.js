'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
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
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<span class="icon icon-check github-RemainingConflicts text-success">ready`),
  _tmpl$2 = /*#__PURE__*/web.template(`<span class="github-RemainingConflicts text-warning"> remaining`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div><div class="github-FilePatchListView-item github-FilePatchListView-pathItem"><span></span><span class=github-FilePatchListView-path></span><span class="github-FilePatchListView ours-theirs-info"><span></span><span></span></span></div><div class="github-FilePatchListView-item github-FilePatchListView-resolutionItem">`),
  _tmpl$4 = /*#__PURE__*/web.template(`<span class="github-RemainingConflicts text-subtle">calculating`);
function MergeConflictListItemView(props) {
  // Don't destructure `local`; reading its properties lazily keeps them
  // reactive.
  let [local, _unwanted, others] = solid.splitProps(props, ['mergeConflict', 'selected'], ['remainingConflicts', 'registerItemElement']);
  const [itemRef, setItemRef] = solid.createSignal();
  solid.createEffect(() => {
    let div = itemRef();
    if (!div) return;
    let sub = props.registerItemElement(local.mergeConflict, div);
    solid.onCleanup(() => sub.dispose());
  });
  const fileStatus = () => lib_helpers.getClassNameForStatus(local.mergeConflict.status.file);
  const oursStatus = () => lib_helpers.getClassNameForStatus(local.mergeConflict.status.ours);
  const theirsStatus = () => lib_helpers.getClassNameForStatus(local.mergeConflict.status.theirs);
  const itemClassNames = () => index.cx('github-MergeConflictListView-item', `is-${fileStatus()}`, {
    'is-selected': local.selected
  });
  const statusClassNames = () => index.cx('github-FilePatchListView-icon', 'icon', `icon-diff-${fileStatus()}`, `status-${fileStatus()}`);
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
      get ["class"]() {
        return itemClassNames();
      }
    }), false, true);
    web.insert(_el$4, () => local.mergeConflict.filePath);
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
            web.insert(_el$0, () => lib_helpers.pluralize(props.remainingConflicts, 'conflict', 'conflicts'), _el$1);
            return _el$0;
          }
        })];
      }
    }));
    solid.createRenderEffect(_p$ => {
      var _v$ = statusClassNames(),
        _v$2 = `github-FilePatchListView-icon icon icon-diff-${oursStatus()}`,
        _v$3 = `github-FilePatchListView-icon icon icon-diff-${theirsStatus()}`;
      _v$ !== _p$.e && web.className(_el$3, _p$.e = _v$);
      _v$2 !== _p$.t && web.className(_el$6, _p$.t = _v$2);
      _v$3 !== _p$.a && web.className(_el$7, _p$.a = _v$3);
      return _p$;
    }, {
      e: undefined,
      t: undefined,
      a: undefined
    });
    return _el$;
  })();
}

module.exports = MergeConflictListItemView;
