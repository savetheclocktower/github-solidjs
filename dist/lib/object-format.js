'use strict';

var os = require('os');
var lib_models_repositoryStates_state = require('../composite-git-strategy.js');
require('./async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../event-kit.js');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('./git-prompt-server.js');
require('net');
require('../helpers.js');
require('atom');
require('events');
require('./items/changed-file-item.js');
require('./atom/uri-pattern.js');
require('url');
require('./package-config.js');
require('../package-json.js');
require('./items/file-patch-pane-item.js');
require('./atom/base-pane-item.js');
require('./models/author.js');
require('./git-temp-dir.js');
require('./git-worker.js');
require('./models/command-config.js');
require('crypto');
require('./models/patch/file.js');
require('./models/branch-set.js');
require('./models/branch.js');
require('./models/commit.js');
require('./models/patch/builder.js');
require('../console.js');
require('./models/patch/file-patch.js');
require('./models/patch/patch.js');
require('./models/patch/hunk.js');
require('./models/patch/region.js');
require('./models/patch/multi-file-patch.js');
require('./models/patch/patch-buffer.js');
require('./models/operation-states.js');
require('./models/remote-set.js');
require('./models/remote.js');
require('./models/endpoint.js');
require('./models/repository-states/cache/keys.js');
require('./views/git-timings-view.js');
require('../web.js');
require('../solid.js');
require('./atom/octicon.js');
require('../index2.js');

const OBJECT_FORMATS = ['sha1', 'sha256'];
function isObjectFormat(value) {
  return OBJECT_FORMATS.includes(value);
}
/**
 * The hash algorithm a bare `git init` would use: `GIT_DEFAULT_HASH` if set,
 * otherwise the `init.defaultObjectFormat` config setting, otherwise SHA-1.
 * (Git gives the environment variable precedence over the setting.)
 */
async function getDefaultObjectFormat() {
  const fromEnv = process.env.GIT_DEFAULT_HASH;
  if (isObjectFormat(fromEnv)) return fromEnv;
  try {
    // Git needs a directory to run in, and refuses a null one. Outside a
    // repository, `git config` reads only the global and system settings.
    const configured = await lib_models_repositoryStates_state.CompositeGitStrategy.create(os.homedir()).getConfig('init.defaultObjectFormat');
    if (isObjectFormat(configured)) return configured;
  } catch {
    // Can't read the config; fall back to git's built-in default.
  }
  return 'sha1';
}

exports.OBJECT_FORMATS = OBJECT_FORMATS;
exports.getDefaultObjectFormat = getDefaultObjectFormat;
exports.isObjectFormat = isObjectFormat;
