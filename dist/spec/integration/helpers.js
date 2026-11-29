'use strict';

var index = require('../../index.js');
var path = require('path');
var lib_helpers = require('../../helpers.js');
var lib_githubPackage = require('../../lib/github-package.js');
var lib_models_githubLoginModel = require('../../lib/models/github-login-model.js');
var lib_packageConfig = require('../../package-config.js');
var lib_shared_keytarStrategy = require('../../lib/shared/keytar-strategy.js');
var spec_helpers = require('../helpers.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../web.js');
require('../../solid.js');
require('../../lib/app.js');
require('../../index3.js');
require('../../lib/async-queue.js');
require('../../lib/atom-environment.js');
require('../../lib/controllers/root-controller.js');
require('../../index4.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/pane-item-host.js');
require('../../lib/atom/status-bar.js');
require('../../lib/models/conflicts/conflict.js');
require('../../lib/models/conflicts/banner.js');
require('../../lib/models/conflicts/marker-tools.js');
require('../../lib/models/conflicts/parser/index.js');
require('../../lib/models/conflicts/position.js');
require('../../lib/models/conflicts/parser/noop-visitor.js');
require('../../lib/models/conflicts/parser/adapter.js');
require('../../lib/models/conflicts/separator.js');
require('../../lib/models/conflicts/side.js');
require('../../lib/models/conflicts/source.js');
require('../../lib/models/endpoint.js');
require('../../lib/containers/comment-decorations-container.js');
require('../../lib/controllers/comment-decorations-controller.js');
require('../../lib/atom/gutter.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/models/pull-request-checkout.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/items/reviews-item.js');
require('../../lib/controllers/editor-comment-decorations-controller.js');
require('../../lib/atom/decoration.js');
require('../../index2.js');
require('../../marker.js');
require('../../lib/models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../../lib/models/patch/file.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-comment-translations.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../lib/queries/keys.js');
require('../../lib/containers/aggregated-reviews-container.js');
require('../../lib/accumulators/review-comments-accumulator.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/utils/timer.js');
require('../../lib/accumulators/review-summaries-accumulator.js');
require('../../moment.js');
require('../../lib/accumulators/review-threads-accumulator.js');
require('../../lib/containers/pr-patch-container.js');
require('what-the-diff');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/patch/filter.js');
require('../../lib/items/changed-file-item-view.js');
require('../../lib/containers/changed-file-container.js');
require('../../lib/controllers/changed-file-controller.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('dugite');
require('what-the-status');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/hooks/use-config.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/views/loading-view.js');
require('../../lib/hooks/use-workdir-repository.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/items/commit-detail-item-view.js');
require('../../lib/containers/commit-detail-container.js');
require('../../lib/controllers/commit-detail-controller.js');
require('../../lib/views/commit-detail-view.js');
require('../../lib/emoji.js');
require('../../lib/items/commit-preview-item.js');
require('../../lib/items/commit-preview-item-view.js');
require('../../lib/containers/commit-preview-container.js');
require('../../lib/controllers/commit-preview-controller.js');
require('../../lib/items/git-tab-item.js');
require('../../lib/focusable-group.js');
require('../../lib/views/commit-view.js');
require('../../lib/atom/ui/select.js');
require('../../lib/views/co-author-form.js');
require('../../lib/views/recent-commits-view.js');
require('../../lib/views/time-ago.js');
require('../../lib/views/staging-view.js');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/items/git-tab-item-context.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
require('../../lib/items/git-tab-item-view.js');
require('../../lib/containers/git-tab-container.js');
require('../../lib/controllers/git-tab-controller.js');
require('../../lib/hooks/use-mentionable-users.js');
require('../../lib/views/git-tab-view.js');
require('../../lib/controllers/commit-controller.js');
require('../../lib/hooks/use-is-active-pane-item.js');
require('../../lib/controllers/git-tab-header-controller.js');
require('../../lib/views/git-tab-header-view.js');
require('../../lib/controllers/recent-commits-controller.js');
require('../../lib/views/git-identity-view.js');
require('../../lib/items/git-timings-item.js');
require('../../lib/items/github-tab-item.js');
require('../../lib/items/github-tab-item-view.js');
require('../../lib/containers/github-tab-container.js');
require('../../lib/models/operation-state-observer.js');
require('../../lib/models/refresher.js');
require('../../lib/controllers/github-tab-controller.js');
require('../../lib/views/github-tab-view.js');
require('../../lib/containers/github-tab-header-container.js');
require('../../lib/controllers/github-tab-header-controller.js');
require('../../lib/views/github-tab-header-view.js');
require('../../lib/containers/remote-container.js');
require('../../lib/controllers/remote-controller.js');
require('../../lib/controllers/issueish-searches-controller.js');
require('../../lib/models/search.js');
require('../../lib/containers/current-pull-request-container.js');
require('../../lib/controllers/issueish-list-controller.js');
require('../../lib/atom/menu-context.js');
require('../../lib/models/issueish.js');
require('../../lib/models/build-status.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../lib/views/check-run-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/check-suite-view.js');
require('../../lib/views/issueish-list-view.js');
require('../../lib/views/accordion.js');
require('../../lib/views/query-error-tile.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/create-pull-request-tile.js');
require('../../lib/containers/issueish-search-container.js');
require('../../lib/views/github-blank-nolocal.js');
require('../../lib/views/github-blank-noremote.js');
require('../../lib/views/github-blank-uninitialized.js');
require('../../lib/views/remote-selector-view.js');
require('../../lib/items/issueish-detail-item-view.js');
require('../../lib/models/repository.js');
require('../../lib/action-pipeline.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/containers/issueish-detail-container.js');
require('../../lib/controllers/issueish-detail-controller.js');
require('../../lib/views/issue-detail-view.js');
require('../../lib/controllers/issue-timeline-controller.js');
require('../../lib/views/timeline-items/cross-referenced-events-view.js');
require('../../lib/views/timeline-items/cross-referenced-event-view.js');
require('../../lib/views/issueish-badge.js');
require('../../lib/views/timeline-items/issue-comment-view.js');
require('../../lib/periodic-refresher.js');
require('../../lib/views/issueish-timeline-view.js');
require('../../lib/views/timeline-items/commit-comment-thread-view.js');
require('../../lib/views/timeline-items/commit-comment-view.js');
require('../../lib/views/timeline-items/commits-view.js');
require('../../lib/views/timeline-items/commit-view.js');
require('../../lib/views/timeline-items/head-ref-force-pushed-event-view.js');
require('../../lib/views/timeline-items/merged-event-view.js');
require('../../lib/views/timeline-items/pull-request-review-view.js');
require('../../lib/models/review-state.js');
require('../../lib/views/pr-detail-view.js');
require('../../tabs.js');
require('../../lib/controllers/pr-checkout-controller.js');
require('../../lib/models/enableable-operation.js');
require('../../lib/controllers/pr-timeline-controller.js');
require('../../lib/containers/pr-changed-files-container.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/pr-commits-view.js');
require('../../lib/views/pr-commit-view.js');
require('../../lib/views/pr-statuses-view.js');
require('../../lib/views/pr-status-context-view.js');
require('../../lib/views/reviews-footer-view.js');
require('../../lib/hooks/use-github-login.js');
require('../../lib/items/reviews-item-view.js');
require('../../lib/containers/reviews-container.js');
require('../../lib/controllers/reviews-controller.js');
require('../../lib/mutations/add-pr-review-comment.js');
require('../../lib/mutations/delete-pr-review.js');
require('../../lib/mutations/delete-pr-review-comment.js');
require('../../lib/mutations/resolve-review-thread.js');
require('../../lib/mutations/submit-pr-review.js');
require('../../lib/mutations/unresolve-review-thread.js');
require('../../lib/mutations/update-pr-review-comment.js');
require('../../lib/mutations/update-pr-review-summary.js');
require('../../lib/views/reviews-view.js');
require('../../lib/views/actionable-review-view.js');
require('../../lib/views/patch-preview-view.js');
require('../../lib/views/review-comment-view.js');
require('../../lib/views/create-dialog.js');
require('../../lib/containers/create-dialog-container.js');
require('../../lib/controllers/create-dialog-controller.js');
require('../../lib/views/create-dialog-view.js');
require('../../lib/tab-group.js');
require('../../lib/views/dialog-view.js');
require('../../lib/atom/panel.js');
require('../../lib/views/tabbable.js');
require('../../lib/views/directory-select.js');
require('../../lib/views/remote-configuration-view.js');
require('../../lib/views/repository-home-selection-view.js');
require('../../lib/mutations/create-repository.js');
require('../../lib/views/open-commit-dialog.js');
require('../../lib/views/open-issueish-dialog.js');
require('../../lib/controllers/dialogs-controller.js');
require('../../lib/views/clone-dialog.js');
require('../../lib/views/credential-dialog.js');
require('../../lib/views/init-dialog.js');
require('../../lib/controllers/discard-actions.js');
require('../../lib/controllers/repository-conflict-controller.js');
require('../../lib/controllers/editor-conflict-controller.js');
require('../../compare-sets.js');
require('../../lib/controllers/conflict-controller.js');
require('../../lib/controllers/status-bar-tile-controller.js');
require('../../lib/views/branch-menu-view.js');
require('../../lib/views/branch-view.js');
require('../../lib/views/changed-files-count-view.js');
require('../../lib/views/github-tile-view.js');
require('../../lib/views/push-pull-view.js');
require('../../lib/controllers/tab-tracker.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/models/style-calculator.js');
require('../../lib/models/workdir-cache.js');
require('../../lib/models/workdir-context.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/workdir-context-pool.js');
require('../../lib/switchboard.js');
require('../../lib/yardstick.js');
require('../../dedent.js');
require('../utils.js');
require('electron');

// Shared setup for the integration specs: the whole package, activated in
// the spec window's own Pulsar environment.
//
// Port change: the original built a separate Atom environment per test. Much
// of the package reaches the global `atom` directly, so these specs activate
// it against the spec window's environment instead; Pulsar's spec helper
// resets that environment (`atom.reset()`) after every spec. A "restart" is
// simulated by serializing and deserializing the workspace, as Pulsar does.
async function setup(options = {}) {
  jasmine.useRealClock();
  if (!jasmine.isSpy(console.warn)) spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
  let workspaceElement = atom.views.getView(atom.workspace);
  jasmine.attachToDOM(workspaceElement);
  workspaceElement.focus();
  await options.initAtomEnv?.();
  let projectDirs = await Promise.all((options.initialRoots ?? []).map(fixture => spec_helpers.cloneRepository(fixture)));
  atom.project.setPaths(projectDirs, {
    mustExist: true,
    exact: true
  });
  let configDirPath = options.configDirPath ?? lib_helpers.temp.mkdirSync('github-config-');
  await options.initConfigDir?.(configDirPath);
  let loginModel = new lib_models_githubLoginModel(lib_shared_keytarStrategy.InMemoryStrategy);
  let githubPackage = new lib_githubPackage.default({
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
    configDirPath,
    loginModel
  });
  // As Pulsar would from package.json, but bound to this package instance.
  let disposables = Object.entries(lib_packageConfig.metadata.deserializers).map(([name, method]) => {
    let deserialize = githubPackage[method];
    return atom.deserializers.add({
      name,
      deserialize: deserialize.bind(githubPackage)
    });
  });
  await githubPackage.activate(options.state ?? {});
  return {
    githubPackage,
    loginModel,
    projectDirs,
    configDirPath,
    workspaceElement,
    disposables
  };
}
async function teardown(context) {
  await context.githubPackage.deactivate();
  for (let d of context.disposables) d.dispose();
}
/** A config file marking that the package has run before. */
const markNotFirstRun = configDirPath => index.fs.writeFile(path.join(configDirPath, `${lib_packageConfig.PACKAGE_NAME}.cson`), '#', {
  encoding: 'utf8'
});
const markFirstRun = configDirPath => index.fs.remove(path.join(configDirPath, `${lib_packageConfig.PACKAGE_NAME}.cson`));

exports.markFirstRun = markFirstRun;
exports.markNotFirstRun = markNotFirstRun;
exports.setup = setup;
exports.teardown = teardown;
