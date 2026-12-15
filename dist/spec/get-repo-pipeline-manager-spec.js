'use strict';

var lib_models_repositoryStates_state = require('../composite-git-strategy.js');
var spec_helpers = require('./helpers.js');
require('os');
require('../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../event-kit.js');
require('../index.js');
require('../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('what-the-diff');
require('../lib/git-prompt-server.js');
require('net');
require('../helpers.js');
require('atom');
require('events');
require('../lib/items/changed-file-item.js');
require('../lib/atom/uri-pattern.js');
require('url');
require('../lib/package-config.js');
require('../package-json.js');
require('../lib/items/file-patch-pane-item.js');
require('../lib/atom/base-pane-item.js');
require('../lib/models/author.js');
require('../lib/git-temp-dir.js');
require('../lib/git-worker.js');
require('../lib/models/command-config.js');
require('crypto');
require('../lib/models/patch/file.js');
require('../lib/models/branch-set.js');
require('../lib/models/branch.js');
require('../lib/models/commit.js');
require('../lib/models/patch/builder.js');
require('../console.js');
require('../lib/models/patch/file-patch.js');
require('../lib/models/patch/patch.js');
require('../lib/models/patch/hunk.js');
require('../lib/models/patch/region.js');
require('../lib/models/patch/multi-file-patch.js');
require('../lib/models/patch/patch-buffer.js');
require('../lib/models/operation-states.js');
require('../lib/models/remote-set.js');
require('../lib/models/remote.js');
require('../lib/models/endpoint.js');
require('../lib/models/repository-states/cache/keys.js');
require('../lib/views/git-timings-view.js');
require('../web.js');
require('../solid.js');
require('../lib/atom/octicon.js');
require('../index2.js');
require('../lib/solid-setup.js');
require('../dedent.js');
require('electron');
require('../lib/get-repo-pipeline-manager.js');
require('../lib/action-pipeline.js');
require('../lib/models/file-system-change-observer.js');
require('../lib/models/event-logger.js');
require('../lib/models/repository.js');
require('../index4.js');
require('../lib/models/repository-states/absent.js');
require('../lib/models/repository-states/absent-guess.js');
require('../lib/models/repository-states/loading.js');
require('../lib/models/repository-states/loading-guess.js');
require('../lib/models/repository-states/cloning.js');
require('../lib/models/repository-states/destroyed.js');
require('../lib/models/repository-states/empty.js');
require('../lib/models/repository-states/initializing.js');
require('../lib/models/repository-states/present.js');
require('../discard-history.js');
require('../lib/models/discard-history-stores.js');
require('../lib/models/workspace-change-observer.js');
require('../lib/models/repository-states/too-large.js');
require('../lib/models/repository-states/untrusted-config.js');
require('../lib/models/repository-states/untrusted.js');
require('../lib/models/repository-states/untrusted-owner.js');
require('./utils.js');

describe('getRepoPipelineManager()', () => {
  let repo;
  let confirm;
  let addError;
  let addWarning;
  let getPipeline = actionName => {
    let pm = repo.pipelineManager;
    return pm.getPipeline(pm.actionKeys[actionName]);
  };
  /** An action that fails the way a git command does. */
  let gitErrorStub = (stdErr = '', stdOut = '') => () => {
    throw new lib_models_repositoryStates_state.GitError('git failed', {
      stdErr,
      stdOut
    });
  };
  /** Runs a pipeline, swallowing the error the middleware rethrows. */
  let runIgnoringError = async (pipeline, fn, ...args) => {
    try {
      await pipeline.run(fn, repo, ...args);
    } catch {
      // The notification is what's under test.
    }
  };
  /** The options of the last notification with this title. */
  let lastCall = (spy, title) => spy.argsForCall.filter(([t]) => t === title).map(([, options]) => options).pop();
  beforeEach(async () => {
    jasmine.useRealClock();
    confirm = jasmine.createSpy('confirm');
    addError = spyOn(atom.notifications, 'addError');
    addWarning = spyOn(atom.notifications, 'addWarning');
    let workdir = await spec_helpers.cloneRepository('multiple-commits');
    repo = await spec_helpers.buildRepositoryWithPipeline(workdir, {
      confirm,
      notifications: atom.notifications,
      workspace: atom.workspace
    });
  });
  it('has all the action pipelines', () => {
    for (let actionName of ['PUSH', 'PULL', 'FETCH', 'COMMIT', 'CHECKOUT', 'ADDREMOTE']) {
      spec_helpers.assert.isTrue(!!getPipeline(actionName));
    }
  });
  describe('PUSH pipeline', () => {
    // The original package's versions of these tests never ran.
    describe('confirm-force-push', () => {
      it('asks before force pushing', async () => {
        confirm.andReturn(1);
        let push = jasmine.createSpy('push');
        await getPipeline('PUSH').run(push, repo, 'main', {
          force: true
        });
        expect(confirm).toHaveBeenCalledWith({
          message: 'Are you sure you want to force push?',
          detailedMessage: 'This operation could result in losing data on the remote.',
          buttons: ['Force Push', 'Cancel']
        });
        expect(push).not.toHaveBeenCalled();
      });
      it('force pushes once confirmed', async () => {
        confirm.andReturn(0);
        let push = jasmine.createSpy('push');
        await getPipeline('PUSH').run(push, repo, 'main', {
          force: true
        });
        expect(push.callCount).toBe(1);
      });
      it('doesn’t ask before an ordinary push', async () => {
        let push = jasmine.createSpy('push');
        await getPipeline('PUSH').run(push, repo, 'main', {});
        expect(confirm).not.toHaveBeenCalled();
        expect(push.callCount).toBe(1);
      });
    });
    it('set-push-in-progress', async () => {
      let wasInProgress = false;
      let push = () => {
        wasInProgress = repo.getOperationStates().isPushInProgress();
        return Promise.resolve();
      };
      await getPipeline('PUSH').run(push, repo, '', {});
      spec_helpers.assert.isTrue(wasInProgress);
      spec_helpers.assert.isFalse(repo.getOperationStates().isPushInProgress());
    });
    it('failed-to-push-error', async () => {
      let push = getPipeline('PUSH');
      await runIgnoringError(push, gitErrorStub('rejected failed to push'), '', {});
      spec_helpers.assert.isTrue(lastCall(addError, 'Push rejected')?.dismissable);
      await runIgnoringError(push, gitErrorStub('something else'), '', {});
      spec_helpers.assert.deepEqual(lastCall(addError, 'Unable to push'), {
        detail: 'something else',
        dismissable: true
      });
    });
    it('rethrows the error', async () => {
      await spec_helpers.assert.isRejected(getPipeline('PUSH').run(gitErrorStub('nope'), repo, '', {}), /git failed/);
    });
  });
  describe('PULL pipeline', () => {
    it('set-pull-in-progress', async () => {
      let wasInProgress = false;
      let pull = () => {
        wasInProgress = repo.getOperationStates().isPullInProgress();
        return Promise.resolve();
      };
      await getPipeline('PULL').run(pull, repo, '', {});
      spec_helpers.assert.isTrue(wasInProgress);
      spec_helpers.assert.isFalse(repo.getOperationStates().isPullInProgress());
    });
    it('failed-to-pull-error', async () => {
      let pull = getPipeline('PULL');
      await runIgnoringError(pull, gitErrorStub('error: Your local changes to the following files would be overwritten by merge:\n\ta.txt\n\tb.txt'), '', {});
      spec_helpers.assert.isTrue(lastCall(addError, 'Pull aborted')?.dismissable);
      await runIgnoringError(pull, gitErrorStub('', 'Automatic merge failed; fix conflicts and then commit the result.'), '', {});
      spec_helpers.assert.isTrue(lastCall(addWarning, 'Merge conflicts')?.dismissable);
      await runIgnoringError(pull, gitErrorStub('fatal: Not possible to fast-forward, aborting.'), '', {});
      spec_helpers.assert.isTrue(lastCall(addWarning, 'Unmerged changes')?.dismissable);
      await runIgnoringError(pull, gitErrorStub('something else'), '', {});
      spec_helpers.assert.deepEqual(lastCall(addError, 'Unable to pull'), {
        detail: 'something else',
        dismissable: true
      });
    });
  });
  describe('FETCH pipeline', () => {
    it('set-fetch-in-progress', async () => {
      let wasInProgress = false;
      let fetch = () => {
        wasInProgress = repo.getOperationStates().isFetchInProgress();
        return Promise.resolve();
      };
      await getPipeline('FETCH').run(fetch, repo, '', {});
      spec_helpers.assert.isTrue(wasInProgress);
      spec_helpers.assert.isFalse(repo.getOperationStates().isFetchInProgress());
    });
    it('failed-to-fetch-error', async () => {
      await runIgnoringError(getPipeline('FETCH'), gitErrorStub('this is a nice error msg'), '', {});
      spec_helpers.assert.deepEqual(lastCall(addError, 'Unable to fetch'), {
        detail: 'this is a nice error msg',
        dismissable: true
      });
    });
  });
  describe('CHECKOUT pipeline', () => {
    it('set-checkout-in-progress', async () => {
      let wasInProgress = false;
      let checkout = () => {
        wasInProgress = repo.getOperationStates().isCheckoutInProgress();
        return Promise.resolve();
      };
      await getPipeline('CHECKOUT').run(checkout, repo, '', {});
      spec_helpers.assert.isTrue(wasInProgress);
      spec_helpers.assert.isFalse(repo.getOperationStates().isCheckoutInProgress());
    });
    it('failed-to-checkout-error', async () => {
      let checkout = getPipeline('CHECKOUT');
      let descriptionOf = () => (lastCall(addError, 'Checkout aborted') ?? {}).description;
      await runIgnoringError(checkout, gitErrorStub('local changes would be overwritten: \n\ta.txt\n\tb.txt'), 'x', {
        createNew: false
      });
      spec_helpers.assert.match(descriptionOf(), /`a\.txt`<br\/>`b\.txt`/);
      await runIgnoringError(checkout, gitErrorStub('branch x already exists'), 'x', {
        createNew: false
      });
      spec_helpers.assert.match(descriptionOf(), /`x` already exists/);
      await runIgnoringError(checkout, gitErrorStub('error: you need to resolve your current index first'), 'x', {
        createNew: false
      });
      spec_helpers.assert.match(descriptionOf(), /resolve merge conflicts/);
      await runIgnoringError(checkout, gitErrorStub('something else'), 'x', {
        createNew: true
      });
      spec_helpers.assert.deepEqual(lastCall(addError, 'Cannot create branch'), {
        description: undefined,
        detail: 'something else',
        dismissable: true
      });
    });
  });
  describe('COMMIT pipeline', () => {
    it('set-commit-in-progress', async () => {
      let wasInProgress = false;
      let commit = () => {
        wasInProgress = repo.getOperationStates().isCommitInProgress();
        return Promise.resolve();
      };
      await getPipeline('COMMIT').run(commit, repo, '', {});
      spec_helpers.assert.isTrue(wasInProgress);
      spec_helpers.assert.isFalse(repo.getOperationStates().isCommitInProgress());
    });
    it('clears the commit message after committing', async () => {
      await repo.setCommitMessage('A draft');
      await getPipeline('COMMIT').run(() => Promise.resolve(), repo, '', {});
      await spec_helpers.waitForCondition(() => repo.getCommitMessage() === '', 'the commit message to clear');
    });
    it('keeps the commit message when the commit fails', async () => {
      await repo.setCommitMessage('A draft');
      await runIgnoringError(getPipeline('COMMIT'), gitErrorStub('no'), '', {});
      spec_helpers.assert.strictEqual(repo.getCommitMessage(), 'A draft');
    });
    it('failed-to-commit-error', async () => {
      await runIgnoringError(getPipeline('COMMIT'), gitErrorStub('a nice msg'), '', {});
      spec_helpers.assert.deepEqual(lastCall(addError, 'Unable to commit'), {
        detail: 'a nice msg',
        dismissable: true
      });
    });
  });
  describe('ADDREMOTE pipeline', () => {
    it('failed-to-add-remote', async () => {
      let addRemote = getPipeline('ADDREMOTE');
      await runIgnoringError(addRemote, gitErrorStub('fatal: remote x already exists.'), 'existential-crisis');
      spec_helpers.assert.deepEqual(lastCall(addError, 'Cannot create remote'), {
        detail: 'The repository already contains a remote named existential-crisis.',
        dismissable: true
      });
      await runIgnoringError(addRemote, gitErrorStub('something else'), 'x');
      spec_helpers.assert.deepEqual(lastCall(addError, 'Cannot create remote'), {
        detail: 'something else',
        dismissable: true
      });
    });
  });
});
