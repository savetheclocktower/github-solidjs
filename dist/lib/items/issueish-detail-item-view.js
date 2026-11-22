'use strict';

var atom = require('atom');
var solid = require('../../solid.js');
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
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('child_process');
require('dugite');
require('os');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('events');
require('./changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('./file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../models/patch/file.js');
require('../package-config.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../worker-manager.js');
require('electron');
require('querystring');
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
require('../models/repository-states/absent.js');
require('../models/repository-states/absent-guess.js');
require('../models/repository-states/loading.js');
require('../models/repository-states/loading-guess.js');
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
require('../../index3.js');
require('../controllers/issueish-detail-controller.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('./commit-detail-item.js');
require('./reviews-item.js');
require('../views/issue-detail-view.js');
require('../controllers/issue-timeline-controller.js');
require('../views/timeline-items/cross-referenced-events-view.js');
require('../views/timeline-items/crossed-referenced-event-view.js');
require('../views/timeline-items/issue-comment-view.js');
require('../views/emoji-reactions-view.js');
require('../atom/tooltip.js');
require('../controllers/reaction-picker-controller.js');
require('../views/reaction-picker-view.js');
require('../views/pr-detail-view.js');
require('../controllers/emoji-reactions-controller.js');
require('../mutations/add-reaction.js');
require('../hooks/use-github-client.js');
require('../views/query-error-view.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../mutations/remove-reaction.js');
require('../controllers/pr-checkout-controller.js');
require('../models/enableable-operation.js');
require('../periodic-refresher.js');
require('../queries/keys.js');
require('../views/checkout-button.js');
require('../views/github-dotcom-markdown.js');
require('./issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('./user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../views/issueish-link.js');
require('../views/issueish-badge.js');
require('../views/pr-commits-view.js');
require('../views/pr-commit-view.js');
require('../../moment.js');
require('../../index5.js');
require('../views/pr-statuses-view.js');
require('../models/build-status.js');
require('../accumulators/check-suites-accumulator.js');
require('../views/check-run-view.js');
require('../views/check-suite-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/check-runs-accumulator.js');
require('../views/pr-status-context-view.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/reviews-footer-view.js');
require('../containers/aggregated-reviews-container.js');
require('../accumulators/review-summaries-accumulator.js');
require('../accumulators/review-threads-accumulator.js');
require('../accumulators/review-comments-accumulator.js');

/** The view for an {@link IssueishDetailItem}. */
function IssueishDetailItemView(rawProps) {
  const props = solid.mergeProps({
    initSelectedTab: lib_items_issueishDetailItem.SubTab.OVERVIEW
  }, rawProps);
  const item = props.item;
  const emitter = new atom.Emitter();
  solid.onCleanup(() => emitter.dispose());
  // The view can navigate to a different issueish (`switchToIssueish`), so
  // which one it shows is view state, seeded from the item.
  const [state, setState] = solid.createSignal({
    host: item.host,
    owner: item.owner,
    repo: item.repo,
    issueishNumber: item.issueishNumber,
    initChangedFilePath: '',
    initChangedFilePosition: 0,
    selectedTab: props.initSelectedTab
  });
  const [currentRepository, setCurrentRepository] = solid.createSignal(item.workingDirectory === '' ? lib_models_repository.absent() : props.workdirContextPool.add(item.workingDirectory).getRepository());
  const switchToIssueish = async (owner, repo, number) => {
    let {
      host
    } = state();
    let nextRepository;
    if (await currentRepository().hasGitHubRemote(host, owner, repo)) {
      nextRepository = currentRepository();
    } else {
      nextRepository = (await props.workdirContextPool.getMatchingContext(host, owner, repo))?.getRepository();
    }
    if (!nextRepository) {
      throw new Error('Could not determine repository');
    }
    setState(prev => ({
      ...prev,
      owner,
      repo,
      issueishNumber: number
    }));
    setCurrentRepository(nextRepository);
  };
  solid.onMount(() => {
    if (currentRepository().isAbsent()) {
      switchToIssueish(item.owner, item.repo, item.issueishNumber);
    }
  });
  const openFilesTab = ({
    changedFilePath,
    changedFilePosition
  }) => {
    setState(prev => ({
      ...prev,
      selectedTab: lib_items_issueishDetailItem.SubTab.FILES,
      initChangedFilePath: changedFilePath,
      initChangedFilePosition: changedFilePosition
    }));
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
      return lib_models_endpoint.getEndpoint(state().host);
    },
    get owner() {
      return state().owner;
    },
    get repo() {
      return state().repo;
    },
    get issueishNumber() {
      return state().issueishNumber;
    },
    get initChangedFilePath() {
      return state().initChangedFilePath;
    },
    get initChangedFilePosition() {
      return state().initChangedFilePosition;
    },
    get selectedTab() {
      return state().selectedTab;
    },
    onTabSelected: onTabSelected,
    onOpenFilesTab: onOpenFilesTab,
    get repository() {
      return currentRepository();
    },
    get workspace() {
      return props.workspace;
    },
    get loginModel() {
      return props.loginModel;
    },
    onTitleChange: title => item.setTitle(title),
    switchToIssueish: switchToIssueish,
    get commands() {
      return props.commands;
    },
    get keymaps() {
      return props.keymaps;
    },
    get tooltips() {
      return props.tooltips;
    },
    get config() {
      return props.config;
    },
    destroy: () => item.destroy(),
    itemType: "IssueishDetailItem",
    refEditor: editor => item.didEmbedTextEditor(editor)
  });
}

module.exports = IssueishDetailItemView;
