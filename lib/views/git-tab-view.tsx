import { CompositeDisposable, Disposable, TextBuffer } from 'atom';
import cx from 'classnames';
import {
  Match,
  mergeProps,
  onCleanup,
  onMount,
  Switch,
  useContext
} from 'solid-js';

import { useAtom } from '../atom-environment';

import { AbstractAuthor } from '../models/author';
import { AbstractBranch } from '../models/branch';
import { AbstractCommit } from '../models/commit';
import ResolutionProgress from '../models/conflicts/resolution-progress';
import Repository, { SimpleFilePatch } from '../models/repository';
import { SimpleMergeConflictItem } from '../models/repository-states/state';
import { DidChangeContextEvent } from '../models/workdir-context-pool';

import CommitController from '../controllers/commit-controller';
import GitTabHeaderController from '../controllers/git-tab-header-controller';
import RecentCommitsController from '../controllers/recent-commits-controller';

import { FocusableGroupContext, FocusDirection } from '../focusable-group';
import { isValidWorkdir } from '../helpers';

import GitIdentityView from './git-identity-view';
import StagingView from './staging-view';

interface GitTabViewProps {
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
  stagingOperationInProgress?: boolean;
  unstagedChanges?: SimpleFilePatch[];
  stagedChanges?: SimpleFilePatch[];
  mergeConflicts?: SimpleMergeConflictItem[];
  workingDirectoryPath?: string;
  mergeMessage?: string;
  mentionableUsers: AbstractAuthor[];
  selectedCoAuthors?: AbstractAuthor[];
  updateSelectedCoAuthors(
    selectedCoAuthors: AbstractAuthor[],
    newAuthor?: AbstractAuthor
  ): void;

  resolutionProgress: ResolutionProgress;

  toggleIdentityEditor(): void;
  setLocalIdentity(): void;
  setGlobalIdentity(): void;
  closeIdentityEditor(): void;
  openInitializeDialog(workdir?: string): void;
  abortMerge(): void;
  /** Offers to add an unsafe repository to `safe.directory`. */
  trustRepository(): unknown;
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
  ): Promise<void>;
  discardWorkDirChangesForPaths(filePaths: string[]): Promise<unknown>;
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
}

export default function GitTabView(rawProps: GitTabViewProps) {
  const { commands, notifications, workspace } = useAtom();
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

  // FOCUS MANAGEMENT
  // ================
  //
  // Each child registers its own focus stops; the group decides where focus
  // goes based on document order. See `lib/focusable-group.ts`.

  const focusGroup = useContext(FocusableGroupContext);

  const moveFocus = (direction: FocusDirection) => (event: Event) => {
    // If focus isn't on one of our stops (e.g., the hard-wrap toggle), do
    // nothing and let the command propagate, as the original package did.
    if (!focusGroup?.owns(document.activeElement)) return;
    // Decide synchronously; command dispatch is over once we `await`.
    event.stopPropagation();
    void focusGroup.move(direction);
  };

  onMount(() => {
    if (refRoot) {
      subs.add(
        commands.add(refRoot, {
          'tool-panel:unfocus': handleBlur,
          'core:focus-next': moveFocus('forward'),
          'core:focus-previous': moveFocus('backward')
        })
      );
    }
  });

  onCleanup(() => subs.dispose());

  const initializeRepo = (event: MouseEvent) => {
    event?.preventDefault();
    const workdir = repo().isAbsent()
      ? undefined
      : (repo().getWorkingDirectoryPath() ?? undefined);
    return props.openInitializeDialog(workdir);
  };

  const handleBlur = () => {
    workspace.getCenter().activate();
  };

  const isEmpty = () => {
    if (props.repository.isTooLarge()) return true;
    const workdir = props.repository.getWorkingDirectoryPath();
    if (!workdir) return true;
    if (props.repository.hasDirectory() && !isValidWorkdir(workdir)) {
      return true;
    }
    if (props.repository.showGitTabInit() || props.repository.isUnsafe()) {
      return true;
    }
    return false;
  };

  const isLoading = () => {
    return props.isLoading || props.repository.showGitTabLoading();
  };

  const classNames = () =>
    cx('github-Git', {
      'is-empty': isEmpty(),
      'is-loading': !isEmpty() && isLoading()
    });

  const repo = () => props.repository;

  const hasValidWorkdir = () => {
    const workdir = repo().getWorkingDirectoryPath();
    if (!workdir) return false;
    return isValidWorkdir(workdir);
  };

  const normalView = () => {
    return (
      <>
        <StagingView
          stagedChanges={props.stagedChanges}
          stagingOperationInProgress={props.stagingOperationInProgress}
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
          stagedChangesExist={(props.stagedChanges ?? []).length > 0}
          mergeConflictsExist={(props.mergeConflicts ?? []).length > 0}
          prepareToCommit={props.prepareToCommit}
          commit={props.commit}
          abortMerge={props.abortMerge}
          currentBranch={props.currentBranch}
          isMerging={props.isMerging}
          lastCommit={props.lastCommit}
          repository={props.repository}
          mentionableUsers={props.mentionableUsers}
          selectedCoAuthors={props.selectedCoAuthors}
          updateSelectedCoAuthors={props.updateSelectedCoAuthors}
        />
        <RecentCommitsController
          commits={props.recentCommits}
          isLoading={props.isLoading}
          undoLastCommit={props.undoLastCommit}
          repository={props.repository}
        />
      </>
    );
  };

  return (
    <div
      class={classNames()}
      tabIndex="-1"
      ref={refRoot}
      onFocusIn={(event) => focusGroup?.noteFocus(event.target)}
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
          <div class="github-Git too-many-changes">
            <div class="github-Git-LargeIcon icon icon-diff" />
            <h1>Too many changes</h1>
            <div class="initialize-repo-description">
              The repository at <strong>{props.workingDirectoryPath}</strong>{' '}
              has too many changed files to display in {atom.branding.name}.
              Ensure that you have set up an appropriate <code>.gitignore</code>{' '}
              file.
            </div>
          </div>
        </Match>

        <Match when={repo().hasDirectory() && !hasValidWorkdir()}>
          <div class="github-Git unsupported-directory">
            <div class="github-Git-LargeIcon icon icon-alert" />
            <h1>Unsupported directory</h1>
            <div class="initialize-repo-description">
              {atom.branding.name} does not support managing Git repositories in
              your home or root directories.
            </div>
          </div>
        </Match>

        <Match when={repo().isUnsafe()}>
          <div class="github-Git unsafe-repository">
            <div class="github-Git-LargeIcon icon icon-shield" />
            <h1>Untrusted Repository</h1>
            <div class="initialize-repo-description">
              The repository at <strong>{repo().getUnsafePath()}</strong> is
              owned by a different user account. Git won’t work in it until you
              mark it as safe.
            </div>
            <button onClick={() => props.trustRepository()} class="btn btn-primary">
              Trust repository…
            </button>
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
