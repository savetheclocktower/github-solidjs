'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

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
const OWNER_QUERY = lib_graphql_index.graphql(`
  query createRepositoryOwnerQuery($id: ID!) {
    node(id: $id) {
      __typename
      ... on Organization {
        login
      }
    }
  }
`);
/**
 * Creates a SHA-256 repository on GitHub through the REST API. Returns its
 * clone URLs, like `createRepositoryMutation`.
 *
 * TEMPORARY: GitHub's GraphQL API can't choose a repository's hash algorithm,
 * so SHA-256 repositories (in public preview since 2026-12-03) can only be
 * created through REST. Move this back to the mutation once
 * `CreateRepositoryInput` gains the option.
 */
async function createSha256RepositoryViaRest(client, token, {
  name,
  ownerID,
  visibility
}) {
  // REST names the owner by login, and has separate endpoints for the
  // viewer's own repositories and an organization's.
  const {
    node
  } = await lib_hooks_useGithubClient.gqlQuery(client, OWNER_QUERY, {
    id: ownerID
  });
  const url = node?.__typename === 'Organization' ? `https://api.github.com/orgs/${encodeURIComponent(node.login)}/repos` : 'https://api.github.com/user/repos';
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `bearer ${token}`,
      'Content-Type': 'application/json',
      'X-GitHub-Api-Version': '2022-11-28'
    },
    body: JSON.stringify({
      name,
      // The dialog offers only PUBLIC and PRIVATE.
      private: visibility === 'PRIVATE',
      hash_algorithm: 'sha256'
    })
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = body?.message ? `: ${body.message}` : '';
    throw new Error(`GitHub could not create the repository (${response.status})${detail}`);
  }
  // Same shape as the mutation's result. `html_url` matches GraphQL's `url`.
  return {
    sshUrl: body.ssh_url,
    url: body.html_url
  };
}

exports.createSha256RepositoryViaRest = createSha256RepositoryViaRest;
exports.default = createRepositoryMutation;
