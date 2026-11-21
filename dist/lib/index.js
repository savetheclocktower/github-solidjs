'use strict';

var lib_githubPackage = require('./github-package.js');
require('../web.js');
require('../solid.js');
require('atom');
require('../event-kit.js');
require('path');
require('../app.js');
require('../index3.js');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('./async-queue.js');
require('./controllers/root-controller.js');
require('../package-config.js');
require('../index4.js');
require('./atom/commands.js');
require('./atom/status-bar.js');
require('../helpers.js');
require('os');
require('events');
require('./items/changed-file-item.js');
require('./atom/uri-pattern.js');
require('url');
require('../file-patch-pane-item.js');
require('../base-pane-item.js');
require('./models/author.js');
require('./models/conflicts/conflict.js');
require('./models/conflicts/banner.js');
require('./models/conflicts/marker-tools.js');
require('./models/conflicts/parser/index.js');
require('./models/conflicts/parser/noop-visitor.js');
require('./models/conflicts/position.js');
require('./models/conflicts/parser/adapter.js');
require('./models/conflicts/separator.js');
require('./models/conflicts/side.js');
require('./models/conflicts/source.js');
require('./models/endpoint.js');
require('./containers/comment-decorations-container.js');
require('../git-shell-out-strategy.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('./git-prompt-server.js');
require('net');
require('./git-temp-dir.js');
require('./models/patch/file.js');
require('./views/git-timings-view.js');
require('./atom/octicon.js');
require('../index2.js');
require('./worker-manager.js');
require('electron');
require('querystring');
require('./models/branch-set.js');
require('./models/branch.js');
require('./models/commit.js');
require('./models/patch/builder.js');
require('../console.js');
require('./models/patch/file-patch.js');
require('./models/patch/patch.js');
require('./models/patch/hunk.js');
require('./models/patch/region.js');
require('./models/patch/multi-file-patch.js');
require('./models/patch/patch-buffer.js');
require('./models/operation-states.js');
require('./models/remote-set.js');
require('./models/remote.js');
require('./models/repository-states/cache/keys.js');
require('./containers/changed-file-container.js');
require('./models/model-observer.js');
require('./controllers/changed-file-controller.js');
require('./controllers/multi-file-patch-controller.js');
require('./views/multi-file-patch-view.js');
require('./atom/atom-text-editor.js');
require('./atom/decoration.js');
require('../marker.js');
require('./atom/gutter.js');
require('./controllers/comment-gutter-decoration-controller.js');
require('./views/file-patch-header-view.js');
require('./atom/button.js');
require('./views/file-patch-meta-view.js');
require('./views/hunk-header-view.js');
require('./atom/keystroke.js');
require('./atom/tooltip.js');
require('./views/loading-view.js');
require('./items/commit-detail-item.js');
require('./containers/commit-detail-container.js');
require('./controllers/commit-detail-controller.js');
require('./views/commit-detail-view.js');
require('../moment.js');
require('../index5.js');
require('./items/commit-preview-item.js');
require('./containers/commit-preview-container.js');
require('./controllers/commit-preview-controller.js');
require('./items/git-tab-item.js');
require('./focusable-group.js');
require('./views/commit-view.js');
require('../index6.js');
require('./views/observe-model.js');
require('./views/recent-commits-view.js');
require('./views/time-ago.js');
require('../staging-view.js');
require('./models/composite-list-selection.js');
require('./models/list-selection.js');
require('./models/conflicts/resolution-progress.js');
require('./views/file-patch-list-item-view.js');
require('./views/merge-conflict-list-item-view.js');
require('./containers/git-tab-container.js');
require('./controllers/git-tab-controller.js');
require('./models/user-store.js');
require('./shared/keytar-strategy.js');
require('./views/git-tab-view.js');
require('./controllers/commit-controller.js');
require('./hooks/use-is-active-pane-item.js');
require('./controllers/git-tab-header-controller.js');
require('./views/git-tab-header-view.js');
require('./controllers/recent-commits-controller.js');
require('./views/git-identity-view.js');
require('./items/github-tab-item.js');
require('./containers/github-tab-container.js');
require('./models/operation-state-observer.js');
require('./models/refresher.js');
require('./controllers/github-tab-controller.js');
require('./hooks/use-github-client.js');
require('../graphql.web.js');
require('./views/query-error-view.js');
require('./views/error-view.js');
require('./views/github-login-view.js');
require('./views/github-tab-view.js');
require('./containers/github-tab-header-container.js');
require('./controllers/github-tab-header-controller.js');
require('./views/github-tab-header-view.js');
require('./graphql/index.js');
require('./queries/keys.js');
require('./containers/remote-container.js');
require('./controllers/remote-controller.js');
require('./controllers/issueish-searches-controller.js');
require('./models/search.js');
require('./containers/current-pull-request-container.js');
require('./controllers/issueish-list-controller.js');
require('./models/issueish.js');
require('./models/build-status.js');
require('./accumulators/check-suites-accumulator.js');
require('./views/check-run-view.js');
require('./views/github-dotcom-markdown.js');
require('./items/issueish-tooltip-item.js');
require('./containers/issueish-tooltip-container.js');
require('./items/user-mention-tooltip-item.js');
require('./containers/user-mention-tooltip-container.js');
require('./views/issueish-link.js');
require('./items/issueish-detail-item.js');
require('./views/check-suite-view.js');
require('./accumulators/accumulator.js');
require('./utils/timer.js');
require('./accumulators/check-runs-accumulator.js');
require('./views/issueish-list-view.js');
require('./views/accordion.js');
require('./views/query-error-tile.js');
require('./views/status-donut-chart.js');
require('./views/donut-chart.js');
require('./views/create-pull-request-tile.js');
require('./containers/issueish-search-container.js');
require('./items/reviews-item.js');
require('./views/github-blank-nolocal.js');
require('./views/github-blank-uninitialized.js');
require('./models/repository.js');
require('./action-pipeline.js');
require('./models/repository-states/loading.js');
require('./models/repository-states/loading-guess.js');
require('./models/repository-states/absent.js');
require('./models/repository-states/absent-guess.js');
require('./models/repository-states/cloning.js');
require('./models/repository-states/destroyed.js');
require('./models/repository-states/empty.js');
require('./models/repository-states/initializing.js');
require('./models/repository-states/present.js');
require('./models/discard-history.js');
require('./models/discard-history-stores.js');
require('./models/workspace-change-observer.js');
require('./models/event-logger.js');
require('./models/repository-states/too-large.js');
require('./containers/issueish-detail-container.js');
require('./controllers/issueish-detail-controller.js');
require('./views/issue-detail-view.js');
require('./controllers/issue-timeline-controller.js');
require('./views/timeline-items/cross-referenced-events-view.js');
require('./views/timeline-items/crossed-referenced-event-view.js');
require('./views/timeline-items/issue-comment-view.js');
require('./views/emoji-reactions-view.js');
require('./controllers/reaction-picker-controller.js');
require('./views/reaction-picker-view.js');
require('./views/pr-detail-view.js');
require('./controllers/emoji-reactions-controller.js');
require('./mutations/add-reaction.js');
require('./mutations/remove-reaction.js');
require('./controllers/pr-checkout-controller.js');
require('./models/enableable-operation.js');
require('./periodic-refresher.js');
require('./views/checkout-button.js');
require('./views/issueish-badge.js');
require('./views/pr-commits-view.js');
require('./views/pr-commit-view.js');
require('./views/pr-statuses-view.js');
require('./views/pr-status-context-view.js');
require('./views/reviews-footer-view.js');
require('./containers/aggregated-reviews-container.js');
require('./accumulators/review-summaries-accumulator.js');
require('./accumulators/review-threads-accumulator.js');
require('./accumulators/review-comments-accumulator.js');
require('./containers/reviews-container.js');
require('./controllers/reviews-controller.js');
require('./mutations/add-pr-review.js');
require('./mutations/add-pr-review-comment.js');
require('./mutations/resolve-review-thread.js');
require('./mutations/submit-pr-review.js');
require('./mutations/unresolve-review-thread.js');
require('./views/reviews-view.js');
require('./views/actionable-review-view.js');
require('./hooks/use-github-login.js');
require('./containers/comment-positioning-container.js');
require('crypto');
require('whats-my-line');
require('./containers/pr-patch-container.js');
require('./models/patch/filter.js');
require('./views/create-dialog.js');
require('./containers/create-dialog-container.js');
require('./controllers/create-dialog-controller.js');
require('./hooks/use-config.js');
require('./views/create-dialog-view.js');
require('../tab-group.js');
require('./views/dialog-view.js');
require('./atom/panel.js');
require('./views/tabbable.js');
require('./views/directory-select.js');
require('./views/remote-configuration-view.js');
require('./views/repository-home-selection-view.js');
require('./views/open-commit-dialog.js');
require('./views/open-issueish-dialog.js');
require('./controllers/dialogs-controller.js');
require('./views/credential-dialog.js');
require('./controllers/repository-conflict-controller.js');
require('./controllers/editor-conflict-controller.js');
require('../compare-sets.js');
require('./controllers/conflict-controller.js');
require('./controllers/status-bar-tile-controller.js');
require('./views/branch-view.js');
require('./views/changed-files-count-view.js');
require('./views/push-pull-view.js');
require('./get-repo-pipeline-manager.js');
require('./models/github-login-model.js');
require('./models/style-calculator.js');
require('./models/workdir-cache.js');
require('./models/workdir-context.js');
require('./models/file-system-change-observer.js');
require('./models/workdir-context-pool.js');
require('./yardstick.js');

let pack;
const entry = {
  initialize() {
    pack = new lib_githubPackage.default({
      workspace: atom.workspace,
      project: atom.project,
      commands: atom.commands,
      notifications: atom.notifications,
      tooltips: atom.tooltips,
      styles: atom.styles,
      keymaps: atom.keymaps,
      grammars: atom.grammars,
      config: atom.config,
      deserializers: atom.deserializers,
      confirm: atom.confirm.bind(atom),
      getLoadSettings: atom.getLoadSettings.bind(atom),
      currentWindow: atom.getCurrentWindow(),
      configDirPath: atom.getConfigDirPath()
    });
  }
};
// Auto-bind everything on the package. (Probably not worth the trouble.)
let TARGET = new Proxy(entry, {
  get(target, name) {
    if (pack && Reflect.has(pack, name)) {
      let item = pack[name];
      if (typeof item === 'function') {
        item = item.bind(pack);
      }
      return item;
    } else {
      return target[name];
    }
  }
});

module.exports = TARGET;
