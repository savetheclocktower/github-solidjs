'use strict';

var atom = require('atom');
var eventKit = require('../../event-kit.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');
var lib_packageConfig = require('../package-config.js');
var lib_views_createDialogView = require('../views/create-dialog-view.js');
require('../hooks/use-model-value.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../tab-group.js');
require('../views/dialog-view.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../helpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../views/tabbable.js');
require('../../index6.js');
require('../atom/atom-text-editor.js');
require('../views/directory-select.js');
require('@electron/remote');
require('../views/remote-configuration-view.js');
require('../views/repository-home-selection-view.js');
require('../../index3.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../queries/keys.js');

function CreateDialogController(props) {
  const {
    config
  } = lib_atomEnvironment.useAtom();
  // A dialog instance serves one request; its parameters don't change.
  const {
    localDir
  } = solid.untrack(() => props.request.getParams());
  const projectHome = lib_hooks_useConfig.useConfig('core.projectHome');
  const sourceRemoteName = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('sourceRemoteName'));
  const selectedProtocol = lib_hooks_useConfig.useConfig(lib_packageConfig.configKey('remoteFetchProtocol'));
  const setSelectedProtocol = newProtocol => {
    config.set(lib_packageConfig.configKey('remoteFetchProtocol'), newProtocol);
  };
  const [selectedOwnerID, setSelectedOwnerID] = solid.createSignal(solid.untrack(() => props.user?.id) ?? '');
  const repoNameBuffer = new atom.TextBuffer({
    text: localDir ? path.basename(localDir) : ''
  });
  const localPathBuffer = new atom.TextBuffer({
    text: localDir || solid.untrack(projectHome)
  });
  const sourceRemoteNameBuffer = new atom.TextBuffer({
    text: sourceRemoteName()
  });
  // Sync the contents of the source remote name buffer with the config
  // setting.
  solid.createEffect(solid.on(sourceRemoteName, value => {
    if (value !== sourceRemoteNameBuffer.getText()) sourceRemoteNameBuffer.setText(value);
  }, {
    defer: true
  }));
  solid.createEffect(solid.on(() => props.user, () => recheckAcceptEnablement(), {
    defer: true
  }));
  const acceptIsEnabled = () => {
    return !repoNameBuffer.isEmpty() && !localPathBuffer.isEmpty() && !sourceRemoteNameBuffer.isEmpty() && props.user !== null;
  };
  const [acceptEnabled, setAcceptEnabled] = solid.createSignal(acceptIsEnabled());
  const [selectedVisibility, setSelectedVisibility] = solid.createSignal('PUBLIC');
  const modified = {
    repoName: false,
    localPath: false
  };
  const didChangeRepoName = () => {
    modified.repoName = true;
    if (!modified.localPath) {
      if (localPathBuffer.getText() === projectHome()) {
        localPathBuffer.setText(path.join(projectHome(), repoNameBuffer.getText()));
      } else {
        let dirName = path.dirname(localPathBuffer.getText());
        localPathBuffer.setText(path.join(dirName, repoNameBuffer.getText()));
      }
      modified.localPath = false;
    }
    recheckAcceptEnablement();
  };
  const didChangeOwnerID = ownerID => {
    setSelectedOwnerID(ownerID);
  };
  const didChangeLocalPath = () => {
    modified.localPath = true;
    if (!modified.repoName) {
      repoNameBuffer.setText(path.basename(localPathBuffer.getText()));
      modified.repoName = false;
    }
    recheckAcceptEnablement();
  };
  const didChangeVisibility = visibility => {
    setSelectedVisibility(visibility);
  };
  const didChangeSourceRemoteName = () => {
    writeSourceRemoteNameSetting();
    recheckAcceptEnablement();
  };
  const writeSourceRemoteNameSetting = () => {
    if (sourceRemoteName() !== sourceRemoteNameBuffer.getText()) {
      config.set(lib_packageConfig.configKey('sourceRemoteName'), sourceRemoteNameBuffer.getText());
    }
  };
  const recheckAcceptEnablement = () => {
    let nextEnablement = acceptIsEnabled();
    if (nextEnablement !== acceptEnabled()) {
      setAcceptEnabled(nextEnablement);
    }
  };
  const accept = () => {
    if (!acceptIsEnabled()) return;
    if (!props.user) return;
    let ownerID = selectedOwnerID() !== '' ? selectedOwnerID() : props.user.id;
    return props.request.accept({
      ownerID,
      name: repoNameBuffer.getText(),
      visibility: selectedVisibility(),
      localPath: localPathBuffer.getText(),
      protocol: selectedProtocol(),
      sourceRemoteName: sourceRemoteNameBuffer.getText()
    });
  };
  const subs = new eventKit.eventKitExports.CompositeDisposable(repoNameBuffer.onDidChange(didChangeRepoName), localPathBuffer.onDidChange(didChangeLocalPath), sourceRemoteNameBuffer.onDidChange(didChangeSourceRemoteName));
  solid.onCleanup(() => subs.dispose());
  return solid.createComponent(lib_views_createDialogView, solid.mergeProps({
    get selectedOwnerID() {
      return selectedOwnerID();
    },
    repoName: repoNameBuffer,
    get selectedVisibility() {
      return selectedVisibility();
    },
    localPath: localPathBuffer,
    sourceRemoteNameBuffer: sourceRemoteNameBuffer,
    get selectedProtocol() {
      return selectedProtocol();
    },
    didChangeOwnerID: didChangeOwnerID,
    didChangeVisibility: didChangeVisibility,
    didChangeProtocol: setSelectedProtocol,
    get acceptEnabled() {
      return acceptEnabled();
    },
    accept: accept
  }, props));
}

module.exports = CreateDialogController;
