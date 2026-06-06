// @ts-nocheck TODO
import { NotificationManager, Workspace } from 'atom';
import * as fs from 'fs-extra';

import ActionPipelineManager from './action-pipeline';
import { Confirm } from './app';
import { GitError } from './git-shell-out-strategy';
import {
  destroyFilePatchPaneItems,
  getCommitMessageEditors,
  getCommitMessagePath
} from './helpers';
import Repository from './models/repository';

// Note: Middleware that catches errors should re-throw the errors so that they
// propogate and other middleware in the pipeline can be made aware of the
// errors. Ultimately, the views are responsible for catching the errors and
// handling them accordingly.

export default function manager({
  confirm,
  notifications,
  workspace
}: {
  confirm: Confirm;
  notifications: NotificationManager;
  workspace: Workspace;
}) {
  let pipelineManager = new ActionPipelineManager({
    actionNames: ['PUSH', 'PULL', 'FETCH', 'COMMIT', 'CHECKOUT', 'ADDREMOTE']
  });

  // PUSH
  // ====

  let pushPipeline = pipelineManager.getPipeline(
    pipelineManager.actionKeys.PUSH
  );

  pushPipeline.addMiddleware(
    'confirm-force-push',
    // @ts-ignore
    async (
      next: () => unknown,
      _repository: Repository,
      _branchName: string,
      options: { force?: boolean } = {}
    ) => {
      if (options.force) {
        let choice = confirm({
          message: 'Are you sure you want to force push?',
          detailedMessage:
            'This operation could result in losing data on the remote.',
          buttons: ['Force Push', 'Cancel']
        });
        // @ts-ignore Fix the types
        if (choice !== 0) {
          // Do nothing.
        } else {
          await next();
        }
      } else {
        await next();
      }
    }
  );

  pushPipeline.addMiddleware(
    'set-push-in-progress',
    // @ts-ignore
    async (next: () => unknown, repository: Repository) => {
      repository.getOperationStates().setPushInProgress(true);
      try {
        await next();
      } finally {
        repository.getOperationStates().setPushInProgress(false);
      }
    }
  );

  // @ts-ignore
  pushPipeline.addMiddleware('failed-to-push-error', async (next) => {
    try {
      // @ts-ignore
      const result = await next();
      return result;
    } catch (error) {
      if (error instanceof GitError) {
        if (/rejected[\s\S]*failed to push/.test(error.stdErr)) {
          notifications.addError('Push rejected', {
            description:
              'The tip of your current branch is behind its remote counterpart.' +
              ' Try pulling before pushing.<br />To force push, hold `cmd` or `ctrl` while clicking.',
            dismissable: true
          });
        } else {
          notifications.addError('Unable to push', {
            detail: error.stdErr,
            dismissable: true
          });
        }
      }
      throw error;
    }
  });

  // PULL
  // ====

  const pullPipeline = pipelineManager.getPipeline(
    pipelineManager.actionKeys.PULL
  );

  pullPipeline.addMiddleware(
    'set-pull-in-progress',
    async (next, repository) => {
      repository.getOperationStates().setPullInProgress(true);
      try {
        await next();
      } finally {
        repository.getOperationStates().setPullInProgress(false);
      }
    }
  );

  pullPipeline.addMiddleware(
    'failed-to-pull-error',
    async (next, repository) => {
      try {
        const result = await next();
        return result;
      } catch (error) {
        if (error instanceof GitError) {
          repository.didPullError();
          if (
            /error: Your local changes to the following files would be overwritten by merge/.test(
              error.stdErr
            )
          ) {
            const lines = error.stdErr.split('\n');
            const files = lines
              .slice(3, lines.length - 3)
              .map((l) => `\`${l.trim()}\``)
              .join('\n');
            notifications.addError('Pull aborted', {
              description:
                'Local changes to the following would be overwritten by merge:<br/>' +
                files +
                '<br/>Please commit your changes or stash them before you merge.',
              dismissable: true
            });
          } else if (
            /Automatic merge failed; fix conflicts and then commit the result./.test(
              error.stdOut
            )
          ) {
            notifications.addWarning('Merge conflicts', {
              description: `Your local changes conflicted with changes made on the remote branch. Resolve the conflicts
              with the Git panel and commit to continue.`,
              dismissable: true
            });
          } else if (
            /fatal: Not possible to fast-forward, aborting./.test(error.stdErr)
          ) {
            notifications.addWarning('Unmerged changes', {
              description:
                'Your local branch has diverged from its remote counterpart.<br/>' +
                'Merge or rebase your local work to continue.',
              dismissable: true
            });
          } else {
            notifications.addError('Unable to pull', {
              detail: error.stdErr,
              dismissable: true
            });
          }
        }
        throw error;
      }
    }
  );

  // FETCH
  // =====

  const fetchPipeline = pipelineManager.getPipeline(
    pipelineManager.actionKeys.FETCH
  );
  fetchPipeline.addMiddleware(
    'set-fetch-in-progress',
    async (next, repository) => {
      repository.getOperationStates().setFetchInProgress(true);
      try {
        await next();
      } finally {
        repository.getOperationStates().setFetchInProgress(false);
      }
    }
  );

  fetchPipeline.addMiddleware('failed-to-fetch-error', async (next) => {
    try {
      const result = await next();
      return result;
    } catch (error) {
      if (error instanceof GitError) {
        notifications.addError('Unable to fetch', {
          detail: error.stdErr,
          dismissable: true
        });
      }
      throw error;
    }
  });

  // CHECKOUT
  // ========

  const checkoutPipeline = pipelineManager.getPipeline(
    pipelineManager.actionKeys.CHECKOUT
  );
  checkoutPipeline.addMiddleware(
    'set-checkout-in-progress',
    async (next, repository) => {
      repository.getOperationStates().setCheckoutInProgress(true);
      try {
        await next();
      } finally {
        repository.getOperationStates().setCheckoutInProgress(false);
      }
    }
  );

  checkoutPipeline.addMiddleware(
    'failed-to-checkout-error',
    async (next, _repository, branchName, options) => {
      try {
        const result = await next();
        return result;
      } catch (error) {
        if (error instanceof GitError) {
          const message = options.createNew
            ? 'Cannot create branch'
            : 'Checkout aborted';
          let detail = undefined;
          let description = undefined;

          if (error.stdErr.match(/local changes.*would be overwritten/)) {
            const files = error.stdErr
              .split(/\r?\n/)
              .filter((l) => l.startsWith('\t'))
              .map((l) => `\`${l.trim()}\``)
              .join('<br/>');
            description =
              'Local changes to the following would be overwritten:<br/>' +
              files +
              '<br/>Please commit your changes or stash them.';
          } else if (error.stdErr.match(/branch.*already exists/)) {
            description = `\`${branchName}\` already exists. Choose another branch name.`;
          } else if (
            error.stdErr.match(
              /error: you need to resolve your current index first/
            )
          ) {
            description = 'You must first resolve merge conflicts.';
          }

          if (description === undefined && detail === undefined) {
            detail = error.stdErr;
          }
          notifications.addError(message, {
            description,
            detail,
            dismissable: true
          });
        }
        throw error;
      }
    }
  );

  // COMMIT
  // ======

  const commitPipeline = pipelineManager.getPipeline(
    pipelineManager.actionKeys.COMMIT
  );

  commitPipeline.addMiddleware('confirm-commit', async (next, repository) => {
    function confirmCommit() {
      const choice = confirm({
        message: 'One or more text editors for the commit message are unsaved.',
        detailedMessage:
          'Do you want to commit and close all open commit message editors?',
        buttons: ['Commit', 'Cancel']
      });
      return choice === 0;
    }

    const commitMessageEditors = getCommitMessageEditors(repository, workspace);
    if (commitMessageEditors.length > 0) {
      if (
        !commitMessageEditors.some((e) => e.isModified()) ||
        confirmCommit()
      ) {
        await next();
        commitMessageEditors.forEach((editor) => editor.destroy());
      }
    } else {
      await next();
    }
  });

  commitPipeline.addMiddleware(
    'clean-up-disk-commit-msg',
    async (next, repository) => {
      await next();
      try {
        await fs.remove(getCommitMessagePath(repository));
      } catch (error) {
        // do nothing
      }
    }
  );
  commitPipeline.addMiddleware(
    'set-commit-in-progress',
    async (next, repository) => {
      repository.getOperationStates().setCommitInProgress(true);
      try {
        await next();
      } finally {
        repository.getOperationStates().setCommitInProgress(false);
      }
    }
  );

  commitPipeline.addMiddleware(
    'failed-to-commit-error',
    async (next, repository) => {
      try {
        const result = await next();
        const template = await repository.fetchCommitMessageTemplate();
        repository.setCommitMessage(template || '');
        destroyFilePatchPaneItems({ onlyStaged: true }, workspace);
        return result;
      } catch (error) {
        if (error instanceof GitError) {
          notifications.addError('Unable to commit', {
            detail: error.stdErr,
            dismissable: true
          });
        }
        throw error;
      }
    }
  );

  // ADD REMOTE
  // ==========

  const addRemotePipeline = pipelineManager.getPipeline(
    pipelineManager.actionKeys.ADDREMOTE
  );

  addRemotePipeline.addMiddleware(
    'failed-to-add-remote',
    async (next, _repository, remoteName) => {
      try {
        return await next();
      } catch (error) {
        if (error instanceof GitError) {
          let detail = error.stdErr;
          if (error.stdErr.match(/^fatal: remote .* already exists\./)) {
            detail = `The repository already contains a remote named ${remoteName}.`;
          }
          notifications.addError('Cannot create remote', {
            detail,
            dismissable: true
          });
        }

        throw error;
      }
    }
  );

  return pipelineManager;
}
