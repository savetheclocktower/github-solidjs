'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_keystroke = require('../../keystroke.js');
var lib_atom_tooltip = require('../atom/tooltip.js');
require('../../_commonjsHelpers.js');
require('../atom-environment.js');
require('../../helpers.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<button class=github-HunkHeaderView-stageButton>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<button class="icon-trashcan github-HunkHeaderView-discardButton">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div><span class=github-HunkHeaderView-title> `);
function stopPropagation(e) {
  e.stopPropagation();
}
function HunkHeaderView(props) {
  let rootClassNames = () => index.cx('github-HunkHeaderView', {
    'github-HunkHeaderView--isSelected': props.isSelected,
    'github-HunkHeaderView--isHunkMode': props.selectionMode === 'hunk'
  });
  const isCommitOrIssueishDetailItem = () => {
    return ['CommitDetailItem', 'IssueishDetailItem'].includes(props.itemType);
  };
  const didMouseDown = event => props.mouseDown(event, props.hunk);
  let refDiscardButton;
  return (() => {
    var _el$ = _tmpl$3(),
      _el$2 = _el$.firstChild,
      _el$3 = _el$2.firstChild;
    _el$.addEventListener("mousedown", didMouseDown);
    web.insert(_el$2, () => props.hunk.getHeader().trim(), _el$3);
    web.insert(_el$2, () => props.hunk.getSectionHeading().trim(), null);
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return !isCommitOrIssueishDetailItem();
      },
      get children() {
        return [(() => {
          var _el$4 = _tmpl$();
          _el$4.addEventListener("mousedown", stopPropagation);
          _el$4.addEventListener("click", e => props.toggleSelection?.(e));
          web.insert(_el$4, solid.createComponent(lib_atom_keystroke.Keystroke, {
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
              _el$5.addEventListener("mousedown", stopPropagation);
              _el$5.addEventListener("click", e => props.discardSelection?.(e));
              var _ref$ = refDiscardButton;
              typeof _ref$ === "function" ? web.use(_ref$, _el$5) : refDiscardButton = _el$5;
              return _el$5;
            })(), solid.createComponent(lib_atom_tooltip, {
              target: refDiscardButton,
              get title() {
                return props.discardSelectionLabel;
              }
            })];
          }
        })];
      }
    }), null);
    solid.createRenderEffect(() => web.className(_el$, rootClassNames()));
    return _el$;
  })();
}

module.exports = HunkHeaderView;
