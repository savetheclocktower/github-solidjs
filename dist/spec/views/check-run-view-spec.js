'use strict';

var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_checkRunView = require('../../lib/views/check-run-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../package-json.js');
require('../../web.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../lib/models/build-status.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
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

// Port change: the summary's issue-link handling is checked by running "open
// link in this tab" on a rendered link, instead of calling the markdown
// component's prop.
describe('CheckRunView', () => {
  let checkRun = (overrides = {}) => ({
    name: 'some check run',
    status: 'COMPLETED',
    conclusion: 'SUCCESS',
    title: null,
    summary: null,
    permalink: 'https://github.com/atom/github/runs/1111',
    detailsUrl: null,
    ...overrides
  });
  let build = (overrides = {}, switchToIssueish = async () => {}) => spec_render.renderWithPulsar(() => solid.createComponent(lib_views_checkRunView.default, {
    get checkRun() {
      return checkRun(overrides);
    },
    switchToIssueish: switchToIssueish
  })).container;
  it('renders check run information', () => {
    let container = build({
      conclusion: 'FAILURE',
      detailsUrl: 'https://ci.com/job/123',
      title: 'this is the title',
      summary: 'some stuff happened'
    });
    let icon = container.querySelector('.github-PrStatuses-list-item-icon .icon');
    spec_helpers.assert.isTrue(icon.classList.contains('icon-x'));
    spec_helpers.assert.isTrue(icon.classList.contains('github-PrStatuses--failure'));
    let name = container.querySelector('a.github-PrStatuses-list-item-name');
    spec_helpers.assert.strictEqual(name.textContent, 'some check run');
    spec_helpers.assert.strictEqual(name.getAttribute('href'), 'https://github.com/atom/github/runs/1111');
    spec_helpers.assert.strictEqual(container.querySelector('.github-PrStatuses-list-item-title').textContent, 'this is the title');
    spec_helpers.assert.include(container.querySelector('.github-PrStatuses-list-item-summary').textContent, 'some stuff happened');
    let details = container.querySelector('.github-PrStatuses-list-item-details-link');
    spec_helpers.assert.strictEqual(details.textContent, 'Details');
    spec_helpers.assert.strictEqual(details.getAttribute('href'), 'https://ci.com/job/123');
  });
  it('omits optional fields that are absent', () => {
    let container = build({
      status: 'IN_PROGRESS',
      conclusion: null
    });
    spec_helpers.assert.isNull(container.querySelector('.github-PrStatuses-list-item-title'));
    spec_helpers.assert.isNull(container.querySelector('.github-PrStatuses-list-item-summary'));
  });
  it('handles issueish navigation from links in the build summary', () => {
    let switchToIssueish = jasmine.createSpy('switchToIssueish').andReturn(Promise.resolve());
    let container = build({
      summary: '[a link](https://github.com/atom/github/issues/1234)'
    }, switchToIssueish);
    let link = container.querySelector('.github-PrStatuses-list-item-summary a');
    link.dataset.url = 'https://github.com/atom/github/issues/1234';
    atom.commands.dispatch(link, lib_packageConfig.commandName('open-link-in-this-tab'));
    spec_helpers.assert.deepEqual(switchToIssueish.mostRecentCall.args, ['atom', 'github', 1234]);
  });
});
