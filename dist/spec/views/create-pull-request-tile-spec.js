'use strict';

var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_views_createPullRequestTile = require('../../lib/views/create-pull-request-tile.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('util');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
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
require('../../lib/models/endpoint.js');
require('../../web.js');
require('../../index2.js');
require('../../lib/atom/octicon.js');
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

// Port change: the in-progress label uses an ellipsis character ("Pushing…")
// where the original used three periods.
describe('CreatePullRequestTile', () => {
  function build(overrides = {}) {
    let props = {
      repository: {
        defaultBranchRef: {
          prefix: 'refs/heads',
          name: 'master'
        }
      },
      remote: new lib_models_remote.default('origin', 'git@github.com:atom/github.git'),
      branches: new lib_models_branchSet([new lib_models_branch.default('feature', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true)]),
      aheadCount: 0,
      pushInProgress: false,
      onCreatePr: () => {},
      ...overrides
    };
    let {
      container
    } = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_createPullRequestTile, props));
    return {
      firstStrong: () => container.querySelector('.github-CreatePullRequestTile-message strong')?.textContent,
      button: () => container.querySelector('.github-CreatePullRequestTile-createPr')
    };
  }
  let branchSet = (...branches) => new lib_models_branchSet(branches);
  describe('static messages', () => {
    it('reports a repository that is no longer found', () => {
      spec_helpers.assert.strictEqual(build({
        repository: null
      }).firstStrong(), 'Repository not found');
    });
    it('reports a detached HEAD', () => {
      spec_helpers.assert.strictEqual(build({
        branches: branchSet(new lib_models_branch.default('other'))
      }).firstStrong(), 'any branch');
    });
    it('reports when the remote repository has no default branch', () => {
      spec_helpers.assert.strictEqual(build({
        repository: {
          defaultBranchRef: null
        }
      }).firstStrong(), 'empty');
    });
    it('reports when you are still on the default ref', () => {
      // HEAD's *push* target decides whether you're on the default ref.
      let branches = branchSet(new lib_models_branch.default('current', lib_models_branch.NULL_BRANCH, lib_models_branch.default.createRemoteTracking('refs/remotes/origin/current', 'origin', 'refs/heads/whatever'), true));
      let repository = {
        defaultBranchRef: {
          prefix: 'refs/heads/',
          name: 'whatever'
        }
      };
      spec_helpers.assert.strictEqual(build({
        branches,
        repository
      }).firstStrong(), 'default branch');
    });
    it('reports when HEAD has not moved from the default ref', () => {
      let branches = branchSet(new lib_models_branch.default('current', lib_models_branch.NULL_BRANCH, lib_models_branch.default.createRemoteTracking('refs/remotes/origin/current', 'origin', 'refs/heads/whatever'), true, {
        sha: '1234'
      }), new lib_models_branch.default('pushes-to-main', lib_models_branch.NULL_BRANCH, lib_models_branch.default.createRemoteTracking('refs/remotes/origin/main', 'origin', 'refs/heads/main'), false, {
        sha: '1234'
      }), new lib_models_branch.default('pushes-to-main-2', lib_models_branch.NULL_BRANCH, lib_models_branch.default.createRemoteTracking('refs/remotes/origin/main', 'origin', 'refs/heads/main'), false, {
        sha: '5678'
      }));
      let repository = {
        defaultBranchRef: {
          prefix: 'refs/heads/',
          name: 'main'
        }
      };
      spec_helpers.assert.strictEqual(build({
        branches,
        repository
      }).firstStrong(), 'has not moved');
    });
  });
  describe('pushing or publishing a branch', () => {
    let repository = {
      defaultBranchRef: {
        prefix: 'refs/heads/',
        name: 'master'
      }
    };
    let tracking = () => lib_models_branch.default.createRemoteTracking('refs/remotes/origin/current', 'origin', 'refs/heads/current');
    let tracked = () => branchSet(new lib_models_branch.default('current', tracking(), tracking(), true));
    it('disables the button while a push is in progress', () => {
      let {
        button
      } = build({
        repository,
        branches: tracked(),
        pushInProgress: true
      });
      spec_helpers.assert.strictEqual(button().textContent, 'Pushing…');
      spec_helpers.assert.isTrue(button().disabled);
    });
    it('prompts to publish with no upstream', () => {
      let {
        button
      } = build({
        repository,
        branches: branchSet(new lib_models_branch.default('current', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true))
      });
      spec_helpers.assert.strictEqual(button().textContent, 'Publish + open new pull request');
      spec_helpers.assert.isFalse(button().disabled);
    });
    it('prompts to publish with an upstream on a different remote', () => {
      let onDifferentRemote = lib_models_branch.default.createRemoteTracking('refs/remotes/upstream/current', 'upstream', 'refs/heads/current');
      let h = build({
        repository,
        branches: branchSet(new lib_models_branch.default('current', lib_models_branch.NULL_BRANCH, onDifferentRemote, true))
      });
      spec_helpers.assert.strictEqual(h.firstStrong(), 'configured');
      spec_helpers.assert.strictEqual(h.button().textContent, 'Publish + open new pull request');
      spec_helpers.assert.isFalse(h.button().disabled);
    });
    it('prompts to push when the local ref is ahead', () => {
      let {
        button
      } = build({
        repository,
        branches: tracked(),
        aheadCount: 10
      });
      spec_helpers.assert.strictEqual(button().textContent, 'Push + open new pull request');
      spec_helpers.assert.isFalse(button().disabled);
    });
    it('falls back to prompting to open the PR', () => {
      let {
        button
      } = build({
        repository,
        branches: tracked()
      });
      spec_helpers.assert.strictEqual(button().textContent, 'Open new pull request');
      spec_helpers.assert.isFalse(button().disabled);
    });
  });
});
