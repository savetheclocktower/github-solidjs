'use strict';

var index = require('../../index3.js');
var lib_controllers_prCheckoutController = require('../../lib/controllers/pr-checkout-controller.js');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../web.js');
require('../../lib/models/enableable-operation.js');
require('../../lib/models/pull-request-checkout.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../helpers.js');
require('atom');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/package-config.js');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../lib/models/author.js');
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
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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
require('../../lib/atom-environment.js');

// Port change: the "checkout-pr" metric the original's checkout cases also
// checked was removed with telemetry.
describe('PullRequestCheckoutController', () => {
  let localRepository;
  beforeEach(async () => {
    jasmine.useRealClock();
    localRepository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
  });
  let pullRequest = (overrides = {}) => ({
    number: 1,
    headRefName: 'feature',
    headRepository: {
      name: 'github',
      url: 'https://github.com/atom/github',
      sshUrl: 'git@github.com:atom/github.git',
      owner: {
        login: 'atom'
      }
    },
    ...overrides
  });
  let headRepository = (owner, name) => ({
    name,
    url: `https://github.com/${owner}/${name}`,
    sshUrl: `git@github.com:${owner}/${name}.git`,
    owner: {
      login: owner
    }
  });
  /** Renders the controller; `op()` is the operation it last offered. */
  function build(overrides = {}) {
    let op;
    let [props, setProps] = index.createStore({
      repository: {
        name: 'github',
        owner: {
          login: 'atom'
        }
      },
      pullRequest: pullRequest(),
      localRepository,
      isAbsent: false,
      isLoading: false,
      isPresent: true,
      isMerging: false,
      isRebasing: false,
      branches: new lib_models_branchSet([new lib_models_branch.default('master', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true)]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('origin', 'git@github.com:atom/github.git')]),
      ...overrides,
      children: nextOp => {
        op = nextOp;
        return null;
      }
    });
    spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_prCheckoutController.default, props));
    return {
      setProps,
      op: () => op
    };
  }
  it('is disabled if the repository is loading or absent', () => {
    let {
      op,
      setProps
    } = build({
      isAbsent: true
    });
    spec_helpers.assert.isFalse(op().isEnabled());
    spec_helpers.assert.strictEqual(op().getMessage(), 'No repository found');
    setProps({
      isAbsent: false,
      isLoading: true
    });
    spec_helpers.assert.isFalse(op().isEnabled());
    spec_helpers.assert.strictEqual(op().getMessage(), 'Loading');
    setProps({
      isAbsent: false,
      isLoading: false,
      isPresent: false
    });
    spec_helpers.assert.isFalse(op().isEnabled());
    spec_helpers.assert.strictEqual(op().getMessage(), 'No repository found');
  });
  it('is disabled if the local repository is merging or rebasing', () => {
    let {
      op,
      setProps
    } = build({
      isMerging: true
    });
    spec_helpers.assert.isFalse(op().isEnabled());
    spec_helpers.assert.strictEqual(op().getMessage(), 'Merge in progress');
    setProps({
      isMerging: false,
      isRebasing: true
    });
    spec_helpers.assert.isFalse(op().isEnabled());
    spec_helpers.assert.strictEqual(op().getMessage(), 'Rebase in progress');
  });
  it('is disabled if the pullRequest has no headRepository', () => {
    let {
      op
    } = build({
      pullRequest: pullRequest({
        headRepository: null
      })
    });
    spec_helpers.assert.isFalse(op().isEnabled());
    spec_helpers.assert.strictEqual(op().getMessage(), 'Pull request head repository does not exist');
  });
  it('is disabled if the current branch already corresponds to the pull request', () => {
    let upstream = lib_models_branch.default.createRemoteTracking('remotes/origin/feature', 'origin', 'refs/heads/feature');
    let {
      op
    } = build({
      pullRequest: pullRequest({
        headRefName: 'feature',
        headRepository: headRepository('aaa', 'bbb')
      }),
      branches: new lib_models_branchSet([new lib_models_branch.default('current', upstream, upstream, true)]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('origin', 'git@github.com:aaa/bbb.git')])
    });
    spec_helpers.assert.isFalse(op().isEnabled());
    spec_helpers.assert.strictEqual(op().getMessage(), 'Current');
  });
  it('recognizes a current branch even if it was pulled from the refs/pull/... ref', () => {
    let upstream = lib_models_branch.default.createRemoteTracking('remotes/origin/pull/123/head', 'origin', 'refs/pull/123/head');
    let {
      op
    } = build({
      repository: {
        name: 'bbb',
        owner: {
          login: 'aaa'
        }
      },
      pullRequest: pullRequest({
        number: 123,
        headRefName: 'feature',
        headRepository: headRepository('ccc', 'ddd')
      }),
      branches: new lib_models_branchSet([new lib_models_branch.default('current', upstream, upstream, true)]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('origin', 'git@github.com:aaa/bbb.git')])
    });
    spec_helpers.assert.isFalse(op().isEnabled());
    spec_helpers.assert.strictEqual(op().getMessage(), 'Current');
  });
  it('creates a new remote, fetches a PR branch, and checks it out into a new local branch', async () => {
    let upstream = lib_models_branch.default.createRemoteTracking('remotes/origin/current', 'origin', 'refs/heads/current');
    let addRemote = spyOn(localRepository, 'addRemote').andReturn(Promise.resolve(new lib_models_remote.default('ccc', 'git@github.com:ccc/ddd.git')));
    let fetch = spyOn(localRepository, 'fetch').andReturn(Promise.resolve());
    let checkout = spyOn(localRepository, 'checkout').andReturn(Promise.resolve());
    let {
      op
    } = build({
      pullRequest: pullRequest({
        number: 456,
        headRefName: 'feature',
        headRepository: headRepository('ccc', 'ddd')
      }),
      branches: new lib_models_branchSet([new lib_models_branch.default('current', upstream, upstream, true)]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('origin', 'git@github.com:aaa/bbb.git')])
    });
    await op().run();
    spec_helpers.assert.deepEqual(addRemote.mostRecentCall.args, ['ccc', 'git@github.com:ccc/ddd.git']);
    spec_helpers.assert.deepEqual(fetch.mostRecentCall.args, ['refs/heads/feature', {
      remoteName: 'ccc'
    }]);
    spec_helpers.assert.deepEqual(checkout.mostRecentCall.args, ['pr-456/ccc/feature', {
      createNew: true,
      track: true,
      startPoint: 'refs/remotes/ccc/feature'
    }]);
  });
  it('fetches a PR branch from an existing remote and checks it out into a new local branch', async () => {
    let fetch = spyOn(localRepository, 'fetch').andReturn(Promise.resolve());
    let checkout = spyOn(localRepository, 'checkout').andReturn(Promise.resolve());
    let {
      op
    } = build({
      pullRequest: pullRequest({
        number: 789,
        headRefName: 'clever-name',
        headRepository: headRepository('ccc', 'ddd')
      }),
      branches: new lib_models_branchSet([new lib_models_branch.default('current', lib_models_branch.NULL_BRANCH, lib_models_branch.NULL_BRANCH, true)]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('origin', 'git@github.com:aaa/bbb.git'), new lib_models_remote.default('existing', 'git@github.com:ccc/ddd.git')])
    });
    await op().run();
    spec_helpers.assert.deepEqual(fetch.mostRecentCall.args, ['refs/heads/clever-name', {
      remoteName: 'existing'
    }]);
    spec_helpers.assert.deepEqual(checkout.mostRecentCall.args, ['pr-789/ccc/clever-name', {
      createNew: true,
      track: true,
      startPoint: 'refs/remotes/existing/clever-name'
    }]);
  });
  it('checks out an existing local branch that corresponds to the pull request', async () => {
    let pull = spyOn(localRepository, 'pull').andReturn(Promise.resolve());
    let checkout = spyOn(localRepository, 'checkout').andReturn(Promise.resolve());
    let currentUpstream = lib_models_branch.default.createRemoteTracking('remotes/origin/current', 'origin', 'refs/heads/current');
    let {
      op
    } = build({
      pullRequest: pullRequest({
        number: 456,
        headRefName: 'yes',
        headRepository: headRepository('ccc', 'ddd')
      }),
      branches: new lib_models_branchSet([new lib_models_branch.default('current', currentUpstream, currentUpstream, true), new lib_models_branch.default('existing', lib_models_branch.default.createRemoteTracking('remotes/upstream/pull/123', 'upstream', 'refs/heads/yes')), new lib_models_branch.default('wrong/remote', lib_models_branch.default.createRemoteTracking('remotes/wrong/pull/123', 'wrong', 'refs/heads/yes')), new lib_models_branch.default('wrong/ref', lib_models_branch.default.createRemoteTracking('remotes/upstream/pull/123', 'upstream', 'refs/heads/no'))]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('origin', 'git@github.com:aaa/bbb.git'), new lib_models_remote.default('upstream', 'git@github.com:ccc/ddd.git'), new lib_models_remote.default('wrong', 'git@github.com:eee/fff.git')])
    });
    await op().run();
    spec_helpers.assert.deepEqual(checkout.mostRecentCall.args.slice(0, 1), ['existing']);
    spec_helpers.assert.deepEqual(pull.mostRecentCall.args, ['refs/heads/yes', {
      remoteName: 'upstream',
      ffOnly: true
    }]);
  });
  it('squelches git errors', async () => {
    let addRemote = spyOn(localRepository, 'addRemote').andReturn(Promise.reject(new lib_models_repositoryStates_state.GitError('handled by the pipeline', {})));
    let {
      op
    } = build({
      pullRequest: pullRequest({
        headRepository: headRepository('someone', 'else')
      })
    });
    await op().run();
    spec_helpers.assert.isTrue(addRemote.wasCalled);
  });
  it('propagates non-git errors', async () => {
    let addRemote = spyOn(localRepository, 'addRemote').andReturn(Promise.reject(new Error('not handled by the pipeline')));
    let {
      op
    } = build({
      pullRequest: pullRequest({
        headRepository: headRepository('someone', 'else')
      })
    });
    await spec_helpers.assert.isRejected(op().run(), /not handled by the pipeline/);
    spec_helpers.assert.isTrue(addRemote.wasCalled);
  });
});
