'use strict';

var index = require('../../index3.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
require('../../solid.js');
require('../../graphql.web.js');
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
function useUnresolvePrReviewThreadMutation(prId) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  const queryClient = index.useQueryClient();
  return index.useMutation(() => ({
    async mutationFn(input) {
      return await lib_hooks_useGithubClient.gqlMutation(client(), MUTATION, {
        input
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: lib_queries_keys.KEYS.reviewAll(prId())
      });
    }
  }));
}

module.exports = useUnresolvePrReviewThreadMutation;
