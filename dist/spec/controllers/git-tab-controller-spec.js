'use strict';

var atom$1 = require('atom');
var index = require('../../index5.js');
var fs = require('fs');
var index$2 = require('../../index4.js');
var path = require('path');
var index$1 = require('../../index3.js');
var lib_helpers = require('../../helpers.js');
var lib_controllers_gitTabController = require('../../lib/controllers/git-tab-controller.js');
var lib_focusableGroup = require('../../lib/focusable-group.js');
var lib_models_repositoryStates_state = require('../../composite-git-strategy.js');
var lib_items_changedFileItem = require('../../lib/items/changed-file-item.js');
var lib_items_gitTabItem = require('../../lib/items/git-tab-item.js');
var lib_items_gitTabItemContext = require('../../lib/items/git-tab-item-context.js');
var lib_items_gitTabItemView = require('../../lib/items/git-tab-item-view.js');
var lib_models_author = require('../../lib/models/author.js');
var lib_models_conflicts_resolutionProgress = require('../../lib/models/conflicts/resolution-progress.js');
var lib_models_repository = require('../../lib/models/repository.js');
var lib_models_trustedRepositoryStore = require('../../lib/models/trusted-repository-store.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../index.js');
require('constants');
require('stream');
require('util');
require('assert');
require('os');
require('events');
require('../../lib/atom-environment.js');
require('../../lib/hooks/use-mentionable-users.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../use-github-client.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../package-json.js');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/git-tab-view.js');
require('../../lib/controllers/commit-controller.js');
require('../../lib/hooks/use-is-active-pane-item.js');
require('../../lib/items/commit-preview-item.js');
require('../../lib/views/commit-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/tooltip.js');
require('../../lib/atom/ui/select.js');
require('../../lib/views/co-author-form.js');
require('../../lib/controllers/git-tab-header-controller.js');
require('../../lib/views/git-tab-header-view.js');
require('../../lib/controllers/recent-commits-controller.js');
require('../../lib/items/commit-detail-item.js');
require('../../lib/views/recent-commits-view.js');
require('../../moment.js');
require('../../lib/emoji.js');
require('../../lib/views/time-ago.js');
require('../../lib/views/git-identity-view.js');
require('../../lib/views/staging-view.js');
require('@electron/remote');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/containers/git-tab-container.js');
require('../../lib/action-pipeline.js');
require('../../lib/models/repository-states/absent.js');
require('../../lib/models/repository-states/absent-guess.js');
require('../../lib/models/repository-states/loading.js');
require('../../lib/models/repository-states/loading-guess.js');
require('../../lib/models/repository-states/cloning.js');
require('../../lib/models/repository-states/destroyed.js');
require('../../lib/models/repository-states/empty.js');
require('../../lib/models/repository-states/initializing.js');
require('../../lib/models/repository-states/present.js');
require('../../discard-history.js');
require('../../lib/models/discard-history-stores.js');
require('../../lib/models/workspace-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/models/file-system-change-observer.js');
require('../utils.js');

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
  let resolutionProgress;
  let refreshResolutionProgress;
  beforeEach(() => {
    jasmine.useRealClock();
    resolutionProgress = new lib_models_conflicts_resolutionProgress();
    refreshResolutionProgress = jasmine.createSpy('refreshResolutionProgress').andReturn(Promise.resolve());
    // Selecting a file in the staging view opens its diff; specs don't
    // register the package's openers.
    let sub = atom.workspace.addOpener(uri => lib_items_changedFileItem.matches(uri) ? {
      element: document.createElement('div'),
      getURI: () => uri,
      getTitle: () => 'diff'
    } : undefined);
    // eslint-disable-next-line jasmine/no-global-setup
    afterEach(() => sub.dispose());
  });
  /** Renders the whole Git tab for `repository`. */
  function renderTab(repository, overrides = {}) {
    let [props, setProps] = index$1.createStore({
      repository,
      repositoryState: undefined,
      loginModel: undefined,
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
      onDidChangeWorkDirs: () => new atom$1.Disposable(),
      ...overrides
    });
    let item = new lib_items_gitTabItem();
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_items_gitTabItemView, solid.mergeProps({
      item: item
    }, props)));
    return {
      ...result,
      item,
      props,
      setProps,
      ...tabHelpers(result.container)
    };
  }
  /**
   * Renders the controller alone, with data fetched the way its container
   * fetches it, then `overrides`.
   */
  async function renderController(repository, overrides = {}) {
    let data = repository.isPresent() ? await index$2.pProps({
      username: repository.getConfig('user.name').then(n => n || ''),
      email: repository.getConfig('user.email').then(n => n || ''),
      lastCommit: repository.getLastCommit(),
      recentCommits: repository.getRecentCommits({
        max: 10
      }),
      currentBranch: repository.getCurrentBranch(),
      unstagedChanges: repository.getUnstagedChanges(),
      stagedChanges: repository.getStagedChanges(),
      mergeConflicts: repository.getMergeConflicts()
    }) : {};
    let [props, setProps] = index$1.createStore({
      repository,
      repositoryState: undefined,
      loginModel: undefined,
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
      onDidChangeWorkDirs: () => new atom$1.Disposable(),
      username: 'Some User',
      email: 'some@user.com',
      lastCommit: undefined,
      recentCommits: [],
      isMerging: false,
      isRebasing: false,
      hasUndoHistory: false,
      currentBranch: undefined,
      unstagedChanges: [],
      stagedChanges: [],
      mergeConflicts: [],
      workingDirectoryPath: repository.getWorkingDirectoryPath(),
      mergeMessage: null,
      fetchInProgress: false,
      repositoryDrift: false,
      ...data,
      ...overrides
    });
    let item = new lib_items_gitTabItem();
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_items_gitTabItemContext.Provider, {
      value: item,
      get children() {
        return solid.createComponent(lib_focusableGroup.FocusableGroupContext.Provider, {
          get value() {
            return item.focusGroup;
          },
          get children() {
            return solid.createComponent(lib_controllers_gitTabController, props);
          }
        });
      }
    }));
    return {
      ...result,
      props,
      setProps,
      ...tabHelpers(result.container)
    };
  }
  function tabHelpers(container) {
    let find = selector => container.querySelector(selector);
    // A merge conflict row holds two `-item`s (its path and its resolution
    // progress); count it by its path item.
    let rowsIn = (list, item = '.github-FilePatchListView-item') => Array.from(container.querySelectorAll(`${list} ${item}`));
    let pathsIn = (list, item) => rowsIn(list, item).map(row => row.querySelector('.github-FilePatchListView-path').textContent.trim());
    return {
      find,
      gitRoot: () => find('.github-Git'),
      isEditingIdentity: () => !!find('.github-GitIdentity'),
      unstagedRows: () => rowsIn('.github-StagingView-unstaged'),
      stagedRows: () => rowsIn('.github-StagingView-staged'),
      conflictRows: () => rowsIn('.github-StagingView-merge', '.github-FilePatchListView-pathItem'),
      unstagedPaths: () => pathsIn('.github-StagingView-unstaged'),
      stagedPaths: () => pathsIn('.github-StagingView-staged'),
      conflictPaths: () => pathsIn('.github-StagingView-merge', '.github-FilePatchListView-pathItem'),
      identityBuffers: () => Array.from(container.querySelectorAll('.github-GitIdentity atom-text-editor')).map(el => el.getModel().getBuffer()),
      identityButton: text => Array.from(container.querySelectorAll('.github-GitIdentity-buttons button')).find(b => b.textContent.includes(text)),
      commitEditor: () => find('.github-CommitView-editor atom-text-editor').getModel(),
      recentMessages: () => Array.from(container.querySelectorAll('.github-RecentCommit-message')).map(el => el.textContent),
      toggleIdentity: () => index.fireEvent.click(find('.github-Project-avatarBtn'))
    };
  }
  let dispatchOnWorkspace = name => atom.commands.dispatch(atom.views.getView(atom.workspace), lib_packageConfig.commandName(name));
  it('displays a loading message in GitTabView while data is being fetched', async () => {
    let workdirPath = await spec_helpers.cloneRepository('three-files');
    fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
    fs.unlinkSync(path.join(workdirPath, 'b.txt'));
    let repository = new lib_models_repository(workdirPath);
    // eslint-disable-next-line jasmine/no-global-setup
    afterEach(() => repository.destroy());
    spec_helpers.assert.isTrue(repository.isLoading());
    let tab = renderTab(repository);
    spec_helpers.assert.isTrue(tab.gitRoot().classList.contains('is-loading'));
    spec_helpers.assert.isNotNull(tab.find('.github-StagingView'));
    spec_helpers.assert.isNotNull(tab.find('.github-CommitView'));
    await repository.getLoadPromise();
    await spec_helpers.waitForCondition(() => !tab.gitRoot().classList.contains('is-loading'), 'loaded');
    spec_helpers.assert.isNotNull(tab.find('.github-StagingView'));
    spec_helpers.assert.isNotNull(tab.find('.github-CommitView'));
  });
  it('displays an initialization prompt for an absent repository', () => {
    let tab = renderTab(lib_models_repository.absent());
    spec_helpers.assert.isNotNull(tab.find('.is-empty'));
    spec_helpers.assert.isNotNull(tab.find('.no-repository'));
  });
  it('fetches conflict marker counts for conflicting files', async () => {
    let workdirPath = await spec_helpers.cloneRepository('merge-conflict');
    let repository = await spec_helpers.buildRepository(workdirPath);
    await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
    resolutionProgress.reportMarkerCount(path.join(workdirPath, 'added-to-both.txt'), 5);
    renderTab(repository);
    await spec_helpers.waitForCondition(() => spec_helpers.calledWith(refreshResolutionProgress, path.join(workdirPath, 'modified-on-both-ours.txt')), 'ours counted');
    spec_helpers.assert.isTrue(spec_helpers.calledWith(refreshResolutionProgress, path.join(workdirPath, 'modified-on-both-theirs.txt')));
    spec_helpers.assert.isFalse(spec_helpers.calledWith(refreshResolutionProgress, path.join(workdirPath, 'added-to-both.txt')));
  });
  describe('identity editor', () => {
    it('is not shown while loading data', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let tab = await renderController(repository, {
        fetchInProgress: true,
        username: '',
        email: ''
      });
      spec_helpers.assert.isFalse(tab.isEditingIdentity());
    });
    it('is not shown when the repository is out of sync', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let tab = await renderController(repository, {
        fetchInProgress: false,
        username: '',
        email: '',
        repositoryDrift: true
      });
      spec_helpers.assert.isFalse(tab.isEditingIdentity());
    });
    it('is not shown for an absent repository', async () => {
      let tab = await renderController(lib_models_repository.absent(), {
        fetchInProgress: false,
        username: '',
        email: ''
      });
      spec_helpers.assert.isFalse(tab.isEditingIdentity());
    });
    it('is not shown for an empty repository', async () => {
      let nongit = lib_helpers.temp.mkdirSync();
      let repository = await spec_helpers.buildRepository(nongit);
      let tab = await renderController(repository, {
        fetchInProgress: false,
        username: '',
        email: ''
      });
      spec_helpers.assert.isFalse(tab.isEditingIdentity());
    });
    it('is shown by default when username or email are empty', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let tab = await renderController(repository, {
        username: '',
        email: 'not@empty.com'
      });
      spec_helpers.assert.isTrue(tab.isEditingIdentity());
    });
    it('is toggled on and off with toggleIdentityEditor', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let tab = await renderController(repository);
      spec_helpers.assert.isFalse(tab.isEditingIdentity());
      tab.toggleIdentity();
      spec_helpers.assert.isTrue(tab.isEditingIdentity());
      tab.toggleIdentity();
      spec_helpers.assert.isFalse(tab.isEditingIdentity());
    });
    it('is toggled off with closeIdentityEditor', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let tab = await renderController(repository);
      tab.toggleIdentity();
      spec_helpers.assert.isTrue(tab.isEditingIdentity());
      index.fireEvent.click(tab.identityButton('Cancel'));
      spec_helpers.assert.isFalse(tab.isEditingIdentity());
    });
    it('synchronizes buffer contents with fetched properties', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let tab = await renderController(repository, {
        username: 'initial',
        email: 'initial@email.com'
      });
      tab.toggleIdentity();
      let [usernameBuffer, emailBuffer] = tab.identityBuffers();
      spec_helpers.assert.strictEqual(usernameBuffer.getText(), 'initial');
      spec_helpers.assert.strictEqual(emailBuffer.getText(), 'initial@email.com');
      // While editing, the user's text wins over fetched changes...
      usernameBuffer.setText('initial+');
      emailBuffer.setText('initial+@email.com');
      tab.setProps({
        username: 'changed',
        email: 'changed@email.com'
      });
      spec_helpers.assert.strictEqual(usernameBuffer.getText(), 'initial+');
      spec_helpers.assert.strictEqual(emailBuffer.getText(), 'initial+@email.com');
      // ...and once it closes, fetched values replace it, in the same buffers.
      index.fireEvent.click(tab.identityButton('Cancel'));
      tab.toggleIdentity();
      let [usernameBuffer2, emailBuffer2] = tab.identityBuffers();
      spec_helpers.assert.strictEqual(usernameBuffer2, usernameBuffer);
      spec_helpers.assert.strictEqual(emailBuffer2, emailBuffer);
      spec_helpers.assert.strictEqual(usernameBuffer.getText(), 'changed');
      spec_helpers.assert.strictEqual(emailBuffer.getText(), 'changed@email.com');
    });
    it('sets repository-local identity', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let setConfig = spyOn(repository, 'setConfig').andReturn(Promise.resolve());
      let tab = await renderController(repository);
      tab.toggleIdentity();
      let [usernameBuffer, emailBuffer] = tab.identityBuffers();
      usernameBuffer.setText('changed');
      emailBuffer.setText('changed@email.com');
      index.fireEvent.click(tab.identityButton('Use for this repository'));
      await spec_helpers.waitForCondition(() => setConfig.callCount === 2, 'both set');
      spec_helpers.assert.isTrue(spec_helpers.calledWith(setConfig, 'user.name', 'changed', {}));
      spec_helpers.assert.isTrue(spec_helpers.calledWith(setConfig, 'user.email', 'changed@email.com', {}));
    });
    it('sets account-global identity', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let setConfig = spyOn(repository, 'setConfig').andReturn(Promise.resolve());
      let tab = await renderController(repository);
      tab.toggleIdentity();
      let [usernameBuffer, emailBuffer] = tab.identityBuffers();
      usernameBuffer.setText('changed');
      emailBuffer.setText('changed@email.com');
      index.fireEvent.click(tab.identityButton('Use for all repositories'));
      await spec_helpers.waitForCondition(() => setConfig.callCount === 2, 'both set');
      spec_helpers.assert.isTrue(spec_helpers.calledWith(setConfig, 'user.name', 'changed', {
        global: true
      }));
      spec_helpers.assert.isTrue(spec_helpers.calledWith(setConfig, 'user.email', 'changed@email.com', {
        global: true
      }));
    });
    it('unsets config values when empty', async () => {
      let repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('three-files'));
      let unsetConfig = spyOn(repository, 'unsetConfig').andReturn(Promise.resolve());
      let tab = await renderController(repository);
      tab.toggleIdentity();
      let [usernameBuffer, emailBuffer] = tab.identityBuffers();
      usernameBuffer.setText('');
      emailBuffer.setText('');
      index.fireEvent.click(tab.identityButton('Use for this repository'));
      await spec_helpers.waitForCondition(() => unsetConfig.callCount === 2, 'both unset');
      spec_helpers.assert.isTrue(spec_helpers.calledWith(unsetConfig, 'user.name'));
      spec_helpers.assert.isTrue(spec_helpers.calledWith(unsetConfig, 'user.email'));
    });
  });
  // pulsar-edit/github#28
  describe('trusting an unsafe repository', () => {
    let trustButton = container => container.querySelector('.unsafe-repository button');
    it('adds it to safe.directory and loads it once confirmed', async () => {
      let workdirPath = await spec_helpers.cloneRepository();
      await spec_helpers.asUnsafeRepository(async globalConfigPath => {
        let repository = await spec_helpers.buildRepository(workdirPath);
        spec_helpers.assert.isTrue(repository.isUnsafe(), 'isUnsafe()');
        let confirm = spyOn(atom, 'confirm').andReturn(0);
        let tab = renderTab(repository);
        await spec_helpers.waitForCondition(() => !!trustButton(tab.container), 'trust button');
        index.fireEvent.click(trustButton(tab.container));
        spec_helpers.assert.strictEqual(confirm.callCount, 1);
        let {
          detailedMessage
        } = confirm.mostRecentCall.args[0];
        spec_helpers.assert.include(detailedMessage, `git config --global --add safe.directory ${workdirPath}`);
        await spec_helpers.waitForCondition(() => repository.isPresent(), 'repository loads');
        await spec_helpers.waitForCondition(() => !trustButton(tab.container), 'trust button gone');
        spec_helpers.assert.include(fs.readFileSync(globalConfigPath, 'utf8'), `directory = ${workdirPath}`);
      });
    });
    it('does nothing when cancelled', async () => {
      let workdirPath = await spec_helpers.cloneRepository();
      await spec_helpers.asUnsafeRepository(async globalConfigPath => {
        let repository = await spec_helpers.buildRepository(workdirPath);
        spyOn(atom, 'confirm').andReturn(1);
        let trust = spyOn(repository, 'trustRepository').andCallThrough();
        let tab = renderTab(repository);
        await spec_helpers.waitForCondition(() => !!trustButton(tab.container), 'trust button');
        index.fireEvent.click(trustButton(tab.container));
        spec_helpers.assert.isFalse(trust.wasCalled);
        spec_helpers.assert.isTrue(repository.isUnsafe(), 'still unsafe');
        spec_helpers.assert.strictEqual(fs.readFileSync(globalConfigPath, 'utf8'), '');
      });
    });
  });
  describe('trusting a repository whose config can make Git run programs', () => {
    let trustButton = container => container.querySelector('.unsafe-repository button');
    it('lists the settings, records the trust and loads it once confirmed', async () => {
      let workdirPath = await spec_helpers.cloneRepository();
      let hook = await spec_helpers.plantFsmonitorHook(workdirPath);
      let trustStore = new lib_models_trustedRepositoryStore(lib_helpers.temp.mkdirSync('github-config-'));
      let repository = await spec_helpers.buildRepository(workdirPath, {
        trustStore
      });
      spec_helpers.assert.isTrue(repository.isUnsafe(), 'isUnsafe()');
      let confirm = spyOn(atom, 'confirm').andReturn(0);
      let tab = renderTab(repository);
      await spec_helpers.waitForCondition(() => !!trustButton(tab.container), 'trust button');
      spec_helpers.assert.include(tab.container.textContent ?? '', 'has settings that make Git run programs');
      index.fireEvent.click(trustButton(tab.container));
      spec_helpers.assert.strictEqual(confirm.callCount, 1);
      let {
        detailedMessage
      } = confirm.mostRecentCall.args[0];
      spec_helpers.assert.include(detailedMessage, `core.fsmonitor = ${hook.hookPath}`);
      await spec_helpers.waitForCondition(() => repository.isPresent(), 'repository loads');
      await spec_helpers.waitForCondition(() => !trustButton(tab.container), 'trust button gone');
      spec_helpers.assert.lengthOf(await trustStore.list(), 1);
    });
    it('does nothing when cancelled', async () => {
      let workdirPath = await spec_helpers.cloneRepository();
      let hook = await spec_helpers.plantFsmonitorHook(workdirPath);
      let trustStore = new lib_models_trustedRepositoryStore(lib_helpers.temp.mkdirSync('github-config-'));
      let repository = await spec_helpers.buildRepository(workdirPath, {
        trustStore
      });
      spyOn(atom, 'confirm').andReturn(1);
      let trust = spyOn(repository, 'trustRepository').andCallThrough();
      let tab = renderTab(repository);
      await spec_helpers.waitForCondition(() => !!trustButton(tab.container), 'trust button');
      index.fireEvent.click(trustButton(tab.container));
      spec_helpers.assert.isFalse(trust.wasCalled);
      spec_helpers.assert.isTrue(repository.isUnsafe(), 'still unsafe');
      spec_helpers.assert.deepEqual(await trustStore.list(), []);
      spec_helpers.assert.isFalse(hook.hasRun(), 'the hook ran');
    });
  });
  describe('abortMerge()', () => {
    it('resets merge related state', async () => {
      let workdirPath = await spec_helpers.cloneRepository('merge-conflict');
      let repository = await spec_helpers.buildRepository(workdirPath);
      await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
      let confirm = spyOn(atom, 'confirm').andReturn(0);
      let tab = renderTab(repository);
      let abortButton = () => Array.from(tab.container.querySelectorAll('button')).find(b => /Abort Merge/.test(b.textContent ?? ''));
      await spec_helpers.waitForCondition(() => !!abortButton(), 'merging');
      spec_helpers.assert.notStrictEqual(tab.conflictRows().length, 0);
      // (The original also checked the view's `mergeMessage` prop, which
      // nothing renders. The commit box picks up the merge message only on
      // load or a file-system event, and specs don't watch the file system.)
      index.fireEvent.click(abortButton());
      await spec_helpers.waitForCondition(() => tab.conflictRows().length === 0, 'conflicts gone');
      spec_helpers.assert.isTrue(confirm.wasCalled);
      await spec_helpers.waitForCondition(() => !abortButton(), 'not merging');
    });
  });
  describe('prepareToCommit', () => {
    async function commitWith(ensureGitTab) {
      let workdirPath = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepository(workdirPath);
      fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
      await repository.stageFiles(['a.txt']);
      let commit = spyOn(repository, 'commit').andReturn(Promise.resolve());
      let tab = renderTab(repository, {
        ensureGitTab
      });
      await spec_helpers.waitForCondition(() => tab.stagedRows().length === 1, 'staged');
      tab.commitEditor().setText('a message');
      dispatchOnWorkspace('commit');
      // Give the commit a chance to happen.
      await new Promise(resolve => setTimeout(resolve, 100));
      return commit;
    }
    it('shows the git panel and does not commit if it was hidden', async () => {
      let ensureGitTab = jasmine.createSpy('ensureGitTab').andReturn(Promise.resolve(true));
      let commit = await commitWith(ensureGitTab);
      spec_helpers.assert.isTrue(ensureGitTab.wasCalled);
      spec_helpers.assert.isFalse(commit.wasCalled);
    });
    it('commits if the git panel was already visible', async () => {
      let ensureGitTab = jasmine.createSpy('ensureGitTab').andReturn(Promise.resolve(false));
      let commit = await commitWith(ensureGitTab);
      spec_helpers.assert.isTrue(ensureGitTab.wasCalled);
      spec_helpers.assert.isTrue(commit.wasCalled);
    });
  });
  describe('commit(message)', () => {
    it('shows an error notification when committing throws an error', async () => {
      let workdirPath = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepositoryWithPipeline(workdirPath, {
        confirm: atom.confirm.bind(atom),
        notifications: atom.notifications,
        workspace: atom.workspace
      });
      spyOn(repository.git, 'commit').andCallFake(async () => {
        await Promise.resolve();
        throw new lib_models_repositoryStates_state.GitError('message', {
          stdErr: 'message',
          code: 1
        });
      });
      fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
      await repository.stageFiles(['a.txt']);
      let tab = renderTab(repository);
      await spec_helpers.waitForCondition(() => tab.stagedRows().length === 1, 'staged');
      atom.notifications.clear();
      tab.commitEditor().setText('a message');
      dispatchOnWorkspace('commit');
      await spec_helpers.waitForCondition(() => atom.notifications.getNotifications().length > 0, 'notification');
      spec_helpers.assert.lengthOf(atom.notifications.getNotifications(), 1);
    });
  });
  describe('co-authors', () => {
    let repository;
    let workdirPath;
    let tab;
    function type(text) {
      let input = tab.find('.solid-select-input');
      input.value = text;
      input.dispatchEvent(new InputEvent('input', {
        bubbles: true
      }));
    }
    function options() {
      return Array.from(tab.container.querySelectorAll('.solid-select-option'));
    }
    function showCoAuthorInput() {
      if (!tab.find('.solid-select-input')) {
        index.fireEvent.click(tab.find('.github-CommitView-coAuthorToggle'));
      }
    }
    /** Adds a brand-new co-author through the "Add new author" form. */
    function addNewCoAuthor(name, email) {
      showCoAuthorInput();
      type(name);
      options()[options().length - 1].click();
      let emailInput = tab.find('.github-CoAuthorForm-email');
      emailInput.value = email;
      index.fireEvent.input(emailInput);
      index.fireEvent.click(tab.find('.github-CoAuthorForm .btn-primary'));
    }
    function lastCommitArgs(commit) {
      return commit.mostRecentCall.args;
    }
    beforeEach(async () => {
      workdirPath = await spec_helpers.cloneRepository('three-files');
      repository = await spec_helpers.buildRepository(workdirPath);
    });
    describe('when a new author is added', () => {
      it('is selected and becomes a mentionable user', async () => {
        tab = renderTab(repository);
        await spec_helpers.waitForCondition(() => tab.recentMessages().length > 0, 'loaded');
        addNewCoAuthor('Mr. Hubot', 'hubot@github.com');
        // Selected: an amend carries it.
        let commit = spyOn(repository, 'commit').andCallThrough();
        dispatchOnWorkspace('amend-last-commit');
        await spec_helpers.waitForCondition(() => commit.wasCalled, 'amend');
        let coAuthors = lastCommitArgs(commit)[1].coAuthors;
        spec_helpers.assert.deepEqual(coAuthors.map(a => a.getEmail()), ['hubot@github.com']);
      });
    });
    describe('amend', () => {
      let commitMessage = 'most recent commit woohoo';
      let commit;
      function lastCommitMessage() {
        return tab.recentMessages()[0];
      }
      beforeEach(async () => {
        tab = renderTab(repository);
        fs.writeFileSync(path.join(workdirPath, 'foo.txt'), 'oh\nem\ngee\n');
        await repository.stageFiles(['foo.txt']);
        await repository.commit(commitMessage);
        await spec_helpers.waitForCondition(() => lastCommitMessage() === commitMessage, 'commit shown');
        commit = spyOn(repository, 'commit').andCallThrough();
      });
      describe('when there are staged changes only', () => {
        it("uses the last commit's message since there is no new message", async () => {
          fs.writeFileSync(path.join(workdirPath, 'new-file.txt'), 'oh\nem\ngee\n');
          await repository.stageFiles(['new-file.txt']);
          await spec_helpers.waitForCondition(() => tab.stagedRows().length === 1, 'staged');
          spec_helpers.assert.strictEqual(tab.commitEditor().getText(), '');
          dispatchOnWorkspace('amend-last-commit');
          await spec_helpers.waitForCondition(() => commit.wasCalled, 'amend');
          spec_helpers.assert.deepEqual(lastCommitArgs(commit)[1], {
            amend: true,
            coAuthors: [],
            verbatim: true
          });
          // Amending commits the staged changes...
          await spec_helpers.waitForCondition(() => tab.stagedRows().length === 0, 'nothing staged');
          // ...with the previous commit's message.
          spec_helpers.assert.strictEqual(lastCommitMessage(), commitMessage);
        });
      });
      describe('when there is a new commit message provided (and no staged changes)', () => {
        it("discards the last commit's message and uses the new one", async () => {
          let newMessage = 'such new very message';
          tab.commitEditor().setText(newMessage);
          spec_helpers.assert.lengthOf(tab.stagedRows(), 0);
          dispatchOnWorkspace('amend-last-commit');
          await spec_helpers.waitForCondition(() => commit.wasCalled, 'amend');
          spec_helpers.assert.deepEqual(lastCommitArgs(commit)[1], {
            amend: true,
            coAuthors: [],
            verbatim: true
          });
          await spec_helpers.waitForCondition(() => lastCommitMessage() === newMessage, 'new message used');
        });
      });
      describe('when co-authors are changed', () => {
        it('amends the last commit re-using the commit message and adding the co-author', async () => {
          addNewCoAuthor('foo bar', 'foo@bar.com');
          dispatchOnWorkspace('amend-last-commit');
          await spec_helpers.waitForCondition(() => commit.wasCalled, 'amend');
          let options = lastCommitArgs(commit)[1];
          spec_helpers.assert.isTrue(options.amend);
          spec_helpers.assert.deepEqual(options.coAuthors.map(a => a.getEmail()), ['foo@bar.com']);
          await spec_helpers.waitForCondition(async () => (await repository.getLastCommit()).getCoAuthors().length === 1, 'amended');
          let last = await repository.getLastCommit();
          spec_helpers.assert.deepEqual(last.getCoAuthors().map(a => a.getEmail()), ['foo@bar.com']);
          spec_helpers.assert.strictEqual(last.getMessageSubject(), commitMessage);
        });
        it('uses a new commit message if provided', async () => {
          addNewCoAuthor('foo bar', 'foo@bar.com');
          let newMessage = 'Star Wars: A New Message';
          tab.commitEditor().setText(newMessage);
          dispatchOnWorkspace('amend-last-commit');
          await spec_helpers.waitForCondition(() => commit.wasCalled, 'amend');
          spec_helpers.assert.deepEqual(lastCommitArgs(commit)[1].coAuthors.map(a => a.getEmail()), ['foo@bar.com']);
          await spec_helpers.waitForCondition(() => lastCommitMessage() === newMessage, 'new message used');
          let last = await repository.getLastCommit();
          spec_helpers.assert.deepEqual(last.getCoAuthors().map(a => a.getEmail()), ['foo@bar.com']);
        });
        it('successfully removes a co-author', async () => {
          let message = 'We did this together!';
          let author = new lib_models_author.default('mona@lisa.com', 'Mona Lisa');
          let commitMessageWithCoAuthors = spec_helpers.dedentJs`
            ${message}

            Co-authored-by: ${author.getFullName()} <${author.getEmail()}>
          `;
          await repository.git.exec(['commit', '--amend', '-m', commitMessageWithCoAuthors]);
          repository.refresh();
          await spec_helpers.waitForCondition(() => lastCommitMessage() === message, 'amended commit shown');
          spec_helpers.assert.deepEqual((await repository.getLastCommit()).getCoAuthors().map(a => a.getEmail()), ['mona@lisa.com']);
          // No co-authors are selected, so amending drops Mona.
          spec_helpers.assert.strictEqual(tab.commitEditor().getText(), '');
          dispatchOnWorkspace('amend-last-commit');
          await spec_helpers.waitForCondition(() => commit.wasCalled, 'amend');
          spec_helpers.assert.deepEqual(lastCommitArgs(commit)[1], {
            amend: true,
            coAuthors: [],
            verbatim: true
          });
          await spec_helpers.waitForCondition(async () => (await repository.getLastCommit()).getCoAuthors().length === 0, 'amended');
          let last = await repository.getLastCommit();
          spec_helpers.assert.strictEqual(last.getMessageSubject(), message);
        });
      });
    });
  });
  describe('integration tests', () => {
    // Each runs several real git operations.
    spec_helpers.useSpecTimeout(20000);
    it('can stage and unstage files and commit', async () => {
      let workdirPath = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepository(workdirPath);
      fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'a change\n');
      fs.unlinkSync(path.join(workdirPath, 'b.txt'));
      let tab = renderTab(repository, {
        ensureGitTab: async () => false
      });
      await spec_helpers.waitForCondition(() => tab.unstagedRows().length === 2, 'two unstaged');
      spec_helpers.assert.lengthOf(tab.stagedRows(), 0);
      index.fireEvent.dblClick(tab.unstagedRows()[0]);
      await spec_helpers.waitForCondition(() => tab.stagedRows().length === 1 && tab.unstagedRows().length === 1, '1/1');
      index.fireEvent.dblClick(tab.unstagedRows()[0]);
      await spec_helpers.waitForCondition(() => tab.stagedRows().length === 2 && tab.unstagedRows().length === 0, '0/2');
      index.fireEvent.dblClick(tab.stagedRows()[1]);
      await spec_helpers.waitForCondition(() => tab.stagedRows().length === 1 && tab.unstagedRows().length === 1, '1/1 again');
      tab.commitEditor().setText('Make it so');
      await spec_helpers.waitForCondition(() => !tab.find('.github-CommitView-commit').disabled, 'commit enabled');
      index.fireEvent.click(tab.find('.github-CommitView-commit'));
      await spec_helpers.waitForCondition(async () => (await repository.getLastCommit()).getMessageSubject() === 'Make it so', 'committed');
    });
    it('can stage merge conflict files', async () => {
      let workdirPath = await spec_helpers.cloneRepository('merge-conflict');
      let repository = await spec_helpers.buildRepository(workdirPath);
      await spec_helpers.assert.isRejected(repository.git.merge('origin/branch'));
      let confirm = spyOn(atom, 'confirm');
      let tab = renderTab(repository);
      await spec_helpers.waitForCondition(() => tab.conflictRows().length === 5, 'five conflicts');
      spec_helpers.assert.lengthOf(tab.stagedRows(), 0);
      let rowFor = filePath => tab.conflictRows()[tab.conflictPaths().indexOf(filePath)];
      let contentsWithMarkers = fs.readFileSync(path.join(workdirPath, 'modified-on-both-ours.txt'), 'utf8');
      spec_helpers.assert.include(contentsWithMarkers, '>>>>>>>');
      spec_helpers.assert.include(contentsWithMarkers, '<<<<<<<');
      // Cancel.
      confirm.andReturn(1);
      index.fireEvent.dblClick(rowFor('modified-on-both-ours.txt'));
      await spec_helpers.waitForCondition(() => confirm.callCount === 1, 'asked');
      await new Promise(resolve => setTimeout(resolve, 100));
      spec_helpers.assert.lengthOf(tab.conflictRows(), 5);
      spec_helpers.assert.lengthOf(tab.stagedRows(), 0);
      // Stage.
      confirm.reset();
      confirm.andReturn(0);
      index.fireEvent.dblClick(rowFor('modified-on-both-ours.txt'));
      await spec_helpers.waitForCondition(() => tab.conflictRows().length === 4, 'four conflicts');
      spec_helpers.assert.strictEqual(confirm.callCount, 1);
      spec_helpers.assert.lengthOf(tab.stagedRows(), 1);
      // No markers, no question.
      confirm.reset();
      fs.writeFileSync(path.join(workdirPath, 'modified-on-both-theirs.txt'), 'text with no merge markers');
      index.fireEvent.dblClick(rowFor('modified-on-both-theirs.txt'));
      await spec_helpers.waitForCondition(() => tab.conflictRows().length === 3, 'three conflicts');
      spec_helpers.assert.lengthOf(tab.stagedRows(), 2);
      spec_helpers.assert.isFalse(confirm.wasCalled);
    });
    it('avoids conflicts with pending file staging operations', async () => {
      let workdirPath = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepository(workdirPath);
      fs.unlinkSync(path.join(workdirPath, 'a.txt'));
      fs.unlinkSync(path.join(workdirPath, 'b.txt'));
      let stageFiles = spyOn(repository, 'stageFiles').andCallThrough();
      let tab = renderTab(repository);
      await spec_helpers.waitForCondition(() => tab.unstagedRows().length === 2, 'two unstaged');
      let staging = tab.find('.github-StagingView');
      staging.focus();
      // The second confirm is a no-op while the first is in flight.
      atom.commands.dispatch(staging, 'core:confirm');
      atom.commands.dispatch(staging, 'core:confirm');
      await spec_helpers.waitForCondition(() => tab.unstagedRows().length === 1, 'one unstaged');
      spec_helpers.assert.strictEqual(stageFiles.callCount, 1);
      atom.commands.dispatch(staging, 'core:confirm');
      await spec_helpers.waitForCondition(() => tab.unstagedRows().length === 0, 'none unstaged');
    });
    it('updates file status and paths when changed', async () => {
      let workdirPath = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepository(workdirPath);
      fs.writeFileSync(path.join(workdirPath, 'new-file.txt'), 'foo\nbar\nbaz\n');
      let tab = renderTab(repository);
      await spec_helpers.waitForCondition(() => tab.unstagedPaths().includes('new-file.txt'), 'new file listed');
      spec_helpers.assert.isTrue(tab.unstagedRows()[0].classList.contains('is-added'));
      let patchString = spec_helpers.dedentJs`
        --- /dev/null
        +++ b/new-file.txt
        @@ -0,0 +1,1 @@
        +foo

      `;
      // Partially stage the new file. Unstaged changes are relative to the
      // index, which now has new-file.txt, so the working copy is "modified".
      await repository.git.applyPatch(patchString, {
        index: true
      });
      repository.refresh();
      await spec_helpers.waitForCondition(() => tab.unstagedRows()[0]?.classList.contains('is-modified'), 'now modified');
      spec_helpers.assert.strictEqual(tab.unstagedPaths()[0], 'new-file.txt');
    });
    describe('undoLastCommit()', () => {
      it('does nothing when there are no commits', async () => {
        let workdirPath = await spec_helpers.initRepository();
        let repository = await spec_helpers.buildRepository(workdirPath);
        let undo = spyOn(repository, 'undoLastCommit').andCallThrough();
        let tab = renderTab(repository);
        await spec_helpers.waitForCondition(() => !tab.gitRoot().classList.contains('is-loading'), 'loaded');
        // No commits means no Undo button, and nothing to undo.
        spec_helpers.assert.isNull(tab.find('.github-RecentCommit-undoButton'));
        spec_helpers.assert.isFalse(undo.wasCalled);
      });
      it('restores to the state prior to committing', async () => {
        let workdirPath = await spec_helpers.cloneRepository('three-files');
        let repository = await spec_helpers.buildRepository(workdirPath);
        let undo = spyOn(repository, 'undoLastCommit').andCallThrough();
        fs.writeFileSync(path.join(workdirPath, 'new-file.txt'), 'foo\nbar\nbaz\n');
        let coAuthorName = 'Janelle Monae';
        let coAuthorEmail = 'janellemonae@github.com';
        await repository.stageFiles(['new-file.txt']);
        let commitSubject = 'Commit some stuff';
        let commitMessage = spec_helpers.dedentJs`
          ${commitSubject}

          Co-authored-by: ${coAuthorName} <${coAuthorEmail}>
        `;
        await repository.commit(commitMessage);
        let tab = renderTab(repository);
        // The co-author trailer is stripped from the message.
        await spec_helpers.waitForCondition(() => tab.recentMessages().length === 2, 'commits listed');
        spec_helpers.assert.deepEqual(tab.recentMessages(), [commitSubject, 'Initial commit']);
        spec_helpers.assert.isNull(tab.find('.solid-select-input'));
        let undoButtons = tab.container.querySelectorAll('.github-RecentCommit-undoButton');
        spec_helpers.assert.lengthOf(undoButtons, 1);
        index.fireEvent.click(undoButtons[0]);
        await spec_helpers.waitForCondition(() => undo.wasCalled, 'undo');
        await spec_helpers.waitForCondition(() => tab.recentMessages().length === 1, 'commit gone');
        spec_helpers.assert.deepEqual(tab.recentMessages(), ['Initial commit']);
        await spec_helpers.waitForCondition(() => tab.stagedPaths().length === 1, 'staged again');
        spec_helpers.assert.deepEqual(tab.stagedPaths(), ['new-file.txt']);
        spec_helpers.assert.isTrue(tab.stagedRows()[0].classList.contains('is-added'));
        await spec_helpers.waitForCondition(() => tab.commitEditor().getText() === commitSubject, 'message restored');
        // The co-author is selected again: a commit carries it.
        let commit = spyOn(repository, 'commit').andReturn(Promise.resolve());
        dispatchOnWorkspace('commit');
        await spec_helpers.waitForCondition(() => commit.wasCalled, 'commit');
        let coAuthors = commit.mostRecentCall.args[1].coAuthors;
        spec_helpers.assert.deepEqual(coAuthors.map(a => [a.getEmail(), a.getFullName()]), [[coAuthorEmail, coAuthorName]]);
      });
    });
  });
});
