'use strict';

var web = require('../../web.js');
var index = require('../../index5.js');
var solid = require('../../solid.js');
var lib_models_issueish = require('../../lib/models/issueish.js');
var lib_views_issueishListView = require('../../lib/views/issueish-list-view.js');
var spec_issueishFakes = require('../issueish-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../_commonjsHelpers.js');
require('../../moment.js');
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
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../console.js');
require('../../lib/models/build-status.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/accordion.js');
require('../../lib/views/query-error-tile.js');
require('../../lib/views/query-error-view.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/time-ago.js');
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
require('../../index3.js');

var _tmpl$ = /*#__PURE__*/web.template(`<div class=custom>`);
// Port changes: an Issueish reads its check runs from its own search result
// (no per-item accumulator), and what the original read from the Accordion's
// props is read from the DOM.
const issueish = (number, states) => new lib_models_issueish(spec_issueishFakes.pullRequestResult({
  number,
  states
}));
describe('IssueishListView', () => {
  let allGreen;
  let mixed;
  let allRed;
  let noStatus;
  beforeEach(() => {
    allGreen = issueish(1, ['SUCCESS', 'SUCCESS', 'SUCCESS']);
    mixed = issueish(2, ['SUCCESS', 'PENDING', 'FAILURE']);
    allRed = issueish(3, ['FAILURE', 'ERROR', 'FAILURE']);
    noStatus = issueish(4, null);
  });
  function build(props = {}) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_issueishListView, solid.mergeProps({
      title: "aaa",
      isLoading: true,
      total: 0,
      issueishes: [],
      error: undefined,
      onIssueishClick: async () => ({}),
      onMoreClick: () => {},
      openReviews: () => {},
      openOnGitHub: async () => {},
      showActionsMenu: () => {}
    }, props)));
    let find = selector => container.querySelector(selector);
    let items = () => Array.from(container.querySelectorAll('.github-Accordion-listItem'));
    let statusOf = item => item.querySelector('.github-IssueishList-item--status');
    return {
      container,
      find,
      items,
      statusOf
    };
  }
  it('sets the accordion title to the search name', () => {
    spec_helpers.assert.strictEqual(build({
      title: 'the search name'
    }).find('.github-Accordion--leftTitle').textContent, 'the search name');
  });
  describe('while loading', () => {
    it('shows its accordion as loading', () => {
      spec_helpers.assert.isNotNull(build().find('.github-IssueishList-loading'));
    });
    it('lists no results', () => {
      spec_helpers.assert.lengthOf(build().items(), 0);
    });
  });
  describe('with empty results', () => {
    it('uses a custom empty component if one is provided', () => {
      let {
        find
      } = build({
        isLoading: false,
        emptyComponent: () => _tmpl$()
      });
      spec_helpers.assert.isNotNull(find('.custom'));
    });
    it('renders an error tile if an error is present', () => {
      spyOn(console, 'error');
      let {
        find
      } = build({
        isLoading: false,
        error: new Error('error')
      });
      spec_helpers.assert.isNotNull(find('.github-QueryErrorTile'));
    });
  });
  describe('with nonempty results', () => {
    it('passes its results to the accordion', () => {
      let {
        items
      } = build({
        isLoading: false,
        total: 3,
        issueishes: [allGreen, mixed, allRed]
      });
      spec_helpers.assert.deepEqual(items().map(item => item.querySelector('.github-IssueishList-item--number').textContent), ['#1', '#2', '#3']);
    });
    it('renders a check if all status checks are successful', () => {
      let {
        items,
        statusOf
      } = build({
        isLoading: false,
        total: 1,
        issueishes: [allGreen]
      });
      spec_helpers.assert.isTrue(statusOf(items()[0]).classList.contains('icon-check'));
    });
    it('renders an x if all status checks have failed', () => {
      let {
        items,
        statusOf
      } = build({
        isLoading: false,
        total: 1,
        issueishes: [allRed]
      });
      spec_helpers.assert.isTrue(statusOf(items()[0]).classList.contains('icon-x'));
    });
    it('renders a donut chart if status checks are mixed', () => {
      let {
        items
      } = build({
        isLoading: false,
        total: 1,
        issueishes: [mixed]
      });
      let rings = Array.from(items()[0].querySelectorAll('circle[class^="donut-ring-"]'), c => c.getAttribute('class'));
      spec_helpers.assert.deepEqual(rings.sort(), ['donut-ring-failure', 'donut-ring-pending', 'donut-ring-success']);
    });
    it('renders a dash when no status checks are present', () => {
      let {
        items,
        statusOf
      } = build({
        isLoading: false,
        total: 1,
        issueishes: [noStatus]
      });
      spec_helpers.assert.isTrue(statusOf(items()[0]).classList.contains('icon-dash'));
    });
    it('calls its onIssueishClick handler when an item is clicked', () => {
      let onIssueishClick = jasmine.createSpy('onIssueishClick').andReturn(Promise.resolve({}));
      let {
        items
      } = build({
        isLoading: false,
        total: 3,
        issueishes: [allGreen, mixed, allRed],
        onIssueishClick
      });
      index.fireEvent.click(items()[1]);
      spec_helpers.assert.strictEqual(onIssueishClick.mostRecentCall.args[0], mixed);
    });
    it('calls its onMoreClick handler when a "more" component is clicked', () => {
      let onMoreClick = jasmine.createSpy('onMoreClick');
      let {
        find
      } = build({
        isLoading: false,
        total: 5,
        issueishes: [allGreen],
        onMoreClick
      });
      index.fireEvent.click(find('.github-IssueishList-more a'));
      spec_helpers.assert.isTrue(onMoreClick.wasCalled);
    });
    it('calls its `showActionsMenu` handler when the menu icon is clicked', () => {
      let showActionsMenu = jasmine.createSpy('showActionsMenu');
      let onIssueishClick = jasmine.createSpy('onIssueishClick').andReturn(Promise.resolve({}));
      let {
        items
      } = build({
        isLoading: false,
        total: 3,
        issueishes: [allGreen, mixed, allRed],
        showActionsMenu,
        onIssueishClick
      });
      index.fireEvent.click(items()[1].querySelector('.github-IssueishList-item--menu'));
      spec_helpers.assert.strictEqual(showActionsMenu.mostRecentCall.args[0], mixed);
      // The click doesn't also open the item.
      spec_helpers.assert.isFalse(onIssueishClick.wasCalled);
    });
  });
  it('renders review button only if needed', () => {
    let openReviews = jasmine.createSpy('openReviews');
    let [needReviewsButton, setNeedReviewsButton] = solid.createSignal(false);
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_issueishListView, {
      title: "aaa",
      isLoading: false,
      total: 1,
      issueishes: [allGreen],
      error: undefined,
      get needReviewsButton() {
        return needReviewsButton();
      },
      onIssueishClick: async () => ({}),
      openReviews: openReviews,
      openOnGitHub: async () => {},
      showActionsMenu: () => {}
    }));
    let button = () => container.querySelector('.github-IssueishList-openReviewsButton');
    spec_helpers.assert.isNull(button());
    setNeedReviewsButton(true);
    spec_helpers.assert.isNotNull(button());
    index.fireEvent.click(button());
    spec_helpers.assert.isTrue(openReviews.wasCalled);
  });
});
