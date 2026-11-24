'use strict';

Object.defineProperty(exports, '__esModule', { value: true });

var remote = require('@electron/remote');
var solid = require('../../solid.js');
var lib_models_issueish = require('../models/issueish.js');
var lib_accumulators_checkSuitesAccumulator = require('../accumulators/check-suites-accumulator.js');
var lib_graphql_index = require('../graphql/index.js');
var lib_utils_console = require('../../console.js');
var lib_views_issueishListView = require('../views/issueish-list-view.js');
require('../../moment.js');
require('../../_commonjsHelpers.js');
require('url');
require('../../helpers.js');
require('atom');
require('../../index.js');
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
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../../event-kit.js');
require('../models/author.js');
require('../models/build-status.js');
require('../../web.js');
require('../../index3.js');
require('../hooks/use-github-client.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../atom-environment.js');
require('../views/error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('child_process');
require('../queries/keys.js');
require('../views/check-run-view.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/github-dotcom-markdown.js');
require('../atom/commands.js');
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../package-config.js');
require('../views/issueish-link.js');
require('electron');
require('../items/issueish-detail-item.js');
require('../views/check-suite-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/check-runs-accumulator.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/time-ago.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[IssueishListController]', {
  enabled: DEBUG
});
// type SearchResult = {
//   number: number;
//   title: string;
//   url: string;
//   author: { login: string; avatarUrl: string };
//   createdAt: string;
//   headRefName: string;
//   repository: GithubRepository;
//   commits: GithubCommitList;
// };
const ISSUEISH_LIST_CONTROLLER_RESULTS = lib_graphql_index.graphql(`
    fragment issueishListController_results on PullRequest {
      number
      title
      url
      author {
        login
        avatarUrl
      }
      createdAt
      headRefName

      repository {
        id
        name
        owner {
          login
        }
      }

      commits(last: 1) {
        nodes {
          commit {
            status {
              contexts {
                id
                state
              }
            }

            ...checkSuitesAccumulator_commit
          }
        }
      }
    }
  `, [lib_accumulators_checkSuitesAccumulator.CHECK_SUITES_ACCUMULATOR_COMMIT]);
function IssueishListController(rawProps) {
  const props = solid.mergeProps({
    results: [],
    total: 0,
    resultFilter: () => true
  }, rawProps);
  CONSOLE.log('Props:', {
    ...props
  });
  const [issueishes, setIssueishes] = solid.createSignal([]);
  solid.createEffect(solid.on(() => props.results, results => {
    let newIssueishes = (results ?? []).map(node => {
      let unmaskedNode = lib_graphql_index.readFragment(ISSUEISH_LIST_CONTROLLER_RESULTS, node);
      return new lib_models_issueish(unmaskedNode);
    }).filter(props.resultFilter);
    CONSOLE.log('Setting issueishes to', newIssueishes);
    setIssueishes(newIssueishes);
  }));
  const openOnGitHub = async url => await remote.shell.openExternal(url);
  const showActionsMenu = issueish => {
    const menu = new remote.Menu();
    menu.append(new remote.MenuItem({
      label: 'See reviews',
      click: () => props.onOpenReviews(issueish)
    }));
    menu.append(new remote.MenuItem({
      label: 'Open on GitHub',
      click: () => openOnGitHub(issueish.getGitHubURL())
    }));
  };
  return solid.createComponent(lib_views_issueishListView, {
    get title() {
      return props.title;
    },
    get isLoading() {
      return props.isLoading;
    },
    get total() {
      return props.total;
    },
    get issueishes() {
      return issueishes();
    },
    get error() {
      return props.error;
    },
    get needReviewsButton() {
      return props.needReviewsButton;
    },
    get onIssueishClick() {
      return props.onOpenIssueish;
    },
    get onMoreClick() {
      return props.onOpenMore;
    },
    get openReviews() {
      return props.onOpenReviews;
    },
    openOnGitHub: openOnGitHub,
    showActionsMenu: showActionsMenu,
    get emptyComponent() {
      return props.emptyComponent;
    }
  });
}

exports.ISSUEISH_LIST_CONTROLLER_RESULTS = ISSUEISH_LIST_CONTROLLER_RESULTS;
exports.default = IssueishListController;
