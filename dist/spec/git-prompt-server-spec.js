'use strict';

var require$$0 = require('child_process');
var index = require('../index.js');
var path = require('path');
var lib_gitPromptServer = require('../lib/git-prompt-server.js');
var lib_gitTempDir = require('../lib/git-temp-dir.js');
var lib_helpers = require('../helpers.js');
var spec_helpers = require('./helpers.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../event-kit.js');
require('net');
require('atom');
require('os');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/package-config.js');
require('../package-json.js');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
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
require('dugite');
require('what-the-diff');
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

// Specs run from `dist/spec`, so package files are found relative to that.
const PACKAGE_ROOT = path__namespace.resolve(__dirname, '..', '..');
describe('GitPromptServer', () => {
  let electronEnv;
  let tempDir;
  beforeEach(async () => {
    jasmine.useRealClock();
    tempDir = new lib_gitTempDir.default();
    await tempDir.ensure();
    electronEnv = {
      ELECTRON_RUN_AS_NODE: '1',
      ELECTRON_NO_ATTACH_CONSOLE: '1',
      ATOM_GITHUB_KEYTAR_FILE: tempDir.getScriptPath('fake-keytar'),
      ATOM_GITHUB_DUGITE_PATH: require.resolve('dugite'),
      ATOM_GITHUB_KEYTAR_STRATEGY_PATH: require.resolve(path__namespace.join(__dirname, '..', 'lib', 'shared', 'keytar-strategy')),
      ATOM_GITHUB_ORIGINAL_PATH: process.env.PATH ?? '',
      ATOM_GITHUB_WORKDIR_PATH: PACKAGE_ROOT,
      ATOM_GITHUB_SPEC_MODE: 'true',
      GIT_TRACE: 'true',
      GIT_TERMINAL_PROMPT: '0'
    };
  });
  afterEach(async () => {
    await tempDir.dispose();
  });
  /**
   * Runs a helper script under Pulsar's Node. A failure is rethrown with the
   * script's stderr, since that's where the reason will be.
   */
  let runHelper = (args, feed) => new Promise((resolve, reject) => {
    let child = require$$0.execFile(lib_helpers.getAtomHelperPath(), args, {
      env: electronEnv
    }, (err, stdout, stderr) => {
      if (err) {
        reject(new Error(`${err.message}\nSTDERR:\n${stderr}`));
      } else {
        resolve(stdout);
      }
    });
    feed(child);
  });
  let readKeytar = async () => JSON.parse(await index.libExports.readFile(tempDir.getScriptPath('fake-keytar'), {
    encoding: 'utf8'
  }));
  describe('credential helper', () => {
    let server;
    beforeEach(() => {
      server = new lib_gitPromptServer(tempDir);
    });
    afterEach(async () => {
      await server.terminate();
    });
    let runCredentialScript = async (command, queryHandler, lines, {
      terminatingBlankLine = true
    } = {}) => {
      await server.start(queryHandler);
      return runHelper([tempDir.getCredentialHelperJs(), server.getAddress(), command], child => {
        for (let line of lines) child.stdin.write(line);
        child.stdin.end(terminatingBlankLine ? '\n' : undefined);
      });
    };
    it('prompts for user input and writes collected credentials to stdout', async () => {
      let queried = null;
      let stdout = await runCredentialScript('get', query => {
        queried = query;
        return {
          username: 'old-man-from-scene-24',
          password: 'Green. I mean blue! AAAhhhh...',
          remember: false
        };
      }, ['protocol=https\n', 'host=what-is-your-favorite-color.com\n']);
      spec_helpers.assert.strictEqual(queried.prompt, 'Please enter your credentials for https://what-is-your-favorite-color.com');
      spec_helpers.assert.isTrue(queried.includeUsername);
      spec_helpers.assert.strictEqual(stdout, 'protocol=https\nhost=what-is-your-favorite-color.com\n' + 'username=old-man-from-scene-24\npassword=Green. I mean blue! AAAhhhh...\n' + 'quit=true\n');
      spec_helpers.assert.isFalse(await lib_helpers.fileExists(tempDir.getScriptPath('remember')));
    });
    it('preserves a provided username', async () => {
      let queried = null;
      let stdout = await runCredentialScript('get', query => {
        queried = query;
        return {
          password: '42',
          remember: false
        };
      }, ['protocol=https\n', 'host=ultimate-answer.com\n', 'username=dent-arthur-dent\n']);
      spec_helpers.assert.strictEqual(queried.prompt, 'Please enter your credentials for https://dent-arthur-dent@ultimate-answer.com');
      spec_helpers.assert.isFalse(queried.includeUsername);
      spec_helpers.assert.strictEqual(stdout, 'protocol=https\nhost=ultimate-answer.com\n' + 'username=dent-arthur-dent\npassword=42\n' + 'quit=true\n');
    });
    it('parses input without the terminating blank line', async () => {
      let stdout = await runCredentialScript('get', () => ({
        username: 'old-man-from-scene-24',
        password: 'Green. I mean blue! AAAhhhh...',
        remember: false
      }), ['protocol=https\n', 'host=what-is-your-favorite-color.com\n'], {
        terminatingBlankLine: false
      });
      spec_helpers.assert.strictEqual(stdout, 'protocol=https\nhost=what-is-your-favorite-color.com\n' + 'username=old-man-from-scene-24\npassword=Green. I mean blue! AAAhhhh...\n' + 'quit=true\n');
    });
    it('creates a flag file if remember is set to true', async () => {
      await runCredentialScript('get', () => ({
        username: 'old-man-from-scene-24',
        password: 'Green. I mean blue! AAAhhhh...',
        remember: true
      }), ['protocol=https\n', 'host=what-is-your-favorite-color.com\n']);
      spec_helpers.assert.isTrue(await lib_helpers.fileExists(tempDir.getScriptPath('remember')));
    });
    it('uses matching credentials from keytar if available without prompting', async () => {
      let called = false;
      await index.libExports.writeFile(tempDir.getScriptPath('fake-keytar'), JSON.stringify({
        'atom-github-git @ https://what-is-your-favorite-color.com': {
          'old-man-from-scene-24': 'swordfish',
          'github.com': 'nope'
        },
        'atom-github-git @ https://github.com': {
          'old-man-from-scene-24': 'nope'
        }
      }), {
        encoding: 'utf8'
      });
      let stdout = await runCredentialScript('get', () => {
        called = true;
        return {};
      }, ['protocol=https\n', 'host=what-is-your-favorite-color.com\n', 'username=old-man-from-scene-24']);
      spec_helpers.assert.isFalse(called);
      spec_helpers.assert.strictEqual(stdout, 'protocol=https\nhost=what-is-your-favorite-color.com\n' + 'username=old-man-from-scene-24\npassword=swordfish\n' + 'quit=true\n');
    });
    it('uses a default username for the appropriate host if one is available', async () => {
      let called = false;
      await index.libExports.writeFile(tempDir.getScriptPath('fake-keytar'), JSON.stringify({
        'atom-github-git-meta @ https://what-is-your-favorite-color.com': {
          username: 'old-man-from-scene-24'
        },
        'atom-github-git @ https://what-is-your-favorite-color.com': {
          'old-man-from-scene-24': 'swordfish',
          'github.com': 'nope'
        },
        'atom-github-git-meta @ https://github.com': {
          username: 'nah'
        },
        'atom-github-git @ https://github.com': {
          'old-man-from-scene-24': 'nope'
        }
      }), {
        encoding: 'utf8'
      });
      let stdout = await runCredentialScript('get', () => {
        called = true;
        return {};
      }, ['protocol=https\n', 'host=what-is-your-favorite-color.com\n']);
      spec_helpers.assert.isFalse(called);
      spec_helpers.assert.strictEqual(stdout, 'protocol=https\nhost=what-is-your-favorite-color.com\n' + 'username=old-man-from-scene-24\npassword=swordfish\n' + 'quit=true\n');
    });
    it('uses credentials from the GitHub tab if available', async () => {
      let called = false;
      await index.libExports.writeFile(tempDir.getScriptPath('fake-keytar'), JSON.stringify({
        'atom-github': {
          'https://what-is-your-favorite-color.com': 'swordfish'
        }
      }), {
        encoding: 'utf8'
      });
      let stdout = await runCredentialScript('get', () => {
        called = true;
        return {};
      }, ['protocol=https\n', 'host=what-is-your-favorite-color.com\n', 'username=old-man-from-scene-24\n']);
      spec_helpers.assert.isFalse(called);
      spec_helpers.assert.strictEqual(stdout, 'protocol=https\nhost=what-is-your-favorite-color.com\n' + 'username=old-man-from-scene-24\npassword=swordfish\n' + 'quit=true\n');
    });
    it('stores credentials in keytar if a flag file is present', async () => {
      let called = false;
      await index.libExports.writeFile(tempDir.getScriptPath('remember'), '', {
        encoding: 'utf8'
      });
      await runCredentialScript('store', () => {
        called = true;
        return {};
      }, ['protocol=https\n', 'host=what-is-your-favorite-color.com\n', 'username=old-man-from-scene-24\n', 'password=shhhh']);
      spec_helpers.assert.isFalse(called);
      spec_helpers.assert.deepEqual(await readKeytar(), {
        'atom-github-git-meta @ https://what-is-your-favorite-color.com': {
          username: 'old-man-from-scene-24'
        },
        'atom-github-git @ https://what-is-your-favorite-color.com': {
          'old-man-from-scene-24': 'shhhh'
        }
      });
    });
    it('forgets stored credentials from keytar if authentication fails', async () => {
      await index.libExports.writeFile(tempDir.getScriptPath('fake-keytar'), JSON.stringify({
        'atom-github-git @ https://what-is-your-favorite-color.com': {
          'old-man-from-scene-24': 'shhhh',
          'someone-else': 'untouched'
        },
        'atom-github-git @ https://github.com': {
          'old-man-from-scene-24': 'untouched'
        }
      }), {
        encoding: 'utf8'
      });
      await runCredentialScript('erase', () => ({}), ['protocol=https\n', 'host=what-is-your-favorite-color.com\n', 'username=old-man-from-scene-24\n', 'password=shhhh']);
      spec_helpers.assert.deepEqual(await readKeytar(), {
        'atom-github-git @ https://what-is-your-favorite-color.com': {
          'someone-else': 'untouched'
        },
        'atom-github-git @ https://github.com': {
          'old-man-from-scene-24': 'untouched'
        }
      });
    });
  });
  describe('askpass helper', () => {
    it('prompts for user input and writes the response to stdout', async () => {
      let queried = null;
      let server = new lib_gitPromptServer(tempDir);
      await server.start(query => {
        queried = query;
        return {
          password: "What's 'updog'?"
        };
      });
      try {
        let stdout = await runHelper([tempDir.getAskPassJs(), server.getAddress(), 'Please enter your password for "updog"'], () => {});
        spec_helpers.assert.strictEqual(stdout, "What's 'updog'?");
        spec_helpers.assert.strictEqual(queried.prompt, 'Please enter your password for "updog"');
        spec_helpers.assert.isFalse(queried.includeUsername);
      } finally {
        await server.terminate();
      }
    });
  });
});
