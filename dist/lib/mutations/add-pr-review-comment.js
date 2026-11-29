'use strict';

var index = require('../../index3.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
require('../../solid.js');
require('./add-reaction.js');
require('./remove-reaction.js');
require('../views/emoji-reactions-view.js');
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
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../graphql.web.js');
require('../../console.js');

const MUTATION = lib_graphql_index.graphql(`
    mutation addPrReviewCommentMutation(
      $input: AddPullRequestReviewThreadReplyInput!
    ) {
      addPullRequestReviewThreadReply(input: $input) {
        comment {
          id
          author {
            avatarUrl
            login
          }
          body
          bodyHTML
          isMinimized
          viewerCanReact
          viewerCanUpdate
          path
          position
          createdAt
          lastEditedAt
          url
          authorAssociation
          # The review the reply went into: the viewer's pending review if one
          # was open, otherwise one GitHub created for it.
          pullRequestReview {
            id
            state
          }
          ...emojiReactionsController_reactable
        }
      }
    }
  `, [lib_controllers_emojiReactionsController.EMOJI_REACTIONS_CONTROLLER_REACTABLE]);
function useAddPrReviewCommentMutation(prId) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const queryClient = index.useQueryClient();
  return index.useMutation(() => ({
    async mutationFn(input) {
      return await lib_hooks_useGithubClient.gqlMutation(client(), MUTATION, {
        input
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: lib_queries_keys.KEYS.reviewAll(prId())
      });
    }
  }));
}

module.exports = useAddPrReviewCommentMutation;
