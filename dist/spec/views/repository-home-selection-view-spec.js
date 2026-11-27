'use strict';

var atom = require('atom');
var solid = require('../../solid.js');
var lib_hooks_useGithubClient = require('../../lib/hooks/use-github-client.js');
var lib_tabGroup = require('../../lib/tab-group.js');
var lib_views_repositoryHomeSelectionView = require('../../lib/views/repository-home-selection-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../graphql.web.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../helpers.js');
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
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../index3.js');
require('../../lib/graphql/index.js');
require('../../lib/queries/keys.js');
require('../../lib/views/tabbable.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/ui/select.js');
require('../../dedent.js');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../git-shell-out-strategy.js');
require('@electron/remote');
require('dugite');
require('what-the-diff');
require('what-the-status');
require('../../lib/async-queue.js');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/patch/file.js');
require('../../lib/views/git-timings-view.js');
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
require('../utils.js');
require('../../index6.js');

/** A user and one page of their organizations, as the fragment returns them. */
function buildUser(orgs, {
  id = 'user0',
  login = 'me',
  avatarUrl = 'https://avatars.example/me',
  hasNextPage = false,
  endCursor = null
} = {}) {
  return {
    id,
    login,
    avatarUrl,
    organizations: {
      pageInfo: {
        hasNextPage,
        endCursor
      },
      edges: orgs.map(org => ({
        cursor: org.id,
        node: {
          id: org.id,
          login: org.login ?? org.id,
          avatarUrl: org.avatarUrl ?? `https://avatars.example/${org.id}`,
          viewerCanCreateRepositories: org.viewerCanCreateRepositories ?? true
        }
      }))
    }
  };
}
/**
 * A GitHub client that answers the view's own query with `pages`, keyed by
 * the organization cursor it asks for (`null` for the first page).
 */
function fakeClient(pages) {
  let query = jasmine.createSpy('query').andCallFake(async (_doc, vars) => ({
    data: {
      node: pages.get(vars.organizationCursor ?? null)
    }
  }));
  return {
    query
  };
}
describe('RepositoryHomeSelectionView', () => {
  let didChangeOwnerID;
  beforeEach(() => {
    didChangeOwnerID = jasmine.createSpy('didChangeOwnerID');
  });
  function render({
    user,
    isLoading = false,
    nameBuffer = new atom.TextBuffer(),
    selectedOwnerID = '',
    client = fakeClient(new Map(user ? [[null, user]] : []))
  } = {}) {
    let [ownerID, setOwnerID] = solid.createSignal(selectedOwnerID);
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientContext.Provider, {
      value: {
        client: () => client,
        token: () => 'token'
      },
      get children() {
        return solid.createComponent(lib_views_repositoryHomeSelectionView.default, {
          user: user,
          isLoading: isLoading,
          nameBuffer: nameBuffer,
          get selectedOwnerID() {
            return ownerID();
          },
          tabGroup: new lib_tabGroup(),
          didChangeOwnerID: didChangeOwnerID
        });
      }
    }));
    let find = selector => result.container.querySelector(selector);
    let openList = () => find('.solid-select-control').dispatchEvent(new MouseEvent('click', {
      bubbles: true
    }));
    let options = () => Array.from(result.container.querySelectorAll('.solid-select-option'));
    let ownerNames = () => options().map(el => el.querySelector('.github-RepositoryHome-ownerName')?.textContent);
    let valueElement = () => find('.solid-select-single-value');
    return {
      ...result,
      find,
      openList,
      options,
      ownerNames,
      valueElement,
      setOwnerID,
      client
    };
  }
  it('lays out the owner, separator, and name as one row', () => {
    let view = render({
      user: buildUser([])
    });
    let row = view.find('.github-RepositoryHome');
    spec_helpers.assert.isNotNull(row);
    spec_helpers.assert.isNotNull(row.querySelector('.github-RepositoryHome-owner'));
    spec_helpers.assert.isNotNull(row.querySelector('.github-RepositoryHome-separator'));
  });
  it('disables the owner list while loading', () => {
    let view = render({
      user: buildUser([]),
      isLoading: true
    });
    spec_helpers.assert.isTrue(view.find('.solid-select-input').disabled);
  });
  it('passes the provided buffer to the name field', () => {
    let nameBuffer = new atom.TextBuffer();
    let view = render({
      user: buildUser([]),
      nameBuffer
    });
    let editor = view.find('atom-text-editor');
    spec_helpers.assert.strictEqual(editor.getModel().getBuffer(), nameBuffer);
  });
  it('offers the user and their organizations as owners', async () => {
    let view = render({
      user: buildUser([{
        id: 'org0',
        login: 'enabled',
        viewerCanCreateRepositories: true
      }, {
        id: 'org1',
        login: 'disabled',
        viewerCanCreateRepositories: false
      }])
    });
    view.openList();
    await spec_helpers.waitForCondition(() => view.options().length === 3);
    spec_helpers.assert.deepEqual(view.ownerNames(), ['me', 'enabled', 'disabled']);
    spec_helpers.assert.deepEqual(view.options().map(el => el.dataset.disabled), ['false', 'false', 'true']);
  });
  it('shows each owner with its avatar, and notes owners the user cannot create repositories under', async () => {
    let view = render({
      user: buildUser([{
        id: 'org0',
        login: 'atom',
        avatarUrl: 'https://avatars.example/atom',
        viewerCanCreateRepositories: false
      }])
    });
    view.openList();
    await spec_helpers.waitForCondition(() => view.options().length === 2);
    let [me, atomOrg] = view.options();
    spec_helpers.assert.strictEqual(me.querySelector('img').getAttribute('src'), 'https://avatars.example/me');
    spec_helpers.assert.isNull(me.querySelector('.github-RepositoryHome-ownerUnwritable'));
    spec_helpers.assert.strictEqual(atomOrg.querySelector('img').getAttribute('src'), 'https://avatars.example/atom');
    spec_helpers.assert.strictEqual(atomOrg.querySelector('.github-RepositoryHome-ownerUnwritable').textContent.trim(), '(insufficient permissions)');
    // The chosen owner is shown the same way.
    spec_helpers.assert.strictEqual(view.valueElement().querySelector('.github-RepositoryHome-ownerName').textContent, 'me');
  });
  it('loads more organizations while there are more pages', async () => {
    let page0 = buildUser([{
      id: 'org0'
    }, {
      id: 'org1'
    }], {
      hasNextPage: true,
      endCursor: 'c1'
    });
    let page1 = buildUser([{
      id: 'org2'
    }, {
      id: 'org3'
    }], {
      hasNextPage: true,
      endCursor: 'c3'
    });
    let page2 = buildUser([{
      id: 'org4'
    }], {
      hasNextPage: false
    });
    let client = fakeClient(new Map([[null, page0], ['c1', page1], ['c3', page2]]));
    let view = render({
      user: page0,
      client
    });
    view.openList();
    await spec_helpers.waitForCondition(() => view.options().length === 6, 'all pages to load', 4000);
    spec_helpers.assert.deepEqual(view.ownerNames(), ['me', 'org0', 'org1', 'org2', 'org3', 'org4']);
    // No more requests once the last page has loaded.
    let calls = client.query.callCount;
    await new Promise(resolve => setTimeout(resolve, 700));
    spec_helpers.assert.equal(client.query.callCount, calls);
  });
  it('shows the owner chosen by its parent, following changes', async () => {
    let view = render({
      user: buildUser([{
        id: 'org0',
        login: 'zero'
      }, {
        id: 'org1',
        login: 'one'
      }]),
      selectedOwnerID: 'user0'
    });
    let shownOwner = () => view.valueElement()?.querySelector('.github-RepositoryHome-ownerName')?.textContent;
    await spec_helpers.waitForCondition(() => shownOwner() === 'me');
    view.setOwnerID('org1');
    await spec_helpers.waitForCondition(() => shownOwner() === 'one');
  });
  it('reports a newly chosen owner', async () => {
    let view = render({
      user: buildUser([{
        id: 'org0',
        login: 'ansible'
      }])
    });
    view.openList();
    await spec_helpers.waitForCondition(() => view.options().length === 2);
    view.options()[1].click();
    spec_helpers.assert.isTrue(spec_helpers.calledWith(didChangeOwnerID, 'org0'));
  });
});
