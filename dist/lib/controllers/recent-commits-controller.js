'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
require('url');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var lib_views_recentCommitsView = require('../views/recent-commits-view.js');
require('../atom/pane-item.js');
require('../../web-A_fTijwr.js');
require('../../event-kit-C8-2dERA.js');
require('atom');
require('../atom/uri-pattern.js');
require('../items/stub-item.js');
require('../containers/commit-detail-container.js');
require('../../index-Cpnpdtc7.js');
require('../views/observe-model.js');
require('../models/model-observer.js');
require('../views/loading-view.js');
require('./commit-detail-controller.js');
require('../views/commit-detail-view.js');
require('../../index-CtnYcQC_.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('../../moment-CqgAsJ81.js');
require('../atom/commands.js');
require('../../index-Br9Te2i6.js');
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
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return;
    let uri = lib_items_commitDetailItem.buildURI(workdir, sha);
    let item = await props.workspace.open(uri, {
      pending: true
    });
    if (preserveFocus && paneItemCanPreventFocus(item)) {
      item.preventFocus?.();
      setFocus(RecentCommitsController.focus.RECENT_COMMIT);
    }
  };
  const setSelectedCommitIndex = newIndex => {
    let commit = props.commits[newIndex];
    if (!commit) return;
    return setSelectedCommitSha(commit.getSha());
  };
  const selectNextCommit = () => setSelectedCommitIndex(prev => prev + 1);
  const selectPreviousCommit = () => setSelectedCommitIndex(prev => Math.max(prev - 1, 0));
  const setFocus = _x => {
    // TODO
  };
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
