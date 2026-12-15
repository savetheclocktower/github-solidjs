'use strict';

var index = require('../../index5.js');
var lib_views_errorView = require('../../lib/views/error-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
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
require('../../lib/atom/octicon.js');
require('../../index2.js');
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
require('../../lib/atom-environment.js');

describe('ErrorView', () => {
  // Retry and logout buttons appear only for the props given.
  function build(props = {
    retry: () => {},
    logout: () => {}
  }) {
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_errorView, solid.mergeProps({
      title: "zomg",
      descriptions: ['something', 'went', 'wrong'],
      preformatted: false
    }, props)));
    return container;
  }
  it('renders title', () => {
    spec_helpers.assert.strictEqual(build().querySelector('.github-Message-title').textContent, 'zomg');
  });
  it('renders descriptions', () => {
    let descriptions = Array.from(build().querySelectorAll('p.github-Message-description'), el => el.textContent);
    spec_helpers.assert.deepEqual(descriptions, ['something', 'went', 'wrong']);
  });
  it('renders preformatted descriptions', () => {
    let container = build({
      preformatted: true,
      descriptions: ['abc\ndef', 'ghi\njkl']
    });
    spec_helpers.assert.deepEqual(Array.from(container.querySelectorAll('pre.github-Message-description'), el => el.textContent), ['abc\ndef', 'ghi\njkl']);
  });
  it('renders retry button if retry prop is passed', () => {
    let retry = jasmine.createSpy('retry');
    let button = build({
      retry
    }).querySelector('.btn-primary');
    spec_helpers.assert.strictEqual(button.textContent, 'Try Again');
    spec_helpers.assert.strictEqual(retry.callCount, 0);
    index.fireEvent.click(button);
    spec_helpers.assert.strictEqual(retry.callCount, 1);
  });
  it('does not render retry button if retry prop is not passed', () => {
    spec_helpers.assert.isNull(build({
      logout: () => {}
    }).querySelector('.btn-primary'));
  });
  it('renders logout button if logout prop is passed', () => {
    let logout = jasmine.createSpy('logout');
    let button = build({
      logout
    }).querySelector('.btn-logout');
    spec_helpers.assert.strictEqual(button.textContent, 'Logout');
    index.fireEvent.click(button);
    spec_helpers.assert.strictEqual(logout.callCount, 1);
  });
  it('does not render logout button if logout prop is not passed', () => {
    spec_helpers.assert.isNull(build({
      retry: () => {}
    }).querySelector('.btn-logout'));
  });
});
