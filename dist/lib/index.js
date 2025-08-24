'use strict';

var lib_githubPackage = require('./github-package.js');
require('../web-A_fTijwr.js');
require('../solid-z-Hc6QoT.js');
require('atom');
require('../event-kit-C8-2dERA.js');
require('path');
require('../app-BlyzX0sh.js');
require('../index-Bd1Ept0Z.js');
require('../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('./async-queue.js');
require('./controllers/root-controller.js');
require('../index-Cpnpdtc7.js');
require('./atom/commands.js');
require('./atom/pane-item.js');
require('./atom/uri-pattern.js');
require('url');
require('./items/stub-item.js');
require('./atom/status-bar.js');
require('../helpers-DimZuspN.js');
require('os');
require('events');
require('./views/loading-view.js');
require('./models/author.js');
require('../index-Br9Te2i6.js');
require('./atom/octicon.js');
require('./atom/button.js');
require('./views/file-patch-meta-view.js');
require('./atom/keystroke.js');
require('./items/commit-detail-item.js');
require('./containers/commit-detail-container.js');
require('./views/observe-model.js');
require('./models/model-observer.js');
require('./controllers/commit-detail-controller.js');
require('./views/commit-detail-view.js');
require('../index-CtnYcQC_.js');
require('../moment-CqgAsJ81.js');
require('./items/issueish-detail-item.js');
require('./models/patch/file.js');
require('./models/patch/patch-buffer.js');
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
require('../git-shell-out-strategy-Chrx3bGS.js');
require('../index-CIp3_uWr.js');
require('electron');
require('child_process');
require('dugite');
require('what-the-status');
require('./git-prompt-server.js');
require('net');
require('./git-temp-dir.js');
require('./views/git-timings-view.js');
require('./worker-manager.js');
require('querystring');
require('./models/branch-set.js');
require('./models/branch.js');
require('./models/commit.js');
require('./models/patch/builder.js');
require('./models/patch/file-patch.js');
require('./models/patch/patch.js');
require('./models/patch/hunk.js');
require('./models/patch/region.js');
require('./models/patch/multi-file-patch.js');
require('./models/operation-states.js');
require('./models/remote-set.js');
require('./models/remote.js');
require('./models/repository-states/cache/keys.js');
require('./items/commit-preview-item.js');
require('./containers/commit-preview-container.js');
require('./controllers/commit-preview-controller.js');
require('./items/git-tab-item.js');
require('./containers/git-tab-container.js');
require('./controllers/git-tab-controller.js');
require('./views/git-tab-view.js');
require('./views/staging-view.js');
require('./models/composite-list-selection.js');
require('./models/list-selection.js');
require('./models/conflicts/resolution-progress.js');
require('./views/file-patch-list-item-view.js');
require('./views/merge-conflict-list-item-view.js');
require('./views/git-identity-view.js');
require('./controllers/git-tab-header-controller.js');
require('./views/git-tab-header-view.js');
require('./controllers/commit-controller.js');
require('./hooks/use-is-active-pane-item.js');
require('./views/commit-view.js');
require('./controllers/recent-commits-controller.js');
require('./views/recent-commits-view.js');
require('./views/time-ago.js');
require('./models/user-store.js');
require('./shared/keytar-strategy.js');
require('./items/github-tab-item.js');
require('./containers/github-tab-container.js');
require('../relay-network-layer-manager-C6l7tjqR.js');
require('./views/create-dialog.js');
require('./containers/create-dialog-container.js');
require('./mutations/create-repository.js');
require('./views/open-commit-dialog.js');
require('./views/dialog-view.js');
require('./atom/panel.js');
require('./views/tabbable.js');
require('../tab-group-CL6j4xG9.js');
require('./views/open-issueish-dialog.js');
require('./controllers/dialogs-controller.js');
require('./views/credential-dialog.js');
require('./controllers/repository-conflict-controller.js');
require('./controllers/editor-conflict-controller.js');
require('../compare-sets-DSk7FK18.js');
require('./controllers/conflict-controller.js');
require('./controllers/status-bar-tile-controller.js');
require('./views/branch-view.js');
require('./views/changed-files-count-view.js');
require('./views/push-pull-view.js');
require('./get-repo-pipeline-manager.js');
require('./action-pipeline.js');
require('./models/github-login-model.js');
require('crypto');
require('./models/repository.js');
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
