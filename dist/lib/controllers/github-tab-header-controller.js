'use strict';

var atom = require('atom');
var solid = require('../../solid.js');
var lib_helpers = require('../../helpers.js');
var lib_utils_console = require('../../console.js');
var lib_views_githubTabHeaderView = require('../views/github-tab-header-view.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');

const DEBUG = false;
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
    if (!lib_helpers.eventHasTargetValue(event)) return;
    if (changingWorkDir() !== null) return;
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
