'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_mutations_addReaction = require('../mutations/add-reaction.js');
var lib_mutations_removeReaction = require('../mutations/remove-reaction.js');
var lib_views_emojiReactionsView = require('../views/emoji-reactions-view.js');
var lib_views_queryErrorView = require('../views/query-error-view.js');
require('../../graphql.web.js');
require('../../index3.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../atom/tooltip.js');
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
  // The mutations return the subject's updated reaction groups. Relay merged
  // those into its store; here, keep them locally until the reactable itself
  // is refetched (a new `props.reactable` replaces them).
  const [updatedGroups, setUpdatedGroups] = solid.createSignal(null);
  solid.createEffect(solid.on(() => props.reactable, () => setUpdatedGroups(null), {
    defer: true
  }));
  const reactable = () => {
    const base = lib_graphql_index.readFragment(EMOJI_REACTIONS_CONTROLLER_REACTABLE, props.reactable);
    const groups = updatedGroups();
    return groups ? {
      ...base,
      reactionGroups: groups
    } : base;
  };
  const addReaction = async content => {
    try {
      const result = await addReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
      const groups = result.addReaction?.subject?.reactionGroups;
      if (groups) setUpdatedGroups(() => groups);
    } catch (err) {
      reportQueryError('Unable to add reaction emoji', err);
    }
  };
  const removeReaction = async content => {
    try {
      const result = await removeReactionMutation.mutateAsync({
        subjectId: reactable().id,
        content
      });
      const groups = result.removeReaction?.subject?.reactionGroups;
      if (groups) setUpdatedGroups(() => groups);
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
