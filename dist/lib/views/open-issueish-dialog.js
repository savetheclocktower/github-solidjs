'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var atom = require('atom');
var solid = require('../../solid.js');
var lib_views_reviewsView = require('../../check-suites-accumulator.js');
var tabGroup = require('../../tab-group.js');
var lib_views_dialogView = require('./dialog-view.js');
var lib_views_tabbable = require('./tabbable.js');
require('../../index5.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../../worker-manager.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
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
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
require('../hooks/use-github-client.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');
require('../models/build-status.js');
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
require('../controllers/commit-detail-controller.js');
require('./commit-detail-view.js');
require('../../moment.js');
require('../../index6.js');
require('../mutations/add-pr-review.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../mutations/remove-reaction.js');
require('./emoji-reactions-view.js');
require('../controllers/reaction-picker-controller.js');
require('./reaction-picker-view.js');
require('../mutations/add-pr-review-comment.js');
require('../mutations/resolve-review-thread.js');
require('../mutations/submit-pr-review.js');
require('../mutations/unresolve-review-thread.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('./actionable-review-view.js');
require('./checkout-button.js');
require('./time-ago.js');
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
require('./issue-detail-view.js');
require('../controllers/issue-timeline-controller.js');
require('./timeline-items/cross-referenced-events-view.js');
require('./timeline-items/crossed-referenced-event-view.js');
require('./timeline-items/issue-comment-view.js');
require('../periodic-refresher.js');
require('./issueish-badge.js');
require('./pr-commits-view.js');
require('./pr-commit-view.js');
require('./pr-status-context-view.js');
require('./status-donut-chart.js');
require('./donut-chart.js');
require('./reviews-footer-view.js');
require('../atom/panel.js');
require('../../index7.js');

var _tmpl$ = /*#__PURE__*/web.template(`<label class=github-DialogLabel>Issue or pull request URL:`);
const ISSUEISH_URL_REGEX = /^(?:https?:\/\/)?(github.com)\/([^/]+)\/([^/]+)\/(?:issues|pull)\/(\d+)/;
async function openIssueishItem(issueishURL, {
  workspace,
  workdir
}) {
  const matches = ISSUEISH_URL_REGEX.exec(issueishURL);
  if (!matches) {
    throw new Error('Not a valid issue or pull request URL');
  }
  const [_, host, owner, repo, number] = matches;
  const uri = lib_views_reviewsView.IssueishDetailItem.buildURI({
    host,
    owner,
    repo,
    number: Number(number),
    workdir
  });
  const item = await workspace.open(uri, {
    searchAllPanes: true
  });
  return item;
}
function OpenIssueishDialog(rawProps) {
  const props = solid.mergeProps({
    inProgress: false
  }, rawProps);
  const [acceptEnabled, setAcceptEnabled] = solid.createSignal(false);
  const url = new atom.TextBuffer();
  const didChangeUrl = () => {
    const enabled = !url.isEmpty();
    if (acceptEnabled() !== enabled) {
      setAcceptEnabled(enabled);
    }
  };
  const sub = url.onDidChange(didChangeUrl);
  solid.onCleanup(() => sub?.dispose());
  const tabGroup$1 = new tabGroup.TabGroup();
  const accept = () => {
    const issueishURL = url.getText();
    if (issueishURL.length === 0) {
      return Promise.resolve();
    }
    return props.request.accept(issueishURL);
  };
  return solid.createComponent(lib_views_dialogView, {
    get acceptEnabled() {
      return acceptEnabled();
    },
    acceptClassName: "icon icon-git-pull-request",
    acceptText: "Open Issue or Pull Request",
    accept: accept,
    get cancel() {
      return props.request.cancel;
    },
    tabGroup: tabGroup$1,
    get inProgress() {
      return props.inProgress;
    },
    get error() {
      return props.error;
    },
    get workspace() {
      return props.workspace;
    },
    get commands() {
      return props.commands;
    },
    get children() {
      var _el$ = _tmpl$();
        _el$.firstChild;
      web.insert(_el$, solid.createComponent(lib_views_tabbable.TabbableTextEditor, {
        tabGroup: tabGroup$1,
        get commands() {
          return props.commands;
        },
        autofocus: true,
        mini: true,
        "class": "github-OpenIssueish-url",
        buffer: url
      }), null);
      return _el$;
    }
  });
}

exports.default = OpenIssueishDialog;
exports.openIssueishItem = openIssueishItem;
