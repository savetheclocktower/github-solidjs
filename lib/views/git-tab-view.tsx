import { Match, Ref, Switch, createEffect, onCleanup, onMount } from 'solid-js';
import cx from 'classnames';
import { CommandRegistry, CompositeDisposable, Config, GrammarRegistry, NotificationManager, Project, TextBuffer, TooltipManager, Workspace } from 'atom';

import StagingView from './staging-view';
import GitIdentityView from './git-identity-view';
import GitTabHeaderController from '../controllers/git-tab-header-controller';
import CommitController from '../controllers/commit-controller';
import RecentCommitsController from '../controllers/recent-commits-controller';
import { isValidWorkdir } from '../helpers';
import { getFocusManagerForElement } from '../hooks/use-focus-management';

import { focus as focusRecentCommits } from './recent-commits-view';
import Repository from '../models/repository';
import Commit from '../models/commit';
import UserStore from '../models/user-store';
import Author from '../models/author';
import ResolutionProgress from '../models/conflicts/resolution-progress';

// refRoot: RefHolderPropType,
// refStagingView: RefHolderPropType,
//
// repository: PropTypes.object.isRequired,
// isLoading: PropTypes.bool.isRequired,
// editingIdentity: PropTypes.bool.isRequired,
//
// usernameBuffer: PropTypes.object.isRequired,
// emailBuffer: PropTypes.object.isRequired,
// lastCommit: PropTypes.object.isRequired,
// currentBranch: PropTypes.object,
// recentCommits: PropTypes.arrayOf(PropTypes.object).isRequired,
// isMerging: PropTypes.bool,
// isRebasing: PropTypes.bool,
// hasUndoHistory: PropTypes.bool,
// unstagedChanges: PropTypes.arrayOf(PropTypes.object),
// stagedChanges: PropTypes.arrayOf(PropTypes.object),
// mergeConflicts: PropTypes.arrayOf(PropTypes.object),
// workingDirectoryPath: PropTypes.string,
// mergeMessage: PropTypes.string,
// userStore: UserStorePropType.isRequired,
// selectedCoAuthors: PropTypes.arrayOf(AuthorPropType),
// updateSelectedCoAuthors: PropTypes.func.isRequired,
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
// toggleIdentityEditor: PropTypes.func.isRequired,
// setLocalIdentity: PropTypes.func.isRequired,
// setGlobalIdentity: PropTypes.func.isRequired,
// closeIdentityEditor: PropTypes.func.isRequired,
// openInitializeDialog: PropTypes.func.isRequired,
// abortMerge: PropTypes.func.isRequired,
// commit: PropTypes.func.isRequired,
// undoLastCommit: PropTypes.func.isRequired,
// prepareToCommit: PropTypes.func.isRequired,
// resolveAsOurs: PropTypes.func.isRequired,
// resolveAsTheirs: PropTypes.func.isRequired,
// undoLastDiscard: PropTypes.func.isRequired,
// attemptStageAllOperation: PropTypes.func.isRequired,
// attemptFileStageOperation: PropTypes.func.isRequired,
// discardWorkDirChangesForPaths: PropTypes.func.isRequired,
// openFiles: PropTypes.func.isRequired,
// contextLocked: PropTypes.bool.isRequired,
// changeWorkingDirectory: PropTypes.func.isRequired,
// setContextLock: PropTypes.func.isRequired,
// onDidChangeWorkDirs: PropTypes.func.isRequired,
// getCurrentWorkDirs: PropTypes.func.isRequired,

const FOCUS_STATES = [
  focusRecentCommits.states.RECENT_COMMIT
];

interface GitTabViewProps {
  refRoot: Ref<HTMLElement>
  refStagingView: Ref<HTMLElement>

  repository: Repository
  isLoading: boolean
  editingIdentity: boolean

  usernameBuffer: TextBuffer
  emailBuffer: TextBuffer
  lastCommit: Commit
  currentBranch?: object
  recentCommits: Commit[]
  isMerging?: boolean
  isRebasing?: boolean
  hasUndoHistory?: boolean
  unstagedChanges?: object[]
  stagedChanges?: object[]
  mergeConflicts?: object[]
  workingDirectoryPath?: string
  mergeMessage?: string
  userStore: UserStore
  selectedCoAuthors?: Author[]
  updateSelectedCoAuthors: () => void

  workspace: Workspace
  commands: CommandRegistry
  grammars: GrammarRegistry
  resolutionProgress: ResolutionProgress
  notificationManager: NotificationManager
  config: Config
  project: Project
  tooltips: TooltipManager

  toggleIdentityEditor(): void
  setLocalIdentity(): void
  setGlobalIdentity(): void
  closeIdentityEditor(): void
  openInitializeDialog(workdir: string | null): void
  abortMerge(): void
  commit(): void
  undoLastCommit(): void
  prepareToCommit(): void
  resolveAsOurs(): void
  resolveAsTheirs(): void
  undoLastDiscard(): void
  attemptStageAllOperation(): void
  attemptFileStageOperation(): void
  discardWorkDirChangesForPaths(): void
  openFiles(): void
  contextLocked(): void
  changeWorkingDirectory(): void
  setContextLock(): void
  onDidChangeWorkDirs(): void
  getCurrentWorkDirs(): void
}

export default function GitTabView(props: GitTabViewProps) {
  const subs = new CompositeDisposable();

  let refRoot;
  let refStagingView;
  let refCommitController;
  let refRecentCommitsController;


  // FOCUS MANAGEMENT
  // ================

  const getFocus = (element) => {
    for (const ref of [refStagingView, refCommitController, refRecentCommitsController]) {
      // @ts-ignore
      let focus = ref?.getFocus(element) ?? null;
      if (focus !== null) return focus;
    }
    return null;
  };

  const advanceFocus = async (evt) => {
    const currentFocus = getFocus(document.activeElement);
    let nextSeen = false;

    for (const ref of [refStagingView, refCommitController, refRecentCommitsController]) {
      let manager = getFocusManagerForElement(ref);
      if (!manager) continue;

      let next = manager.advanceFocusFrom(currentFocus);

      if (next !== null && !nextSeen) {
        nextSeen = true;
        evt.stopPropagation();
        if (next !== currentFocus) {
          setFocus(next);
        }
      }
    }
  };

  const setFocus = (focus) => {
    if (FOCUS_STATES.includes(focus)) {
      // @ts-ignore
      refRoot?.focus();
      return true;
    }
    return false;
  }

  const retreatFocusFrom = (evt) => {
    const currentFocus = getFocus(document.activeElement);
    let nextSeen = false;

    for (const ref of [refStagingView, refCommitController, refRecentCommitsController]) {
      let manager = getFocusManagerForElement(ref);
      if (!manager) continue;

      let next = manager.retreatFocusFrom(currentFocus);

      if (next !== null && !nextSeen) {
        nextSeen = true;
        evt.stopPropagation();
        if (next !== currentFocus) {
          setFocus(next);
        }
      }
    }
  }

  // onMount(() => {
  //   props.commands.add(refRoot, {
  //     'tool-panel:unfocus': blur,
  //     'core:focus-next': advanceFocus,
  //     'core:focus-previous': retreatFocus,
  //   })
  // })

  // createEffect(() => {
  //   console.log('GitTabView refRoot:', props.refRoot);
  // });

  createEffect(() => {
    console.error('[GitTabView] Repository:', props.repository);
  });

  createEffect(() => {
    console.error('[GitTabView] Unstaged changes:', props.unstagedChanges);
  });

  onMount(() => {
    if (props.refRoot) {
      console.log('[GitTabView] refRoot exists:', props.refRoot);
      subs.add(
        // @ts-ignore
        props.commands.add(props.refRoot, {
          'tool-panel:unfocus': handleBlur,
          'core:focus-next': (event) => handleMoveFocus(event, 1),
          'core:focus-previous': (event) => handleMoveFocus(event, -1)
        })
      );
    }
  });

  onCleanup(() => subs.dispose());

  const initializeRepo = (event) => {
    event?.preventDefault();
    let workdir = repo().isAbsent() ? null : repo().getWorkingDirectoryPath();
    return props.openInitializeDialog(workdir);
  };

  const handleBlur = () => {
    props.workspace.getCenter().activate();
  };

  const handleMoveFocus = (event, delta) => {
    if (!props.refRoot) return;
    // TODO: Filter to be one of staging view, commit field, recent commits
    // list
    let currentFocus = document.activeElement;
    // if (!props.refRoot.contains(currentFocus)) {
    //   currentFocus = undefined;
    // }

    let nextSeen = false;

    // TODO
  };

  // TODO: Focus management

  const isEmpty = () => {
    if (props.repository.isTooLarge()) return true;
    if (
      props.repository.hasDirectory() &&
      !isValidWorkdir(props.repository.getWorkingDirectoryPath())
    ) {
      return true;
    }
    if (props.repository.showGitTabInit()) {
      return true;
    }
    return false;
  };

  const isLoading = () => {
    return props.isLoading || props.repository.showGitTabLoading();
  };

  let classNames = () => cx('github-Git', {
    'is-empty': isEmpty(),
    'is-loading': !isEmpty() && isLoading()
  })

  let repo = () => props.repository;

  const hasValidWorkdir = () => {
    console.log('[GitTabView] hasValidWorkdir Repo:', repo());
    let workdirPath = repo().getWorkingDirectoryPath();
    console.log('[GitTabView] hasValidWorkdir workdirPath:', workdirPath);
    return isValidWorkdir(repo().getWorkingDirectoryPath() ?? '');
  };

  const normalView = () => {
    return (
      <>
        <StagingView
          ref={props.refStagingView}
          commands={props.commands}
          notificationManager={props.notificationManager}
          workspace={props.workspace}
          stagedChanges={props.stagedChanges}
          unstagedChanges={props.unstagedChanges}
          mergeConflicts={props.mergeConflicts}
          workingDirectoryPath={props.workingDirectoryPath}
          resolutionProgress={props.resolutionProgress}
          openFiles={props.openFiles}
          discardWorkDirChangesForPaths={props.discardWorkDirChangesForPaths}
          attemptFileStageOperation={props.attemptFileStageOperation}
          attemptStageAllOperation={props.attemptStageAllOperation}
          undoLastDiscard={props.undoLastDiscard}
          abortMerge={props.abortMerge}
          resolveAsOurs={props.resolveAsOurs}
          resolveAsTheirs={props.resolveAsTheirs}
          lastCommit={props.lastCommit}
          isLoading={props.isLoading}
          hasUndoHistory={props.hasUndoHistory}
          isMerging={props.isMerging}
        />
        <CommitController
          ref={refCommitController}
          tooltips={props.tooltips}
          config={props.config}
          stagedChangesExist={(props.stagedChanges ?? []).length > 0}
          mergeConflictsExist={(props.mergeConflicts ?? []).length > 0}
          prepareToCommit={props.prepareToCommit}
          commit={props.commit}
          abortMerge={props.abortMerge}
          currentBranch={props.currentBranch}
          workspace={props.workspace}
          commands={props.commands}
          notificationManager={props.notificationManager}
          grammars={props.grammars}
          mergeMessage={props.mergeMessage}
          isMerging={props.isMerging}
          isLoading={props.isLoading}
          lastCommit={props.lastCommit}
          repository={props.repository}
          userStore={props.userStore}
          selectedCoAuthors={props.selectedCoAuthors}
          updateSelectedCoAuthors={props.updateSelectedCoAuthors}
        />
        <RecentCommitsController
          ref={refRecentCommitsController}
          commands={props.commands}
          commits={props.recentCommits}
          isLoading={props.isLoading}
          undoLastCommit={props.undoLastCommit}
          workspace={props.workspace}
          repository={props.repository}
        />

      </>
    )
  }

  return (
    <div
      class={classNames()}
      tabIndex="-1"
      ref={refRoot}
    >
      <GitTabHeaderController
        getCommitter={repo().getCommitter.bind(props.repository)}

        // Workspace
        currentWorkDir={props.workingDirectoryPath}
        getCurrentWorkDirs={props.getCurrentWorkDirs}
        contextLocked={props.contextLocked}
        changeWorkingDirectory={props.changeWorkingDirectory}
        setContextLock={props.setContextLock}

        // Event Handlers
        onDidClickAvatar={props.toggleIdentityEditor}
        onDidChangeWorkDirs={props.onDidChangeWorkDirs}
        onDidUpdateRepo={props.repository.onDidUpdate.bind(props.repository)}
      />

      <Switch fallback={normalView()}>
        <Match when={props.editingIdentity}>
          <p>git identity view</p>
          <GitIdentityView
            usernameBuffer={props.usernameBuffer}
            emailBuffer={props.emailBuffer}
            canWriteLocal={props.repository.isPresent()}
            setLocal={props.setLocalIdentity}
            setGlobal={props.setGlobalIdentity}
            close={props.closeIdentityEditor}
          />
        </Match>

        <Match when={repo().isTooLarge()}>
          <p>too large</p>
          <div class="github-Git too-many-changes">
            <div class="github-Git-LargeIcon icon icon-diff" />
            <h1>Too many changes</h1>
            <div class="initialize-repo-description">
              The repository at <strong>{props.workingDirectoryPath}</strong> has too many changed files to display
              {/* @ts-ignore */}
              in {atom.branding.name}. Ensure that you have set up an appropriate <code>.gitignore</code> file.
            </div>
          </div>
        </Match>

        <Match when={repo().hasDirectory() && !hasValidWorkdir()}>
          <p>in home directory</p>
          <div class="github-Git unsupported-directory">
            <div class="github-Git-LargeIcon icon icon-alert" />
            <h1>Unsupported directory</h1>
            <div class="initialize-repo-description">
              {/* @ts-ignore */}
              {atom.branding.name} does not support managing Git repositories in your home or root directories.
            </div>
          </div>
        </Match>

        <Match when={repo().showGitTabInit()}>
          <div class="github-Git no-repository">
            <div class="github-Git-LargeIcon icon icon-repo" />
            <h1>Create Repository</h1>
            <div class="initialize-repo-description">
              {
                repo().hasDirectory()
                  ?
                  (
                    <span>Initialize <strong>{props.workingDirectoryPath}</strong> with a
                      Git repository</span>
                  )
                  : <span>Initialize a new project directory with a Git repository</span>
              }
            </div>
            <button
              onClick={initializeRepo}
              disabled={repo().showGitTabInitInProgress()}
              class="btn btn-primary">
              {repo().showGitTabInitInProgress()
                ? 'Creating repository...' : 'Create repository'}
            </button>
          </div>
        </Match>
      </Switch>
    </div>
  )

}
