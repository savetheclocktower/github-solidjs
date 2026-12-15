'use strict';

var index = require('../../index5.js');
var lib_atom_menuContext = require('../../lib/atom/menu-context.js');
var lib_controllers_issueishListController = require('../../lib/controllers/issueish-list-controller.js');
var spec_helpers = require('../helpers.js');
var spec_issueishFakes = require('../issueish-fakes.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('@electron/remote');
require('../../lib/models/issueish.js');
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
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-pr-checks.js');
require('../../index3.js');
require('../../lib/accumulators/accumulator.js');
require('../../lib/queries/keys.js');
require('../../lib/views/check-run-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../use-github-client.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/check-suite-view.js');
require('../../lib/views/issueish-list-view.js');
require('../../lib/views/accordion.js');
require('../../lib/views/query-error-tile.js');
require('../../lib/views/status-donut-chart.js');
require('../../lib/views/donut-chart.js');
require('../../lib/views/time-ago.js');
require('../../lib/solid-setup.js');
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

describe('IssueishListController', () => {
  let menus;
  let fakeMenus = {
    createMenu: () => {
      let menu = {
        items: [],
        popup: jasmine.createSpy('popup')
      };
      menus.push(menu);
      return {
        append: item => menu.items.push(item),
        popup: menu.popup
      };
    },
    createMenuItem: options => options
  };
  beforeEach(() => {
    menus = [];
  });
  function build(props = {}) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_atom_menuContext.MenuContext.Provider, {
      value: fakeMenus,
      get children() {
        return solid.createComponent(lib_controllers_issueishListController.default, solid.mergeProps({
          title: "title",
          isLoading: false,
          results: [],
          onOpenIssueish: async () => ({}),
          onOpenReviews: async () => ({})
        }, props));
      }
    }));
    let items = () => Array.from(container.querySelectorAll('.github-Accordion-listItem'));
    return {
      container,
      items
    };
  }
  it('renders an IssueishListView in a loading state', () => {
    let {
      container
    } = build({
      isLoading: true
    });
    spec_helpers.assert.isNotNull(container.querySelector('.github-IssueishList-loading'));
  });
  it('renders an IssueishListView in an error state', () => {
    spyOn(console, 'error');
    let {
      container
    } = build({
      error: new Error('oh no')
    });
    spec_helpers.assert.isNotNull(container.querySelector('.github-QueryErrorTile'));
  });
  it('renders an IssueishListView with issueish results', () => {
    let {
      items
    } = build({
      results: [spec_issueishFakes.pullRequestResult({
        number: 1,
        states: null
      }), spec_issueishFakes.pullRequestResult({
        number: 2,
        states: null
      })],
      total: 2
    });
    spec_helpers.assert.deepEqual(items().map(i => i.querySelector('.github-IssueishList-item--number').textContent), ['#1', '#2']);
  });
  it('applies a resultFilter to limit its results', () => {
    let {
      items
    } = build({
      results: [spec_issueishFakes.pullRequestResult({
        number: 1,
        states: null
      }), spec_issueishFakes.pullRequestResult({
        number: 2,
        states: null
      })],
      total: 2,
      resultFilter: issueish => issueish.getNumber() > 1
    });
    spec_helpers.assert.deepEqual(items().map(i => i.querySelector('.github-IssueishList-item--number').textContent), ['#2']);
  });
  describe('openOnGitHub', () => {
    let openFromMenu = () => {
      let {
        items
      } = build({
        results: [spec_issueishFakes.pullRequestResult({
          number: 2084,
          states: null
        })],
        total: 1
      });
      index.fireEvent.click(items()[0].querySelector('.github-IssueishList-item--menu'));
      let menu = menus[menus.length - 1];
      return {
        menu,
        item: menu.items.find(i => i.label === 'Open on GitHub')
      };
    };
    it('shows the actions menu', () => {
      let {
        menu
      } = openFromMenu();
      spec_helpers.assert.deepEqual(menu.items.map(i => i.label), ['See reviews', 'Open on GitHub']);
      spec_helpers.assert.isTrue(menu.popup.wasCalled);
    });
    it('calls atom.openExternal with the issueish URL', async () => {
      let openExternal = spyOn(atom, 'openExternal').andReturn(Promise.resolve());
      let {
        item
      } = openFromMenu();
      await item.click();
      await spec_helpers.waitForCondition(() => openExternal.wasCalled, 'the open');
      spec_helpers.assert.strictEqual(openExternal.mostRecentCall.args[0], 'https://github.com/atom/github/pull/2084');
    });
    it('propagates a failure to open', async () => {
      spyOn(atom, 'openExternal').andReturn(Promise.reject(new Error('oh noes')));
      let {
        item
      } = openFromMenu();
      await spec_helpers.assert.isRejected(Promise.resolve(item.click()), /oh noes/);
    });
  });
});
