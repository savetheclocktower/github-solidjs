'use strict';

var index = require('../../index5.js');
var lib_controllers_emojiReactionsController = require('../controllers/emoji-reactions-controller.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
require('../../solid.js');
require('./add-reaction.js');
require('./remove-reaction.js');
require('../views/emoji-reactions-view.js');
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
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../../graphql.web.js');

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
          ...emojiReactionsController_reactable
        }
      }
    }
  `, [lib_controllers_emojiReactionsController.EMOJI_REACTIONS_CONTROLLER_REACTABLE]);
function useAddPrReviewCommentMutation() {
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useMutation(() => ({
    async mutationFn(params) {
      return await lib_hooks_useGithubClient.gqlQuery(client(), MUTATION, {
        input: params
      });
    }
  }));
}

module.exports = useAddPrReviewCommentMutation;
