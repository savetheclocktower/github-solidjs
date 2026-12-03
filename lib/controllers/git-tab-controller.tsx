import { TextBuffer } from 'atom';
import path from 'path';
import { createEffect, createSignal, on, onCleanup, untrack } from 'solid-js';

import { useAtom } from '../atom-environment';

import { AbstractAuthor } from '../models/author';
import { GitMethodOptions } from '../models/repository-states/state';

import {
  GitTabContainerData,
  GitTabContainerProps
} from '../containers/git-tab-container';

import { GitError } from '../git-shell-out-strategy';
import { useMentionableUsers } from '../hooks/use-mentionable-users';
import GitTabView from '../views/git-tab-view';

type GitTabControllerProps = GitTabContainerProps &
  GitTabContainerData & { repositoryDrift: boolean };

export default function GitTabController(props: GitTabControllerProps) {
  const [stagingOperationInProgress, setStagingOperationInProgress] =
    createSignal<boolean>(false);
  const [selectedCoAuthors, setSelectedCoAuthors] = createSignal<
    AbstractAuthor[]
  >([]);
  const [isEditingIdentity, setIsEditingIdentity] =
    createSignal<boolean>(false);

  const { config, confirm, notifications, workspace } = useAtom();

  createEffect(() => {
    if (!isEditingIdentity()) {
      if (
        (props.username === '' || props.email === '') &&
        !props.fetchInProgress &&
        props.repository.isPresent() &&
        !props.repositoryDrift
      ) {
        setIsEditingIdentity(true);
      }
    }
  });

  const updateSelectedCoAuthors = (
    selectedCoAuthors: AbstractAuthor[],
    newAuthor?: AbstractAuthor
  ) => {
    if (newAuthor) {
      addUser(newAuthor);
      selectedCoAuthors = selectedCoAuthors.concat([newAuthor]);
    }
    setSelectedCoAuthors(selectedCoAuthors);
  };

  const setIdentity = async (options: GitMethodOptions['setConfig'] = {}) => {
    const newUsername = usernameBuffer.getText();
    const newEmail = emailBuffer.getText();

    if (newUsername.length > 0 || options.global) {
      await props.repository.setConfig('user.name', newUsername, options);
    } else {
      await props.repository.unsetConfig('user.name');
    }

    if (newEmail.length > 0 || options.global) {
      await props.repository.setConfig('user.email', newEmail, options);
    } else {
      await props.repository.unsetConfig('user.email');
    }
    closeIdentityEditor();
  };

  const attemptFileStageOperation = async (
    filePaths: string[],
    stageStatus: 'staged' | 'unstaged'
  ): Promise<void> => {
    // Don't let two staging operations run in parallel.
    if (stagingOperationInProgress()) return;
    setStagingOperationInProgress(true);

    try {
      if (stageStatus === 'staged') {
        await unstageFiles(filePaths);
      } else {
        await stageFiles(filePaths);
      }
    } finally {
      setStagingOperationInProgress(false);
    }
  };

  const attemptStageAllOperation = (stageStatus: 'staged' | 'unstaged') => {
    return attemptFileStageOperation(['.'], stageStatus);
  };

  const unstageFiles = (filePaths: string[]) => {
    return props.repository.unstageFiles(filePaths);
  };

  const stageFiles = async (filePaths: string[]) => {
    const pathsToStage = new Set<string>(filePaths);
    const repository = props.repository;
    const mergeMarkers = await Promise.all(
      filePaths.map(async (filePath) => {
        return {
          filePath,
          hasMarkers: await repository.pathHasMergeMarkers(filePath)
        };
      })
    );

    for (const { filePath, hasMarkers } of mergeMarkers) {
      if (hasMarkers) {
        // TODO: This is overloaded to return the proper number type. Why
        // doesn't it?
        const choice = confirm({
          message: 'File contains merge markers: ',
          detailedMessage: `Do you still want to stage this file?\n${filePath}`,
          buttons: ['Stage', 'Cancel']
        }) as unknown as number;
        if (choice !== 0) pathsToStage.delete(filePath);
      }
    }

    return props.repository.stageFiles(Array.from(pathsToStage));
  };

  const toggleIdentityEditor = () => setIsEditingIdentity((prev) => !prev);
  const closeIdentityEditor = () => setIsEditingIdentity(false);
  const setLocalIdentity = () => setIdentity({});
  const setGlobalIdentity = () => setIdentity({ global: true });

  const prepareToCommit = async () => !(await props.ensureGitTab());
  const commit = (message: string, options: GitMethodOptions['commit']) => {
    return props.repository.commit(message, options);
  };

  const undoLastCommit = async () => {
    const repo = props.repository;
    const lastCommit = await repo.getLastCommit();
    if (lastCommit.isUnbornRef()) return null;

    await repo.undoLastCommit();
    repo.setCommitMessage(lastCommit.getFullMessage());
    updateSelectedCoAuthors(lastCommit.getCoAuthors());

    return null;
  };

  // pulsar-edit/github#28: offer to add a repository that Git refuses to work
  // in (because another user owns it) to `safe.directory`.
  const trustRepository = async () => {
    const repoPath = props.repository.getUnsafePath();
    if (!repoPath) return;
    const choice = confirm({
      message: 'Trust this repository?',
      detailedMessage:
        `${repoPath} is owned by a different user account than yours, so ` +
        'Git won’t work in it until you mark it as safe.\n\n' +
        'A repository’s configuration can make Git run programs (for ' +
        'example, hooks), and whoever owns this one can change that ' +
        'configuration. Only trust it if you trust its owner.\n\n' +
        'This adds it to the list of safe directories in your global Git ' +
        'configuration by running:\n\n' +
        `git config --global --add safe.directory ${repoPath}`,
      buttons: ['Trust Repository', 'Cancel']
    });
    // @ts-ignore Bad type definition
    if (choice !== 0) return;

    try {
      await props.repository.trustRepository();
    } catch (e) {
      notifications.addError('Unable to mark the repository as safe', {
        detail: e instanceof Error ? e.message : String(e),
        dismissable: true
      });
    }
  };

  const abortMerge = async () => {
    const choice = confirm({
      message: 'Abort merge',
      detailedMessage: 'Are you sure?',
      buttons: ['Abort', 'Cancel']
    });
    // @ts-ignore Bad type definition
    if (choice !== 0) return;

    try {
      await props.repository.abortMerge();
    } catch (e) {
      if (!GitError.is(e)) throw e;
      if (e.code === 'EDIRTYSTAGED') {
        notifications.addError(
          `Cannot abort because ${e.path} is both dirty and staged.`,
          { dismissable: true }
        );
      } else {
        throw e;
      }
    }
  };

  /**
   * Begin (but don't await) an async conflict-counting task for each merge
   * conflict path that has no conflict marker count yet. Omit any path that's
   * already open in a TextEditor or that has already been counted.
   *
   * @param includeOption Whether to update marker counts for files that are
   *   currently open in {@link TextEditor}s.
   * @param includeCounted Whethter to update marker counts for files that have
   *   been counted before.
   */
  const refreshResolutionProgress = (
    includeOpen: boolean,
    includeCounted: boolean
  ) => {
    const workdir = props.workingDirectoryPath;
    if (props.fetchInProgress || !workdir) return;

    const openPaths = new Set(
      workspace.getTextEditors().map((editor) => editor.getPath())
    );

    for (let i = 0; i < props.mergeConflicts.length; i++) {
      const conflictPath = path.join(workdir, props.mergeConflicts[i].filePath);

      if (!includeOpen && openPaths.has(conflictPath)) continue;

      if (
        !includeCounted &&
        props.resolutionProgress.getRemaining(conflictPath) !== undefined
      ) {
        continue;
      }

      props.refreshResolutionProgress(conflictPath);
    }
  };

  // Changes in any of these props mean we should re-check the status of the
  // conflict resolution.
  createEffect(
    on(
      () =>
        [
          props.mergeConflicts,
          props.fetchInProgress,
          props.workingDirectoryPath
        ] as const,
      () => refreshResolutionProgress(false, false)
    )
  );

  const resolveAsOurs = async (paths: string[]) => {
    if (props.fetchInProgress) return;

    const side = props.isRebasing ? 'theirs' : 'ours';
    await props.repository.checkoutSide(side, paths);
    refreshResolutionProgress(false, true);
  };

  const resolveAsTheirs = async (paths: string[]) => {
    if (props.fetchInProgress) return;

    const side = props.isRebasing ? 'ours' : 'theirs';
    await props.repository.checkoutSide(side, paths);
    refreshResolutionProgress(false, true);
  };

  const checkout = (
    branchName: string,
    options: GitMethodOptions['checkout']
  ) => {
    return props.repository.checkout(branchName, options);
  };

  const usernameBuffer = new TextBuffer({
    text: untrack(() => props.username)
  });
  usernameBuffer.retain();
  createEffect(
    on(
      [() => props.username, isEditingIdentity],
      ([v, editing]) => {
        if (!editing) usernameBuffer.setTextViaDiff(v);
      },
      { defer: true }
    )
  );

  const emailBuffer = new TextBuffer({ text: untrack(() => props.email) });
  emailBuffer.retain();
  createEffect(
    on(
      [() => props.email, isEditingIdentity],
      ([v, editing]) => {
        if (!editing) emailBuffer.setTextViaDiff(v);
      },
      { defer: true }
    )
  );

  onCleanup(() => {
    usernameBuffer.release();
    emailBuffer.release();
  });

  const [mentionableUsers, { addUser }] = useMentionableUsers(
    () => props.repository,
    () => props.loginModel
  );

  return (
    <GitTabView
      stagingOperationInProgress={stagingOperationInProgress()}
      isLoading={props.fetchInProgress}
      editingIdentity={isEditingIdentity()}
      repository={props.repository}
      usernameBuffer={usernameBuffer}
      emailBuffer={emailBuffer}
      lastCommit={props.lastCommit}
      recentCommits={props.recentCommits}
      isMerging={props.isMerging}
      isRebasing={props.isRebasing}
      hasUndoHistory={props.hasUndoHistory}
      currentBranch={props.currentBranch}
      unstagedChanges={props.unstagedChanges}
      stagedChanges={props.stagedChanges}
      mergeConflicts={props.mergeConflicts}
      workingDirectoryPath={props.workingDirectoryPath || props.currentWorkDir}
      mergeMessage={props.mergeMessage ?? undefined}
      mentionableUsers={mentionableUsers()}
      selectedCoAuthors={selectedCoAuthors()}
      updateSelectedCoAuthors={updateSelectedCoAuthors}
      resolutionProgress={props.resolutionProgress}
      toggleIdentityEditor={toggleIdentityEditor}
      closeIdentityEditor={closeIdentityEditor}
      setLocalIdentity={setLocalIdentity}
      setGlobalIdentity={setGlobalIdentity}
      openInitializeDialog={props.openInitializeDialog}
      openFiles={props.openFiles}
      discardWorkDirChangesForPaths={props.discardWorkDirChangesForPaths}
      undoLastDiscard={props.undoLastDiscard}
      contextLocked={props.contextLocked}
      changeWorkingDirectory={props.changeWorkingDirectory}
      setContextLock={props.setContextLock}
      getCurrentWorkDirs={props.getCurrentWorkDirs}
      onDidChangeWorkDirs={props.onDidChangeWorkDirs}
      attemptFileStageOperation={attemptFileStageOperation}
      attemptStageAllOperation={attemptStageAllOperation}
      prepareToCommit={prepareToCommit}
      commit={commit}
      undoLastCommit={undoLastCommit}
      checkout={checkout}
      abortMerge={abortMerge}
      trustRepository={trustRepository}
      resolveAsOurs={resolveAsOurs}
      resolveAsTheirs={resolveAsTheirs}
    />
  );
}
