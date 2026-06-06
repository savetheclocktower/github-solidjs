'use strict';

var web = require('../../web.js');
var index = require('../../index4.js');
var lib_gitPromptServer = require('../../worker-manager.js');
require('../../solid.js');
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
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');

var _tmpl$ = /*#__PURE__*/web.template(`<button>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<p class="github-ReactionPicker-row inline-block-tight">`),
  _tmpl$3 = /*#__PURE__*/web.template(`<div class=github-ReactionPicker>`);
const CONTENT_TYPES = Object.keys(lib_gitPromptServer.reactionTypeToEmoji);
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
          web.insert(_el$, () => lib_gitPromptServer.reactionTypeToEmoji[content]);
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
