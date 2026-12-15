'use strict';

var web = require('../../web.js');
var lib_views_checkSuiteView = require('../../lib/views/check-suite-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../lib/models/build-status.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/views/check-run-view.js');
require('../../lib/views/github-dotcom-markdown.js');
require('atom');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../helpers.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../index3.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/queries/keys.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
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

var _tmpl$ = /*#__PURE__*/web.template(`<ul>`);
describe('CheckSuiteView', () => {
  let run = name => ({
    name,
    status: 'COMPLETED',
    conclusion: 'SUCCESS',
    title: null,
    summary: null,
    permalink: `https://github.com/runs/${name}`,
    detailsUrl: null
  });
  let build = (checkSuite, checkRuns = []) => spec_render.renderWithPulsar(() => (() => {
    var _el$ = _tmpl$();
    web.insert(_el$, solid.createComponent(lib_views_checkSuiteView.default, {
      checkSuite: checkSuite,
      checkRuns: checkRuns,
      switchToIssueish: async () => {}
    }));
    return _el$;
  })()).container;
  it('renders the summarized suite information', () => {
    let container = build({
      app: {
        name: 'app'
      },
      status: 'COMPLETED',
      conclusion: 'SUCCESS'
    });
    let icon = container.querySelector('.icon');
    spec_helpers.assert.isTrue(icon.classList.contains('icon-check'));
    spec_helpers.assert.isTrue(icon.classList.contains('github-PrStatuses--success'));
    spec_helpers.assert.strictEqual(container.querySelector('.github-PrStatuses-list-item-context strong').textContent, 'app');
  });
  it('omits app information when the app is no longer present', () => {
    let container = build({
      app: null,
      status: 'COMPLETED',
      conclusion: 'SUCCESS'
    });
    spec_helpers.assert.isNotNull(container.querySelector('.icon'));
    spec_helpers.assert.isNull(container.querySelector('.github-PrStatuses-list-item-context'));
  });
  it('renders a CheckRun for each run within the suite, after the suite', () => {
    let container = build({
      app: {
        name: 'app'
      },
      status: 'COMPLETED',
      conclusion: 'SUCCESS'
    }, [run('a'), run('b'), run('c')]);
    let items = Array.from(container.querySelector('ul').children);
    // The suite's own item, then one item per run, all siblings.
    spec_helpers.assert.lengthOf(items, 4);
    spec_helpers.assert.deepEqual(items.slice(1).map(li => li.querySelector('.github-PrStatuses-list-item-name').textContent), ['a', 'b', 'c']);
  });
});
