'use strict';

var atom = require('atom');
var solid = require('../../solid.js');
var index = require('../../index3.js');
var lib_models_endpoint = require('../models/endpoint.js');
var lib_models_repository = require('../models/repository.js');
var lib_containers_issueishDetailContainer = require('../containers/issueish-detail-container.js');
var lib_items_issueishDetailItem = require('./issueish-detail-item.js');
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
require('../controllers/issueish-detail-controller.js');
require('../atom-environment.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('./commit-detail-item.js');
require('./reviews-item.js');
require('../views/issue-detail-view.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../../use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../views/offline-view.js');
require('../mutations/remove-reaction.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../controllers/issue-timeline-controller.js');
require('../queries/keys.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/time-ago.js');
require('../../moment.js');
require('../views/timeline-items/cross-referenced-event-view.js');
require('../views/issueish-badge.js');
require('../views/issueish-link.js');
require('../views/timeline-items/issue-comment-view.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('./issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('./user-mention-tooltip-item.js');
require('../periodic-refresher.js');
require('../views/issueish-timeline-view.js');
require('../views/timeline-items/commit-comment-thread-view.js');
require('../views/timeline-items/commit-comment-view.js');
require('../views/timeline-items/commits-view.js');
require('../views/timeline-items/commit-view.js');
require('../views/timeline-items/head-ref-force-pushed-event-view.js');
require('../views/timeline-items/merged-event-view.js');
require('../views/timeline-items/pull-request-review-view.js');
require('../models/review-state.js');
require('../views/pr-detail-view.js');
require('../../tabs.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../models/pull-request-checkout.js');
require('../controllers/pr-timeline-controller.js');
require('../containers/pr-changed-files-container.js');
require('../controllers/multi-file-patch-controller.js');
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../../keystroke.js');
require('../views/loading-view.js');
require('../containers/pr-patch-container.js');
require('../models/patch/filter.js');
require('../views/checkout-button.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../emoji.js');
require('../views/pr-statuses-view.js');
require('../models/build-status.js');
require('../hooks/use-pr-checks.js');
require('../accumulators/accumulator.js');
require('../views/check-run-view.js');
require('../views/check-suite-view.js');
require('../views/pr-status-context-view.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/reviews-footer-view.js');
require('../hooks/use-github-login.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-comments-accumulator.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/review-threads-accumulator.js');

/** The view for an {@link IssueishDetailItem}. */
function IssueishDetailItemView(rawProps) {
  const props = solid.mergeProps({
    initSelectedTab: lib_items_issueishDetailItem.SubTab.OVERVIEW
  }, rawProps);
  // `item` never varies over the component lifecycle.
  const item = solid.untrack(() => props.item);
  const emitter = new atom.Emitter();
  solid.onCleanup(() => emitter.dispose());
  // The view can navigate to a different issueish (`switchToIssueish`), so
  // which one it shows is view state, seeded from the item.
  const [state, setState] = index.createStore(solid.untrack(() => ({
    host: item.host,
    owner: item.owner,
    repo: item.repo,
    issueishNumber: item.issueishNumber,
    initChangedFilePath: '',
    initChangedFilePosition: 0,
    // TODO: This isn't plumbed yet; revisit when serialization works.
    selectedTab: item.selectedTab ?? lib_items_issueishDetailItem.SubTab.OVERVIEW,
    repository: item.workingDirectory === '' ? lib_models_repository.absent() : props.workdirContextPool.add(item.workingDirectory).getRepository()
  })));
  solid.createEffect(solid.on(() => state.selectedTab, newTab => item.setSelectedTab(newTab)));
  let latestSwitchId = 0;
  const switchToIssueish = async (owner, repo, number) => {
    // Destructuring breaks reactivity here, but that's fine — we want a
    // snapshot anyway.
    const {
      host,
      repository
    } = state;
    const switchId = ++latestSwitchId;
    let nextRepository;
    if (await repository.hasGitHubRemote(host, owner, repo)) {
      nextRepository = repository;
    } else {
      nextRepository = (await props.workdirContextPool.getMatchingContext(host, owner, repo))?.getRepository() ?? lib_models_repository.absent();
    }
    // Check if a later switch superseded this one.
    if (switchId !== latestSwitchId) return;
    setState({
      owner,
      repo,
      issueishNumber: number,
      repository: nextRepository
    });
  };
  solid.onMount(() => {
    if (state.repository.isAbsent()) {
      switchToIssueish(item.owner, item.repo, item.issueishNumber);
    }
  });
  const openFilesTab = ({
    changedFilePath,
    changedFilePosition
  }) => {
    setState({
      selectedTab: lib_items_issueishDetailItem.SubTab.FILES,
      initChangedFilePath: changedFilePath,
      initChangedFilePosition: changedFilePosition
    });
    emitter.emit('on-open-files-tab', {
      changedFilePath,
      changedFilePosition
    });
  };
  const onTabSelected = index => {
    setState(prev => ({
      ...prev,
      selectedTab: index,
      initChangedFilePath: '',
      initChangedFilePosition: 0
    }));
  };
  const onOpenFilesTab = callback => {
    return emitter.on('on-open-files-tab', callback);
  };
  // E.g., the Reviews pane asking to show a particular file's diff.
  const filesTabRequests = item.onDidRequestFilesTab(openFilesTab);
  solid.onCleanup(() => filesTabRequests.dispose());
  return solid.createComponent(lib_containers_issueishDetailContainer.default, {
    get endpoint() {
      return lib_models_endpoint.getEndpoint(state.host);
    },
    get owner() {
      return state.owner;
    },
    get repo() {
      return state.repo;
    },
    get issueishNumber() {
      return state.issueishNumber;
    },
    get initChangedFilePath() {
      return state.initChangedFilePath;
    },
    get initChangedFilePosition() {
      return state.initChangedFilePosition;
    },
    get selectedTab() {
      return state.selectedTab;
    },
    onTabSelected: onTabSelected,
    onOpenFilesTab: onOpenFilesTab,
    get repository() {
      return state.repository;
    },
    get loginModel() {
      return props.loginModel;
    },
    onTitleChange: title => item.setTitle(title),
    switchToIssueish: switchToIssueish,
    destroy: () => item.destroy(),
    itemType: "IssueishDetailItem",
    refEditor: editor => item.didEmbedTextEditor(editor)
  });
}

module.exports = IssueishDetailItemView;
