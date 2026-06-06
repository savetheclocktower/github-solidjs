'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_gitPromptServer = require('../../worker-manager.js');
var lib_hooks_useGithubClient = require('../hooks/use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_prCommitView = require('./pr-commit-view.js');
require('../../graphql.web.js');
require('atom');
require('electron');
require('../../event-kit.js');
require('path');
require('querystring');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../atom/pane-item.js');
require('../items/stub-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../../index2.js');
require('../models/model-observer.js');
require('../models/patch/patch-buffer.js');
require('../../index3.js');
require('child_process');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../async-queue.js');
require('net');
require('../models/author.js');
require('../models/patch/file.js');
require('../models/branch.js');
require('../../console.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/operation-states.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../atom/octicon.js');
require('../../index4.js');
require('../atom/commands.js');
require('../atom/button.js');
require('./file-patch-meta-view.js');
require('../atom/keystroke.js');
require('./loading-view.js');
require('./query-error-view.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('../../moment.js');
require('../../index6.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-PrCommitsView-commitWrapper>`);
// ${PR_COMMIT_VIEW_ITEM}
const PR_COMMITS_VIEW_PULL_REQUEST = lib_graphql_index.graphql(`
    fragment prCommitsView_pullRequest on PullRequest {
      url
      commits(first: $commitCount, after: $commitCursor) {
        pageInfo {
          endCursor
          hasNextPage
        }
        edges {
          cursor
          node {
            commit {
              id
              ...prCommitView_item
            }
          }
        }
      }
    }
  `, [lib_views_prCommitView.PR_COMMIT_VIEW_ITEM]);
// ${PR_COMMITS_VIEW_PULL_REQUEST}
const QUERY = lib_graphql_index.graphql(`
    query prCommitsViewQuery(
      $commitCount: Int!
      $commitCursor: String
      $url: URI!
    ) {
      resource(url: $url) {
        ... on PullRequest {
          url
          ...prCommitsView_pullRequest
        }
      }
    }
  `, [PR_COMMITS_VIEW_PULL_REQUEST]);
function usePullRequestCommitsViewInfiniteQuery(url) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  let initialPageParam = () => ({
    url,
    commitCount: lib_gitPromptServer.PAGE_SIZE
  });
  return index.useInfiniteQuery(() => {
    return {
      queryKey: lib_queries_keys.KEYS.pullRequestCommits(url),
      async queryFn({
        pageParam
      }) {
        return await lib_hooks_useGithubClient.gqlQuery(client(), QUERY, pageParam);
      },
      initialPageParam: initialPageParam(),
      getNextPageParam(lastPage) {
        if (lastPage.resource?.__typename !== 'PullRequest') {
          return undefined;
        }
        let fragment = lib_graphql_index.readFragment(PR_COMMITS_VIEW_PULL_REQUEST, lastPage.resource);
        // let { pageInfo } = readFragment(lastPage.resource).comments ?? {};
        let pageInfo = fragment.comments.pageInfo;
        if (!pageInfo?.hasNextPage) return undefined;
        if (!pageInfo?.endCursor) return undefined;
        return {
          ...initialPageParam(),
          commitCursor: pageInfo.endCursor
        };
      }
    };
  });
}
function PullRequestCommitsView(props) {
  const $query = usePullRequestCommitsViewInfiniteQuery(props.pullRequest.url);
  let flatCommitList = solid.createMemo(() => {
    let results = [];
    if (!$query.isSuccess) return results;
    for (let page of $query.data?.pages ?? []) {
      let commits = (page.node.pullRequest.commits.edges ?? []).map(edge => {
        return edge?.node?.commit;
      }).filter(edge => !!edge);
      results.push(...commits);
    }
    return results;
  });
  return (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return flatCommitList();
      },
      children: commit => solid.createComponent(lib_views_prCommitView.default, {
        item: commit,
        get onBranch() {
          return props.onBranch;
        },
        get openCommit() {
          return props.openCommit;
        }
      })
    }));
    return _el$;
  })();
}

exports.PR_COMMITS_VIEW_PULL_REQUEST = PR_COMMITS_VIEW_PULL_REQUEST;
exports.default = PullRequestCommitsView;
