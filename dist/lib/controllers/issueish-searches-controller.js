'use strict';

var web = require('../../web.js');
var require$$0 = require('electron');
var solid = require('../../solid.js');
var lib_models_search = require('../models/search.js');
var lib_containers_currentPullRequestContainer = require('../containers/current-pull-request-container.js');
var lib_containers_issueishSearchContainer = require('../containers/issueish-search-container.js');
var lib_views_reviewsView = require('../../check-suites-accumulator.js');
var lib_utils_console = require('../../console.js');
require('../../index5.js');
require('./issueish-list-controller.js');
require('../../index3.js');
require('../../_commonjsHelpers.js');
require('../models/issueish.js');
require('../../moment.js');
require('url');
require('../../worker-manager.js');
require('atom');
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
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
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
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../models/build-status.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../views/issueish-list-view.js');
require('../hooks/use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/time-ago.js');
require('../views/create-pull-request-tile.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../models/repository.js');
require('../action-pipeline.js');
require('../models/repository-states/loading.js');
require('../models/repository-states/loading-guess.js');
require('../models/repository-states/absent.js');
require('../models/repository-states/absent-guess.js');
require('../models/repository-states/cloning.js');
require('../models/repository-states/destroyed.js');
require('../models/repository-states/empty.js');
require('../models/repository-states/initializing.js');
require('../models/repository-states/present.js');
require('../models/discard-history.js');
require('../models/discard-history-stores.js');
require('../models/workspace-change-observer.js');
require('../models/event-logger.js');
require('../models/repository-states/too-large.js');
require('../items/commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index6.js');
require('../mutations/add-pr-review.js');
require('./emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('./reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('./pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../views/actionable-review-view.js');
require('../views/checkout-button.js');
require('../hooks/use-github-login.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');
require('../containers/comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('../views/issue-detail-view.js');
require('./issue-timeline-controller.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/timeline-items/crossed-referenced-event-view.js');
require('../views/timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('../views/issueish-badge.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../views/pr-status-context-view.js');
require('../views/reviews-footer-view.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-IssueishSearch>`);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[IssueishSearchesController]', {
  enabled: DEBUG
});
function IssueishSearchesController(props) {
  const searches = () => [lib_models_search.default.inRemote(props.remote, 'Open pull requests', 'type:pr state:open')];
  const onOpenReviews = issueish => {
    const uri = lib_views_reviewsView.ReviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: props.remote.getOwner() ?? '',
      repo: props.remote.getRepo() ?? '',
      number: String(issueish.getNumber()),
      workdir: props.workingDirectory ?? ''
    });
    return props.workspace.open(uri);
  };
  const onOpenSearch = async search => {
    let searchUrl = search.getWebURL(props.remote);
    await require$$0.shell.openExternal(searchUrl);
  };
  const onOpenIssueish = issueish => {
    CONSOLE.log('onOpenIssueish:', issueish);
    return props.workspace.open(lib_views_reviewsView.IssueishDetailItem.buildURI({
      host: props.endpoint.getHost(),
      owner: props.remote.getOwner(),
      repo: props.remote.getRepo(),
      number: issueish.getNumber(),
      workdir: props.workingDirectory
    }), {
      pending: true,
      searchAllPanes: true
    });
  };
  return (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(lib_containers_currentPullRequestContainer, {
      get repository() {
        return props.repository;
      },
      get token() {
        return props.token;
      },
      get endpoint() {
        return props.endpoint;
      },
      get remote() {
        return props.remote;
      },
      get remotes() {
        return props.remotes;
      },
      get branches() {
        return props.branches;
      },
      get aheadCount() {
        return props.aheadCount;
      },
      get pushInProgress() {
        return props.pushInProgress;
      },
      get workspace() {
        return props.workspace;
      },
      get workingDirectory() {
        return props.workingDirectory;
      },
      onOpenIssueish: onOpenIssueish,
      onOpenReviews: onOpenReviews,
      get onCreatePr() {
        return props.onCreatePr;
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return searches();
      },
      children: search => solid.createComponent(lib_containers_issueishSearchContainer.default, {
        get token() {
          return props.token;
        },
        get endpoint() {
          return props.endpoint;
        },
        search: search,
        onOpenIssueish: onOpenIssueish,
        onOpenSearch: onOpenSearch,
        onOpenReviews: onOpenReviews
      })
    }), null);
    return _el$;
  })();
}

module.exports = IssueishSearchesController;
