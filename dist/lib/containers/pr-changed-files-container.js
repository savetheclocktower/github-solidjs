'use strict';

var solid = require('../../solid.js');
var lib_controllers_multiFilePatchController = require('../controllers/multi-file-patch-controller.js');
var lib_views_errorView = require('../views/error-view.js');
var lib_views_loadingView = require('../views/loading-view.js');
var lib_containers_prPatchContainer = require('./pr-patch-container.js');
require('path');
require('../atom-environment.js');
require('../../composite-git-strategy.js');
require('os');
require('../async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('what-the-diff');
require('../git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../items/changed-file-item.js');
require('../atom/uri-pattern.js');
require('url');
require('../package-config.js');
require('../../package-json.js');
require('../items/file-patch-pane-item.js');
require('../atom/base-pane-item.js');
require('../models/author.js');
require('../git-temp-dir.js');
require('../git-worker.js');
require('../models/command-config.js');
require('crypto');
require('../models/patch/file.js');
require('../models/branch-set.js');
require('../models/branch.js');
require('../models/commit.js');
require('../models/patch/builder.js');
require('../../console.js');
require('../models/patch/file-patch.js');
require('../models/patch/patch.js');
require('../models/patch/hunk.js');
require('../models/patch/region.js');
require('../models/patch/multi-file-patch.js');
require('../models/patch/patch-buffer.js');
require('../models/operation-states.js');
require('../models/remote-set.js');
require('../models/remote.js');
require('../models/endpoint.js');
require('../models/repository-states/cache/keys.js');
require('../views/git-timings-view.js');
require('../../web.js');
require('../atom/octicon.js');
require('../../index2.js');
require('../views/multi-file-patch-view.js');
require('../atom/atom-text-editor.js');
require('../atom/commands.js');
require('../atom/decoration.js');
require('../../marker.js');
require('../atom/gutter.js');
require('../controllers/comment-gutter-decoration-controller.js');
require('../items/reviews-item.js');
require('../hooks/use-config.js');
require('../hooks/use-model-value.js');
require('../views/file-patch-header-view.js');
require('../atom/button.js');
require('../views/file-patch-meta-view.js');
require('../views/hunk-header-view.js');
require('../../keystroke.js');
require('../atom/tooltip.js');
require('../../index3.js');
require('../models/patch/filter.js');
require('../../use-github-client.js');
require('../../graphql.web.js');
require('../views/query-error-view.js');
require('../views/github-login-view.js');
require('../shared/keytar-strategy.js');
require('../views/offline-view.js');

/** The PR detail view's "Files" tab: the pull request's diff. */
function PullRequestChangedFilesContainer(props) {
  const $patch = lib_containers_prPatchContainer.usePullRequestPatch(() => ({
    owner: props.owner,
    repo: props.repo,
    number: props.number,
    endpoint: props.endpoint
  }));
  // Refetch the diff when the PR detail view refreshes. An unchanged diff
  // comes back as a cheap 304 with the same `MultiFilePatch`, so the view
  // below isn't remounted.
  solid.createEffect(solid.on(() => props.isRefreshing, refreshing => {
    if (refreshing) void $patch.refetch();
  }, {
    defer: true
  }));
  // No render-status bridge needed: `MultiFilePatchView` reacts to "Load
  // Diff" and collapse/expand itself.
  return solid.createComponent(solid.Switch, {
    get children() {
      return [solid.createComponent(solid.Match, {
        get when() {
          return $patch.isPending;
        },
        get children() {
          return solid.createComponent(lib_views_loadingView, {});
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $patch.isError;
        },
        get children() {
          return solid.createComponent(lib_views_errorView, {
            get descriptions() {
              return [$patch.error?.message ?? 'Unknown error'];
            },
            retry: () => void $patch.refetch()
          });
        }
      }), solid.createComponent(solid.Match, {
        get when() {
          return $patch.data;
        },
        children: multiFilePatch => solid.createComponent(lib_controllers_multiFilePatchController, solid.mergeProps(props, {
          get multiFilePatch() {
            return multiFilePatch();
          },
          get repository() {
            return props.localRepository;
          }
        }))
      })];
    }
  });
}

module.exports = PullRequestChangedFilesContainer;
