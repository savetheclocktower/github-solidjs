'use strict';

var lib_packageConfig = require('../package-config.js');
var atom = require('atom');
var eventKit = require('../../event-kit.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');
var lib_views_createDialogView = require('../views/create-dialog-view.js');
require('../atom-environment.js');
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
  const [params, setParams] = solid.createSignal({});
  const projectHome = lib_hooks_useConfig.useConfig(props.config);
  const repoName = new atom.TextBuffer({
    text: params().localDir ? path.basename(params().localDir) : ''
  });
  const localPath = new atom.TextBuffer({
    text: params().localDir ?? projectHome()
  });
  const sourceRemoteName = new atom.TextBuffer({
    text: props.config.get(lib_packageConfig.configKey('sourceRemoteName'))
  });
  const acceptIsEnabled = () => {
    return !repoName.isEmpty() && !localPath.isEmpty() && !sourceRemoteName.isEmpty() && props.user !== null;
  };
  const [acceptEnabled, setAcceptEnabled] = solid.createSignal(acceptIsEnabled());
  const [selectedVisibility, setSelectedVisibility] = solid.createSignal('PUBLIC');
  const [selectedProtocol, setSelectedProtocol] = solid.createSignal(props.config.get(lib_packageConfig.configKey('remoteFetchProtocol')));
  const [selectedOwnerID, setSelectedOwnerID] = solid.createSignal(props.user?.id ?? '');
  solid.createEffect(solid.on(() => props.request, req => setParams(req.getParams())));
  const modified = {
    repoName: false,
    localPath: false
  };
  const didChangeRepoName = () => {
    modified.repoName = true;
    if (!modified.localPath) {
      if (localPath.getText() === projectHome()) {
        localPath.setText(path.join(projectHome(), repoName.getText()));
      } else {
        let dirName = path.dirname(localPath.getText());
        localPath.setText(path.join(dirName, repoName.getText()));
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
      repoName.setText(path.basename(localPath.getText()));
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
  const didChangeProtocol = protocol => {
    setSelectedProtocol(protocol);
    writeRemoteFetchProtocolSetting(protocol);
  };
  const readSourceRemoteNameSetting = ({
    newValue
  }) => {
    if (newValue !== sourceRemoteName.getText()) {
      sourceRemoteName.setText(newValue);
    }
  };
  const writeSourceRemoteNameSetting = () => {
    if (props.config.get(lib_packageConfig.configKey('sourceRemoteName')) !== sourceRemoteName.getText()) {
      props.config.set(lib_packageConfig.configKey('sourceRemoteName'), sourceRemoteName.getText());
    }
  };
  const readRemoteFetchProtocolSetting = ({
    newValue
  }) => {
    if (newValue !== selectedProtocol()) {
      setSelectedProtocol(newValue);
    }
  };
  const writeRemoteFetchProtocolSetting = protocol => {
    if (props.config.get(lib_packageConfig.configKey('remoteFetchProtocol')) !== protocol) {
      props.config.set(lib_packageConfig.configKey('remoteFetchProtocol'), protocol);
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
      name: repoName.getText(),
      visibility: selectedVisibility(),
      localPath: localPath.getText(),
      protocol: selectedProtocol(),
      sourceRemoteName: sourceRemoteName.getText()
    });
  };
  let subs = new eventKit.eventKitExports.CompositeDisposable(repoName.onDidChange(didChangeRepoName), localPath.onDidChange(didChangeLocalPath), sourceRemoteName.onDidChange(didChangeSourceRemoteName), props.config.onDidChange(lib_packageConfig.configKey('sourceRemoteName'), readSourceRemoteNameSetting), props.config.onDidChange(lib_packageConfig.configKey('remoteFetchProtocol'), readRemoteFetchProtocolSetting));
  solid.onCleanup(() => subs?.dispose());
  return solid.createComponent(lib_views_createDialogView, solid.mergeProps({
    get selectedOwnerID() {
      return selectedOwnerID();
    },
    repoName: repoName,
    get selectedVisibility() {
      return selectedVisibility();
    },
    localPath: localPath,
    sourceRemoteName: sourceRemoteName,
    get selectedProtocol() {
      return selectedProtocol();
    },
    didChangeOwnerID: didChangeOwnerID,
    didChangeVisibility: didChangeVisibility,
    didChangeProtocol: didChangeProtocol,
    get acceptEnabled() {
      return acceptEnabled();
    },
    accept: accept
  }, props));
}

module.exports = CreateDialogController;
