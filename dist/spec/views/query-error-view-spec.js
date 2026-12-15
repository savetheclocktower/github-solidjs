'use strict';

var lib_views_queryErrorView = require('../../lib/views/query-error-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
require('../../web.js');
require('../../solid.js');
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

describe('useReportQueryError', () => {
  let report;
  let addError;
  beforeEach(() => {
    addError = spyOn(atom.notifications, 'addError');
    spec_render.renderWithPulsar(() => {
      report = lib_views_queryErrorView.useReportQueryError();
      return null;
    });
  });
  // Formerly RootController's `reportRelayError` specs. Port changes: the
  // wording differs slightly, and an HTTP error's detail is its status and
  // message (urql doesn't keep the response body).
  it('reports being offline', () => {
    report('friendly message', new lib_views_queryErrorView.QueryError('x', {
      networkError: new Error('cat tripped over the cable')
    }));
    spec_helpers.assert.isTrue(spec_helpers.calledWith(addError, 'friendly message', {
      dismissable: true,
      icon: 'alignment-unalign',
      description: 'It looks like you’re offline right now.'
    }));
  });
  it('reports an HTTP error from the API', () => {
    report('friendly message', new lib_views_queryErrorView.QueryError('x', {
      networkError: new Error('GitHub is down'),
      status: 502
    }));
    spec_helpers.assert.isTrue(spec_helpers.calledWith(addError, 'friendly message', {
      dismissable: true,
      description: 'The GitHub API reported an error.',
      detail: '502 GitHub is down'
    }));
  });
  it('reports GraphQL errors', () => {
    report('friendly message', new lib_views_queryErrorView.QueryError("Your query wasn't good enough", {
      graphQLErrors: [{
        message: 'First of all'
      }, {
        message: 'and another thing'
      }]
    }));
    spec_helpers.assert.isTrue(spec_helpers.calledWith(addError, 'friendly message', {
      dismissable: true,
      detail: 'First of all\nand another thing'
    }));
  });
  it('falls back to the stack trace of any other error', () => {
    let error = new Error('idk');
    report('friendly message', error);
    spec_helpers.assert.isTrue(spec_helpers.calledWith(addError, 'friendly message', {
      dismissable: true,
      detail: error.stack
    }));
  });
});
