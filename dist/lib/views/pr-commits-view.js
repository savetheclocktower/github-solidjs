'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var web = require('../../web.js');
var index = require('../../index3.js');
var solid = require('../../solid.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_helpers = require('../../helpers.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_queries_keys = require('../queries/keys.js');
var lib_views_prCommitView = require('./pr-commit-view.js');
require('../../graphql.web.js');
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
require('../../console.js');
require('./query-error-view.js');
require('../atom-environment.js');
require('./error-view.js');
require('./github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('./offline-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../../moment.js');
require('../emoji.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-PrCommitsView-commitWrapper>`),
  _tmpl$2 = /*#__PURE__*/web.template(`<button type=button class="github-PrCommitsView-load-more-button btn">Load more`);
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
// `resource(url:)` can return any kind of resource; only a pull request has
// commits.
function commitsOf(page) {
  let resource = page.resource;
  return resource && 'commits' in resource ? resource.commits : null;
}
function usePullRequestCommitsViewInfiniteQuery(url) {
  const client = lib_hooks_useGithubClient.useGithubClient();
  let initialPageParam = () => ({
    url,
    commitCount: lib_helpers.PAGE_SIZE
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
        let pageInfo = commitsOf(lastPage)?.pageInfo;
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
      let commits = (commitsOf(page)?.edges ?? []).map(edge => edge?.node?.commit).filter(commit => !!commit);
      results.push(...commits);
    }
    return results;
  });
  return [(() => {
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
  })(), solid.createComponent(solid.Show, {
    get when() {
      return $query.hasNextPage;
    },
    get children() {
      var _el$2 = _tmpl$2();
      _el$2.addEventListener("click", () => void $query.fetchNextPage());
      solid.createRenderEffect(() => _el$2.disabled = $query.isFetchingNextPage);
      return _el$2;
    }
  })];
}

exports.PR_COMMITS_VIEW_PULL_REQUEST = PR_COMMITS_VIEW_PULL_REQUEST;
exports.default = PullRequestCommitsView;
