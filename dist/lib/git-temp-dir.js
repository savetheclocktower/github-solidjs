'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var os = require('os');
var path = require('path');
var index = require('../index-Bd1Ept0Z.js');
var lib_atom_atomTextEditor = require('../helpers-DimZuspN.js');
require('../_commonjsHelpers-Cfy8GtE8.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('events');
require('../solid-z-Hc6QoT.js');
require('./atom/pane-item.js');
require('../web-A_fTijwr.js');
require('../event-kit-C8-2dERA.js');
require('./atom/uri-pattern.js');
require('url');
require('./items/stub-item.js');
require('../index-Cpnpdtc7.js');
require('./views/loading-view.js');
require('./models/author.js');
require('../index-Br9Te2i6.js');
require('./atom/commands.js');
require('./atom/octicon.js');
require('./atom/button.js');
require('./views/file-patch-meta-view.js');
require('./atom/keystroke.js');
require('./items/commit-detail-item.js');
require('./containers/commit-detail-container.js');
require('./views/observe-model.js');
require('./models/model-observer.js');
require('./controllers/commit-detail-controller.js');
require('./views/commit-detail-view.js');
require('../index-CtnYcQC_.js');
require('../moment-CqgAsJ81.js');
require('./items/issueish-detail-item.js');
require('./models/patch/file.js');
require('./models/patch/patch-buffer.js');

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

var os__namespace = /*#__PURE__*/_interopNamespaceDefault(os);
var path__namespace = /*#__PURE__*/_interopNamespaceDefault(path);

const BIN_SCRIPTS = {
  getCredentialHelperJs: 'git-credential-atom.js',
  getCredentialHelperSh: 'git-credential-atom.sh',
  getAskPassJs: 'git-askpass-atom.js',
  getAskPassSh: 'git-askpass-atom.sh',
  getSshWrapperSh: 'linux-ssh-wrapper.sh',
  getGpgWrapperSh: 'gpg-wrapper.sh'
};
class GitTempDir {
  constructor() {
    this.created = false;
  }
  async ensure() {
    if (this.created) {
      return;
    }
    this.root = await lib_atom_atomTextEditor.getTempDir({
      dir: process.platform === 'win32' ? os__namespace.tmpdir() : '/tmp',
      prefix: 'github-',
      symlinkOk: true
    });
    await Promise.all(Object.values(BIN_SCRIPTS).map(async filename => {
      await index.libExports.copy(path__namespace.resolve(lib_atom_atomTextEditor.getPackageRoot(), 'bin', filename), path__namespace.join(this.root, filename));
      if (path__namespace.extname(filename) === '.sh') {
        await index.libExports.chmod(path__namespace.join(this.root, filename), 0o700);
      }
    }));
    this.created = true;
  }
  getRootPath() {
    return this.root;
  }
  getScriptPath(filename) {
    if (!this.created) {
      throw new Error(`Attempt to access filename ${filename} in uninitialized GitTempDir`);
    }
    return path__namespace.join(this.root, filename);
  }
  getSocketOptions() {
    if (process.platform === 'win32') {
      return {
        port: 0,
        host: 'localhost'
      };
    } else {
      return {
        path: this.getScriptPath('helper.sock')
      };
    }
  }
  dispose() {
    return index.libExports.remove(this.root);
  }
  getCredentialHelperJs() {
    return this.getScriptPath(BIN_SCRIPTS['getCredentialHelperJs']);
  }
  getCredentialHelperSh() {
    return this.getScriptPath(BIN_SCRIPTS['getCredentialHelperSh']);
  }
  getAskPassJs() {
    return this.getScriptPath(BIN_SCRIPTS['getAskPassJs']);
  }
  getAskPassSh() {
    return this.getScriptPath(BIN_SCRIPTS['getAskPassSh']);
  }
  getSshWrapperSh() {
    return this.getScriptPath(BIN_SCRIPTS['getSshWrapperSh']);
  }
  getGpgWrapperSh() {
    return this.getScriptPath(BIN_SCRIPTS['getGpgWrapperSh']);
  }
}

exports.BIN_SCRIPTS = BIN_SCRIPTS;
exports.default = GitTempDir;
