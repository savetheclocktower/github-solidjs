'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var lib_graphql_index = require('../graphql/index.js');
var lib_mutations_addReaction = require('../mutations/add-reaction.js');
var lib_mutations_removeReaction = require('../mutations/remove-reaction.js');
var lib_views_emojiReactionsView = require('../views/emoji-reactions-view.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
var solid = require('../../solid.js');
require('../../graphql.web.js');
require('../../index5.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('../../web.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../../worker-manager.js');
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
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');

const EMOJI_REACTIONS_CONTROLLER_REACTABLE = lib_graphql_index.graphql(`
    fragment emojiReactionsController_reactable on Reactable {
      id
      ...emojiReactionsView_reactable
    }
  `, [lib_views_emojiReactionsView.EMOJI_REACTIONS_VIEW_REACTABLE]);
function EmojiReactionsController(props) {
  const addReactionMutation = lib_mutations_addReaction();
  const removeReactionMutation = lib_mutations_removeReaction();
  const reactable = () => lib_graphql_index.readFragment(EMOJI_REACTIONS_CONTROLLER_REACTABLE, props.reactable);
  const addReaction = async content => {
    try {
      await addReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
    } catch (err) {
      if (!lib_views_queryErrorView.QueryError.is(err)) {
        throw new lib_views_queryErrorView.UnknownQueryError(err);
      }
      throw err;
    }
  };
  const removeReaction = async content => {
    try {
      await removeReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
    } catch (err) {
      if (!lib_views_queryErrorView.QueryError.is(err)) {
        throw new lib_views_queryErrorView.UnknownQueryError(err);
      }
      throw err;
    }
  };
  return solid.createComponent(lib_views_emojiReactionsView.default, {
    addReaction: addReaction,
    removeReaction: removeReaction,
    get reactable() {
      return reactable();
    },
    get tooltips() {
      return props.tooltips;
    }
  });
}

exports.EMOJI_REACTIONS_CONTROLLER_REACTABLE = EMOJI_REACTIONS_CONTROLLER_REACTABLE;
exports.default = EmojiReactionsController;
