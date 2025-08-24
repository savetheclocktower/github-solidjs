'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var index = require('../../index-Bd1Ept0Z.js');
var lib_containers_createDialogContainer = require('../containers/create-dialog-container.js');
var lib_mutations_createRepository = require('../mutations/create-repository.js');
var solid = require('../../solid-z-Hc6QoT.js');
require('../../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('./observe-model.js');
require('../models/model-observer.js');
require('../models/endpoint.js');

async function createRepository({
  ownerID,
  name,
  visibility,
  localPath,
  protocol,
  sourceRemoteName
}, {
  clone,
  relayEnvironment
}) {
  await index.fs.ensureDir(localPath, 0o755);
  const result = await lib_mutations_createRepository();
  const sourceURL = result.createRepository.repository[protocol === 'ssh' ? 'sshUrl' : 'url'];
  await clone(sourceURL, localPath, sourceRemoteName);
}
async function publishRepository({
  ownerID,
  name,
  visibility,
  protocol,
  sourceRemoteName
}, {
  repository,
  relayEnvironment
}) {
  let defaultBranchName, wasEmpty;
  if (repository.isEmpty()) {
    wasEmpty = true;
    await repository.init();
    defaultBranchName = 'master';
  } else {
    wasEmpty = false;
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
  const result = await lib_mutations_createRepository();
  const sourceURL = result.createRepository.repository[protocol === 'ssh' ? 'sshUrl' : 'url'];
  const remote = await repository.addRemote(sourceRemoteName, sourceURL);
  if (!wasEmpty) {
    await repository.push(defaultBranchName, {
      remote,
      setUpstream: true
    });
  }
}
function CreateDialog(props) {
  return solid.createComponent(lib_containers_createDialogContainer, props);
}

exports.createRepository = createRepository;
exports.default = CreateDialog;
exports.publishRepository = publishRepository;
