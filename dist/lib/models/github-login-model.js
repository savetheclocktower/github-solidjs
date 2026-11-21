'use strict';

var crypto = require('crypto');
var eventKit = require('../../event-kit.js');
var lib_shared_keytarStrategy = require('../shared/keytar-strategy.js');
var lib_utils_console = require('../../console.js');
require('child_process');
require('fs');

let instance = null;
const DEBUG = false;
const CONSOLE = new lib_utils_console.Console('[GithubLoginModel]', {
  enabled: DEBUG
});
class ErrorWithResponse extends Error {
  constructor() {
    super(...arguments);
    this.name = 'ErrorWithResponse';
  }
}
class GithubLoginModel {
  static get() {
    instance ?? (instance = new GithubLoginModel());
    return instance;
  }
  constructor(Strategy = null) {
    this._strategy = null;
    this.emitter = new eventKit.eventKitExports.Emitter();
    this.checked = new Map();
    this._Strategy = Strategy;
    this._strategy = null;
  }
  async getStrategy() {
    if (this._strategy) {
      return this._strategy;
    }
    if (this._Strategy) {
      this._strategy = new this._Strategy();
      return this._strategy;
    }
    this._strategy = await lib_shared_keytarStrategy.createStrategy();
    return this._strategy;
  }
  async getToken(account) {
    CONSOLE.log(`getToken:`, account);
    const strategy = await this.getStrategy();
    if (!strategy) {
      throw new Error('No strategy');
    }
    const password = await strategy.getPassword('atom-github', account);
    if (!password || password === lib_shared_keytarStrategy.UNAUTHENTICATED) {
      // User is not logged in
      CONSOLE.log(`getToken returning UNAUTHENTICATED`);
      return lib_shared_keytarStrategy.UNAUTHENTICATED;
    }
    if (typeof password === 'symbol') {
      CONSOLE.log(`getToken throwing error because of password as symbol`);
      throw new Error('Unhandled');
    }
    if (/^https?:\/\//.test(account)) {
      // Avoid storing tokens in memory longer than necessary. Let's cache
      // token scope checks by storing a set of checksums instead.
      const hash = crypto.createHash('md5');
      hash.update(password);
      const fingerprint = hash.digest('base64');
      const outcome = this.checked.get(fingerprint);
      if (outcome === lib_shared_keytarStrategy.UNAUTHENTICATED || outcome === lib_shared_keytarStrategy.INSUFFICIENT) {
        CONSOLE.log(`Returning UNAUTHENTICATED or INSUFFICIENT:`, outcome);
        // Cached failure
        return outcome;
      } else if (!outcome) {
        // No cached outcome. Query for scopes.
        try {
          const scopes = await this.getScopes(account, password);
          if (scopes === lib_shared_keytarStrategy.UNAUTHORIZED) {
            // Password is incorrect. Treat it as though you aren't authenticated at all.
            this.checked.set(fingerprint, lib_shared_keytarStrategy.UNAUTHENTICATED);
            CONSOLE.log(`Returning UNAUTHENTICATED because of bad scopes`);
            return lib_shared_keytarStrategy.UNAUTHENTICATED;
          }
          const scopeSet = new Set(scopes);
          for (const scope of GithubLoginModel.REQUIRED_SCOPES) {
            if (!scopeSet.has(scope)) {
              if (scope === 'public_repo' && scopeSet.has('repo')) {
                // 'repo' is a superset of, and implies, 'public_repo'.
                // Setting just 'public_repo' or full 'repo' both have legitimate use-cases. So we won't warn about it.
                continue;
              }
              if (scope === 'read:org' && scopeSet.has('admin:org')) {
                // 'admin:org' is a superset of, and implies, 'read:org'.
                console.warn('Excessive scopes detected on your github token. Please only set the actually needed scopes on your PAT.');
                console.warn('Excessive scope "admin:org" should be "read:org" instead.');
                continue;
              }
              if (scope === 'user:email' && scopeSet.has('user')) {
                // 'user' is a superset of, and implies, 'user:email'.
                console.warn('Excessive scopes detected on your github token. Please only set the actually needed scopes on your PAT.');
                console.warn('Excessive scope "user" should be "user:email" instead.');
                continue;
              }
              // Token doesn't have enough OAuth scopes, need to reauthenticate
              console.log("GitHub token doesn't have a required scope! Missing: " + scope);
              this.checked.set(fingerprint, lib_shared_keytarStrategy.INSUFFICIENT);
              CONSOLE.log(`Returning INSUFFICIENT because of insufficient scopes`);
              return lib_shared_keytarStrategy.INSUFFICIENT;
            }
          }
          // Successfully authenticated and had all required scopes.
          this.checked.set(fingerprint, true);
        } catch (e) {
          // Most likely a network error. Do not cache the failure.
          if (e instanceof Error) {
            return e;
          }
        }
      }
    }
    CONSOLE.log(`Returning SUCCESSFUL password?!?`, password);
    return password;
  }
  async setToken(account, token) {
    const strategy = await this.getStrategy();
    await strategy.replacePassword('atom-github', account, token);
    this.didUpdate();
  }
  async removeToken(account) {
    const strategy = await this.getStrategy();
    await strategy.deletePassword('atom-github', account);
    this.didUpdate();
  }
  async getScopes(host, token) {
    if (atom.inSpecMode()) {
      if (token === 'good-token') {
        return GithubLoginModel.REQUIRED_SCOPES;
      }
      throw new Error('Attempt to check token scopes in specs');
    }
    let response;
    try {
      response = await fetch(host, {
        method: 'HEAD',
        headers: {
          Authorization: `bearer ${token}`
        }
      });
    } catch (e) {
      e.network = true;
      throw e;
    }
    if (response.status === 401) {
      return lib_shared_keytarStrategy.UNAUTHORIZED;
    }
    if (response.status !== 200) {
      const e = new ErrorWithResponse(`Unable to check token for OAuth scopes against ${host}`);
      e.response = response;
      e.responseText = await response.text();
      throw e;
    }
    let oauthScopes = response.headers.get('X-OAuth-Scopes');
    if (!oauthScopes) {
      const e = new ErrorWithResponse(`OAuth scopes not found on response for ${host}`);
      e.response = response;
      e.responseText = await response.text();
      throw e;
    }
    return oauthScopes.split(/\s*,\s*/);
  }
  didUpdate() {
    this.emitter.emit('did-update');
  }
  onDidUpdate(cb) {
    return this.emitter.on('did-update', cb);
  }
  destroy() {
    this.emitter.dispose();
  }
}
// Be sure that we're requesting at least this many scopes on the token we
// grant through github.atom.io or we'll give everyone a really frustrating
// experience ;-)
GithubLoginModel.REQUIRED_SCOPES = ['public_repo', 'read:org', 'user:email'];

module.exports = GithubLoginModel;
