'use strict';

var index = require('../index.js');
var path = require('path');
var lib_gitTempDir = require('../lib/git-temp-dir.js');
var spec_helpers = require('./helpers.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('../helpers.js');
require('atom');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/package-config.js');
require('../package-json.js');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
require('../event-kit.js');
require('../lib/models/author.js');
require('../lib/solid-setup.js');
require('../web.js');
require('../solid.js');
require('@electron/remote');
require('../dedent.js');
require('electron');
require('../lib/get-repo-pipeline-manager.js');
require('../lib/action-pipeline.js');
require('../composite-git-strategy.js');
require('../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../lib/git-prompt-server.js');
require('net');
require('../lib/git-worker.js');
require('../lib/models/command-config.js');
require('crypto');
require('../lib/models/patch/file.js');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../console.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/endpoint.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/views/git-timings-view.js');
require('../lib/atom/octicon.js');
require('../index2.js');
require('../lib/models/file-system-change-observer.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository.js');
require('../index4.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../discard-history.js');
require('../lib/models/discard-history-stores.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/repository-states/too-large.js');
require('../lib/models/repository-states/untrusted-config.js');
require('../lib/models/repository-states/untrusted.js');
require('../lib/models/repository-states/untrusted-owner.js');
require('./utils.js');

function _interopNamespaceDefault(e) {
    var n = Object.create(null);
    if (e) {
        Object.keys(e).forEach(function (k) {
            if (k !== 'default') {
                var d = Object.getOwnPropertyDescriptor(e, k);
                Object.defineProperty(n, k, d.get ? d : {
                    enumerable: true,
                    get: function () { return e[k]; }
                });
            }
        });
    }
    n.default = e;
    return Object.freeze(n);
}

var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

describe('GitTempDir', () => {
  let tempDir;
  beforeEach(() => {
    tempDir = new lib_gitTempDir.default();
  });
  afterEach(async () => {
    await tempDir.dispose();
  });
  it('ensures that a temporary directory is populated', async () => {
    await tempDir.ensure();
    let root = tempDir.getRootPath();
    for (let script of Object.values(lib_gitTempDir.BIN_SCRIPTS)) {
      let stat = await index.libExports.stat(path__namespace.join(root, script));
      spec_helpers.assert.isTrue(stat.isFile());
      if (script.endsWith('.sh') && process.platform !== 'win32') {
        spec_helpers.assert.isTrue((stat.mode & index.libExports.constants.S_IXUSR) === index.libExports.constants.S_IXUSR);
      }
    }
    await tempDir.ensure();
    spec_helpers.assert.strictEqual(root, tempDir.getRootPath());
  });
  it('generates getters for script paths', async () => {
    await tempDir.ensure();
    let scriptPath = tempDir.getScriptPath('git-credential-atom.js');
    spec_helpers.assert.isTrue(scriptPath.startsWith(tempDir.getRootPath()));
    spec_helpers.assert.isTrue(scriptPath.endsWith('git-credential-atom.js'));
    spec_helpers.assert.strictEqual(tempDir.getCredentialHelperJs(), tempDir.getScriptPath('git-credential-atom.js'));
    spec_helpers.assert.strictEqual(tempDir.getCredentialHelperSh(), tempDir.getScriptPath('git-credential-atom.sh'));
    spec_helpers.assert.strictEqual(tempDir.getAskPassJs(), tempDir.getScriptPath('git-askpass-atom.js'));
  });
  it('fails when the temp dir is not yet created', () => {
    spec_helpers.assert.throws(() => tempDir.getAskPassJs(), /uninitialized GitTempDir/);
  });
  if (process.platform === 'win32') {
    it('generates options to create a TCP socket on an unbound port', async () => {
      await tempDir.ensure();
      spec_helpers.assert.deepEqual(tempDir.getSocketOptions(), {
        port: 0,
        host: 'localhost'
      });
    });
  } else {
    it('generates a socket path within the directory', async () => {
      await tempDir.ensure();
      let opts = tempDir.getSocketOptions();
      spec_helpers.assert.isTrue(opts.path.startsWith(tempDir.getRootPath()));
    });
  }
  it('deletes the directory on dispose', async () => {
    await tempDir.ensure();
    let beforeStat = await index.libExports.stat(tempDir.getRootPath());
    spec_helpers.assert.isTrue(beforeStat.isDirectory());
    await tempDir.dispose();
    await spec_helpers.assert.isRejected(index.libExports.stat(tempDir.getRootPath()), /ENOENT/);
  });
});
