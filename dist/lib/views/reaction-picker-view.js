'use strict';

var web = require('../../web.js');
var index = require('../../index2.js');
var lib_helpers = require('../../helpers.js');
require('../../solid.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p class="github-ReactionPicker-row inline-block-tight">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-ReactionPicker>`);
const CONTENT_TYPES = Object.keys(lib_helpers.reactionTypeToEmoji);
const EMOJI_COUNT = CONTENT_TYPES.length;
const EMOJI_PER_ROW = 4;
const EMOJI_ROWS = Math.ceil(EMOJI_COUNT / EMOJI_PER_ROW);
function ReactionPickerView(props) {
  let viewerReactedSet = () => new Set(props.viewerReacted);
  const emojiRows = () => {
    let result = [];
    for (let row = 0; row < EMOJI_ROWS; row++) {
      let emojiButtons = [];
      for (let column = 0; column < EMOJI_PER_ROW; column++) {
        let emojiIndex = row * EMOJI_PER_ROW + column;
        if (emojiIndex >= CONTENT_TYPES.length) break;
        let content = CONTENT_TYPES[emojiIndex];
        let toggle = !viewerReactedSet().has(content) ? () => props.addReactionAndClose(content) : () => props.removeReactionAndClose(content);
        const className = index.classnames('github-ReactionPicker-reaction', 'btn', {
          selected: viewerReactedSet().has(content)
        });
        emojiButtons.push((() => {
          var _el$ = _tmpl$();
          web.addEventListener(_el$, "click", toggle, true);
          web.className(_el$, className);
          web.insert(_el$, () => lib_helpers.reactionTypeToEmoji[content]);
          return _el$;
        })());
      }
      result.push((() => {
        var _el$2 = _tmpl$2();
        web.insert(_el$2, emojiButtons);
        return _el$2;
      })());
    }
    return result;
  };
  return (() => {
    var _el$3 = _tmpl$3();
    web.insert(_el$3, emojiRows);
    return _el$3;
  })();
}
web.delegateEvents(["click"]);

module.exports = ReactionPickerView;
