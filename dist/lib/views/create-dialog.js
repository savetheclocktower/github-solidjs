'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var index = require('../../index.js');
var lib_containers_createDialogContainer = require('../containers/create-dialog-container.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../index5.js');
require('../models/endpoint.js');
require('../models/model-observer.js');
require('../controllers/create-dialog-controller.js');
require('atom');
require('../../event-kit.js');
require('../hooks/use-config.js');
require('./create-dialog-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../../tab-group.js');
require('./dialog-view.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../worker-manager.js');
require('electron');
require('querystring');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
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
require('../models/repository-states/cache/keys.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
require('./tabbable.js');
require('../../index7.js');
require('./directory-select.js');
require('./remote-configuration-view.js');
require('./repository-home-selection-view.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('../queries/keys.js');

async function createRepository({
  ownerID,
  name,
  visibility,
  localPath,
  protocol,
  sourceRemoteName
}, {
  clone
}) {
  await index.fs.ensureDir(localPath, 0o755);
  // TODO: Mutation
  // const result = await createRepositoryMutation(relayEnvironment, {name, ownerID, visibility});
  // const sourceURL = result.createRepository.repository[protocol === 'ssh' ? 'sshUrl' : 'url'];
  // await clone(sourceURL, localPath, sourceRemoteName);
}
async function publishRepository({
  ownerID,
  name,
  visibility,
  protocol,
  sourceRemoteName
}, {
  repository
}) {
  let defaultBranchName;
  if (repository.isEmpty()) {
    await repository.init();
    defaultBranchName = 'master';
  } else {
    const branchSet = await repository.getBranches();
    const branchNames = new Set(branchSet.getNames());
    if (branchNames.has('master')) {
      defaultBranchName = 'master';
    } else {
      const head = branchSet.getHeadBranch();
      if (head.isPresent()) {
        defaultBranchName = head.getName();
      }
    }
  }
  if (!defaultBranchName) {
    throw new Error('Unable to determine the desired default branch from the repository');
  }
  // TODO
  // const result = await createRepositoryMutation(relayEnvironment, {
  //   name,
  //   ownerID,
  //   visibility
  // });
  // const sourceURL =
  //   result.createRepository.repository[protocol === 'ssh' ? 'sshUrl' : 'url'];
  // const remote = await repository.addRemote(sourceRemoteName, sourceURL);
  //
  // if (!wasEmpty) {
  //   await repository.push(defaultBranchName, { remote, setUpstream: true });
  // }
}
function CreateDialog(props) {
  return solid.createComponent(lib_containers_createDialogContainer, props);
}

exports.createRepository = createRepository;
exports.default = CreateDialog;
exports.publishRepository = publishRepository;
