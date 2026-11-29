'use strict';

var lib_hooks_useGithubClient = require('../../use-github-client.js');
require('../../solid.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../../graphql.web.js');
require('../../web.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../views/offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');



exports.GithubClientContext = lib_hooks_useGithubClient.GithubClientContext;
exports.GithubClientProvider = lib_hooks_useGithubClient.GithubClientProvider;
exports.createGithubClient = lib_hooks_useGithubClient.createGithubClient;
exports.gqlMutation = lib_hooks_useGithubClient.gqlMutation;
exports.gqlQuery = lib_hooks_useGithubClient.gqlQuery;
exports.useGithubClient = lib_hooks_useGithubClient.useGithubClient;
exports.useGithubClientToken = lib_hooks_useGithubClient.useGithubClientToken;
exports.useGithubClientWithToken = lib_hooks_useGithubClient.useGithubClientWithToken;
