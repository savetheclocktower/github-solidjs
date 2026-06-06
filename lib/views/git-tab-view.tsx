import {
  CommandRegistry,
  CompositeDisposable,
  Config,
  Disposable,
  GrammarRegistry,
  NotificationManager,
  Project,
  TextBuffer,
  TooltipManager,
  Workspace
} from 'atom';
import cx from 'classnames';
import { Match, Ref, Switch, mergeProps, onCleanup, onMount } from 'solid-js';

import { AbstractAuthor } from '../models/author';
import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import Repository, { SimpleFilePatch } from '../models/repository';
import { SimpleMergeConflictItem } from '../models/repository-states/state';
import UserStore from '../models/user-store';
import { DidChangeContextEvent } from '../models/workdir-context-pool';

import CommitController from '../controllers/commit-controller';
import GitTabHeaderController from '../controllers/git-tab-header-controller';
import RecentCommitsController from '../controllers/recent-commits-controller';

import { assignRef, isValidWorkdir } from '../helpers';
import { getFocusManagerForElement } from '../hooks/use-focus-management';

import GitIdentityView from './git-identity-view';
import { focus as focusRecentCommits } from './recent-commits-view';
import StagingView from './staging-view';

const FOCUS_STATES = [focusRecentCommits.states.RECENT_COMMIT];

interface GitTabViewProps {
  refRoot: Ref<HTMLElement>;
  refStagingView: Ref<HTMLElement>;

  repository: Repository;
  isLoading: boolean;
  editingIdentity: boolean;

  usernameBuffer: TextBuffer;
  emailBuffer: TextBuffer;
  lastCommit: AbstractCommit;
  currentBranch: AbstractBranch;
  recentCommits: AbstractCommit[];
  isMerging?: boolean;
  isRebasing?: boolean;
  hasUndoHistory?: boolean;
  unstagedChanges?: SimpleFilePatch[];
  stagedChanges?: SimpleFilePatch[];
  mergeConflicts?: SimpleMergeConflictItem[];
  workingDirectoryPath?: string;
  mergeMessage?: string;
  userStore: UserStore;
  selectedCoAuthors?: AbstractAuthor[];
  updateSelectedCoAuthors(
    selectedCoAuthors: AbstractAuthor[],
    newAuthor?: AbstractAuthor
  ): void;

  commands: CommandRegistry;
  config: Config;
  grammars: GrammarRegistry;
  notifications: NotificationManager;
  project: Project;
  resolutionProgress: ResolutionProgress;
  tooltips: TooltipManager;
  workspace: Workspace;

  toggleIdentityEditor(): void;
  setLocalIdentity(): void;
  setGlobalIdentity(): void;
  closeIdentityEditor(): void;
  openInitializeDialog(workdir?: string): void;
  abortMerge(): void;
  commit(
    message: string,
    options: {
      amend?: boolean;
      verbatim?: boolean;
      coAuthors: AbstractAuthor[];
    }
  ): void;
  undoLastCommit(): void;
  prepareToCommit(): void;
  resolveAsOurs(filePaths: string[]): void;
  resolveAsTheirs(filePaths: string[]): void;
  undoLastDiscard(
    partialDiscardFilePath?: string | null,
    repository?: Repository
  ): void;
  attemptStageAllOperation(stageStatus: string): void;
  attemptFileStageOperation(
    filePaths: string[],
    stageStatus: 'staged' | 'unstaged'
  ): void;
  discardWorkDirChangesForPaths(filePaths: string[]): Promise<void>;
  openFiles(filePaths: string[], repository: Repository): Promise<object[]>;
  changeWorkingDirectory(newWorkDir: string): Promise<void>;
  contextLocked: boolean;
  setContextLock(workDir: string, lock?: boolean | null): void;
  onDidChangeWorkDirs(
    callback: (event: DidChangeContextEvent) => unknown
  ): Disposable;
  getCurrentWorkDirs(): Iterable<string> | Promise<Iterable<string>>;
  checkout(
    branchName: string,
    options: { createNew?: boolean; track?: boolean; startPoint?: string }
  ): void;
  confirm: typeof atom.confirm;
}

export default function GitTabView(rawProps: GitTabViewProps) {
  const subs = new CompositeDisposable();
  const props = mergeProps(
    {
      stagedChanges: [] as SimpleFilePatch[],
      unstagedChanges: [] as SimpleFilePatch[],
      mergeConflicts: [] as SimpleMergeConflictItem[],
      hasUndoHistory: false,
      isMerging: false,
      selectedCoAuthors: [] as AbstractAuthor[]
    },
    rawProps
  );

  let refRoot: HTMLDivElement | undefined;
  let refStagingView;
  let refCommitController;
  let refRecentCommitsController;

  // FOCUS MANAGEMENT
  // ================

  const getFocus = (element: Element | null) => {
    if (!element) return null;
    for (const ref of [
      refStagingView,
      refCommitController,
      refRecentCommitsController
    ]) {
      // @ts-ignore
      let focus = ref?.getFocus(element) ?? null;
      if (focus !== null) return focus;
    }
    return null;
  };

  const advanceFocus = async (evt: KeyboardEvent) => {
    const currentFocus = getFocus(document.activeElement);
    let nextSeen = false;

    for (const ref of [
      refStagingView,
      refCommitController,
      refRecentCommitsController
    ]) {
      let manager = getFocusManagerForElement(ref);
      if (!manager) continue;

      let next = await manager.advanceFocusFrom(currentFocus);

      if (next !== null && !nextSeen) {
        nextSeen = true;
        evt.stopPropagation();
        if (next !== currentFocus && next !== false) {
          setFocus(next);
        }
      }
    }
  };

  const setFocus = (focus: symbol) => {
    if (FOCUS_STATES.includes(focus)) {
      // @ts-ignore
      refRoot?.focus();
      return true;
    }
    return false;
  };

  const retreatFocusFrom = async (evt: Event) => {
    const currentFocus = getFocus(document.activeElement);
    let nextSeen = false;

    for (const ref of [
      refStagingView,
      refCommitController,
      refRecentCommitsController
    ]) {
      let manager = getFocusManagerForElement(ref);
      if (!manager) continue;

      let next = await manager.retreatFocusFrom(currentFocus);

      if (next !== null && !nextSeen) {
        nextSeen = true;
        evt.stopPropagation();
        if (next !== currentFocus && next !== false) {
          setFocus(next);
        }
      }
    }
  };

  onMount(() => {
    if (refRoot) {
      assignRef(props.refRoot, refRoot);
      subs.add(
        props.commands.add(refRoot, {
          'tool-panel:unfocus': handleBlur,
          'core:focus-next': (event) => handleMoveFocus(event, 1),
          'core:focus-previous': (event) => handleMoveFocus(event, -1)
        })
      );
    }
  });

  onCleanup(() => subs.dispose());

  const initializeRepo = (event: MouseEvent) => {
    event?.preventDefault();
    let workdir = repo().isAbsent()
      ? undefined
      : repo().getWorkingDirectoryPath() ?? undefined;
    return props.openInitializeDialog(workdir);
  };

  const handleBlur = () => {
    props.workspace.getCenter().activate();
  };

  const handleMoveFocus = (_event: Event, _delta: number) => {
    if (!props.refRoot) return;
    // TODO: Filter to be one of staging view, commit field, recent commits
    // list
    // let currentFocus = document.activeElement;
    // if (!props.refRoot.contains(currentFocus)) {
    //   currentFocus = undefined;
    // }

    // let nextSeen = false;

    // TODO
  };

  // TODO: Focus management

  const isEmpty = () => {
    if (props.repository.isTooLarge()) return true;
    let workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return true;
    if (props.repository.hasDirectory() && !isValidWorkdir(workdir)) {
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

  let classNames = () =>
    cx('github-Git', {
      'is-empty': isEmpty(),
      'is-loading': !isEmpty() && isLoading()
    });

  let repo = () => props.repository;

  const hasValidWorkdir = () => {
    let workdir = repo().getWorkingDirectoryPath();
    if (!workdir) return false;
    return isValidWorkdir(workdir);
  };

  const normalView = () => {
    return (
      <>
        <StagingView
          ref={props.refStagingView}
          commands={props.commands}
          notifications={props.notifications}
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
          resolveAsOurs={props.resolveAsOurs}
          resolveAsTheirs={props.resolveAsTheirs}
          hasUndoHistory={props.hasUndoHistory}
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
          notifications={props.notifications}
          grammars={props.grammars}
          isMerging={props.isMerging}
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
    );
  };

  return (
    <div class={classNames()} tabIndex="-1" ref={refRoot}>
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
              The repository at <strong>{props.workingDirectoryPath}</strong>{' '}
              has too many changed files to display
              {/* @ts-ignore */}
              in {atom.branding.name}. Ensure that you have set up an
              appropriate <code>.gitignore</code> file.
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
              {atom.branding.name} does not support managing Git repositories in
              your home or root directories.
            </div>
          </div>
        </Match>

        <Match when={repo().showGitTabInit()}>
          <div class="github-Git no-repository">
            <div class="github-Git-LargeIcon icon icon-repo" />
            <h1>Create Repository</h1>
            <div class="initialize-repo-description">
              {repo().hasDirectory() ? (
                <span>
                  Initialize <strong>{props.workingDirectoryPath}</strong> with
                  a Git repository
                </span>
              ) : (
                <span>
                  Initialize a new project directory with a Git repository
                </span>
              )}
            </div>
            <button
              onClick={initializeRepo}
              disabled={repo().showGitTabInitInProgress()}
              class="btn btn-primary"
            >
              {repo().showGitTabInitInProgress()
                ? 'Creating repository...'
                : 'Create repository'}
            </button>
          </div>
        </Match>
      </Switch>
    </div>
  );
}
