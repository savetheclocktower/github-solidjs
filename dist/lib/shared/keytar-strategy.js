'use strict';

var require$$0 = require('child_process');
var fs = require('fs');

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

var fs__namespace = /*#__PURE__*/_interopNamespaceDefault(fs);

// TODO: Transpile these such that they wind up in a separate directory.
if (typeof atom === 'undefined') {
  // @ts-ignore Skeleton
  global.atom = {
    inSpecMode() {
      return !!process.env.ATOM_GITHUB_SPEC_MODE;
    },
    inDevMode() {
      return false;
    }
  };
}
// No token available in your OS keychain.
const UNAUTHENTICATED = Symbol('UNAUTHENTICATED');
// The token in your keychain isn't granted all of the required OAuth scopes.
const INSUFFICIENT = Symbol('INSUFFICIENT');
// The token in your keychain is not accepted by GitHub.
const UNAUTHORIZED = Symbol('UNAUTHORIZED');
class KeytarStrategy {
  static get keytar() {
    // Native module; load lazily so a broken build can't break package load.
    //
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return require('keytar');
  }
  static async isValid() {
    // Allow for disabling Keytar on problematic CI environments
    if (process.env.ATOM_GITHUB_DISABLE_KEYTAR) {
      return false;
    }
    const keytar = this.keytar;
    try {
      const rand = Math.floor(Math.random() * 10e20).toString(16);
      await keytar.setPassword('atom-test-service', rand, rand);
      const pass = await keytar.getPassword('atom-test-service', rand);
      const success = pass === rand;
      keytar.deletePassword('atom-test-service', rand);
      return success;
    } catch (err) {
      return false;
    }
  }
  async getPassword(service, account) {
    const password = await KeytarStrategy.keytar.getPassword(service, account);
    return password !== null ? password : UNAUTHENTICATED;
  }
  replacePassword(service, account, password) {
    return KeytarStrategy.keytar.setPassword(service, account, password);
  }
  deletePassword(service, account) {
    return KeytarStrategy.keytar.deletePassword(service, account);
  }
}
class SecurityBinaryStrategy {
  static isValid() {
    return process.platform === 'darwin';
  }
  async getPassword(service, account) {
    try {
      const password = await this.exec(['find-generic-password', '-s', service, '-a', account, '-w']);
      return password.trim() || UNAUTHENTICATED;
    } catch (err) {
      return UNAUTHENTICATED;
    }
  }
  replacePassword(service, account, newPassword) {
    return this.exec(['add-generic-password', '-s', service, '-a', account, '-w', newPassword, '-U']);
  }
  deletePassword(service, account) {
    return this.exec(['delete-generic-password', '-s', service, '-a', account]);
  }
  exec(securityArgs, {
    binary
  } = {
    binary: 'security'
  }) {
    return new Promise((resolve, reject) => {
      require$$0.execFile(binary, securityArgs, (error, stdout) => {
        if (error) {
          return reject(error);
        }
        return resolve(stdout);
      });
    });
  }
}
class InMemoryStrategy {
  static isValid() {
    return true;
  }
  constructor() {
    this.passwordsByService = new Map();
    if (!atom.inSpecMode()) {
      console.warn('Using an InMemoryStrategy strategy for storing tokens. ' + 'The tokens will only be stored for the current window.');
    }
  }
  getPassword(service, account) {
    const passwords = this.passwordsByService.get(service) || new Map();
    const password = passwords.get(account);
    return password || UNAUTHENTICATED;
  }
  replacePassword(service, account, newPassword) {
    const passwords = this.passwordsByService.get(service) || new Map();
    passwords.set(account, newPassword);
    this.passwordsByService.set(service, passwords);
  }
  deletePassword(service, account) {
    const passwords = this.passwordsByService.get(service);
    if (passwords) {
      passwords.delete(account);
    }
  }
}
class FileStrategy {
  static isValid() {
    if (!atom.inSpecMode() && !atom.inDevMode()) {
      return false;
    }
    return Boolean(process.env.ATOM_GITHUB_KEYTAR_FILE);
  }
  constructor() {
    this.filePath = process.env.ATOM_GITHUB_KEYTAR_FILE;
    if (!atom.inSpecMode()) {
      console.warn('Using a FileStrategy strategy for storing tokens. ' + 'The tokens will be stored %cin the clear%c in a file at %s. ' + "You probably shouldn't use real credentials while this strategy is in use. " + 'Unset ATOM_GITHUB_KEYTAR_FILE_STRATEGY to disable it.', 'color: red; font-weight: bold; font-style: italic', 'color: black; font-weight: normal; font-style: normal', this.filePath);
    }
  }
  async getPassword(service, account) {
    const payload = await this.load();
    const forService = payload[service];
    if (forService === undefined) {
      return UNAUTHENTICATED;
    }
    const passwd = forService[account];
    if (passwd === undefined) {
      return UNAUTHENTICATED;
    }
    return passwd;
  }
  replacePassword(service, account, password) {
    return this.modify(payload => {
      let forService = payload[service];
      if (forService === undefined) {
        forService = {};
        payload[service] = forService;
      }
      forService[account] = password;
    });
  }
  deletePassword(service, account) {
    return this.modify(payload => {
      const forService = payload[service];
      if (forService === undefined) {
        return;
      }
      delete forService[account];
      if (Object.keys(forService).length === 0) {
        delete payload[service];
      }
    });
  }
  load() {
    if (!FileStrategy.isValid()) {
      throw new Error('No file to read');
    }
    return new Promise((resolve, reject) => {
      fs__namespace.readFile(this.filePath, 'utf8', (err, content) => {
        if (err && err.code === 'ENOENT') {
          return resolve({});
        }
        if (err) {
          return reject(err);
        }
        return resolve(JSON.parse(content));
      });
    });
  }
  save(payload) {
    if (!FileStrategy.isValid()) {
      throw new Error('No file to read');
    }
    return new Promise((resolve, reject) => {
      fs__namespace.writeFile(this.filePath, JSON.stringify(payload), 'utf8', err => {
        if (err) {
          reject(err);
        } else {
          resolve();
        }
      });
    });
  }
  async modify(callback) {
    const payload = await this.load();
    callback(payload);
    await this.save(payload);
  }
}
const strategies = [FileStrategy, KeytarStrategy, SecurityBinaryStrategy, InMemoryStrategy];
let ValidStrategy = null;
async function createStrategy() {
  if (ValidStrategy) {
    return new ValidStrategy();
  }
  for (let i = 0; i < strategies.length; i++) {
    const strat = strategies[i];
    // Specs must never read or write the real system keychain.
    if (atom.inSpecMode() && (strat === KeytarStrategy || strat === SecurityBinaryStrategy)) {
      continue;
    }
    const isValid = await strat.isValid();
    if (isValid) {
      ValidStrategy = strat;
      break;
    }
  }
  if (!ValidStrategy) {
    throw new Error('None of the listed keytar strategies returned true for `isValid`');
  }
  return new ValidStrategy();
}

exports.FileStrategy = FileStrategy;
exports.INSUFFICIENT = INSUFFICIENT;
exports.InMemoryStrategy = InMemoryStrategy;
exports.KeytarStrategy = KeytarStrategy;
exports.SecurityBinaryStrategy = SecurityBinaryStrategy;
exports.UNAUTHENTICATED = UNAUTHENTICATED;
exports.UNAUTHORIZED = UNAUTHORIZED;
exports.createStrategy = createStrategy;
