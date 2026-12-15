'use strict';

var solid = require('../../solid.js');
var lib_views_issueishBadge = require('../../lib/views/issueish-badge.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../web.js');
require('../../index2.js');
require('../../_commonjsHelpers.js');
require('../../lib/atom/octicon.js');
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

describe('IssueishBadge', () => {
  it('applies a class and any other attributes to the span', () => {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_issueishBadge, {
      type: "Issue",
      state: "CLOSED",
      "class": "added",
      "data-extra": "yes"
    }));
    let span = container.querySelector('span.github-IssueishBadge');
    spec_helpers.assert.isTrue(span.classList.contains('added'));
    spec_helpers.assert.isTrue(span.classList.contains('closed'));
    spec_helpers.assert.strictEqual(span.getAttribute('data-extra'), 'yes');
  });
  it('renders an appropriate icon', () => {
    let [badge, setBadge] = solid.createSignal({
      type: 'Issue',
      state: 'OPEN'
    });
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_issueishBadge, {
      get type() {
        return badge().type;
      },
      get state() {
        return badge().state;
      }
    }));
    let cases = [['Issue', 'OPEN', 'issue-opened', /open$/], ['Issue', 'CLOSED', 'issue-closed', /closed$/], ['PullRequest', 'OPEN', 'git-pull-request', /open$/], ['PullRequest', 'CLOSED', 'git-pull-request', /closed$/], ['PullRequest', 'MERGED', 'git-merge', /merged$/], ['Unknown', 'OPEN', 'question', /open$/], ['PullRequest', 'UNKNOWN', 'question', /unknown$/]];
    for (let [type, state, icon, text] of cases) {
      setBadge({
        type,
        state
      });
      spec_helpers.assert.isNotNull(container.querySelector(`.icon-${icon}`), `${type} ${state}`);
      spec_helpers.assert.match(container.textContent, text);
    }
  });
});
