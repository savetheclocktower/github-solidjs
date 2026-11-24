'use strict';

var web = require('../../web.js');
var electron = require('electron');
var solid = require('../../solid.js');
var lib_atomEnvironment = require('../atom-environment.js');
var lib_models_search = require('../models/search.js');
var lib_containers_currentPullRequestContainer = require('../containers/current-pull-request-container.js');
var lib_containers_issueishSearchContainer = require('../containers/issueish-search-container.js');
var lib_items_issueishDetailItem = require('../items/issueish-detail-item.js');
var lib_items_reviewsItem = require('../items/reviews-item.js');
var lib_utils_console = require('../../console.js');
require('../../index3.js');
require('./issueish-list-controller.js');
require('@electron/remote');
require('../models/issueish.js');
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
require('../accumulators/check-suites-accumulator.js');
require('../graphql/index.js');
require('../../graphql.web.js');
require('../hooks/use-github-client.js');
require('../views/query-error-view.js');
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
require('../views/check-suite-view.js');
require('../accumulators/accumulator.js');
require('../utils/timer.js');
require('../accumulators/check-runs-accumulator.js');
require('../views/issueish-list-view.js');
require('../views/accordion.js');
require('../views/query-error-tile.js');
require('../views/status-donut-chart.js');
require('../views/donut-chart.js');
require('../views/time-ago.js');
require('../views/create-pull-request-tile.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=github-IssueishSearch>`);
const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[IssueishSearchesController]', {
  enabled: DEBUG
});
function IssueishSearchesController(props) {
  const {
    workspace
  } = lib_atomEnvironment.useAtom();
  const searches = () => [lib_models_search.default.inRemote(props.remote, 'Open pull requests', 'type:pr state:open')];
  const onOpenReviews = issueish => {
    const uri = lib_items_reviewsItem.buildURI({
      host: props.endpoint.getHost(),
      owner: props.remote.getOwner() ?? '',
      repo: props.remote.getRepo() ?? '',
      number: String(issueish.getNumber()),
      workdir: props.workingDirectory ?? ''
    });
    return workspace.open(uri);
  };
  const onOpenSearch = async search => {
    let searchUrl = search.getWebURL(props.remote);
    await electron.shell.openExternal(searchUrl);
  };
  const onOpenIssueish = issueish => {
    CONSOLE.log('onOpenIssueish:', issueish);
    return workspace.open(lib_items_issueishDetailItem.default.buildURI({
      host: props.endpoint.getHost(),
      owner: props.remote.getOwner(),
      repo: props.remote.getRepo(),
      number: issueish.getNumber(),
      workdir: props.workingDirectory
    }), {
      pending: true,
      searchAllPanes: true
    });
  };
  return (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(lib_containers_currentPullRequestContainer, {
      get repository() {
        return props.repository;
      },
      get token() {
        return props.token;
      },
      get endpoint() {
        return props.endpoint;
      },
      get remote() {
        return props.remote;
      },
      get remotes() {
        return props.remotes;
      },
      get branches() {
        return props.branches;
      },
      get aheadCount() {
        return props.aheadCount;
      },
      get pushInProgress() {
        return props.pushInProgress;
      },
      get workingDirectory() {
        return props.workingDirectory;
      },
      onOpenIssueish: onOpenIssueish,
      onOpenReviews: onOpenReviews,
      get onCreatePr() {
        return props.onCreatePr;
      }
    }), null);
    web.insert(_el$, solid.createComponent(solid.For, {
      get each() {
        return searches();
      },
      children: search => solid.createComponent(lib_containers_issueishSearchContainer, {
        get token() {
          return props.token;
        },
        get endpoint() {
          return props.endpoint;
        },
        search: search,
        onOpenIssueish: onOpenIssueish,
        onOpenSearch: onOpenSearch,
        onOpenReviews: onOpenReviews
      })
    }), null);
    return _el$;
  })();
}

module.exports = IssueishSearchesController;
