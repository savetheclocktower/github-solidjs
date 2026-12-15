'use strict';

var lib_views_prStatusContextView = require('../../lib/views/pr-status-context-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../lib/models/build-status.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('atom');
require('../../dedent.js');
require('electron');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('../../event-kit.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index5.js');
require('../../index3.js');
require('../../lib/atom-environment.js');

describe('PullRequestStatusContextView', () => {
  let build = (overrides = {}) => spec_render.renderWithPulsar(() => solid.createComponent(lib_views_prStatusContextView.PullRequestStatusContextView, {
    get context() {
      return {
        context: 'ctx',
        description: 'desc',
        state: 'SUCCESS',
        targetUrl: null,
        ...overrides
      };
    }
  })).container;
  it('renders an octicon corresponding to the status context state', () => {
    let icon = build({
      state: 'ERROR'
    }).querySelector('.icon-alert');
    spec_helpers.assert.isTrue(icon.classList.contains('github-PrStatuses--failure'));
  });
  it('renders the context name and description', () => {
    let text = build({
      context: 'the context',
      description: 'the description'
    }).querySelector('.github-PrStatuses-list-item-context').textContent;
    spec_helpers.assert.match(text, /the context/);
    spec_helpers.assert.match(text, /the description/);
  });
  it('renders a link to the details', () => {
    let link = build({
      targetUrl: 'https://ci.provider.com/builds/123'
    }).querySelector('.github-PrStatuses-list-item-details-link a');
    spec_helpers.assert.strictEqual(link.getAttribute('href'), 'https://ci.provider.com/builds/123');
  });
});
