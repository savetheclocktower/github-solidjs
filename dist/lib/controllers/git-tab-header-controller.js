'use strict';

var solid = require('../../solid-z-Hc6QoT.js');
var atom = require('atom');
var lib_models_author = require('../models/author.js');
var lib_views_gitTabHeaderView = require('../views/git-tab-header-view.js');
require('../../web-A_fTijwr.js');
require('path');
require('../atom/octicon.js');
require('../../index-Br9Te2i6.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');

function GitTabHeaderController(props) {
  const [currentWorkDirs, setCurrentWorkDirs] = solid.createSignal(props.getCurrentWorkDirs());
  const [committer, setCommitter] = solid.createSignal(lib_models_author.NULL_AUTHOR);
  const [changingLock, setChangingLock] = solid.createSignal(null);
  const [changingWorkDir, setChangingWorkDir] = solid.createSignal(null);
  let sub = new atom.CompositeDisposable();
  // onMount(() => {
  // });
  const handleGetCommitterUpdate = async getCommitter => {
    sub.dispose();
    sub = new atom.CompositeDisposable();
    sub.add(props.onDidChangeWorkDirs(resetWorkDirs));
    sub.add(props.onDidUpdateRepo(fetchCommitter));
    await fetchCommitter(getCommitter);
  };
  const fetchCommitter = async getCommitter => {
    let newCommitter = await getCommitter();
    console.log('[GitTabHeaderController] setting new committer:', newCommitter);
    setCommitter(newCommitter);
  };
  const fetchCurrentWorkDirs = async getCurrentWorkDirs => {
    setCurrentWorkDirs(await getCurrentWorkDirs());
  };
  solid.createEffect(() => {
    console.log('[GitTabHeaderController] Committer changed to:', props.getCommitter);
    handleGetCommitterUpdate(props.getCommitter);
  });
  solid.createEffect(() => fetchCurrentWorkDirs(props.getCurrentWorkDirs));
  // createEffect((prevGetCommitter) => {
  //   sub.dispose();
  //   sub = new CompositeDisposable();
  //   sub.add(props.onDidChangeWorkDirs(resetWorkDirs));
  //   sub.add(props.onDidUpdateRepo(updateCommitter));
  //   // updateCommitter();
  //   if (props.getCommitter !== prevGetCommitter) {
  //     updateCommitter();
  //   }
  //   return props.getCommitter;
  // }, props.getCommitter);
  solid.onCleanup(() => sub.dispose());
  const handleLockToggle = async () => {
    if (changingLock() !== null) return;
    let nextLock = !props.contextLocked;
    try {
      setChangingLock(nextLock);
      await props.setContextLock(getWorkDir(), nextLock);
    } finally {
      setChangingLock(null);
    }
  };
  const handleWorkDirSelect = async event => {
    if (changingWorkDir() !== null) return;
    const nextWorkDir = event.target.value;
    try {
      setChangingWorkDir(nextWorkDir);
      await props.changeWorkingDirectory(nextWorkDir);
    } finally {
      setChangingWorkDir(null);
    }
  };
  const resetWorkDirs = () => setCurrentWorkDirs([]);
  const getWorkDir = () => {
    return changingWorkDir() ?? props.currentWorkDir;
  };
  const getLocked = () => {
    return changingLock() ?? props.contextLocked;
  };
  return solid.createComponent(lib_views_gitTabHeaderView, {
    get committer() {
      return committer();
    },
    get workdir() {
      return getWorkDir();
    },
    get workdirs() {
      return currentWorkDirs();
    },
    get contextLocked() {
      return getLocked();
    },
    get changingWorkDir() {
      return changingWorkDir() !== null;
    },
    get changingLock() {
      return changingLock() !== null;
    },
    get handleAvatarClick() {
      return props.onDidClickAvatar;
    },
    handleWorkDirSelect: handleWorkDirSelect,
    handleLockToggle: handleLockToggle
  });
}

module.exports = GitTabHeaderController;
