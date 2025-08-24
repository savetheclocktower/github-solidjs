'use strict';

var atom = require('atom');
var eventKit = require('../../event-kit-C8-2dERA.js');
var path = require('path');
var solid = require('../../solid-z-Hc6QoT.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');

function BareCreateDialogController(props) {
  const [params, setParams] = solid.createSignal({});
  const projectHome = lib_hooks_useConfig.useConfig(props.config, 'core.projectHome');
  const repoName = new atom.TextBuffer({
    text: params().localDir ? path.basename(params().localDir) : ''
  });
  const localPath = new atom.TextBuffer({
    text: params().localDir ?? projectHome()
  });
  const sourceRemoteName = new atom.TextBuffer({
    text: props.config.get('github.sourceRemoteName')
  });
  const acceptIsEnabled = () => {
    return !repoName.isEmpty() && !localPath.isEmpty() && !sourceRemoteName.isEmpty() && props.user !== null;
  };
  const [acceptEnabled, setAcceptEnabled] = solid.createSignal(acceptIsEnabled());
  const [selectedVisibility, setSelectedVisibility] = solid.createSignal('PUBLIC');
  const [selectedProtocol, setSelectedProtocol] = solid.createSignal(props.config.get('github.remoteFetchProtocol'));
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
  const didChangeLocalPath = () => {
    modified.localPath = true;
    if (!modified.repoName) {
      repoName.setText(path.basename(localPath.getText()));
      modified.repoName = false;
    }
    recheckAcceptEnablement();
  };
  const didChangeSourceRemoteName = () => {
    writeSourceRemoteNameSetting();
    recheckAcceptEnablement();
  };
  const writeSourceRemoteNameSetting = () => {
    if (props.config.get('github.sourceRemoteName') !== sourceRemoteName.getText()) {
      props.config.set('github.sourceRemoteName', sourceRemoteName.getText());
    }
  };
  const recheckAcceptEnablement = () => {
    let nextEnablement = acceptIsEnabled();
    if (nextEnablement !== acceptEnabled()) {
      setAcceptEnabled(nextEnablement);
    }
  };
  const readSourceRemoteNameSetting = ({
    newValue
  }) => {
    if (newValue !== sourceRemoteName.getText()) {
      sourceRemoteName.setText(newValue);
    }
  };
  const readRemoteFetchProtocolSetting = ({
    newValue
  }) => {
    if (newValue !== selectedProtocol()) {
      setSelectedProtocol(newValue);
    }
  };
  new eventKit.eventKitExports.CompositeDisposable(repoName.onDidChange(didChangeRepoName), localPath.onDidChange(didChangeLocalPath), sourceRemoteName.onDidChange(didChangeSourceRemoteName), props.config.onDidChange('github.sourceRemoteName', readSourceRemoteNameSetting), props.config.onDidChange('github.remoteFetchProtocol', readRemoteFetchProtocolSetting));
  return solid.createComponent(CreateDialogView, {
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
    }
  });
}

exports.BareCreateDialogController = BareCreateDialogController;
