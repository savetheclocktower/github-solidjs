'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_keystroke = require('../atom/keystroke.js');
var lib_atom_tooltip = require('../atom/tooltip.js');
require('../../_commonjsHelpers.js');
require('atom');
require('../../helpers.js');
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
require('../../event-kit.js');
require('../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button class=github-HunkHeaderView-stageButton>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<button class="icon-trashcan github-HunkHeaderView-discardButton">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div><span class=github-HunkHeaderView-title> `);
function stopPropagation(e) {
  e.stopPropagation();
}
function HunkHeaderView(props) {
  let rootClassNames = index.classnames('github-HunkHeaderView', {
    'github-HunkHeaderView--isSelected': props.isSelected,
    'github-HunkHeaderView--isHunkMode': props.selectionMode === 'hunk'
  });
  console.log('[HunkHeaderView] props:', props, props.refTarget);
  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };
  const didMouseDown = event => props.mouseDown(event, props.hunk);
  let refDiscardButton;
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild;
    _el$.$$mousedown = didMouseDown;
    web.className(_el$, rootClassNames);
    web.insert(_el$2, () => props.hunk.getHeader().trim(), _el$3);
    web.insert(_el$2, () => props.hunk.getSectionHeading().trim(), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return !isCommitOrIssueishDetailItem();
      },
      get children() {
        return [(() => {
          var _el$4 = _tmpl$();
          _el$4.$$mousedown = stopPropagation;
          web.addEventListener(_el$4, "click", props.toggleSelection, true);
          web.insert(_el$4, solid.createComponent(lib_atom_keystroke, {
            get keymaps() {
              return props.keymaps;
            },
            command: "core:confirm",
            get target() {
              return props.refTarget;
            }
          }), null);
          web.insert(_el$4, () => props.toggleSelectionLabel, null);
          return _el$4;
        })(), solid.createComponent(solid.Show, {
          get when() {
            return props.stagingStatus === 'unstaged';
          },
          get children() {
            return [(() => {
              var _el$5 = _tmpl$2();
              _el$5.$$mousedown = stopPropagation;
              web.addEventListener(_el$5, "click", props.discardSelection, true);
              var _ref$ = refDiscardButton;
              typeof _ref$ === "function" ? web.use(_ref$, _el$5) : refDiscardButton = _el$5;
              return _el$5;
            })(), solid.createComponent(lib_atom_tooltip, {
              get manager() {
                return props.tooltips;
              },
              target: refDiscardButton,
              get title() {
                return props.discardSelectionLabel;
              }
            })];
          }
        })];
      }
    }), null);
    return _el$;
  })();
}
web.delegateEvents(["mousedown", "click"]);

module.exports = HunkHeaderView;
