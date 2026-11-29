'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var index = require('../index.js');
var os = require('os');
var path = require('path');
var lib_helpers = require('../helpers.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('atom');
require('events');
require('./items/changed-file-item.js');
require('./atom/uri-pattern.js');
require('url');
require('./package-config.js');
require('../package-json.js');
require('./items/file-patch-pane-item.js');
require('./atom/base-pane-item.js');
require('../event-kit.js');
require('./models/author.js');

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
    this.root = await lib_helpers.getTempDir({
      dir: process.platform === 'win32' ? os__namespace.tmpdir() : '/tmp',
      prefix: 'github-',
      symlinkOk: true
    });
    await Promise.all(Object.values(BIN_SCRIPTS).map(async filename => {
      await index.libExports.copy(path__namespace.resolve(lib_helpers.getPackageRoot(), 'bin', filename), path__namespace.join(this.root, filename));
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
  async dispose() {
    if (this.root) await index.libExports.remove(this.root);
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
