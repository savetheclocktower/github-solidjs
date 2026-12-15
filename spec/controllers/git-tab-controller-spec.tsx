import { Disposable, TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import fs from 'fs';
import pProps from 'p-props';
import path from 'path';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';
import temp from 'temp';

import GitTabController from '../../lib/controllers/git-tab-controller';
import { FocusableGroupContext } from '../../lib/focusable-group';
import { GitError } from '../../lib/git-shell-out-strategy';
import ChangedFileItem from '../../lib/items/changed-file-item';
import GitTabItem from '../../lib/items/git-tab-item';
import GitTabItemContext from '../../lib/items/git-tab-item-context';
import GitTabItemView from '../../lib/items/git-tab-item-view';
import Author from '../../lib/models/author';
import ResolutionProgress from '../../lib/models/conflicts/resolution-progress';
import Repository from '../../lib/models/repository';
import TrustedRepositoryStore from '../../lib/models/trusted-repository-store';
import { commandName } from '../../lib/package-config';

import {
  assert,
  asUnsafeRepository,
  plantFsmonitorHook,
  buildRepository,
  buildRepositoryWithPipeline,
  calledWith,
  cloneRepository,
  dedentJs,
  initRepository,
  useSpecTimeout,
  waitForCondition
} from '../helpers';
import { renderWithPulsar } from '../render';

type ItemViewProps = Omit<ComponentProps<typeof GitTabItemView>, 'item'>;
type ControllerProps = ComponentProps<typeof GitTabController>;

// Port changes: the original read GitTabView's props and called the
// controller's methods through Enzyme; these render the real Git tab (a
// `GitTabItemView`, whose container fetches from the repository) and read and
// drive the DOM. `updateWrapper` (re-fetching props by hand) is gone: the
// container refreshes when the repository updates. The cases about the
// identity editor's preconditions render the controller directly, since they
// need to control `fetchInProgress` and `repositoryDrift`. Moved to the
// GitTabView spec (they belong to `GitTabItem` now): "selects an item by
// description", the two "imperatively selects" cases, and the three focus
// management cases.

describe('GitTabController', () => {
  let resolutionProgress: ResolutionProgress;
  let refreshResolutionProgress: jasmine.Spy;

  beforeEach(() => {
    jasmine.useRealClock();
    resolutionProgress = new ResolutionProgress();
    refreshResolutionProgress = jasmine.createSpy('refreshResolutionProgress').andReturn(Promise.resolve());

    // Selecting a file in the staging view opens its diff; specs don't
    // register the package's openers.
    let sub = atom.workspace.addOpener((uri) =>
      ChangedFileItem.matches(uri)
        ? ({ element: document.createElement('div'), getURI: () => uri, getTitle: () => 'diff' } as never)
        : undefined
    );
    // eslint-disable-next-line jasmine/no-global-setup
    afterEach(() => sub.dispose());
  });

  /** Renders the whole Git tab for `repository`. */
  function renderTab(repository: Repository, overrides: Partial<ItemViewProps> = {}) {
    let [props, setProps] = createStore<ItemViewProps>({
      repository,
      repositoryState: undefined as never,
      loginModel: undefined as never,
      contextLocked: false,
      resolutionProgress,
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      openInitializeDialog: async () => {},
      ensureGitTab: async () => false,
      openFiles: async () => [],
      discardWorkDirChangesForPaths: async () => {},
      undoLastDiscard: async () => {},
      refreshResolutionProgress,
      currentWorkDir: repository.getWorkingDirectoryPath() ?? '',
      getCurrentWorkDirs: () => [],
      onDidChangeWorkDirs: () => new Disposable(),
      ...overrides
    } as ItemViewProps);
    let item = new GitTabItem();
    let result = renderWithPulsar(() => <GitTabItemView item={item} {...props} />);
    return { ...result, item, props, setProps, ...tabHelpers(result.container) };
  }

  /**
   * Renders the controller alone, with data fetched the way its container
   * fetches it, then `overrides`.
   */
  async function renderController(repository: Repository, overrides: Partial<ControllerProps> = {}) {
    let data = repository.isPresent()
      ? await pProps({
          username: repository.getConfig('user.name').then((n) => n || ''),
          email: repository.getConfig('user.email').then((n) => n || ''),
          lastCommit: repository.getLastCommit(),
          recentCommits: repository.getRecentCommits({ max: 10 }),
          currentBranch: repository.getCurrentBranch(),
          unstagedChanges: repository.getUnstagedChanges(),
          stagedChanges: repository.getStagedChanges(),
          mergeConflicts: repository.getMergeConflicts()
        })
      : {};
    let [props, setProps] = createStore<ControllerProps>({
      repository,
      repositoryState: undefined as never,
      loginModel: undefined as never,
      contextLocked: false,
      resolutionProgress,
      changeWorkingDirectory: async () => {},
      setContextLock: async () => {},
      openInitializeDialog: async () => {},
      ensureGitTab: async () => false,
      openFiles: async () => [],
      discardWorkDirChangesForPaths: async () => {},
      undoLastDiscard: async () => {},
      refreshResolutionProgress,
      currentWorkDir: repository.getWorkingDirectoryPath() ?? '',
      getCurrentWorkDirs: () => [],
      onDidChangeWorkDirs: () => new Disposable(),
      username: 'Some User',
      email: 'some@user.com',
      lastCommit: undefined as never,
      recentCommits: [],
      isMerging: false,
      isRebasing: false,
      hasUndoHistory: false,
      currentBranch: undefined as never,
      unstagedChanges: [],
      stagedChanges: [],
      mergeConflicts: [],
      workingDirectoryPath: repository.getWorkingDirectoryPath(),
      mergeMessage: null,
      fetchInProgress: false,
      repositoryDrift: false,
      ...data,
      ...overrides
    } as ControllerProps);
    let item = new GitTabItem();
    let result = renderWithPulsar(() => (
      <GitTabItemContext.Provider value={item}>
        <FocusableGroupContext.Provider value={item.focusGroup}>
          <GitTabController {...props} />
        </FocusableGroupContext.Provider>
      </GitTabItemContext.Provider>
    ));
    return { ...result, props, setProps, ...tabHelpers(result.container) };
  }

  function tabHelpers(container: HTMLElement) {
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => container.querySelector<T>(selector);
    // A merge conflict row holds two `-item`s (its path and its resolution
    // progress); count it by its path item.
    let rowsIn = (list: string, item = '.github-FilePatchListView-item') =>
      Array.from(container.querySelectorAll<HTMLElement>(`${list} ${item}`));
    let pathsIn = (list: string, item?: string) =>
      rowsIn(list, item).map((row) => row.querySelector('.github-FilePatchListView-path')!.textContent!.trim());
    return {
      find,
      gitRoot: () => find('.github-Git')!,
      isEditingIdentity: () => !!find('.github-GitIdentity'),
      unstagedRows: () => rowsIn('.github-StagingView-unstaged'),
      stagedRows: () => rowsIn('.github-StagingView-staged'),
      conflictRows: () => rowsIn('.github-StagingView-merge', '.github-FilePatchListView-pathItem'),
      unstagedPaths: () => pathsIn('.github-StagingView-unstaged'),
      stagedPaths: () => pathsIn('.github-StagingView-staged'),
      conflictPaths: () => pathsIn('.github-StagingView-merge', '.github-FilePatchListView-pathItem'),
      identityBuffers: () =>
        Array.from(container.querySelectorAll<TextEditorElement>('.github-GitIdentity atom-text-editor')).map((el) =>
          el.getModel().getBuffer()
        ),
      identityButton: (text: string) =>
        Array.from(container.querySelectorAll<HTMLButtonElement>('.github-GitIdentity-buttons button')).find((b) =>
          b.textContent!.includes(text)
        )!,
      commitEditor: () =>
        find<TextEditorElement>('.github-CommitView-editor atom-text-editor')!.getModel(),
      recentMessages: () =>
        Array.from(container.querySelectorAll('.github-RecentCommit-message')).map((el) => el.textContent),
      toggleIdentity: () => fireEvent.click(find('.github-Project-avatarBtn')!)
    };
  }

  let dispatchOnWorkspace = (name: string) =>
    atom.commands.dispatch(atom.views.getView(atom.workspace), commandName(name));

  it('displays a loading message in GitTabView while data is being fetched', async () => {
    let workdirPath = await cloneRepository('three-files');
    fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
    fs.unlinkSync(path.join(workdirPath, 'b.txt'));
    let repository = new Repository(workdirPath);
    // eslint-disable-next-line jasmine/no-global-setup
    afterEach(() => repository.destroy());
    assert.isTrue(repository.isLoading());

    let tab = renderTab(repository);

    assert.isTrue(tab.gitRoot().classList.contains('is-loading'));
    assert.isNotNull(tab.find('.github-StagingView'));
    assert.isNotNull(tab.find('.github-CommitView'));

    await repository.getLoadPromise();
    await waitForCondition(() => !tab.gitRoot().classList.contains('is-loading'), 'loaded');
    assert.isNotNull(tab.find('.github-StagingView'));
    assert.isNotNull(tab.find('.github-CommitView'));
  });

  it('displays an initialization prompt for an absent repository', () => {
    let tab = renderTab(Repository.absent());
    assert.isNotNull(tab.find('.is-empty'));
    assert.isNotNull(tab.find('.no-repository'));
  });

  it('fetches conflict marker counts for conflicting files', async () => {
    let workdirPath = await cloneRepository('merge-conflict');
    let repository = await buildRepository(workdirPath);
    await assert.isRejected(repository.git.merge('origin/branch'));

    resolutionProgress.reportMarkerCount(path.join(workdirPath, 'added-to-both.txt'), 5);

    renderTab(repository);

    await waitForCondition(
      () => calledWith(refreshResolutionProgress, path.join(workdirPath, 'modified-on-both-ours.txt')),
      'ours counted'
    );
    assert.isTrue(calledWith(refreshResolutionProgress, path.join(workdirPath, 'modified-on-both-theirs.txt')));
    assert.isFalse(calledWith(refreshResolutionProgress, path.join(workdirPath, 'added-to-both.txt')));
  });

  describe('identity editor', () => {
    it('is not shown while loading data', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let tab = await renderController(repository, { fetchInProgress: true, username: '', email: '' });
      assert.isFalse(tab.isEditingIdentity());
    });

    it('is not shown when the repository is out of sync', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let tab = await renderController(repository, {
        fetchInProgress: false,
        username: '',
        email: '',
        repositoryDrift: true
      });
      assert.isFalse(tab.isEditingIdentity());
    });

    it('is not shown for an absent repository', async () => {
      let tab = await renderController(Repository.absent(), { fetchInProgress: false, username: '', email: '' });
      assert.isFalse(tab.isEditingIdentity());
    });

    it('is not shown for an empty repository', async () => {
      let nongit = temp.mkdirSync();
      let repository = await buildRepository(nongit);
      let tab = await renderController(repository, { fetchInProgress: false, username: '', email: '' });
      assert.isFalse(tab.isEditingIdentity());
    });

    it('is shown by default when username or email are empty', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let tab = await renderController(repository, { username: '', email: 'not@empty.com' });
      assert.isTrue(tab.isEditingIdentity());
    });

    it('is toggled on and off with toggleIdentityEditor', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let tab = await renderController(repository);
      assert.isFalse(tab.isEditingIdentity());

      tab.toggleIdentity();
      assert.isTrue(tab.isEditingIdentity());

      tab.toggleIdentity();
      assert.isFalse(tab.isEditingIdentity());
    });

    it('is toggled off with closeIdentityEditor', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let tab = await renderController(repository);

      tab.toggleIdentity();
      assert.isTrue(tab.isEditingIdentity());

      fireEvent.click(tab.identityButton('Cancel'));
      assert.isFalse(tab.isEditingIdentity());
    });

    it('synchronizes buffer contents with fetched properties', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let tab = await renderController(repository, { username: 'initial', email: 'initial@email.com' });
      tab.toggleIdentity();
      let [usernameBuffer, emailBuffer] = tab.identityBuffers();

      assert.strictEqual(usernameBuffer.getText(), 'initial');
      assert.strictEqual(emailBuffer.getText(), 'initial@email.com');

      // While editing, the user's text wins over fetched changes...
      usernameBuffer.setText('initial+');
      emailBuffer.setText('initial+@email.com');
      tab.setProps({ username: 'changed', email: 'changed@email.com' });
      assert.strictEqual(usernameBuffer.getText(), 'initial+');
      assert.strictEqual(emailBuffer.getText(), 'initial+@email.com');

      // ...and once it closes, fetched values replace it, in the same buffers.
      fireEvent.click(tab.identityButton('Cancel'));
      tab.toggleIdentity();
      let [usernameBuffer2, emailBuffer2] = tab.identityBuffers();
      assert.strictEqual(usernameBuffer2, usernameBuffer);
      assert.strictEqual(emailBuffer2, emailBuffer);
      assert.strictEqual(usernameBuffer.getText(), 'changed');
      assert.strictEqual(emailBuffer.getText(), 'changed@email.com');
    });

    it('sets repository-local identity', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let setConfig = spyOn(repository, 'setConfig').andReturn(Promise.resolve() as never);
      let tab = await renderController(repository);
      tab.toggleIdentity();
      let [usernameBuffer, emailBuffer] = tab.identityBuffers();

      usernameBuffer.setText('changed');
      emailBuffer.setText('changed@email.com');
      fireEvent.click(tab.identityButton('Use for this repository'));

      await waitForCondition(() => setConfig.callCount === 2, 'both set');
      assert.isTrue(calledWith(setConfig, 'user.name', 'changed', {}));
      assert.isTrue(calledWith(setConfig, 'user.email', 'changed@email.com', {}));
    });

    it('sets account-global identity', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let setConfig = spyOn(repository, 'setConfig').andReturn(Promise.resolve() as never);
      let tab = await renderController(repository);
      tab.toggleIdentity();
      let [usernameBuffer, emailBuffer] = tab.identityBuffers();

      usernameBuffer.setText('changed');
      emailBuffer.setText('changed@email.com');
      fireEvent.click(tab.identityButton('Use for all repositories'));

      await waitForCondition(() => setConfig.callCount === 2, 'both set');
      assert.isTrue(calledWith(setConfig, 'user.name', 'changed', { global: true }));
      assert.isTrue(calledWith(setConfig, 'user.email', 'changed@email.com', { global: true }));
    });

    it('unsets config values when empty', async () => {
      let repository = await buildRepository(await cloneRepository('three-files'));
      let unsetConfig = spyOn(repository, 'unsetConfig').andReturn(Promise.resolve() as never);
      let tab = await renderController(repository);
      tab.toggleIdentity();
      let [usernameBuffer, emailBuffer] = tab.identityBuffers();

      usernameBuffer.setText('');
      emailBuffer.setText('');
      fireEvent.click(tab.identityButton('Use for this repository'));

      await waitForCondition(() => unsetConfig.callCount === 2, 'both unset');
      assert.isTrue(calledWith(unsetConfig, 'user.name'));
      assert.isTrue(calledWith(unsetConfig, 'user.email'));
    });
  });

  // pulsar-edit/github#28
  describe('trusting an unsafe repository', () => {
    let trustButton = (container: HTMLElement) =>
      container.querySelector<HTMLButtonElement>('.unsafe-repository button');

    it('adds it to safe.directory and loads it once confirmed', async () => {
      let workdirPath = await cloneRepository();
      await asUnsafeRepository(async (globalConfigPath) => {
        let repository = await buildRepository(workdirPath);
        assert.isTrue(repository.isUnsafe(), 'isUnsafe()');
        let confirm = spyOn(atom, 'confirm').andReturn(0 as never);
        let tab = renderTab(repository);

        await waitForCondition(() => !!trustButton(tab.container), 'trust button');
        fireEvent.click(trustButton(tab.container)!);

        assert.strictEqual(confirm.callCount, 1);
        let { detailedMessage } = confirm.mostRecentCall.args[0] as { detailedMessage: string };
        assert.include(detailedMessage, `git config --global --add safe.directory ${workdirPath}`);

        await waitForCondition(() => repository.isPresent(), 'repository loads');
        await waitForCondition(() => !trustButton(tab.container), 'trust button gone');
        assert.include(fs.readFileSync(globalConfigPath, 'utf8'), `directory = ${workdirPath}`);
      });
    });

    it('does nothing when cancelled', async () => {
      let workdirPath = await cloneRepository();
      await asUnsafeRepository(async (globalConfigPath) => {
        let repository = await buildRepository(workdirPath);
        spyOn(atom, 'confirm').andReturn(1 as never);
        let trust = spyOn(repository, 'trustRepository').andCallThrough();
        let tab = renderTab(repository);

        await waitForCondition(() => !!trustButton(tab.container), 'trust button');
        fireEvent.click(trustButton(tab.container)!);

        assert.isFalse(trust.wasCalled);
        assert.isTrue(repository.isUnsafe(), 'still unsafe');
        assert.strictEqual(fs.readFileSync(globalConfigPath, 'utf8'), '');
      });
    });
  });

  describe('trusting a repository whose config can make Git run programs', () => {
    let trustButton = (container: HTMLElement) =>
      container.querySelector<HTMLButtonElement>('.unsafe-repository button');

    it('lists the settings, records the trust and loads it once confirmed', async () => {
      let workdirPath = await cloneRepository();
      let hook = await plantFsmonitorHook(workdirPath);
      let trustStore = new TrustedRepositoryStore(temp.mkdirSync('github-config-'));
      let repository = await buildRepository(workdirPath, { trustStore });
      assert.isTrue(repository.isUnsafe(), 'isUnsafe()');
      let confirm = spyOn(atom, 'confirm').andReturn(0 as never);
      let tab = renderTab(repository);

      await waitForCondition(() => !!trustButton(tab.container), 'trust button');
      assert.include(tab.container.textContent ?? '', 'has settings that make Git run programs');
      fireEvent.click(trustButton(tab.container)!);

      assert.strictEqual(confirm.callCount, 1);
      let { detailedMessage } = confirm.mostRecentCall.args[0] as { detailedMessage: string };
      assert.include(detailedMessage, `core.fsmonitor = ${hook.hookPath}`);

      await waitForCondition(() => repository.isPresent(), 'repository loads');
      await waitForCondition(() => !trustButton(tab.container), 'trust button gone');
      assert.lengthOf(await trustStore.list(), 1);
    });

    it('does nothing when cancelled', async () => {
      let workdirPath = await cloneRepository();
      let hook = await plantFsmonitorHook(workdirPath);
      let trustStore = new TrustedRepositoryStore(temp.mkdirSync('github-config-'));
      let repository = await buildRepository(workdirPath, { trustStore });
      spyOn(atom, 'confirm').andReturn(1 as never);
      let trust = spyOn(repository, 'trustRepository').andCallThrough();
      let tab = renderTab(repository);

      await waitForCondition(() => !!trustButton(tab.container), 'trust button');
      fireEvent.click(trustButton(tab.container)!);

      assert.isFalse(trust.wasCalled);
      assert.isTrue(repository.isUnsafe(), 'still unsafe');
      assert.deepEqual(await trustStore.list(), []);
      assert.isFalse(hook.hasRun(), 'the hook ran');
    });
  });

  describe('abortMerge()', () => {
    it('resets merge related state', async () => {
      let workdirPath = await cloneRepository('merge-conflict');
      let repository = await buildRepository(workdirPath);
      await assert.isRejected(repository.git.merge('origin/branch'));

      let confirm = spyOn(atom, 'confirm').andReturn(0 as never);
      let tab = renderTab(repository);

      let abortButton = () =>
        Array.from(tab.container.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
          /Abort Merge/.test(b.textContent ?? '')
        );
      await waitForCondition(() => !!abortButton(), 'merging');
      assert.notStrictEqual(tab.conflictRows().length, 0);
      // (The original also checked the view's `mergeMessage` prop, which
      // nothing renders. The commit box picks up the merge message only on
      // load or a file-system event, and specs don't watch the file system.)

      fireEvent.click(abortButton()!);

      await waitForCondition(() => tab.conflictRows().length === 0, 'conflicts gone');
      assert.isTrue(confirm.wasCalled);
      await waitForCondition(() => !abortButton(), 'not merging');
    });
  });

  describe('prepareToCommit', () => {
    async function commitWith(ensureGitTab: () => Promise<boolean>) {
      let workdirPath = await cloneRepository('three-files');
      let repository = await buildRepository(workdirPath);
      fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
      await repository.stageFiles(['a.txt']);
      let commit = spyOn(repository, 'commit').andReturn(Promise.resolve() as never);
      let tab = renderTab(repository, { ensureGitTab });
      await waitForCondition(() => tab.stagedRows().length === 1, 'staged');
      tab.commitEditor().setText('a message');
      dispatchOnWorkspace('commit');
      // Give the commit a chance to happen.
      await new Promise((resolve) => setTimeout(resolve, 100));
      return commit;
    }

    it('shows the git panel and does not commit if it was hidden', async () => {
      let ensureGitTab = jasmine.createSpy('ensureGitTab').andReturn(Promise.resolve(true));
      let commit = await commitWith(ensureGitTab);
      assert.isTrue(ensureGitTab.wasCalled);
      assert.isFalse(commit.wasCalled);
    });

    it('commits if the git panel was already visible', async () => {
      let ensureGitTab = jasmine.createSpy('ensureGitTab').andReturn(Promise.resolve(false));
      let commit = await commitWith(ensureGitTab);
      assert.isTrue(ensureGitTab.wasCalled);
      assert.isTrue(commit.wasCalled);
    });
  });

  describe('commit(message)', () => {
    it('shows an error notification when committing throws an error', async () => {
      let workdirPath = await cloneRepository('three-files');
      let repository = await buildRepositoryWithPipeline(workdirPath, {
        confirm: atom.confirm.bind(atom) as never,
        notifications: atom.notifications,
        workspace: atom.workspace
      });
      spyOn(repository.git, 'commit').andCallFake(async () => {
        await Promise.resolve();
        throw new GitError('message', { stdErr: 'message', code: 1 });
      });
      fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
      await repository.stageFiles(['a.txt']);

      let tab = renderTab(repository);
      await waitForCondition(() => tab.stagedRows().length === 1, 'staged');

      atom.notifications.clear();
      tab.commitEditor().setText('a message');
      dispatchOnWorkspace('commit');

      await waitForCondition(() => atom.notifications.getNotifications().length > 0, 'notification');
      assert.lengthOf(atom.notifications.getNotifications(), 1);
    });
  });

  describe('co-authors', () => {
    let repository: Repository;
    let workdirPath: string;
    let tab: ReturnType<typeof renderTab>;

    function type(text: string) {
      let input = tab.find<HTMLInputElement>('.solid-select-input')!;
      input.value = text;
      input.dispatchEvent(new InputEvent('input', { bubbles: true }));
    }

    function options() {
      return Array.from(tab.container.querySelectorAll<HTMLElement>('.solid-select-option'));
    }

    function showCoAuthorInput() {
      if (!tab.find('.solid-select-input')) {
        fireEvent.click(tab.find('.github-CommitView-coAuthorToggle')!);
      }
    }

    /** Adds a brand-new co-author through the "Add new author" form. */
    function addNewCoAuthor(name: string, email: string) {
      showCoAuthorInput();
      type(name);
      options()[options().length - 1].click();
      let emailInput = tab.find<HTMLInputElement>('.github-CoAuthorForm-email')!;
      emailInput.value = email;
      fireEvent.input(emailInput);
      fireEvent.click(tab.find('.github-CoAuthorForm .btn-primary')!);
    }

    function lastCommitArgs(commit: jasmine.Spy) {
      return commit.mostRecentCall.args as Parameters<Repository['commit']>;
    }

    beforeEach(async () => {
      workdirPath = await cloneRepository('three-files');
      repository = await buildRepository(workdirPath);
    });

    describe('when a new author is added', () => {
      it('is selected and becomes a mentionable user', async () => {
        tab = renderTab(repository);
        await waitForCondition(() => tab.recentMessages().length > 0, 'loaded');

        addNewCoAuthor('Mr. Hubot', 'hubot@github.com');

        // Selected: an amend carries it.
        let commit = spyOn(repository, 'commit').andCallThrough();
        dispatchOnWorkspace('amend-last-commit');
        await waitForCondition(() => commit.wasCalled, 'amend');
        let coAuthors = lastCommitArgs(commit)[1]!.coAuthors!;
        assert.deepEqual(
          coAuthors.map((a) => a.getEmail()),
          ['hubot@github.com']
        );
      });
    });

    describe('amend', () => {
      let commitMessage = 'most recent commit woohoo';
      let commit: jasmine.Spy;

      function lastCommitMessage() {
        return tab.recentMessages()[0];
      }

      beforeEach(async () => {
        tab = renderTab(repository);
        fs.writeFileSync(path.join(workdirPath, 'foo.txt'), 'oh\nem\ngee\n');
        await repository.stageFiles(['foo.txt']);
        await repository.commit(commitMessage);
        await waitForCondition(() => lastCommitMessage() === commitMessage, 'commit shown');
        commit = spyOn(repository, 'commit').andCallThrough();
      });

      describe('when there are staged changes only', () => {
        it("uses the last commit's message since there is no new message", async () => {
          fs.writeFileSync(path.join(workdirPath, 'new-file.txt'), 'oh\nem\ngee\n');
          await repository.stageFiles(['new-file.txt']);
          await waitForCondition(() => tab.stagedRows().length === 1, 'staged');
          assert.strictEqual(tab.commitEditor().getText(), '');

          dispatchOnWorkspace('amend-last-commit');
          await waitForCondition(() => commit.wasCalled, 'amend');
          assert.deepEqual(lastCommitArgs(commit)[1], { amend: true, coAuthors: [], verbatim: true });

          // Amending commits the staged changes...
          await waitForCondition(() => tab.stagedRows().length === 0, 'nothing staged');
          // ...with the previous commit's message.
          assert.strictEqual(lastCommitMessage(), commitMessage);
        });
      });

      describe('when there is a new commit message provided (and no staged changes)', () => {
        it("discards the last commit's message and uses the new one", async () => {
          let newMessage = 'such new very message';
          tab.commitEditor().setText(newMessage);
          assert.lengthOf(tab.stagedRows(), 0);

          dispatchOnWorkspace('amend-last-commit');
          await waitForCondition(() => commit.wasCalled, 'amend');
          assert.deepEqual(lastCommitArgs(commit)[1], { amend: true, coAuthors: [], verbatim: true });

          await waitForCondition(() => lastCommitMessage() === newMessage, 'new message used');
        });
      });

      describe('when co-authors are changed', () => {
        it('amends the last commit re-using the commit message and adding the co-author', async () => {
          addNewCoAuthor('foo bar', 'foo@bar.com');

          dispatchOnWorkspace('amend-last-commit');
          await waitForCondition(() => commit.wasCalled, 'amend');
          let options = lastCommitArgs(commit)[1]!;
          assert.isTrue(options.amend!);
          assert.deepEqual(options.coAuthors!.map((a) => a.getEmail()), ['foo@bar.com']);

          await waitForCondition(
            async () => (await repository.getLastCommit()).getCoAuthors().length === 1,
            'amended'
          );
          let last = await repository.getLastCommit();
          assert.deepEqual(last.getCoAuthors().map((a) => a.getEmail()), ['foo@bar.com']);
          assert.strictEqual(last.getMessageSubject(), commitMessage);
        });

        it('uses a new commit message if provided', async () => {
          addNewCoAuthor('foo bar', 'foo@bar.com');
          let newMessage = 'Star Wars: A New Message';
          tab.commitEditor().setText(newMessage);

          dispatchOnWorkspace('amend-last-commit');
          await waitForCondition(() => commit.wasCalled, 'amend');
          assert.deepEqual(lastCommitArgs(commit)[1]!.coAuthors!.map((a) => a.getEmail()), ['foo@bar.com']);

          await waitForCondition(() => lastCommitMessage() === newMessage, 'new message used');
          let last = await repository.getLastCommit();
          assert.deepEqual(last.getCoAuthors().map((a) => a.getEmail()), ['foo@bar.com']);
        });

        it('successfully removes a co-author', async () => {
          let message = 'We did this together!';
          let author = new Author('mona@lisa.com', 'Mona Lisa');
          let commitMessageWithCoAuthors = dedentJs`
            ${message}

            Co-authored-by: ${author.getFullName()} <${author.getEmail()}>
          `;
          await repository.git.exec(['commit', '--amend', '-m', commitMessageWithCoAuthors]);
          repository.refresh();
          await waitForCondition(() => lastCommitMessage() === message, 'amended commit shown');
          assert.deepEqual(
            (await repository.getLastCommit()).getCoAuthors().map((a) => a.getEmail()),
            ['mona@lisa.com']
          );

          // No co-authors are selected, so amending drops Mona.
          assert.strictEqual(tab.commitEditor().getText(), '');
          dispatchOnWorkspace('amend-last-commit');
          await waitForCondition(() => commit.wasCalled, 'amend');
          assert.deepEqual(lastCommitArgs(commit)[1], { amend: true, coAuthors: [], verbatim: true });

          await waitForCondition(
            async () => (await repository.getLastCommit()).getCoAuthors().length === 0,
            'amended'
          );
          let last = await repository.getLastCommit();
          assert.strictEqual(last.getMessageSubject(), message);
        });
      });
    });
  });

  describe('integration tests', () => {
    // Each runs several real git operations.
    useSpecTimeout(20000);

    it('can stage and unstage files and commit', async () => {
      let workdirPath = await cloneRepository('three-files');
      let repository = await buildRepository(workdirPath);
      fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
      fs.unlinkSync(path.join(workdirPath, 'b.txt'));

      let tab = renderTab(repository, { ensureGitTab: async () => false });
      await waitForCondition(() => tab.unstagedRows().length === 2, 'two unstaged');
      assert.lengthOf(tab.stagedRows(), 0);

      fireEvent.dblClick(tab.unstagedRows()[0]);
      await waitForCondition(() => tab.stagedRows().length === 1 && tab.unstagedRows().length === 1, '1/1');

      fireEvent.dblClick(tab.unstagedRows()[0]);
      await waitForCondition(() => tab.stagedRows().length === 2 && tab.unstagedRows().length === 0, '0/2');

      fireEvent.dblClick(tab.stagedRows()[1]);
      await waitForCondition(() => tab.stagedRows().length === 1 && tab.unstagedRows().length === 1, '1/1 again');

      tab.commitEditor().setText('Make it so');
      await waitForCondition(() => !tab.find<HTMLButtonElement>('.github-CommitView-commit')!.disabled, 'commit enabled');
      fireEvent.click(tab.find('.github-CommitView-commit')!);

      await waitForCondition(
        async () => (await repository.getLastCommit()).getMessageSubject() === 'Make it so',
        'committed'
      );
    });

    it('can stage merge conflict files', async () => {
      let workdirPath = await cloneRepository('merge-conflict');
      let repository = await buildRepository(workdirPath);
      await assert.isRejected(repository.git.merge('origin/branch'));

      let confirm = spyOn(atom, 'confirm');
      let tab = renderTab(repository);

      await waitForCondition(() => tab.conflictRows().length === 5, 'five conflicts');
      assert.lengthOf(tab.stagedRows(), 0);

      let rowFor = (filePath: string) => tab.conflictRows()[tab.conflictPaths().indexOf(filePath)];
      let contentsWithMarkers = fs.readFileSync(path.join(workdirPath, 'modified-on-both-ours.txt'), 'utf8');
      assert.include(contentsWithMarkers, '>>>>>>>');
      assert.include(contentsWithMarkers, '<<<<<<<');

      // Cancel.
      confirm.andReturn(1 as never);
      fireEvent.dblClick(rowFor('modified-on-both-ours.txt'));
      await waitForCondition(() => confirm.callCount === 1, 'asked');
      await new Promise((resolve) => setTimeout(resolve, 100));
      assert.lengthOf(tab.conflictRows(), 5);
      assert.lengthOf(tab.stagedRows(), 0);

      // Stage.
      confirm.reset();
      confirm.andReturn(0 as never);
      fireEvent.dblClick(rowFor('modified-on-both-ours.txt'));
      await waitForCondition(() => tab.conflictRows().length === 4, 'four conflicts');
      assert.strictEqual(confirm.callCount, 1);
      assert.lengthOf(tab.stagedRows(), 1);

      // No markers, no question.
      confirm.reset();
      fs.writeFileSync(path.join(workdirPath, 'modified-on-both-theirs.txt'), 'text with no merge markers');
      fireEvent.dblClick(rowFor('modified-on-both-theirs.txt'));
      await waitForCondition(() => tab.conflictRows().length === 3, 'three conflicts');
      assert.lengthOf(tab.stagedRows(), 2);
      assert.isFalse(confirm.wasCalled);
    });

    it('avoids conflicts with pending file staging operations', async () => {
      let workdirPath = await cloneRepository('three-files');
      let repository = await buildRepository(workdirPath);
      fs.unlinkSync(path.join(workdirPath, 'a.txt'));
      fs.unlinkSync(path.join(workdirPath, 'b.txt'));
      let stageFiles = spyOn(repository, 'stageFiles').andCallThrough();

      let tab = renderTab(repository);
      await waitForCondition(() => tab.unstagedRows().length === 2, 'two unstaged');
      let staging = tab.find('.github-StagingView')!;
      staging.focus();

      // The second confirm is a no-op while the first is in flight.
      atom.commands.dispatch(staging, 'core:confirm');
      atom.commands.dispatch(staging, 'core:confirm');

      await waitForCondition(() => tab.unstagedRows().length === 1, 'one unstaged');
      assert.strictEqual(stageFiles.callCount, 1);

      atom.commands.dispatch(staging, 'core:confirm');
      await waitForCondition(() => tab.unstagedRows().length === 0, 'none unstaged');
    });

    it('updates file status and paths when changed', async () => {
      let workdirPath = await cloneRepository('three-files');
      let repository = await buildRepository(workdirPath);
      fs.writeFileSync(path.join(workdirPath, 'new-file.txt'), 'foo\nbar\nbaz\n');

      let tab = renderTab(repository);
      await waitForCondition(() => tab.unstagedPaths().includes('new-file.txt'), 'new file listed');
      assert.isTrue(tab.unstagedRows()[0].classList.contains('is-added'));

      let patchString = dedentJs`
        --- /dev/null
        +++ b/new-file.txt
        @@ -0,0 +1,1 @@
        +foo

      `;

      // Partially stage the new file. Unstaged changes are relative to the
      // index, which now has new-file.txt, so the working copy is "modified".
      await repository.git.applyPatch(patchString, { index: true });
      repository.refresh();

      await waitForCondition(() => tab.unstagedRows()[0]?.classList.contains('is-modified'), 'now modified');
      assert.strictEqual(tab.unstagedPaths()[0], 'new-file.txt');
    });

    describe('undoLastCommit()', () => {
      it('does nothing when there are no commits', async () => {
        let workdirPath = await initRepository();
        let repository = await buildRepository(workdirPath);
        let undo = spyOn(repository, 'undoLastCommit').andCallThrough();
        let tab = renderTab(repository);
        await waitForCondition(() => !tab.gitRoot().classList.contains('is-loading'), 'loaded');
        // No commits means no Undo button, and nothing to undo.
        assert.isNull(tab.find('.github-RecentCommit-undoButton'));
        assert.isFalse(undo.wasCalled);
      });

      it('restores to the state prior to committing', async () => {
        let workdirPath = await cloneRepository('three-files');
        let repository = await buildRepository(workdirPath);
        let undo = spyOn(repository, 'undoLastCommit').andCallThrough();
        fs.writeFileSync(path.join(workdirPath, 'new-file.txt'), 'foo\nbar\nbaz\n');
        let coAuthorName = 'Janelle Monae';
        let coAuthorEmail = 'janellemonae@github.com';

        await repository.stageFiles(['new-file.txt']);
        let commitSubject = 'Commit some stuff';
        let commitMessage = dedentJs`
          ${commitSubject}

          Co-authored-by: ${coAuthorName} <${coAuthorEmail}>
        `;
        await repository.commit(commitMessage);

        let tab = renderTab(repository);

        // The co-author trailer is stripped from the message.
        await waitForCondition(() => tab.recentMessages().length === 2, 'commits listed');
        assert.deepEqual(tab.recentMessages(), [commitSubject, 'Initial commit']);
        assert.isNull(tab.find('.solid-select-input'));

        let undoButtons = tab.container.querySelectorAll<HTMLElement>('.github-RecentCommit-undoButton');
        assert.lengthOf(undoButtons, 1);
        fireEvent.click(undoButtons[0]);

        await waitForCondition(() => undo.wasCalled, 'undo');
        await waitForCondition(() => tab.recentMessages().length === 1, 'commit gone');
        assert.deepEqual(tab.recentMessages(), ['Initial commit']);
        await waitForCondition(() => tab.stagedPaths().length === 1, 'staged again');
        assert.deepEqual(tab.stagedPaths(), ['new-file.txt']);
        assert.isTrue(tab.stagedRows()[0].classList.contains('is-added'));

        await waitForCondition(() => tab.commitEditor().getText() === commitSubject, 'message restored');
        // The co-author is selected again: a commit carries it.
        let commit = spyOn(repository, 'commit').andReturn(Promise.resolve() as never);
        dispatchOnWorkspace('commit');
        await waitForCondition(() => commit.wasCalled, 'commit');
        let coAuthors = (commit.mostRecentCall.args[1] as { coAuthors: Author[] }).coAuthors;
        assert.deepEqual(
          coAuthors.map((a) => [a.getEmail(), a.getFullName()]),
          [[coAuthorEmail, coAuthorName]]
        );
      });
    });
  });
});
