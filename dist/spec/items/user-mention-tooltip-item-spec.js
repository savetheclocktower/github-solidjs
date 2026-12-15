'use strict';

var solid = require('../../solid.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_items_userMentionTooltipItem = require('../../lib/items/user-mention-tooltip-item.js');
var spec_githubFakes = require('../github-fakes.js');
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
require('atom');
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
require('../../package-json.js');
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

// Port changes: `UserMentionTooltipContainer` and its Relay query renderer
// are now one item, which queries GitHub itself. These run it against a fake
// GitHub. Added: loading, errors, an unknown login, the leading "@", and the
// item's element lifecycle.
const USER = {
  __typename: 'User',
  login: 'someone',
  avatarUrl: 'https://avatars.example/someone',
  company: 'Infinity, Ltd.',
  repositories: {
    totalCount: 5
  }
};
const ORGANIZATION = {
  __typename: 'Organization',
  login: 'acme',
  avatarUrl: 'https://avatars.example/acme',
  membersWithRole: {
    totalCount: 10
  },
  repositories: {
    totalCount: 5
  }
};
describe('UserMentionTooltipItem', () => {
  let items = [];
  beforeEach(() => {
    jasmine.useRealClock();
  });
  afterEach(() => {
    for (let item of items.splice(0)) item.destroy();
  });
  /** An item whose owner provides a query client and a GitHub client. */
  function buildItem(username = '@someone') {
    let owner = null;
    function Probe() {
      owner = solid.getOwner();
      return null;
    }
    spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(Probe, {});
      }
    }));
    let item = new lib_items_userMentionTooltipItem.default(username, owner);
    items.push(item);
    return item;
  }
  const spans = element => Array.from(element.querySelectorAll('span')).map(s => s.textContent);
  it('strips the leading @ from the username', () => {
    spec_helpers.assert.strictEqual(buildItem('@someone').username, 'someone');
    spec_helpers.assert.strictEqual(buildItem('someone').username, 'someone');
  });
  it('renders nothing until its element is asked for', () => {
    let github = spec_githubFakes.fakeGithub();
    buildItem();
    spec_helpers.assert.lengthOf(github.requests, 0);
  });
  it('shows a spinner while loading', () => {
    spec_githubFakes.fakeGithub();
    spec_helpers.assert.isNotNull(buildItem().getElement().querySelector('.github-Loader'));
  });
  it('renders information about a User', async () => {
    let github = spec_githubFakes.fakeGithub({
      userMentionTooltipItemQuery: () => ({
        data: {
          repositoryOwner: USER
        }
      })
    });
    let element = buildItem('@someone').getElement();
    await spec_helpers.waitForCondition(() => !!element.querySelector('.github-UserMentionTooltip'), 'the tooltip');
    spec_helpers.assert.deepEqual(github.requestsFor('userMentionTooltipItemQuery')[0].variables, {
      username: 'someone'
    });
    spec_helpers.assert.strictEqual(element.querySelector('img').getAttribute('src'), 'https://avatars.example/someone');
    spec_helpers.assert.strictEqual(element.querySelector('strong').textContent, 'someone');
    spec_helpers.assert.include(spans(element), 'Infinity, Ltd.');
    spec_helpers.assert.include(spans(element), '5 repositories');
    spec_helpers.assert.notInclude(spans(element).join(' '), 'members');
  });
  it('renders information about an Organization', async () => {
    spec_githubFakes.fakeGithub({
      userMentionTooltipItemQuery: () => ({
        data: {
          repositoryOwner: ORGANIZATION
        }
      })
    });
    let element = buildItem('@acme').getElement();
    await spec_helpers.waitForCondition(() => !!element.querySelector('.github-UserMentionTooltip'), 'the tooltip');
    spec_helpers.assert.strictEqual(element.querySelector('img').getAttribute('src'), 'https://avatars.example/acme');
    spec_helpers.assert.include(spans(element), '10 members');
    spec_helpers.assert.include(spans(element), '5 repositories');
  });
  it('says so when there is no such user or organization', async () => {
    spec_githubFakes.fakeGithub({
      userMentionTooltipItemQuery: () => ({
        data: {
          repositoryOwner: null
        }
      })
    });
    let element = buildItem('@nobody').getElement();
    await spec_helpers.waitForCondition(() => element.textContent === 'No such user or organization', 'the message');
  });
  it('shows a message if the query fails', async () => {
    spec_githubFakes.fakeGithub({
      userMentionTooltipItemQuery: () => ({
        errors: [{
          message: 'nope'
        }]
      })
    });
    let element = buildItem().getElement();
    await spec_helpers.waitForCondition(() => element.textContent === 'Could not load information', 'the error message');
  });
  it('returns the same element each time', () => {
    spec_githubFakes.fakeGithub();
    let item = buildItem();
    spec_helpers.assert.strictEqual(item.getElement(), item.getElement());
  });
  it('disposes its view on destroy', () => {
    spec_githubFakes.fakeGithub();
    let item = buildItem();
    let element = item.getElement();
    document.body.appendChild(element);
    item.destroy();
    spec_helpers.assert.isNull(element.parentNode);
    // Asking again builds a fresh view.
    spec_helpers.assert.notStrictEqual(item.getElement(), element);
  });
});
