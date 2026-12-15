'use strict';

var solid = require('../../solid.js');
var lib_models_endpoint = require('../models/endpoint.js');
var lib_models_repository = require('../models/repository.js');
var lib_containers_reviewsContainer = require('../containers/reviews-container.js');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../index4.js');
require('../action-pipeline.js');
require('../../composite-git-strategy.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('./changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('./file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../models/repository-states/absent.js');
require('../models/repository-states/absent-guess.js');
require('../models/repository-states/loading.js');
require('../models/repository-states/loading-guess.js');
require('../models/repository-states/cloning.js');
require('../models/repository-states/destroyed.js');
require('../models/repository-states/empty.js');
require('../models/repository-states/initializing.js');
require('../models/repository-states/present.js');
require('../../discard-history.js');
require('../models/discard-history-stores.js');
require('../models/workspace-change-observer.js');
require('../models/event-logger.js');
require('../models/repository-states/too-large.js');
require('../models/repository-states/untrusted-config.js');
require('../models/repository-states/untrusted.js');
require('../models/repository-states/untrusted-owner.js');
require('../../index3.js');
require('../controllers/reviews-controller.js');
require('../atom-environment.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../views/offline-view.js');
require('./issueish-detail-item.js');
require('../mutations/add-pr-review-comment.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../queries/keys.js');
require('../mutations/delete-pr-review.js');
require('../mutations/delete-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../mutations/update-pr-review-comment.js');
require('../mutations/update-pr-review-summary.js');
require('../views/reviews-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../models/comment-position.js');
require('@pulsar-edit/whats-my-line');
require('../models/review-state.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../views/actionable-review-view.js');
require('../atom/menu-context.js');
require('../views/checkout-button.js');
require('../views/github-dotcom-markdown.js');
require('./issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('./user-mention-tooltip-item.js');
require('../views/issueish-link.js');
require('../views/patch-preview-view.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/review-comment-view.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../hooks/use-comment-translations.js');
require('../hooks/use-github-login.js');
require('../views/loading-view.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-comments-accumulator.js');
require('../accumulators/accumulator.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/review-threads-accumulator.js');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');

/** The view for a {@link ReviewsItem}. */
function ReviewsItemView(props) {
  const [local, rest] = solid.splitProps(props, ['item']);
  const repository = () => local.item.workdir.length === 0 ? lib_models_repository.absent() : props.workdirContextPool.add(local.item.workdir).getRepository();
  return solid.createComponent(lib_containers_reviewsContainer, solid.mergeProps(rest, {
    get endpoint() {
      return lib_models_endpoint.getEndpoint(local.item.host);
    },
    get repository() {
      return repository();
    },
    get initThreadID() {
      return local.item.getInitialThreadId() ?? undefined;
    },
    get owner() {
      return local.item.owner;
    },
    get repo() {
      return local.item.repo;
    },
    get number() {
      return local.item.number;
    },
    get workdir() {
      return local.item.workdir;
    }
  }));
}

module.exports = ReviewsItemView;
