import { createEffect, createSignal, onMount } from 'solid-js';
import path from 'path';
import { TextBuffer } from 'atom';

import GitTabView from '../views/git-tab-view';
import UserStore from '../models/user-store';

async function wait(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// repository: PropTypes.object.isRequired,
// loginModel: PropTypes.object.isRequired,
//
// username: PropTypes.string.isRequired,
// email: PropTypes.string.isRequired,
// lastCommit: CommitPropType.isRequired,
// recentCommits: PropTypes.arrayOf(CommitPropType).isRequired,
// isMerging: PropTypes.bool.isRequired,
// isRebasing: PropTypes.bool.isRequired,
// hasUndoHistory: PropTypes.bool.isRequired,
// currentBranch: BranchPropType.isRequired,
// unstagedChanges: PropTypes.arrayOf(FilePatchItemPropType).isRequired,
// stagedChanges: PropTypes.arrayOf(FilePatchItemPropType).isRequired,
// mergeConflicts: PropTypes.arrayOf(MergeConflictItemPropType).isRequired,
// workingDirectoryPath: PropTypes.string,
// mergeMessage: PropTypes.string,
// fetchInProgress: PropTypes.bool.isRequired,
// currentWorkDir: PropTypes.string,
// repositoryDrift: PropTypes.bool.isRequired,
//
// workspace: PropTypes.object.isRequired,
// commands: PropTypes.object.isRequired,
// grammars: PropTypes.object.isRequired,
// resolutionProgress: PropTypes.object.isRequired,
// notificationManager: PropTypes.object.isRequired,
// config: PropTypes.object.isRequired,
// project: PropTypes.object.isRequired,
// tooltips: PropTypes.object.isRequired,
//
// confirm: PropTypes.func.isRequired,
// ensureGitTab: PropTypes.func.isRequired,
// refreshResolutionProgress: PropTypes.func.isRequired,
// undoLastDiscard: PropTypes.func.isRequired,
// discardWorkDirChangesForPaths: PropTypes.func.isRequired,
// openFiles: PropTypes.func.isRequired,
// openInitializeDialog: PropTypes.func.isRequired,
// controllerRef: RefHolderPropType,
// contextLocked: PropTypes.bool.isRequired,
// changeWorkingDirectory: PropTypes.func.isRequired,
// setContextLock: PropTypes.func.isRequired,
// onDidChangeWorkDirs: PropTypes.func.isRequired,
// getCurrentWorkDirs: PropTypes.func.isRequired,
export default function GitTabController(props) {
  const [stagingOperationInProgress, setStagingOperationInProgress] = createSignal(false);
  const [selectedCoAuthors, setSelectedCoAuthors] = createSignal([]);
  const [isEditingIdentity, setIsEditingIdentity] = createSignal(false);
  // let lastFocus = GitTabView.focus.STAGING;

  createEffect(async () => {
    console.error('[GitHub!?] repository prop:', props.repository);
    console.log('[GitHub!?] Before waiting:', (await props.repository.getUnstagedChanges()));
    await wait(2000);
    console.log('[GitHub!?] After waiting:', (await props.repository.getUnstagedChanges()));
  });

  createEffect(() => {
    if (!isEditingIdentity) {
      if (
        (props.username === '' || props.email === '') &&
        (!props.fetchInProgress && props.repository.isPresent() && !props.repositoryDrift)
      ) {
        setIsEditingIdentity(true);
      }
    }
  });

  let refStagingView;

  const usernameBuffer = new TextBuffer({ text: props.username });
  usernameBuffer.retain();
  createEffect(() => usernameBuffer.setText(props.username));

  const emailBuffer = new TextBuffer({ text: props.email });
  emailBuffer.retain();
  createEffect(() => emailBuffer.setText(props.email));

  let userStore = () => {
    return new UserStore({
      repository: props.repository,
      login: props.loginModel,
      config: props.config
    });
  };

  const updateSelectedCoAuthors = (selectedCoAuthors, newAuthor) => {
    if (newAuthor) {
      this.userStore.addUsers([newAuthor]);
      selectedCoAuthors = selectedCoAuthors.concat([newAuthor]);
    }
    setSelectedCoAuthors(selectedCoAuthors);
  };

  const setIdentity = async (options = {}) => {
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

  const attemptFileStageOperation = (filePaths, stageStatus) => {
    if (stagingOperationInProgress()) {
      return {
        stageOperationPromise: Promise.resolve(),
        selectionUpdatePromise: Promise.resolve(),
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

    let selectionUpdatePromise = Promise.resolve()
      .then(() => setStagingOperationInProgress(false));

    return {
      stageOperationPromise,
      selectionUpdatePromise
    };
  };

  const attemptStageAllOperation = (stageStatus) => {
    return attemptFileStageOperation(['.'], stageStatus);
  };

  const unstageFiles = (filePaths) => {
    return props.repository.unstageFiles(filePaths)
  };

  const stageFiles = async (filePaths) => {
    const pathsToStage = new Set(filePaths);

    const mergeMarkers = await Promise.all(
      filePaths.map(async filePath => {
        return {
          filePath,
          hasMarkers: await props.repository.pathHasMergeMarkers(filePath)
        };
      })
    );

    for (const { filePath, hasMarkers } of mergeMarkers) {
      if (hasMarkers) {
        const choice = props.confirm({
          message: 'File contains merge markers: ',
          detailedMessage: `Do you still want to stage this file?\n${filePath}`,
          buttons: ['Stage', 'Cancel'],
        });
        if (choice !== 0) pathsToStage.delete(filePath);
      }
    }

    return props.repository.stageFiles(Array.from(pathsToStage));
  };

  const toggleIdentityEditor = () => setIsEditingIdentity(prev => !prev);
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
      buttons: ['Abort', 'Cancel'],
    });
    if (choice !== 0) return;

    try {
      await props.repository.abortMerge();
    } catch (e) {
      if (e.code === 'EDIRTYSTAGED') {
        props.notificationManager.addError(
          `Cannot abort because ${e.path} is both dirty and staged.`,
          { dismissable: true },
        );
      } else {
        throw e;
      }
    }
  };

  /*
   * Begin (but don't await) an async conflict-counting task for each merge conflict path that has no conflict
   * marker count yet. Omit any path that's already open in a TextEditor or that has already been counted.
   *
   * includeOpen - update marker counts for files that are currently open in TextEditors
   * includeCounted - update marker counts for files that have been counted before
   */
  const refreshResolutionProgress = (includeOpen, includeCounted) => {
    if (props.fetchInProgress) return;

    const openPaths = new Set(
      props.workspace.getTextEditors().map(editor => editor.getPath())
    );

    for (let i = 0; i < props.mergeConflicts.length; i++) {
      const conflictPath = path.join(
        props.workingDirectoryPath,
        props.mergeConflicts[i].filePath
      );

      if (!includeOpen && openPaths.has(conflictPath)) continue;

      if (!includeCounted && props.resolutionProgress.getRemaining(conflictPath) !== undefined) {
        continue;
      }

      props.refreshResolutionProgress(conflictPath);
    }
  };

  const resolveAsOurs = async (paths) => {
    if (props.fetchInProgress) return;

    const side = props.isRebasing ? 'theirs' : 'ours';
    await props.repository.checkoutSide(side, paths);
    refreshResolutionProgress(false, true);
  };

  const resolveAsTheirs = async paths => {
    if (props.fetchInProgress) return;

    const side = props.isRebasing ? 'ours' : 'theirs';
    await props.repository.checkoutSide(side, paths);
    refreshResolutionProgress(false, true);
  };

  const checkout = (branchName, options) => {
    return props.repository.checkout(branchName, options);
  };

  let tabViewRef;
  let otherTabViewRef;

  onMount(() => {
    console.warn('[ref-quest] GitTabController MOUNTS:', performance.now(), props.ref, tabViewRef);
    // props.ref(tabViewRef);
    // console.log('GitTabController mounted! tabViewRef:', tabViewRef, 'otherTabViewRef:', otherTabViewRef);
  })

  console.log('[ref-quest] GitTabController ref:', props.ref);

  return (
    <GitTabView
      ref={props.ref}
      refRoot={props.ref}
      refStagingView={refStagingView}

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
      mergeMessage={props.mergeMessage}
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
