'use strict';

var index = require('../../index3.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
require('../../solid.js');
require('../../graphql.web.js');
require('../../console.js');
require('../views/query-error-view.js');
require('../../web.js');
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
require('../../file-patch-pane-item.js');
require('../../base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../shared/keytar-strategy.js');
require('child_process');

const MUTATION = lib_graphql_index.graphql(`
  mutation unresolveReviewThreadMutation($input: UnresolveReviewThreadInput!) {
    unresolveReviewThread(input: $input) {
      thread {
        id
        isResolved
        viewerCanResolve
        viewerCanUnresolve
        resolvedBy {
          id
          login
        }
      }
    }
  }
`);
function useUnresolvePrReviewThreadMutation() {
  const client = lib_hooks_useGithubClient.useGithubClient();
  return index.useMutation(() => ({
    async mutationFn(params) {
      return await lib_hooks_useGithubClient.gqlQuery(client(), MUTATION, {
        input: params
      });
    }
  }));
}

module.exports = useUnresolvePrReviewThreadMutation;
