'use strict';

var atom$1 = require('atom');
var index = require('../../index.js');
var path = require('path');
var index$1 = require('../../index3.js');
var lib_controllers_commitController = require('../../lib/controllers/commit-controller.js');
var lib_items_commitPreviewItem = require('../../lib/items/commit-preview-item.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_commit = require('../../lib/models/commit.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('../../lib/atom-environment.js');
require('../../lib/hooks/use-is-active-pane-item.js');
require('../../console.js');
require('../../lib/views/commit-view.js');
require('../../web.js');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
require('../../helpers.js');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/tooltip.js');
require('../../lib/atom/ui/select.js');
require('../../lib/focusable-group.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/co-author-form.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/solid-setup.js');
require('@electron/remote');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/branch-set.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/remote-set.js');
require('../../lib/models/remote.js');
require('../../lib/models/endpoint.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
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
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../utils.js');
require('../../index5.js');

// Port changes: the original called the controller's methods through Enzyme
// (`wrapper.instance().commit(...)`, the view's props). These drive it the way
// a user would: text goes into the CommitView's editor, and commits and the
// expanded-editor toggle are dispatched as commands on the view. Dropped: two
// metrics-event cases (telemetry removed) and two focus-delegation cases (the
// view registers focus stops itself; see the CommitView spec).
describe('CommitController', () => {
  let lastCommit;
  beforeEach(() => {
    jasmine.useRealClock();
    lastCommit = new lib_models_commit.default({
      sha: 'a1e23fd45',
      messageSubject: 'last commit message'
    });
    // Stand-in for the package's opener, so the preview cases have items.
    let sub = atom.workspace.addOpener(uri => uri.includes('://commit-preview') ? new lib_items_commitPreviewItem(uri) : undefined);
    // eslint-disable-next-line jasmine/no-global-setup
    afterEach(() => sub.dispose());
  });
  function build(overrides) {
    let [props, setProps] = index$1.createStore({
      isMerging: false,
      mergeConflictsExist: false,
      stagedChangesExist: false,
      lastCommit,
      currentBranch: lib_models_branch.NULL_BRANCH,
      mentionableUsers: [],
      selectedCoAuthors: [],
      updateSelectedCoAuthors: () => {},
      prepareToCommit: async () => true,
      commit: () => {},
      abortMerge: () => {},
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_controllers_commitController.default, props));
    let root = () => result.container.querySelector('.github-CommitView');
    let messageEditor = () => root().querySelector('.github-CommitView-editor atom-text-editor').getModel();
    let messageText = () => messageEditor().getText();
    // CommitView registers its commands on the workspace, except for `dive`,
    // which belongs to the preview button.
    let dispatch = name => atom.commands.dispatch(name === 'dive' ? root().querySelector('.github-CommitView-commitPreview') : atom.views.getView(atom.workspace), lib_packageConfig.commandName(name));
    let toggleExpanded = () => dispatch('toggle-expanded-commit-message-editor');
    let isDeactivated = () => !!root().querySelector('.is-expanded');
    return {
      ...result,
      props,
      setProps,
      root,
      messageEditor,
      messageText,
      dispatch,
      toggleExpanded,
      isDeactivated
    };
  }
  function activeEditorPath() {
    return atom.workspace.getActiveTextEditor()?.getPath();
  }
  function commitMessagePath(repository) {
    return path.join(repository.getGitDirectoryPath(), 'ATOM_COMMIT_EDITMSG');
  }
  function commitMessageEditors(repository) {
    return atom.workspace.getTextEditors().filter(e => e.getPath() === commitMessagePath(repository));
  }
  it('correctly updates state when switching repos', async () => {
    let workdirPath1 = await spec_helpers.cloneRepository('three-files');
    let repository1 = await spec_helpers.buildRepository(workdirPath1);
    let workdirPath2 = await spec_helpers.cloneRepository('three-files');
    let repository2 = await spec_helpers.buildRepository(workdirPath2);
    // Set a commit template for repository2.
    let templatePath = path.join(workdirPath2, 'a.txt');
    let templateText = index.fs.readFileSync(templatePath, 'utf8');
    await repository2.setConfig('commit.template', templatePath);
    await spec_helpers.waitForCondition(() => repository2.getCommitMessage() === templateText, 'template loads');
    let {
      setProps,
      messageEditor,
      messageText
    } = build({
      repository: repository1
    });
    spec_helpers.assert.strictEqual(messageText(), '');
    messageEditor().setText('message 1');
    spec_helpers.assert.strictEqual(repository1.getCommitMessage(), 'message 1');
    setProps({
      repository: repository2
    });
    await spec_helpers.waitForCondition(() => messageText() === templateText, 'template shown');
    messageEditor().setText('message 2');
    setProps({
      repository: repository1
    });
    spec_helpers.assert.strictEqual(messageText(), 'message 1');
    setProps({
      repository: repository2
    });
    spec_helpers.assert.strictEqual(messageText(), 'message 2');
  });
  describe('the passed commit message', () => {
    let repository;
    beforeEach(async () => {
      let workdirPath = await spec_helpers.cloneRepository('three-files');
      repository = await spec_helpers.buildRepository(workdirPath);
    });
    it('is set to the getCommitMessage() in the default case', () => {
      repository.setCommitMessage('some message');
      let {
        messageText
      } = build({
        repository
      });
      spec_helpers.assert.strictEqual(messageText(), 'some message');
    });
    it('does not cause the repository to update when commit message changes', () => {
      repository.setCommitMessage('some message');
      let {
        messageEditor
      } = build({
        repository
      });
      let didUpdate = jasmine.createSpy('didUpdate');
      let sub = repository.onDidUpdate(didUpdate);
      messageEditor().setText('new message');
      spec_helpers.assert.strictEqual(repository.getCommitMessage(), 'new message');
      spec_helpers.assert.isFalse(didUpdate.wasCalled);
      sub.dispose();
    });
  });
  describe('committing', () => {
    let workdirPath;
    let repository;
    let commit;
    let confirm;
    beforeEach(async () => {
      workdirPath = await spec_helpers.cloneRepository('three-files');
      confirm = jasmine.createSpy('confirm');
      repository = await spec_helpers.buildRepositoryWithPipeline(workdirPath, {
        confirm: confirm,
        notifications: atom.notifications,
        workspace: atom.workspace
      });
      commit = jasmine.createSpy('commit').andCallFake((...args) => repository.commit(...args));
    });
    /** Renders with `message` in the commit box and commits from there. */
    async function commitFromBox(message, overrides = {}) {
      let h = build({
        repository,
        commit,
        stagedChangesExist: true,
        ...overrides
      });
      h.messageEditor().setText(message);
      h.dispatch('commit');
      await spec_helpers.waitForCondition(() => commit.wasCalled, 'commit called');
      return h;
    }
    it('clears the commit messages', async () => {
      await index.fs.writeFile(path.join(workdirPath, 'a.txt'), 'some changes', {
        encoding: 'utf8'
      });
      await repository.stageFiles(['a.txt']);
      await commitFromBox('another message');
      await spec_helpers.waitForCondition(() => repository.getCommitMessage() === '', 'message cleared');
      spec_helpers.assert.strictEqual((await repository.getLastCommit()).getMessageSubject(), 'another message');
    });
    it('sets the verbatim flag when committing from the mini editor', async () => {
      await index.fs.writeFile(path.join(workdirPath, 'a.txt'), 'some changes', {
        encoding: 'utf8'
      });
      await repository.stageFiles(['a.txt']);
      await commitFromBox('message\n\n#123 do some things');
      spec_helpers.assert.isTrue(spec_helpers.calledWith(commit, 'message\n\n#123 do some things', {
        amend: false,
        coAuthors: [],
        verbatim: true
      }));
    });
    it('issues a notification on failure', async () => {
      let addError = spyOn(atom.notifications, 'addError').andCallThrough();
      // Nothing is staged, so the commit fails.
      let {
        messageEditor,
        dispatch
      } = build({
        repository,
        commit,
        stagedChangesExist: true
      });
      messageEditor().setText('some message');
      dispatch('commit');
      await spec_helpers.waitForCondition(() => addError.wasCalled, 'error notification');
      spec_helpers.assert.strictEqual(repository.getCommitMessage(), 'some message');
    });
    it('restores template after committing', async () => {
      let templatePath = path.join(workdirPath, 'a.txt');
      let templateText = index.fs.readFileSync(templatePath, 'utf8');
      await repository.setConfig('commit.template', templatePath);
      await spec_helpers.waitForCondition(() => repository.getCommitMessage() === templateText, 'template loads');
      await index.fs.writeFile(path.join(workdirPath, 'new-file.txt'), 'some changes', {
        encoding: 'utf8'
      });
      await repository.stageFiles(['new-file.txt']);
      await commitFromBox('some new text...');
      await spec_helpers.waitForCondition(() => repository.getCommitMessage() === templateText, 'template restored');
    });
    describe('message formatting', () => {
      let longMessage = ['Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor', '', 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'].join('\n');
      beforeEach(() => {
        commit = jasmine.createSpy('commit').andReturn(Promise.resolve());
      });
      describe('with automatic wrapping disabled', () => {
        beforeEach(() => atom.config.set(lib_packageConfig.configKey('automaticCommitMessageWrapping'), false));
        it('passes commit messages through unchanged', async () => {
          await commitFromBox(longMessage);
          spec_helpers.assert.strictEqual(commit.argsForCall[0][0], longMessage);
        });
      });
      describe('with automatic wrapping enabled', () => {
        beforeEach(() => atom.config.set(lib_packageConfig.configKey('automaticCommitMessageWrapping'), true));
        it('wraps lines within the commit body at 72 characters', async () => {
          await commitFromBox(longMessage);
          spec_helpers.assert.strictEqual(commit.argsForCall[0][0], ['Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor', '', 'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ', 'ut aliquip ex ea commodo consequat.'].join('\n'));
        });
        it('preserves existing line wraps within the commit body', async () => {
          await commitFromBox('a\n\nb\n\nc');
          spec_helpers.assert.strictEqual(commit.argsForCall[0][0], 'a\n\nb\n\nc');
        });
      });
    });
    describe('toggling between commit box and commit editor', () => {
      it('transfers the commit message contents of the last editor', async () => {
        let h = build({
          repository
        });
        h.messageEditor().setText('message in box');
        h.toggleExpanded();
        await spec_helpers.waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');
        await spec_helpers.waitForCondition(() => h.isDeactivated(), 'box deactivated');
        let editor = atom.workspace.getActiveTextEditor();
        spec_helpers.assert.strictEqual(editor.getText(), 'message in box');
        editor.setText('message in editor');
        await editor.save();
        atom.workspace.paneForItem(editor).splitRight({
          copyActiveItem: true
        });
        await spec_helpers.waitForCondition(() => atom.workspace.getActiveTextEditor() !== editor, 'split');
        editor.destroy();
        spec_helpers.assert.lengthOf(commitMessageEditors(repository), 1);
        atom.workspace.getActiveTextEditor().destroy();
        await spec_helpers.waitForCondition(() => h.messageText() === 'message in editor', 'message back in the box');
      });
      it('activates editor if already opened but in background', async () => {
        let h = build({
          repository
        });
        h.messageEditor().setText('sup');
        h.toggleExpanded();
        await spec_helpers.waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');
        let editor = atom.workspace.getActiveTextEditor();
        await atom.workspace.open(path.join(workdirPath, 'a.txt'));
        atom.workspace.getActivePane().splitRight();
        await atom.workspace.open(path.join(workdirPath, 'b.txt'));
        spec_helpers.assert.notStrictEqual(atom.workspace.getActiveTextEditor(), editor);
        h.toggleExpanded();
        await spec_helpers.waitForCondition(() => atom.workspace.getActiveTextEditor() === editor, 'editor reactivated');
      });
      it('closes all open commit message editors if one is in the foreground of a pane, prompting for unsaved changes', async () => {
        let h = build({
          repository
        });
        h.messageEditor().setText('sup');
        h.toggleExpanded();
        await spec_helpers.waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');
        let editor = atom.workspace.getActiveTextEditor();
        atom.workspace.paneForItem(editor).splitRight({
          copyActiveItem: true
        });
        spec_helpers.assert.lengthOf(commitMessageEditors(repository), 2);
        // Activate another editor but keep a commit message editor in the
        // foreground of an inactive pane.
        await atom.workspace.open(path.join(workdirPath, 'a.txt'));
        spec_helpers.assert.notStrictEqual(atom.workspace.getActiveTextEditor(), editor);
        editor.setText('make some new changes');
        // Pulsar's spec helper stubs `shouldPromptToSave` to return false so
        // that specs never prompt; this one wants the real thing.
        atom$1.TextEditor.prototype.shouldPromptToSave.andCallThrough();
        // Pulsar asks the ApplicationDelegate, not `atom.confirm`.
        let delegateConfirm = spyOn(atom.applicationDelegate, 'confirm').andCallFake((_options, callback) => {
          if (typeof callback === 'function') callback(0); // Save
          return 0;
        });
        h.toggleExpanded();
        await spec_helpers.waitForCondition(() => commitMessageEditors(repository).length === 0, 'editors closed');
        spec_helpers.assert.isTrue(delegateConfirm.wasCalled);
        await spec_helpers.waitForCondition(() => h.messageText() === 'make some new changes', 'message back in the box');
      });
    });
    describe('committing from commit editor', () => {
      it('uses git commit grammar in the editor', async () => {
        await atom.packages.activatePackage('language-git');
        let h = build({
          repository
        });
        h.messageEditor().setText('sup');
        h.toggleExpanded();
        await spec_helpers.waitForCondition(() => atom.workspace.getActiveTextEditor()?.getGrammar().scopeName === lib_controllers_commitController.COMMIT_GRAMMAR_SCOPE, 'commit grammar');
      });
      it('takes the commit message from the editor and deletes the `ATOM_COMMIT_EDITMSG` file', async () => {
        index.fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'some changes');
        await repository.stageFiles(['a.txt']);
        let h = build({
          repository,
          commit,
          stagedChangesExist: true
        });
        h.toggleExpanded();
        await spec_helpers.waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');
        let editor = atom.workspace.getActiveTextEditor();
        editor.setText('message in editor');
        await editor.save();
        h.messageEditor().setText('message in box');
        h.dispatch('commit');
        await spec_helpers.waitForCondition(() => commit.wasCalled, 'commit called');
        await spec_helpers.waitForCondition(async () => (await repository.getLastCommit()).getMessageSubject() === 'message in editor', 'committed');
        spec_helpers.assert.isFalse(index.fs.existsSync(commitMessagePath(repository)));
        spec_helpers.assert.isTrue(spec_helpers.calledWith(commit, 'message in editor', {
          amend: false,
          coAuthors: [],
          verbatim: false
        }));
      });
      it('asks user to confirm if commit editor has unsaved changes', async () => {
        let gitCommit = spyOn(repository.git, 'commit').andReturn(Promise.resolve());
        let h = build({
          repository,
          commit,
          stagedChangesExist: true
        });
        h.toggleExpanded();
        await spec_helpers.waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');
        let editor = atom.workspace.getActiveTextEditor();
        editor.setText('unsaved changes');
        atom.workspace.paneForItem(editor).splitRight({
          copyActiveItem: true
        });
        await spec_helpers.waitForCondition(() => atom.workspace.getActiveTextEditor() !== editor, 'split');
        spec_helpers.assert.lengthOf(atom.workspace.getTextEditors(), 2);
        confirm.andReturn(1); // Cancel
        h.dispatch('commit');
        await spec_helpers.waitForCondition(() => confirm.wasCalled, 'confirm');
        spec_helpers.assert.strictEqual(gitCommit.callCount, 0);
        confirm.andReturn(0); // Commit
        h.dispatch('commit');
        await spec_helpers.waitForCondition(() => gitCommit.callCount === 1, 'git commit');
        await spec_helpers.waitForCondition(() => atom.workspace.getTextEditors().length === 0, 'editors closed');
      });
    });
  });
  describe('tri-state toggle commit preview', () => {
    function hasPreview(workdir) {
      return atom.workspace.getPaneItems().some(item => item.getURI?.() === lib_items_commitPreviewItem.buildURI(workdir));
    }
    function previewButton(root) {
      return root.querySelector('.github-CommitView-commitPreview');
    }
    function previewActive(root) {
      return /Hide/.test(previewButton(root).textContent ?? '');
    }
    it('opens, hides, and closes commit preview pane', async () => {
      let workdir = await spec_helpers.cloneRepository('three-files');
      let repository = await spec_helpers.buildRepository(workdir);
      let previewURI = lib_items_commitPreviewItem.buildURI(workdir);
      let {
        root
      } = build({
        repository,
        stagedChangesExist: true
      });
      spec_helpers.assert.isFalse(previewActive(root()));
      await atom.workspace.open(path.join(workdir, 'a.txt'));
      previewButton(root()).click();
      // Commit preview open as the active pane item.
      await spec_helpers.waitForCondition(() => atom.workspace.getActivePaneItem()?.getURI?.() === previewURI, 'preview active');
      spec_helpers.assert.strictEqual(atom.workspace.getActivePaneItem(), atom.workspace.paneForURI(previewURI).getPendingItem());
      await spec_helpers.waitForCondition(() => previewActive(root()), 'button shows active');
      await atom.workspace.open(path.join(workdir, 'a.txt'));
      // Open, but not active.
      spec_helpers.assert.isTrue(hasPreview(workdir));
      spec_helpers.assert.notStrictEqual(atom.workspace.getActivePaneItem().getURI(), previewURI);
      await spec_helpers.waitForCondition(() => !previewActive(root()), 'button shows inactive');
      previewButton(root()).click();
      // Active again.
      await spec_helpers.waitForCondition(() => atom.workspace.getActivePaneItem()?.getURI?.() === previewURI, 'preview active again');
      await spec_helpers.waitForCondition(() => previewActive(root()), 'button shows active again');
      previewButton(root()).click();
      // Closed.
      await spec_helpers.waitForCondition(() => !hasPreview(workdir), 'preview closed');
      await spec_helpers.waitForCondition(() => !previewActive(root()), 'button shows closed');
    });
    it('toggles the commit preview pane for the active repository', async () => {
      let workdir0 = await spec_helpers.cloneRepository('three-files');
      let repository0 = await spec_helpers.buildRepository(workdir0);
      let workdir1 = await spec_helpers.cloneRepository('three-files');
      let repository1 = await spec_helpers.buildRepository(workdir1);
      let {
        root,
        setProps
      } = build({
        repository: repository0,
        stagedChangesExist: true
      });
      spec_helpers.assert.isFalse(previewActive(root()));
      previewButton(root()).click();
      await spec_helpers.waitForCondition(() => hasPreview(workdir0), 'preview 0 opens');
      spec_helpers.assert.isFalse(hasPreview(workdir1));
      await spec_helpers.waitForCondition(() => previewActive(root()), 'active for 0');
      setProps({
        repository: repository1
      });
      spec_helpers.assert.isTrue(hasPreview(workdir0));
      spec_helpers.assert.isFalse(hasPreview(workdir1));
      await spec_helpers.waitForCondition(() => !previewActive(root()), 'inactive for 1');
      previewButton(root()).click();
      await spec_helpers.waitForCondition(() => hasPreview(workdir1), 'preview 1 opens');
      spec_helpers.assert.isFalse(hasPreview(workdir0));
      await spec_helpers.waitForCondition(() => previewActive(root()), 'active for 1');
      previewButton(root()).click();
      await spec_helpers.waitForCondition(() => !hasPreview(workdir1), 'preview 1 closes');
      spec_helpers.assert.isFalse(hasPreview(workdir0));
      await spec_helpers.waitForCondition(() => !previewActive(root()), 'inactive again');
    });
  });
  it('unconditionally activates the commit preview item', async () => {
    let workdir = await spec_helpers.cloneRepository('three-files');
    let repository = await spec_helpers.buildRepository(workdir);
    let previewURI = lib_items_commitPreviewItem.buildURI(workdir);
    let {
      dispatch
    } = build({
      repository
    });
    dispatch('dive');
    await spec_helpers.waitForCondition(() => atom.workspace.getActivePaneItem()?.getURI?.() === previewURI, 'preview active');
    await atom.workspace.open(__filename);
    spec_helpers.assert.notStrictEqual(atom.workspace.getActivePaneItem().getURI(), previewURI);
    dispatch('dive');
    await spec_helpers.waitForCondition(() => atom.workspace.getActivePaneItem()?.getURI?.() === previewURI, 'preview active again');
  });
});
