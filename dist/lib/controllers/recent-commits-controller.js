'use strict';

var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_focusableGroup = require('../focusable-group.js');
var lib_items_commitDetailItem = require('../items/commit-detail-item.js');
var lib_views_recentCommitsView = require('../views/recent-commits-view.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../moment.js');
require('../../index5.js');
require('../atom/commands.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../models/author.js');
require('../views/time-ago.js');

function RecentCommitsController(props) {
  const {
    commands,
    workspace
  } = lib_atomEnvironment.useAtom();
  const [selectedCommitSha, setSelectedCommitSha] = solid.createSignal('');
  // When a commit from this repository becomes the active pane item, select
  // it in the list.
  const updateSelectedCommit = () => {
    const workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return;
    const activeItem = workspace.getActivePaneItem();
    if (!(activeItem instanceof lib_items_commitDetailItem)) return;
    if (activeItem.getWorkingDirectory() !== workdir) return;
    if (activeItem.getSha() !== selectedCommitSha()) {
      setSelectedCommitSha(activeItem.getSha());
    }
  };
  solid.onMount(() => {
    const sub = workspace.onDidChangeActivePaneItem(updateSelectedCommit);
    solid.onCleanup(() => sub.dispose());
    updateSelectedCommit();
  });
  const focusGroup = solid.useContext(lib_focusableGroup.FocusableGroupContext);
  const openCommit = async ({
    sha,
    preserveFocus
  }) => {
    console.log('[RecentCommitsController] openCommit:', sha);
    const workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) {
      console.error(`[RecentCommitsController] No workdir!`);
      return;
    }
    const uri = lib_items_commitDetailItem.buildURI(workdir, sha);
    console.log('[RecentCommitsController] Opening URI:', uri);
    const item = await workspace.open(uri, {
      pending: true
    });
    if (preserveFocus && item instanceof lib_items_commitDetailItem) {
      item.preventFocus();
      void focusGroup?.focus(lib_views_recentCommitsView.RECENT_COMMIT);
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
    const commit = props.commits[newValue];
    if (!commit) return;
    return setSelectedCommitSha(commit.getSha());
  };
  const selectNextCommit = () => setSelectedCommitIndex(prev => prev + 1);
  const selectPreviousCommit = () => setSelectedCommitIndex(prev => Math.max(prev - 1, 0));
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
    commands: commands,
    get clipboard() {
      return atom.clipboard;
    }
  });
}

module.exports = RecentCommitsController;
