'use strict';

var atom = require('atom');
var eventKit = require('../../event-kit.js');
var path = require('path');
var solid = require('../../solid.js');
var lib_hooks_useConfig = require('../hooks/use-config.js');
var lib_views_createDialogView = require('../views/create-dialog-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../../_commonjsHelpers.js');
require('../../tab-group.js');
require('../views/dialog-view.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../worker-manager.js');
require('electron');
require('querystring');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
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
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../atom/keystroke.js');
require('../views/loading-view.js');
require('../views/tabbable.js');
require('../../index7.js');
require('../views/directory-select.js');
require('../views/remote-configuration-view.js');
require('../views/repository-home-selection-view.js');
require('../../index5.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('../views/query-error-view.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');

function CreateDialogController(props) {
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
    if (props.config.get('github.sourceRemoteName') !== sourceRemoteName.getText()) {
      props.config.set('github.sourceRemoteName', sourceRemoteName.getText());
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
    if (props.config.get('github.remoteFetchProtocol') !== protocol) {
      props.config.set('github.remoteFetchProtocol', protocol);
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
  let subs = new eventKit.eventKitExports.CompositeDisposable(repoName.onDidChange(didChangeRepoName), localPath.onDidChange(didChangeLocalPath), sourceRemoteName.onDidChange(didChangeSourceRemoteName), props.config.onDidChange('github.sourceRemoteName', readSourceRemoteNameSetting), props.config.onDidChange('github.remoteFetchProtocol', readRemoteFetchProtocolSetting));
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
