'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var lib_atom_paneItem = require('../atom/pane-item.js');
var lib_containers_gitTabContainer = require('../containers/git-tab-container.js');
require('../../web-A_fTijwr.js');
require('../../event-kit-C8-2dERA.js');
require('atom');
require('../atom/uri-pattern.js');
require('url');
require('./stub-item.js');
require('../models/commit.js');
require('../models/author.js');
require('../models/patch/builder.js');
require('../models/patch/file.js');
require('../models/patch/file-patch.js');
require('../../helpers-DimZuspN.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../index-Bd1Ept0Z.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../index-Cpnpdtc7.js');
require('../views/loading-view.js');
require('../../index-Br9Te2i6.js');
require('../atom/commands.js');
require('../atom/octicon.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./commit-detail-item.js');
require('../containers/commit-detail-container.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('../controllers/commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../moment-CqgAsJ81.js');
require('./issueish-detail-item.js');
require('../models/patch/patch-buffer.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/branch.js');
require('../controllers/git-tab-controller.js');
require('../views/git-tab-view.js');
require('../views/staging-view.js');
require('../../index-CIp3_uWr.js');
require('electron');
require('../models/composite-list-selection.js');
require('../models/list-selection.js');
require('../models/conflicts/resolution-progress.js');
require('../views/file-patch-list-item-view.js');
require('../views/merge-conflict-list-item-view.js');
require('../views/git-identity-view.js');
require('../controllers/git-tab-header-controller.js');
require('../views/git-tab-header-view.js');
require('../controllers/commit-controller.js');
require('../hooks/use-is-active-pane-item.js');
require('./commit-preview-item.js');
require('../containers/commit-preview-container.js');
require('../controllers/commit-preview-controller.js');
require('../views/commit-view.js');
require('../controllers/recent-commits-controller.js');
require('../views/recent-commits-view.js');
require('../views/time-ago.js');
require('../models/user-store.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../../git-shell-out-strategy-Chrx3bGS.js');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../views/git-timings-view.js');
require('../worker-manager.js');
require('querystring');
require('../models/branch-set.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');

function GitTabItemView(props) {
  const paneItemContextValue = solid.useContext(lib_atom_paneItem.PaneItemContext);
  if (!paneItemContextValue) {
    throw new Error('Must exist beneath a PaneItem component');
  }
  // const { openItem: item } = paneItemContextValue;
  // let [_, rest] = splitProps(props, ['paneItem']);
  // let refStagingView: HTMLElement;
  // let refCommitController: HTMLElement;
  // let refRecentCommitsController: HTMLElement;
  // console.log('GitTabItemView ref:', props.ref, performance.now());
  solid.createEffect(() => {
    console.log('[GitTabItemView] props.repository:', props.repository);
  });
  solid.createEffect(() => {
    console.log('[GitTabItemView] props.repositoryState:', props.repositoryState);
  });
  const getWorkingDirectory = () => props.repository.getWorkingDirectoryPath();
  lib_atom_paneItem.useOverridePaneItem({
    ...GitTabPaneItem.OVERRIDES,
    getWorkingDirectory() {
      return getWorkingDirectory();
    }
  });
  solid.createEffect(() => {
    console.error(`[GitTabItemView] PROPS.REPOSITORY __ACTUALLY__ CHANGED!`, props.repository, props.repository.state);
  });
  return solid.createComponent(lib_containers_gitTabContainer, props);
}
// const GitTabItem = {
//   URI_PATTERN: 'atomx-github-solidjs://dock-item/git',
//   buildURI () {
//     return this.URI_PATTERN;
//   },
//   View: GitTabItemView
// };
// export default GitTabItem;
const GitTabPaneItem = {
  URI_PATTERN: 'atomx-github-solidjs://dock-item/git',
  buildURI() {
    return this.URI_PATTERN;
  },
  OVERRIDES: {
    getTitle() {
      return 'Git';
    },
    getIconName() {
      return 'git-commit';
    },
    getDefaultLocation() {
      return 'right';
    },
    getPreferredWidth() {
      return 400;
    }
  },
  View: GitTabItemView
};

module.exports = GitTabPaneItem;
