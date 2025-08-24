'use strict';

var solid = require('../../solid.js');
require('url');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var lib_views_recentCommitsView = require('../views/recent-commits-view.js');
require('../atom/pane-item.js');
require('../../web.js');
require('atom');
require('../../event-kit.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('../containers/commit-detail-container.js');
require('../../index2.js');
require('../models/model-observer.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('../../index5.js');
require('../atom/commands.js');
require('../../worker-manager.js');
require('electron');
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
require('../views/loading-view.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../utils/console.js');
require('../../tslib.es6.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/time-ago.js');

function paneItemCanPreventFocus(item) {
  return 'preventFocus' in item && typeof item.preventFocus === 'function';
}
function RecentCommitsController(props) {
  const [selectedCommitSha, setSelectedCommitSha] = solid.createSignal('');
  const openCommit = async ({
    sha,
    preserveFocus
  }) => {
    console.log('[RecentCommitsController] openCommit:', sha);
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) {
      console.error(`[RecentCommitsController] No workdir!`);
      return;
    }
    let uri = lib_items_commitDetailItem.buildURI(workdir, sha);
    console.log('[RecentCommitsController] Opening URI:', uri);
    let item = await props.workspace.open(uri, {
      pending: true
    });
    if (preserveFocus && paneItemCanPreventFocus(item)) {
      item.preventFocus?.();
      // setFocus(RecentCommitsController.focus.RECENT_COMMIT);
    }
  };
  const selectedCommitIndex = () => {
    return props.commits.findIndex(c => c.getSha() === selectedCommitSha());
  };
  const setSelectedCommitIndex = newIndex => {
    let newValue;
    if (typeof newIndex === 'function') {
      newValue = newIndex(selectedCommitIndex());
    } else {
      newValue = newIndex;
    }
    let commit = props.commits[newValue];
    if (!commit) return;
    return setSelectedCommitSha(commit.getSha());
  };
  const selectNextCommit = () => setSelectedCommitIndex(prev => prev + 1);
  const selectPreviousCommit = () => setSelectedCommitIndex(prev => Math.max(prev - 1, 0));
  // const getFocus = () => {
  //   // TODO
  // };
  //
  // const setFocus = (_x) => {
  //   // TODO
  // };
  //
  // const advanceFocusFrom = (focus) => {
  //   // TODO
  // };
  //
  // const retreatFocusFrom = (focus) => {
  //   // TODO
  // };
  let refCommitsView;
  return solid.createComponent(lib_views_recentCommitsView.default, {
    ref(r$) {
      var _ref$ = refCommitsView;
      typeof _ref$ === "function" ? _ref$(r$) : refCommitsView = r$;
    },
    get commits() {
      return props.commits;
    },
    get isLoading() {
      return props.isLoading;
    },
    get undoLastCommit() {
      return props.undoLastCommit;
    },
    openCommit: openCommit,
    selectNextCommit: selectNextCommit,
    selectPreviousCommit: selectPreviousCommit,
    get selectedCommitSha() {
      return selectedCommitSha();
    },
    get commands() {
      return props.commands;
    },
    get clipboard() {
      return atom.clipboard;
    }
  });
}
RecentCommitsController.focus = lib_views_recentCommitsView.default.focus;

module.exports = RecentCommitsController;
