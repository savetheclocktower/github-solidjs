import { GitError } from '../lib/git-shell-out-strategy';
import type Repository from '../lib/models/repository';

import {
  assert,
  buildRepositoryWithPipeline,
  cloneRepository,
  waitForCondition
} from './helpers';

type Pipeline = {
  run(fn: (...args: any[]) => unknown, repo: Repository, ...args: any[]): any;
};

describe('getRepoPipelineManager()', () => {
  let repo: Repository;
  let confirm: jasmine.Spy;
  let addError: jasmine.Spy;
  let addWarning: jasmine.Spy;

  let getPipeline = (actionName: string) => {
    let pm = repo.pipelineManager!;
    return pm.getPipeline(pm.actionKeys[actionName]) as unknown as Pipeline;
  };

  /** An action that fails the way a git command does. */
  let gitErrorStub =
    (stdErr = '', stdOut = '') =>
    () => {
      throw new GitError('git failed', { stdErr, stdOut });
    };

  /** Runs a pipeline, swallowing the error the middleware rethrows. */
  let runIgnoringError = async (
    pipeline: Pipeline,
    fn: (...args: any[]) => unknown,
    ...args: unknown[]
  ) => {
    try {
      await pipeline.run(fn, repo, ...args);
    } catch {
      // The notification is what's under test.
    }
  };

  /** The options of the last notification with this title. */
  let lastCall = (spy: jasmine.Spy, title: string) =>
    spy
      .argsForCall!.filter(([t]) => t === title)
      .map(([, options]) => options)
      .pop();

  beforeEach(async () => {
    jasmine.useRealClock();
    confirm = jasmine.createSpy('confirm');
    addError = spyOn(atom.notifications, 'addError');
    addWarning = spyOn(atom.notifications, 'addWarning');

    let workdir = await cloneRepository('multiple-commits');
    repo = await buildRepositoryWithPipeline(workdir, {
      confirm,
      notifications: atom.notifications,
      workspace: atom.workspace
    });
  });

  it('has all the action pipelines', () => {
    for (let actionName of [
      'PUSH',
      'PULL',
      'FETCH',
      'COMMIT',
      'CHECKOUT',
      'ADDREMOTE'
    ]) {
      assert.isTrue(!!getPipeline(actionName));
    }
  });

  describe('PUSH pipeline', () => {
    // The original package's versions of these tests never ran.
    describe('confirm-force-push', () => {
      it('asks before force pushing', async () => {
        confirm.andReturn(1);
        let push = jasmine.createSpy('push');

        await getPipeline('PUSH').run(push, repo, 'main', { force: true });

        expect(confirm).toHaveBeenCalledWith({
          message: 'Are you sure you want to force push?',
          detailedMessage:
            'This operation could result in losing data on the remote.',
          buttons: ['Force Push', 'Cancel']
        });
        expect(push).not.toHaveBeenCalled();
      });

      it('force pushes once confirmed', async () => {
        confirm.andReturn(0);
        let push = jasmine.createSpy('push');

        await getPipeline('PUSH').run(push, repo, 'main', { force: true });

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

      assert.isTrue(wasInProgress);
      assert.isFalse(repo.getOperationStates().isPushInProgress());
    });

    it('failed-to-push-error', async () => {
      let push = getPipeline('PUSH');

      await runIgnoringError(
        push,
        gitErrorStub('rejected failed to push'),
        '',
        {}
      );
      assert.isTrue(lastCall(addError, 'Push rejected')?.dismissable);

      await runIgnoringError(push, gitErrorStub('something else'), '', {});
      assert.deepEqual(lastCall(addError, 'Unable to push'), {
        detail: 'something else',
        dismissable: true
      });
    });

    it('rethrows the error', async () => {
      await assert.isRejected(
        getPipeline('PUSH').run(gitErrorStub('nope'), repo, '', {}),
        /git failed/
      );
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

      assert.isTrue(wasInProgress);
      assert.isFalse(repo.getOperationStates().isPullInProgress());
    });

    it('failed-to-pull-error', async () => {
      let pull = getPipeline('PULL');

      await runIgnoringError(
        pull,
        gitErrorStub(
          'error: Your local changes to the following files would be overwritten by merge:\n\ta.txt\n\tb.txt'
        ),
        '',
        {}
      );
      assert.isTrue(lastCall(addError, 'Pull aborted')?.dismissable);

      await runIgnoringError(
        pull,
        gitErrorStub(
          '',
          'Automatic merge failed; fix conflicts and then commit the result.'
        ),
        '',
        {}
      );
      assert.isTrue(lastCall(addWarning, 'Merge conflicts')?.dismissable);

      await runIgnoringError(
        pull,
        gitErrorStub('fatal: Not possible to fast-forward, aborting.'),
        '',
        {}
      );
      assert.isTrue(lastCall(addWarning, 'Unmerged changes')?.dismissable);

      await runIgnoringError(pull, gitErrorStub('something else'), '', {});
      assert.deepEqual(lastCall(addError, 'Unable to pull'), {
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

      assert.isTrue(wasInProgress);
      assert.isFalse(repo.getOperationStates().isFetchInProgress());
    });

    it('failed-to-fetch-error', async () => {
      await runIgnoringError(
        getPipeline('FETCH'),
        gitErrorStub('this is a nice error msg'),
        '',
        {}
      );

      assert.deepEqual(lastCall(addError, 'Unable to fetch'), {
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

      assert.isTrue(wasInProgress);
      assert.isFalse(repo.getOperationStates().isCheckoutInProgress());
    });

    it('failed-to-checkout-error', async () => {
      let checkout = getPipeline('CHECKOUT');
      let descriptionOf = () =>
        (lastCall(addError, 'Checkout aborted') ?? {}).description;

      await runIgnoringError(
        checkout,
        gitErrorStub('local changes would be overwritten: \n\ta.txt\n\tb.txt'),
        'x',
        { createNew: false }
      );
      assert.match(descriptionOf(), /`a\.txt`<br\/>`b\.txt`/);

      await runIgnoringError(
        checkout,
        gitErrorStub('branch x already exists'),
        'x',
        { createNew: false }
      );
      assert.match(descriptionOf(), /`x` already exists/);

      await runIgnoringError(
        checkout,
        gitErrorStub('error: you need to resolve your current index first'),
        'x',
        { createNew: false }
      );
      assert.match(descriptionOf(), /resolve merge conflicts/);

      await runIgnoringError(checkout, gitErrorStub('something else'), 'x', {
        createNew: true
      });
      assert.deepEqual(lastCall(addError, 'Cannot create branch'), {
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

      assert.isTrue(wasInProgress);
      assert.isFalse(repo.getOperationStates().isCommitInProgress());
    });

    it('clears the commit message after committing', async () => {
      await repo.setCommitMessage('A draft');

      await getPipeline('COMMIT').run(() => Promise.resolve(), repo, '', {});

      await waitForCondition(
        () => repo.getCommitMessage() === '',
        'the commit message to clear'
      );
    });

    it('keeps the commit message when the commit fails', async () => {
      await repo.setCommitMessage('A draft');

      await runIgnoringError(getPipeline('COMMIT'), gitErrorStub('no'), '', {});

      assert.strictEqual(repo.getCommitMessage(), 'A draft');
    });

    it('failed-to-commit-error', async () => {
      await runIgnoringError(
        getPipeline('COMMIT'),
        gitErrorStub('a nice msg'),
        '',
        {}
      );

      assert.deepEqual(lastCall(addError, 'Unable to commit'), {
        detail: 'a nice msg',
        dismissable: true
      });
    });
  });

  describe('ADDREMOTE pipeline', () => {
    it('failed-to-add-remote', async () => {
      let addRemote = getPipeline('ADDREMOTE');

      await runIgnoringError(
        addRemote,
        gitErrorStub('fatal: remote x already exists.'),
        'existential-crisis'
      );
      assert.deepEqual(lastCall(addError, 'Cannot create remote'), {
        detail:
          'The repository already contains a remote named existential-crisis.',
        dismissable: true
      });

      await runIgnoringError(addRemote, gitErrorStub('something else'), 'x');
      assert.deepEqual(lastCall(addError, 'Cannot create remote'), {
        detail: 'something else',
        dismissable: true
      });
    });
  });
});
