'use strict';

var atom = require('atom');
var solid = require('../../solid.js');
var lib_models_author = require('../models/author.js');
var lib_views_gitTabHeaderView = require('../views/git-tab-header-view.js');
require('../../web.js');
require('path');
require('../atom/octicon.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');

function GitTabHeaderController(props) {
  const [currentWorkDirs, setCurrentWorkDirs] = solid.createSignal([]);
  const [committer, setCommitter] = solid.createSignal(lib_models_author.NULL_AUTHOR);
  const [changingLock, setChangingLock] = solid.createSignal(null);
  const [changingWorkDir, setChangingWorkDir] = solid.createSignal(null);
  let sub = new atom.CompositeDisposable();
  solid.createEffect(solid.on(
  // Whenever the `getCommitter` function or either of the event handlers
  // changes, set up these subscriptions again.
  [() => props.onDidChangeWorkDirs, () => props.onDidUpdateRepo, () => props.getCommitter], ([onDidChangeWorkDirs, onDidUpdateRepo, getCommitter]) => {
    sub.dispose();
    sub = new atom.CompositeDisposable();
    sub.add(onDidChangeWorkDirs(resetWorkDirs), onDidUpdateRepo(() => fetchCommitter(getCommitter)));
  }));
  const fetchCommitter = async getCommitter => {
    let newCommitter = await getCommitter();
    setCommitter(newCommitter);
  };
  // Whenever the `getCommitter` function prop changes, it should trigger a new
  // retrieval of the committer for storing locally.
  solid.createEffect(() => fetchCommitter(props.getCommitter));
  const fetchCurrentWorkDirs = async getCurrentWorkDirs => {
    setCurrentWorkDirs(Array.from(await getCurrentWorkDirs()));
  };
  // Whenever the `getCurrentWorkDirs` function prop changes, it should trigger
  // a new retrieval of the current work directories for storing locally.
  solid.createEffect(() => fetchCurrentWorkDirs(props.getCurrentWorkDirs));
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
    let {
      target
    } = event;
    if (!target || !(target instanceof HTMLInputElement)) return;
    const nextWorkDir = target?.value;
    try {
      setChangingWorkDir(nextWorkDir);
      await props.changeWorkingDirectory(nextWorkDir);
    } finally {
      setChangingWorkDir(null);
    }
  };
  const resetWorkDirs = _event => setCurrentWorkDirs([]);
  const getWorkDir = () => {
    return changingWorkDir() ?? props.currentWorkDir ?? null;
  };
  const getLocked = () => {
    return changingLock() ?? props.contextLocked;
  };
  const updateCommitter = async () => {
    let committer = (await props.getCommitter()) ?? lib_models_author.NULL_AUTHOR;
    setCommitter(committer);
  };
  solid.onMount(() => {
    updateCommitter();
  });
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
