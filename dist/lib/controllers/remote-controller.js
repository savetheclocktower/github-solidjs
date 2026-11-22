'use strict';

var electron = require('electron');
var solid = require('../../solid.js');
var lib_utils_console = require('../../console.js');
var lib_views_loadingView = require('../views/loading-view.js');
var lib_controllers_issueishSearchesController = require('./issueish-searches-controller.js');
require('../../web.js');
require('../models/search.js');
require('../containers/current-pull-request-container.js');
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
require('../items/issueish-tooltip-item.js');
require('../containers/issueish-tooltip-container.js');
require('../items/user-mention-tooltip-item.js');
require('../containers/user-mention-tooltip-container.js');
require('../views/issueish-link.js');
require('../items/issueish-detail-item.js');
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
require('../containers/issueish-search-container.js');
require('../items/reviews-item.js');

const DEBUG = true;
const CONSOLE = new lib_utils_console.Console('[RemoteController]', {
  enabled: DEBUG
});
function RemoteController(props) {
  CONSOLE.log('Props:', {
    ...props
  });
  const onCreatePr = async () => {
    let currentBranch = props.branches.getHeadBranch();
    let upstream = currentBranch.getUpstream();
    if (!upstream.isPresent() || (props.aheadCount ?? 0) > 0) {
      await props.onPushBranch();
    }
    await electron.shell.openExternal(urlForCreatedPr(props.remote, currentBranch));
  };
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return typeof props.token === 'string';
        },
        get children() {
          return solid.createComponent(lib_controllers_issueishSearchesController, {
            get endpoint() {
              return props.endpoint;
            },
            get token() {
              return props.token;
            },
            get workingDirectory() {
              return props.workingDirectory;
            },
            get repository() {
              return props.repository;
            },
            get workspace() {
              return props.workspace;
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
            onCreatePr: onCreatePr
          });
        }
      }), solid.createComponent(solid.Match, {
        when: true,
        get children() {
          return solid.createComponent(lib_views_loadingView, {});
        }
      })];
    }
  });
}
function urlForCreatedPr(remote, currentBranch) {
  let owner = remote.getOwner();
  let repo = remote.getRepo();
  let name = currentBranch.getName();
  return `https://github.com/${owner}/${repo}/compare/${encodeURIComponent(name)}?expand=1`;
}

module.exports = RemoteController;
