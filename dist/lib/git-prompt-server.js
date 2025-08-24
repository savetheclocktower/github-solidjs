'use strict';

var net = require('net');
var eventKit = require('../event-kit.js');
var lib_atom_atomTextEditor = require('../helpers.js');
require('atom');
require('../_commonjsHelpers.js');
require('../index2.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../solid.js');
require('./atom/pane-item.js');
require('../web.js');
require('./atom/uri-pattern.js');
require('url');
require('./items/stub-item.js');
require('../index3.js');
require('./views/loading-view.js');
require('./models/author.js');
require('../index4.js');
require('./atom/commands.js');
require('./models/patch/file.js');
require('./utils/console.js');
require('../tslib.es6.js');
require('./atom/button.js');
require('./atom/octicon.js');
require('./views/file-patch-meta-view.js');
require('./atom/keystroke.js');
require('./models/model-observer.js');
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

var net__namespace = /*#__PURE__*/_interopNamespaceDefault(net);

class GitPromptServer {
  constructor(gitTempDir) {
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.address = null;
    this.gitTempDir = gitTempDir;
  }
  async start(promptForInput) {
    this.promptForInput = promptForInput;
    await this.gitTempDir.ensure();
    this.server = await this.startListening(this.gitTempDir.getSocketOptions());
  }
  getAddress() {
    if (!this.address) {
      throw new Error('Server is not listening');
    } else if (this.address.port) {
      // TCP socket
      return `tcp:${this.address.port}`;
    } else {
      // Unix domain socket
      return `unix:${lib_atom_atomTextEditor.normalizeGitHelperPath(this.address)}`;
    }
  }
  startListening(socketOptions) {
    return new Promise(resolve => {
      const server = net__namespace.createServer({
        allowHalfOpen: true
      }, connection => {
        connection.setEncoding('utf8');
        let payload = '';
        connection.on('data', data => payload += data);
        connection.on('end', () => {
          this.handleData(connection, payload);
        });
      });
      server.listen(socketOptions, () => {
        this.address = server.address();
        resolve(server);
      });
    });
  }
  async handleData(connection, data) {
    let query;
    try {
      query = JSON.parse(data);
      const answer = await this.promptForInput(query);
      await new Promise(resolve => {
        connection.end(JSON.stringify(answer), 'utf8', resolve);
      });
    } catch (e) {
      this.emitter.emit('did-cancel', query.pid ? {
        handlerPid: query.pid
      } : undefined);
    }
  }
  onDidCancel(cb) {
    return this.emitter.on('did-cancel', cb);
  }
  async terminate() {
    await new Promise(resolve => this.server.close(resolve));
    this.emitter.dispose();
  }
}

module.exports = GitPromptServer;
