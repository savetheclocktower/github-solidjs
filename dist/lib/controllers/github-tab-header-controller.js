'use strict';

var atom = require('atom');
var solid = require('../../solid.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_utils_console = require('../../console.js');
var lib_views_githubTabHeaderView = require('../views/github-tab-header-view.js');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../../web.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[GithubTabHeaderController]', {
  enabled: DEBUG
});
function GithubTabHeaderController(props) {
  CONSOLE.log('Rendering with props:', props, 'and workdirs', props.getCurrentWorkDirs());
  let [changingLock, setChangingLock] = solid.createSignal(null);
  let [changingWorkDir, setChangingWorkDir] = solid.createSignal(null);
  let [currentWorkDirs, setCurrentWorkDirs] = solid.createSignal(props.getCurrentWorkDirs());
  solid.createEffect(() => {
    CONSOLE.log('currentWorkDirs signal is', currentWorkDirs());
  });
  let sub = new atom.Disposable();
  const resetWorkDirs = () => {
    CONSOLE.log('New work dirs are', props.getCurrentWorkDirs());
    setCurrentWorkDirs(props.getCurrentWorkDirs());
  };
  solid.createEffect(solid.on(() => props.onDidChangeWorkDirs, onDidChangeWorkDirs => {
    sub.dispose();
    sub = onDidChangeWorkDirs(resetWorkDirs);
  }));
  solid.onCleanup(() => sub.dispose());
  const workDir = () => changingWorkDir() !== null ? changingWorkDir() : props.currentWorkDir;
  const contextLocked = () => changingLock() !== null ? changingLock() : props.contextLocked;
  const handleLockToggle = async () => {
    if (changingLock() !== null) return;
    let workdir = workDir();
    if (typeof workdir !== 'string') return;
    const nextLock = !props.contextLocked;
    try {
      setChangingLock(nextLock);
      await props.setContextLock(workdir, nextLock);
    } finally {
      setChangingLock(null);
    }
  };
  const handleWorkDirChange = async event => {
    if (!lib_gitPromptServer.eventHasTargetValue(event)) return;
    if (!changingWorkDir()) return;
    let nextWorkDir = event.target.value;
    try {
      setChangingWorkDir(nextWorkDir);
      await props.changeWorkingDirectory(nextWorkDir);
    } finally {
      setChangingWorkDir(null);
    }
  };
  return solid.createComponent(lib_views_githubTabHeaderView, {
    get user() {
      return props.user;
    },
    get workdir() {
      return workDir();
    },
    get workdirs() {
      return currentWorkDirs();
    },
    get contextLocked() {
      return contextLocked();
    },
    get changingWorkDir() {
      return changingWorkDir() !== null;
    },
    get changingLock() {
      return changingLock() !== null;
    },
    handleWorkDirChange: handleWorkDirChange,
    handleLockToggle: handleLockToggle
  });
}

module.exports = GithubTabHeaderController;
