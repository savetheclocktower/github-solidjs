'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var index = require('../../index.js');
var lib_containers_createDialogContainer = require('../containers/create-dialog-container.js');
var lib_mutations_createRepository = require('../mutations/create-repository.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../index3.js');
require('../models/endpoint.js');
require('../controllers/create-dialog-controller.js');
require('atom');
require('../../event-kit.js');
require('../atom-environment.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../package-config.js');
require('../../package-json.js');
require('./create-dialog-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../tab-group.js');
require('./dialog-view.js');
require('../atom/commands.js');
require('../atom/panel.js');
require('../../helpers.js');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('./tabbable.js');
require('../atom/atom-text-editor.js');
require('../atom/ui/select.js');
require('./directory-select.js');
require('@electron/remote');
require('./remote-configuration-view.js');
require('./repository-home-selection-view.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../../use-github-client.js');
require('../../console.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('./offline-view.js');
require('../queries/keys.js');
require('../../composite-git-strategy.js');
require('../async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/repository-states/cache/keys.js');
require('./git-timings-view.js');

async function createRepository({
  ownerID,
  name,
  visibility,
  localPath,
  protocol,
  sourceRemoteName
}, {
  clone,
  client
}) {
  await index.fs.ensureDir(localPath, 0o755);
  const repository = await lib_mutations_createRepository.default(client, {
    name,
    ownerID,
    visibility: visibility
  });
  const sourceURL = protocol === 'ssh' ? repository.sshUrl : repository.url;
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
  client,
  token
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
  // A SHA-256 repository can only be pushed to a SHA-256 remote, and only
  // REST can create one. (`git init` sets this config key, so this also
  // covers the `wasEmpty` case, where `init.defaultObjectFormat` decides.)
  const objectFormat = await repository.getConfig('extensions.objectFormat');
  const params = {
    name,
    ownerID,
    visibility: visibility
  };
  const created = objectFormat === 'sha256' ? await lib_mutations_createRepository.createSha256RepositoryViaRest(client, token, params) : await lib_mutations_createRepository.default(client, params);
  const sourceURL = protocol === 'ssh' ? created.sshUrl : created.url;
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
