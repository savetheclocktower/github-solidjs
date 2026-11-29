'use strict';

var eventKit = require('../event-kit.js');
var net = require('net');
var lib_helpers = require('../helpers.js');
require('atom');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('./items/changed-file-item.js');
require('./atom/uri-pattern.js');
require('url');
require('./package-config.js');
require('../package-json.js');
require('./items/file-patch-pane-item.js');
require('./atom/base-pane-item.js');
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

var net__namespace = /*#__PURE__*/_interopNamespaceDefault(net);

// `server.address()` returns an object for a TCP server but a plain string
// (the socket path) for a Unix domain socket, and `in` throws on a string.
function isNetAddressInfo(item) {
  return typeof item === 'object' && item !== null && 'port' in item;
}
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
    } else if (isNetAddressInfo(this.address)) {
      // TCP socket
      return `tcp:${this.address.port}`;
    } else {
      // Unix domain socket
      return `unix:${lib_helpers.normalizeGitHelperPath(this.address)}`;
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
      const answer = await this.promptForInput?.(query);
      await new Promise(resolve => {
        connection.end(JSON.stringify(answer), 'utf8', resolve);
      });
    } catch (e) {
      this.emitter.emit('did-cancel', query?.pid ? {
        handlerPid: query.pid
      } : undefined);
    }
  }
  onDidCancel(cb) {
    return this.emitter.on('did-cancel', cb);
  }
  async terminate() {
    await new Promise(resolve => this.server?.close(resolve));
    this.emitter.dispose();
  }
}

module.exports = GitPromptServer;
