'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index2.js');
var solid = require('../../solid.js');
var lib_atom_tooltip = require('../atom/tooltip.js');
var lib_controllers_reactionPickerController = require('../controllers/reaction-picker-controller.js');
var lib_graphql_index = require('../graphql/index.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('./reaction-picker-view.js');
require('../../graphql.web.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=btn-group><button class="github-EmojiReactions-add btn icon icon-smiley">`),
  _tmpl$2 = /*#__PURE__*/web.template(`<div class="github-EmojiReactions btn-toolbar"><div class=btn-group>`),
  _tmpl$3 = /*#__PURE__*/web.template(`<button> &nbsp; `);
const EMOJI_REACTIONS_VIEW_REACTABLE = lib_graphql_index.graphql(`
  fragment emojiReactionsView_reactable on Reactable {
    id
    reactionGroups {
      content
      viewerHasReacted
      reactors {
        totalCount
      }
    }
    viewerCanReact
  }
`);
function EmojiReactionsView(props) {
  const reactable = () => lib_graphql_index.readFragment(EMOJI_REACTIONS_VIEW_REACTABLE, props.reactable);
  const viewerReacted = () => {
    let groups = reactable().reactionGroups;
    if (!groups) return [];
    return groups.filter(group => group.viewerHasReacted).map(group => group.content);
  };
  const groups = () => reactable().reactionGroups ?? [];
  const shouldShowAddButton = () => {
    return groups().length === 0 || groups().some(g => g.reactors.totalCount === 0);
  };
  const [refTooltip, setRefTooltip] = solid.createSignal();
  let refAddButton;
  return (() => {
    var _el$ = _tmpl$2(),
      _el$4 = _el$.firstChild;
    web.insert(_el$, solid.createComponent(solid.Show, {
      get when() {
        return shouldShowAddButton();
      },
      get children() {
        var _el$2 = _tmpl$(),
          _el$3 = _el$2.firstChild;
        var _ref$ = refAddButton;
        typeof _ref$ === "function" ? web.use(_ref$, _el$3) : refAddButton = _el$3;
        web.insert(_el$2, solid.createComponent(lib_atom_tooltip, {
          get manager() {
            return props.tooltips;
          },
          target: refAddButton,
          trigger: "click",
          "class": "github-Popover",
          ref: setRefTooltip,
          get children() {
            return solid.createComponent(lib_controllers_reactionPickerController, {
              get viewerReacted() {
                return viewerReacted();
              },
              get addReaction() {
                return props.addReaction;
              },
              get removeReaction() {
                return props.removeReaction;
              },
              tooltipHolder: refTooltip
            });
          }
        }), null);
        solid.createRenderEffect(() => _el$3.disabled = !reactable().viewerCanReact);
        return _el$2;
      }
    }), _el$4);
    web.insert(_el$4, solid.createComponent(solid.For, {
      get each() {
        return groups();
      },
      children: group => {
        const emoji = lib_helpers.reactionTypeToEmoji[group.content];
        if (!emoji) return null;
        if (group.reactors.totalCount === 0) return null;
        const className = index.classnames('github-EmojiReactions-group', 'btn', group.content.toLowerCase(), {
          selected: group.viewerHasReacted
        });
        const toggle = !group.viewerHasReacted ? () => props.addReaction(group.content) : () => props.removeReaction(group.content);
        const disabled = !reactable().viewerCanReact;
        return (() => {
          var _el$5 = _tmpl$3(),
            _el$6 = _el$5.firstChild;
          web.addEventListener(_el$5, "click", toggle, true);
          web.className(_el$5, className);
          _el$5.disabled = disabled;
          web.insert(_el$5, () => lib_helpers.reactionTypeToEmoji[group.content], _el$6);
          web.insert(_el$5, () => group.reactors.totalCount, null);
          return _el$5;
        })();
      }
    }));
    return _el$;
  })();
}
web.delegateEvents(["click"]);

exports.EMOJI_REACTIONS_VIEW_REACTABLE = EMOJI_REACTIONS_VIEW_REACTABLE;
exports.default = EmojiReactionsView;
