import { createEffect, createMemo, createSignal } from 'solid-js';
import path from 'path';
import { TextBuffer } from 'atom';

import GitTabView from '../views/git-tab-view';
import UserStore from '../models/user-store';
// import { debugComputation } from '@solid-devtools/logger';
import { AbstractAuthor } from '../models/author';
import { GitError } from '../git-shell-out-strategy';
import {
  GitTabContainerData,
  GitTabContainerProps
} from '../containers/git-tab-container';

type GitTabControllerProps = GitTabContainerProps &
  GitTabContainerData & { repositoryDrift: boolean };

export default function GitTabController(props: GitTabControllerProps) {
  const [
    stagingOperationInProgress,
    setStagingOperationInProgress
  ] = createSignal<boolean>(false);
  const [selectedCoAuthors, setSelectedCoAuthors] = createSignal<
    AbstractAuthor[]
  >([]);
  const [isEditingIdentity, setIsEditingIdentity] = createSignal<boolean>(
    false
  );

  // TEMP
  // createEffect(() => debugComputation());

  createEffect(() => {
    console.log(
      '[GitTabController] unstagedChanges are:',
      props.unstagedChanges
    );
  });

  createEffect(() => {
    console.error(
      `[GitTabController] props.repository __actually changed__ to`,
      props.repository,
      props.repository.state,
      'at',
      performance.now()
    );
  });

  // createEffect(async () => {
  //   console.error('[GitHub!?] repository prop:', props.repository);
  //   console.log('[GitHub!?] Before waiting:', (await props.repository.getUnstagedChanges()));
  //   await wait(2000);
  //   console.log('[GitHub!?] After waiting:', (await props.repository.getUnstagedChanges()));
  // });

  createEffect(() => {
    if (!isEditingIdentity) {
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

  const usernameBuffer = new TextBuffer({ text: props.username });
  usernameBuffer.retain();
  createEffect(() => usernameBuffer.setText(props.username));

  const emailBuffer = new TextBuffer({ text: props.email });
  emailBuffer.retain();
  createEffect(() => emailBuffer.setText(props.email));

  let userStore = createMemo(() => {
    return new UserStore({
      repository: props.repository,
      login: props.loginModel,
      config: props.config
    });
  });

  const updateSelectedCoAuthors = (
    selectedCoAuthors: AbstractAuthor[],
    newAuthor?: AbstractAuthor
  ) => {
    if (newAuthor) {
      userStore().addUsers([newAuthor]);
      selectedCoAuthors = selectedCoAuthors.concat([newAuthor]);
    }
    setSelectedCoAuthors(selectedCoAuthors);
  };

  const setIdentity = async (options: { global?: boolean } = {}) => {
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

  const attemptFileStageOperation = (
    filePaths: string[],
    stageStatus: 'staged' | 'unstaged'
  ) => {
    if (stagingOperationInProgress()) {
      return {
        stageOperationPromise: Promise.resolve(),
        selectionUpdatePromise: Promise.resolve()
      };
    }

    setStagingOperationInProgress(true);

    // let fileListUpdatePromise = refStagingView ? refStagingView.getNextListUpdatePromise() : Promise.resolve();
    let stageOperationPromise;
    if (stageStatus === 'staged') {
      unstageFiles(filePaths);
    } else {
      stageFiles(filePaths);
    }

    let selectionUpdatePromise = Promise.resolve().then(() =>
      setStagingOperationInProgress(false)
    );

    return {
      stageOperationPromise,
      selectionUpdatePromise
    };
  };

  const attemptStageAllOperation = (stageStatus: 'staged' | 'unstaged') => {
    return attemptFileStageOperation(['.'], stageStatus);
  };

  const unstageFiles = (filePaths: string[]) => {
    return props.repository.unstageFiles(filePaths);
  };

  const stageFiles = async (filePaths: string[]) => {
    const pathsToStage = new Set<string>(filePaths);

    const mergeMarkers = await Promise.all(
      filePaths.map(async (filePath) => {
        return {
          filePath,
          hasMarkers: await props.repository.pathHasMergeMarkers(filePath)
        };
      })
    );

    for (const { filePath, hasMarkers } of mergeMarkers) {
      if (hasMarkers) {
        // TODO: This is overloaded to return the proper number type. Why
        // doesn't it?
        const choice = (props.confirm({
          message: 'File contains merge markers: ',
          detailedMessage: `Do you still want to stage this file?\n${filePath}`,
          buttons: ['Stage', 'Cancel']
        }) as unknown) as number;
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
  const commit = (message, options) => {
    return props.repository.commit(message, options);
  };

  const undoLastCommit = async () => {
    let repo = props.repository;
    const lastCommit = await repo.getLastCommit();
    if (lastCommit.isUnbornRef()) return null;

    await repo.undoLastCommit();
    repo.setCommitMessage(lastCommit.getFullMessage());
    updateSelectedCoAuthors(lastCommit.getCoAuthors());

    return null;
  };

  const abortMerge = async () => {
    const choice = props.confirm({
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
        props.notificationManager.addError(
          `Cannot abort because ${e.path} is both dirty and staged.`,
          { dismissable: true }
        );
      } else {
        throw e;
      }
    }
  };

  /**
   * Begin (but don't await) an async conflict-counting task for each merge conflict path that has no conflict
   * marker count yet. Omit any path that's already open in a TextEditor or that has already been counted.
   *
   * includeOpen - update marker counts for files that are currently open in TextEditors
   * includeCounted - update marker counts for files that have been counted before
   */
  const refreshResolutionProgress = (includeOpen, includeCounted) => {
    if (props.fetchInProgress) return;
    if (!props.workingDirectoryPath) {
      throw new Error('No working directory for repository');
    }

    const openPaths = new Set(
      props.workspace.getTextEditors().map((editor) => editor.getPath())
    );

    for (let i = 0; i < props.mergeConflicts.length; i++) {
      const conflictPath = path.join(
        props.workingDirectoryPath,
        props.mergeConflicts[i].filePath
      );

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
    options: { createNew?: boolean; track?: boolean; startPoint?: string }
  ) => {
    return props.repository.checkout(branchName, options);
  };

  let [refRoot, setRefRoot] = createSignal<HTMLDivElement | undefined>();
  let [refStagingView, setRefStagingView] = createSignal<
    HTMLDivElement | undefined
  >();

  // let tabViewRef;
  // let otherTabViewRef;

  return (
    <GitTabView
      refRoot={setRefRoot}
      refStagingView={setRefStagingView}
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
      userStore={userStore()}
      selectedCoAuthors={selectedCoAuthors()}
      updateSelectedCoAuthors={updateSelectedCoAuthors}
      resolutionProgress={props.resolutionProgress}
      workspace={props.workspace}
      commands={props.commands}
      grammars={props.grammars}
      tooltips={props.tooltips}
      notificationManager={props.notificationManager}
      project={props.project}
      confirm={props.confirm}
      config={props.config}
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
      resolveAsOurs={resolveAsOurs}
      resolveAsTheirs={resolveAsTheirs}
    />
  );
}
