'use strict';

var lib_containers_issueishTooltipContainer = require('../../lib/containers/issueish-tooltip-container.js');
var lib_helpers = require('../../helpers.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../lib/atom/octicon.js');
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
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/models/author.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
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

function pullRequest(overrides = {}) {
  return {
    __typename: 'PullRequest',
    prState: 'OPEN',
    number: 5,
    title: 'Fix all the things!',
    repository: {
      name: 'repo',
      owner: {
        login: 'owner'
      }
    },
    author: {
      login: 'user',
      avatarUrl: 'https://avatars2.githubusercontent.com/u/0?v=12'
    },
    ...overrides
  };
}
describe('IssueishTooltipContainer', () => {
  function build(resource) {
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_containers_issueishTooltipContainer, {
      resource: resource
    }));
    let find = selector => result.container.querySelector(selector);
    return {
      ...result,
      find
    };
  }
  it('renders information about an issueish', () => {
    let {
      find
    } = build(pullRequest());
    let avatar = find('.author-avatar');
    spec_helpers.assert.strictEqual(avatar.getAttribute('src'), 'https://avatars2.githubusercontent.com/u/0?v=12');
    spec_helpers.assert.strictEqual(avatar.getAttribute('alt'), 'user');
    spec_helpers.assert.strictEqual(find('.issueish-title').textContent, 'Fix all the things!');
    spec_helpers.assert.strictEqual(find('.issueish-link').textContent.replace(/\s/g, ''), 'owner/repo#5');
  });
  it('shows the ghost user as author if none is provided', () => {
    let {
      find
    } = build(pullRequest({
      author: null
    }));
    let avatar = find('.author-avatar');
    spec_helpers.assert.strictEqual(avatar.getAttribute('src'), lib_helpers.GHOST_USER.avatarUrl);
    spec_helpers.assert.strictEqual(avatar.getAttribute('alt'), lib_helpers.GHOST_USER.login);
  });
  for (let [typename, stateField, state, icon] of [['PullRequest', 'prState', 'OPEN', 'git-pull-request'], ['PullRequest', 'prState', 'CLOSED', 'git-pull-request'], ['PullRequest', 'prState', 'MERGED', 'git-merge'], ['Issue', 'issueState', 'OPEN', 'issue-opened'], ['Issue', 'issueState', 'CLOSED', 'issue-closed']]) {
    it(`badges a ${state.toLowerCase()} ${typename}`, () => {
      let {
        find
      } = build(pullRequest({
        __typename: typename,
        prState: undefined,
        [stateField]: state
      }));
      let badge = find('.issueish-badge');
      spec_helpers.assert.isTrue(badge.classList.contains(state.toLowerCase()));
      spec_helpers.assert.include(badge.textContent, state.toLowerCase());
      spec_helpers.assert.isNotNull(badge.querySelector(`.icon-${icon}`));
    });
  }
  it('renders nothing for a resource that is not an issueish', () => {
    let {
      find
    } = build({
      __typename: 'Commit'
    });
    spec_helpers.assert.isNull(find('.github-IssueishTooltip'));
  });
  it('renders nothing for a missing resource', () => {
    let {
      find
    } = build(null);
    spec_helpers.assert.isNull(find('.github-IssueishTooltip'));
  });
});
