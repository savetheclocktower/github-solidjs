'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var lib_graphql_index = require('../graphql/index.js');
var lib_mutations_addReaction = require('../mutations/add-reaction.js');
var lib_mutations_removeReaction = require('../mutations/remove-reaction.js');
var lib_views_emojiReactionsView = require('../views/emoji-reactions-view.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
var solid = require('../../solid.js');
require('../../graphql.web.js');
require('../../index3.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/tooltip.js');
require('atom');
require('../atom-environment.js');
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
require('../package-config.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');

const EMOJI_REACTIONS_CONTROLLER_REACTABLE = lib_graphql_index.graphql(`
    fragment emojiReactionsController_reactable on Reactable {
      id
      ...emojiReactionsView_reactable
    }
  `, [lib_views_emojiReactionsView.EMOJI_REACTIONS_VIEW_REACTABLE]);
function EmojiReactionsController(props) {
  const addReactionMutation = lib_mutations_addReaction();
  const removeReactionMutation = lib_mutations_removeReaction();
  const reportQueryError = lib_views_queryErrorView.useReportQueryError();
  const reactable = () => lib_graphql_index.readFragment(EMOJI_REACTIONS_CONTROLLER_REACTABLE, props.reactable);
  const addReaction = async content => {
    try {
      await addReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
    } catch (err) {
      reportQueryError('Unable to add reaction emoji', err);
    }
  };
  const removeReaction = async content => {
    try {
      await removeReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
    } catch (err) {
      reportQueryError('Unable to remove reaction emoji', err);
    }
  };
  return solid.createComponent(lib_views_emojiReactionsView.default, {
    addReaction: addReaction,
    removeReaction: removeReaction,
    get reactable() {
      return reactable();
    }
  });
}

exports.EMOJI_REACTIONS_CONTROLLER_REACTABLE = EMOJI_REACTIONS_CONTROLLER_REACTABLE;
exports.default = EmojiReactionsController;
