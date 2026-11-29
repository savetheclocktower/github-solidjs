'use strict';

var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
require('../../graphql.web.js');
require('../../solid.js');
require('../../console.js');
require('../views/query-error-view.js');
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

const MUTATION = lib_graphql_index.graphql(`
  mutation createRepositoryMutation($input: CreateRepositoryInput!) {
    createRepository(input: $input) {
      repository {
        sshUrl
        url
      }
    }
  }
`);
/**
 * Creates a repository on GitHub, owned by the user or organization
 * `ownerID`. Returns its clone URLs.
 */
async function createRepositoryMutation(client, {
  name,
  ownerID,
  visibility
}) {
  const result = await lib_hooks_useGithubClient.gqlMutation(client, MUTATION, {
    input: {
      name,
      ownerId: ownerID,
      visibility
    }
  });
  const repository = result.createRepository?.repository;
  if (!repository) {
    throw new Error('GitHub did not return the new repository');
  }
  return repository;
}

module.exports = createRepositoryMutation;
