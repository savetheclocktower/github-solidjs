import { TextEditor, TextEditorElement } from 'atom';
import fs from 'fs-extra';
import path from 'path';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import CommitController, { COMMIT_GRAMMAR_SCOPE } from '../../lib/controllers/commit-controller';
import CommitPreviewItem from '../../lib/items/commit-preview-item';
import { NULL_BRANCH } from '../../lib/models/branch';
import Commit from '../../lib/models/commit';
import Repository from '../../lib/models/repository';
import { commandName, configKey } from '../../lib/package-config';

import {
  assert,
  buildRepository,
  buildRepositoryWithPipeline,
  calledWith,
  cloneRepository,
  waitForCondition
} from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof CommitController>;

// Port changes: the original called the controller's methods through Enzyme
// (`wrapper.instance().commit(...)`, the view's props). These drive it the way
// a user would: text goes into the CommitView's editor, and commits and the
// expanded-editor toggle are dispatched as commands on the view. Dropped: two
// metrics-event cases (telemetry removed) and two focus-delegation cases (the
// view registers focus stops itself; see the CommitView spec).

describe('CommitController', () => {
  let lastCommit: Commit;

  beforeEach(() => {
    jasmine.useRealClock();
    lastCommit = new Commit({ sha: 'a1e23fd45', messageSubject: 'last commit message' });

    // Stand-in for the package's opener, so the preview cases have items.
    let sub = atom.workspace.addOpener((uri) =>
      uri.includes('://commit-preview') ? (new CommitPreviewItem(uri) as never) : undefined
    );
    // eslint-disable-next-line jasmine/no-global-setup
    afterEach(() => sub.dispose());
  });

  function build(overrides: Partial<Props> & { repository: Repository }) {
    let [props, setProps] = createStore<Props>({
      isMerging: false,
      mergeConflictsExist: false,
      stagedChangesExist: false,
      lastCommit,
      currentBranch: NULL_BRANCH,
      mentionableUsers: [],
      selectedCoAuthors: [],
      updateSelectedCoAuthors: () => {},
      prepareToCommit: async () => true,
      commit: () => {},
      abortMerge: () => {},
      ...overrides
    });
    let result = renderWithPulsar(() => <CommitController {...props} />);
    let root = () => result.container.querySelector<HTMLElement>('.github-CommitView')!;
    let messageEditor = () =>
      root().querySelector<TextEditorElement>('.github-CommitView-editor atom-text-editor')!.getModel();
    let messageText = () => messageEditor().getText();
    // CommitView registers its commands on the workspace, except for `dive`,
    // which belongs to the preview button.
    let dispatch = (name: string) =>
      atom.commands.dispatch(
        name === 'dive'
          ? root().querySelector('.github-CommitView-commitPreview')!
          : atom.views.getView(atom.workspace),
        commandName(name)
      );
    let toggleExpanded = () => dispatch('toggle-expanded-commit-message-editor');
    let isDeactivated = () =>
      !!root().querySelector('.is-expanded');
    return { ...result, props, setProps, root, messageEditor, messageText, dispatch, toggleExpanded, isDeactivated };
  }

  function activeEditorPath() {
    return atom.workspace.getActiveTextEditor()?.getPath();
  }

  function commitMessagePath(repository: Repository) {
    return path.join(repository.getGitDirectoryPath()!, 'ATOM_COMMIT_EDITMSG');
  }

  function commitMessageEditors(repository: Repository) {
    return atom.workspace.getTextEditors().filter((e) => e.getPath() === commitMessagePath(repository));
  }

  it('correctly updates state when switching repos', async () => {
    let workdirPath1 = await cloneRepository('three-files');
    let repository1 = await buildRepository(workdirPath1);
    let workdirPath2 = await cloneRepository('three-files');
    let repository2 = await buildRepository(workdirPath2);

    // Set a commit template for repository2.
    let templatePath = path.join(workdirPath2, 'a.txt');
    let templateText = fs.readFileSync(templatePath, 'utf8');
    await repository2.setConfig('commit.template', templatePath);
    await waitForCondition(() => repository2.getCommitMessage() === templateText, 'template loads');

    let { setProps, messageEditor, messageText } = build({ repository: repository1 });
    assert.strictEqual(messageText(), '');

    messageEditor().setText('message 1');
    assert.strictEqual(repository1.getCommitMessage(), 'message 1');

    setProps({ repository: repository2 });
    await waitForCondition(() => messageText() === templateText, 'template shown');
    messageEditor().setText('message 2');

    setProps({ repository: repository1 });
    assert.strictEqual(messageText(), 'message 1');

    setProps({ repository: repository2 });
    assert.strictEqual(messageText(), 'message 2');
  });

  describe('the passed commit message', () => {
    let repository: Repository;

    beforeEach(async () => {
      let workdirPath = await cloneRepository('three-files');
      repository = await buildRepository(workdirPath);
    });

    it('is set to the getCommitMessage() in the default case', () => {
      repository.setCommitMessage('some message');
      let { messageText } = build({ repository });
      assert.strictEqual(messageText(), 'some message');
    });

    it('does not cause the repository to update when commit message changes', () => {
      repository.setCommitMessage('some message');
      let { messageEditor } = build({ repository });
      let didUpdate = jasmine.createSpy('didUpdate');
      let sub = repository.onDidUpdate(didUpdate);

      messageEditor().setText('new message');

      assert.strictEqual(repository.getCommitMessage(), 'new message');
      assert.isFalse(didUpdate.wasCalled);
      sub.dispose();
    });
  });

  describe('committing', () => {
    let workdirPath: string;
    let repository: Repository;
    let commit: jasmine.Spy;
    let confirm: jasmine.Spy;

    beforeEach(async () => {
      workdirPath = await cloneRepository('three-files');
      confirm = jasmine.createSpy('confirm');
      repository = await buildRepositoryWithPipeline(workdirPath, {
        confirm: confirm as never,
        notifications: atom.notifications,
        workspace: atom.workspace
      });
      commit = jasmine
        .createSpy('commit')
        .andCallFake((...args: Parameters<Repository['commit']>) => repository.commit(...args));
    });

    /** Renders with `message` in the commit box and commits from there. */
    async function commitFromBox(message: string, overrides: Partial<Props> = {}) {
      let h = build({ repository, commit, stagedChangesExist: true, ...overrides });
      h.messageEditor().setText(message);
      h.dispatch('commit');
      await waitForCondition(() => commit.wasCalled, 'commit called');
      return h;
    }

    it('clears the commit messages', async () => {
      await fs.writeFile(path.join(workdirPath, 'a.txt'), 'some changes', { encoding: 'utf8' });
      await repository.stageFiles(['a.txt']);

      await commitFromBox('another message');

      await waitForCondition(() => repository.getCommitMessage() === '', 'message cleared');
      assert.strictEqual((await repository.getLastCommit()).getMessageSubject(), 'another message');
    });

    it('sets the verbatim flag when committing from the mini editor', async () => {
      await fs.writeFile(path.join(workdirPath, 'a.txt'), 'some changes', { encoding: 'utf8' });
      await repository.stageFiles(['a.txt']);

      await commitFromBox('message\n\n#123 do some things');

      assert.isTrue(
        calledWith(commit, 'message\n\n#123 do some things', { amend: false, coAuthors: [], verbatim: true })
      );
    });

    it('issues a notification on failure', async () => {
      let addError = spyOn(atom.notifications, 'addError').andCallThrough();
      // Nothing is staged, so the commit fails.
      let { messageEditor, dispatch } = build({ repository, commit, stagedChangesExist: true });
      messageEditor().setText('some message');
      dispatch('commit');

      await waitForCondition(() => addError.wasCalled, 'error notification');
      assert.strictEqual(repository.getCommitMessage(), 'some message');
    });

    it('restores template after committing', async () => {
      let templatePath = path.join(workdirPath, 'a.txt');
      let templateText = fs.readFileSync(templatePath, 'utf8');
      await repository.setConfig('commit.template', templatePath);
      await waitForCondition(() => repository.getCommitMessage() === templateText, 'template loads');

      await fs.writeFile(path.join(workdirPath, 'new-file.txt'), 'some changes', { encoding: 'utf8' });
      await repository.stageFiles(['new-file.txt']);
      await commitFromBox('some new text...');

      await waitForCondition(() => repository.getCommitMessage() === templateText, 'template restored');
    });

    describe('message formatting', () => {
      let longMessage = [
        'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor',
        '',
        'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.'
      ].join('\n');

      beforeEach(() => {
        commit = jasmine.createSpy('commit').andReturn(Promise.resolve());
      });

      describe('with automatic wrapping disabled', () => {
        beforeEach(() => atom.config.set(configKey('automaticCommitMessageWrapping'), false));

        it('passes commit messages through unchanged', async () => {
          await commitFromBox(longMessage);
          assert.strictEqual(commit.argsForCall[0][0], longMessage);
        });
      });

      describe('with automatic wrapping enabled', () => {
        beforeEach(() => atom.config.set(configKey('automaticCommitMessageWrapping'), true));

        it('wraps lines within the commit body at 72 characters', async () => {
          await commitFromBox(longMessage);
          assert.strictEqual(
            commit.argsForCall[0][0],
            [
              'Lorem ipsum dolor sit amet, consectetur adipisicing elit, sed do eiusmod tempor',
              '',
              'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ',
              'ut aliquip ex ea commodo consequat.'
            ].join('\n')
          );
        });

        it('preserves existing line wraps within the commit body', async () => {
          await commitFromBox('a\n\nb\n\nc');
          assert.strictEqual(commit.argsForCall[0][0], 'a\n\nb\n\nc');
        });
      });
    });

    describe('toggling between commit box and commit editor', () => {
      it('transfers the commit message contents of the last editor', async () => {
        let h = build({ repository });
        h.messageEditor().setText('message in box');
        h.toggleExpanded();
        await waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');
        await waitForCondition(() => h.isDeactivated(), 'box deactivated');

        let editor = atom.workspace.getActiveTextEditor()!;
        assert.strictEqual(editor.getText(), 'message in box');
        editor.setText('message in editor');
        await editor.save();

        atom.workspace.paneForItem(editor)!.splitRight({ copyActiveItem: true });
        await waitForCondition(() => atom.workspace.getActiveTextEditor() !== editor, 'split');

        editor.destroy();
        assert.lengthOf(commitMessageEditors(repository), 1);

        atom.workspace.getActiveTextEditor()!.destroy();
        await waitForCondition(() => h.messageText() === 'message in editor', 'message back in the box');
      });

      it('activates editor if already opened but in background', async () => {
        let h = build({ repository });
        h.messageEditor().setText('sup');
        h.toggleExpanded();
        await waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');
        let editor = atom.workspace.getActiveTextEditor();

        await atom.workspace.open(path.join(workdirPath, 'a.txt'));
        atom.workspace.getActivePane().splitRight();
        await atom.workspace.open(path.join(workdirPath, 'b.txt'));
        assert.notStrictEqual(atom.workspace.getActiveTextEditor(), editor);

        h.toggleExpanded();
        await waitForCondition(() => atom.workspace.getActiveTextEditor() === editor, 'editor reactivated');
      });

      it('closes all open commit message editors if one is in the foreground of a pane, prompting for unsaved changes', async () => {
        let h = build({ repository });
        h.messageEditor().setText('sup');
        h.toggleExpanded();
        await waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');

        let editor = atom.workspace.getActiveTextEditor()!;
        atom.workspace.paneForItem(editor)!.splitRight({ copyActiveItem: true });
        assert.lengthOf(commitMessageEditors(repository), 2);

        // Activate another editor but keep a commit message editor in the
        // foreground of an inactive pane.
        await atom.workspace.open(path.join(workdirPath, 'a.txt'));
        assert.notStrictEqual(atom.workspace.getActiveTextEditor(), editor);

        editor.setText('make some new changes');

        // Pulsar's spec helper stubs `shouldPromptToSave` to return false so
        // that specs never prompt; this one wants the real thing.
        ((TextEditor.prototype as any).shouldPromptToSave as jasmine.Spy).andCallThrough();

        // Pulsar asks the ApplicationDelegate, not `atom.confirm`.
        let delegateConfirm = spyOn((atom as any).applicationDelegate, 'confirm').andCallFake(
          (_options: unknown, callback?: (response: number) => void) => {
            if (typeof callback === 'function') callback(0); // Save
            return 0;
          }
        );
        h.toggleExpanded();
        await waitForCondition(() => commitMessageEditors(repository).length === 0, 'editors closed');
        assert.isTrue(delegateConfirm.wasCalled);
        await waitForCondition(() => h.messageText() === 'make some new changes', 'message back in the box');
      });
    });

    describe('committing from commit editor', () => {
      it('uses git commit grammar in the editor', async () => {
        await atom.packages.activatePackage('language-git');
        let h = build({ repository });
        h.messageEditor().setText('sup');
        h.toggleExpanded();
        await waitForCondition(
          () => atom.workspace.getActiveTextEditor()?.getGrammar().scopeName === COMMIT_GRAMMAR_SCOPE,
          'commit grammar'
        );
      });

      it('takes the commit message from the editor and deletes the `ATOM_COMMIT_EDITMSG` file', async () => {
        fs.writeFileSync(path.join(workdirPath, 'a.txt'), 'some changes');
        await repository.stageFiles(['a.txt']);

        let h = build({ repository, commit, stagedChangesExist: true });
        h.toggleExpanded();
        await waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');

        let editor = atom.workspace.getActiveTextEditor() as TextEditor;
        editor.setText('message in editor');
        await editor.save();

        h.messageEditor().setText('message in box');
        h.dispatch('commit');
        await waitForCondition(() => commit.wasCalled, 'commit called');
        await waitForCondition(
          async () => (await repository.getLastCommit()).getMessageSubject() === 'message in editor',
          'committed'
        );

        assert.isFalse(fs.existsSync(commitMessagePath(repository)));
        assert.isTrue(calledWith(commit, 'message in editor', { amend: false, coAuthors: [], verbatim: false }));
      });

      it('asks user to confirm if commit editor has unsaved changes', async () => {
        let gitCommit = spyOn(repository.git, 'commit').andReturn(Promise.resolve() as never);
        let h = build({ repository, commit, stagedChangesExist: true });
        h.toggleExpanded();
        await waitForCondition(() => activeEditorPath() === commitMessagePath(repository), 'editor opens');

        let editor = atom.workspace.getActiveTextEditor()!;
        editor.setText('unsaved changes');
        atom.workspace.paneForItem(editor)!.splitRight({ copyActiveItem: true });
        await waitForCondition(() => atom.workspace.getActiveTextEditor() !== editor, 'split');
        assert.lengthOf(atom.workspace.getTextEditors(), 2);

        confirm.andReturn(1); // Cancel
        h.dispatch('commit');
        await waitForCondition(() => confirm.wasCalled, 'confirm');
        assert.strictEqual(gitCommit.callCount, 0);

        confirm.andReturn(0); // Commit
        h.dispatch('commit');
        await waitForCondition(() => gitCommit.callCount === 1, 'git commit');
        await waitForCondition(() => atom.workspace.getTextEditors().length === 0, 'editors closed');
      });
    });
  });

  describe('tri-state toggle commit preview', () => {
    function hasPreview(workdir: string) {
      return atom.workspace.getPaneItems().some((item: any) => item.getURI?.() === CommitPreviewItem.buildURI(workdir));
    }

    function previewButton(root: HTMLElement) {
      return root.querySelector<HTMLButtonElement>('.github-CommitView-commitPreview')!;
    }

    function previewActive(root: HTMLElement) {
      return /Hide/.test(previewButton(root).textContent ?? '');
    }

    it('opens, hides, and closes commit preview pane', async () => {
      let workdir = await cloneRepository('three-files');
      let repository = await buildRepository(workdir);
      let previewURI = CommitPreviewItem.buildURI(workdir);
      let { root } = build({ repository, stagedChangesExist: true });

      assert.isFalse(previewActive(root()));

      await atom.workspace.open(path.join(workdir, 'a.txt'));
      previewButton(root()).click();

      // Commit preview open as the active pane item.
      await waitForCondition(() => (atom.workspace.getActivePaneItem() as any)?.getURI?.() === previewURI, 'preview active');
      assert.strictEqual(atom.workspace.getActivePaneItem(), atom.workspace.paneForURI(previewURI)!.getPendingItem());
      await waitForCondition(() => previewActive(root()), 'button shows active');

      await atom.workspace.open(path.join(workdir, 'a.txt'));

      // Open, but not active.
      assert.isTrue(hasPreview(workdir));
      assert.notStrictEqual((atom.workspace.getActivePaneItem() as any).getURI(), previewURI);
      await waitForCondition(() => !previewActive(root()), 'button shows inactive');

      previewButton(root()).click();

      // Active again.
      await waitForCondition(() => (atom.workspace.getActivePaneItem() as any)?.getURI?.() === previewURI, 'preview active again');
      await waitForCondition(() => previewActive(root()), 'button shows active again');

      previewButton(root()).click();

      // Closed.
      await waitForCondition(() => !hasPreview(workdir), 'preview closed');
      await waitForCondition(() => !previewActive(root()), 'button shows closed');
    });

    it('toggles the commit preview pane for the active repository', async () => {
      let workdir0 = await cloneRepository('three-files');
      let repository0 = await buildRepository(workdir0);
      let workdir1 = await cloneRepository('three-files');
      let repository1 = await buildRepository(workdir1);

      let { root, setProps } = build({ repository: repository0, stagedChangesExist: true });
      assert.isFalse(previewActive(root()));

      previewButton(root()).click();
      await waitForCondition(() => hasPreview(workdir0), 'preview 0 opens');
      assert.isFalse(hasPreview(workdir1));
      await waitForCondition(() => previewActive(root()), 'active for 0');

      setProps({ repository: repository1 });
      assert.isTrue(hasPreview(workdir0));
      assert.isFalse(hasPreview(workdir1));
      await waitForCondition(() => !previewActive(root()), 'inactive for 1');

      previewButton(root()).click();
      await waitForCondition(() => hasPreview(workdir1), 'preview 1 opens');
      assert.isFalse(hasPreview(workdir0));
      await waitForCondition(() => previewActive(root()), 'active for 1');

      previewButton(root()).click();
      await waitForCondition(() => !hasPreview(workdir1), 'preview 1 closes');
      assert.isFalse(hasPreview(workdir0));
      await waitForCondition(() => !previewActive(root()), 'inactive again');
    });
  });

  it('unconditionally activates the commit preview item', async () => {
    let workdir = await cloneRepository('three-files');
    let repository = await buildRepository(workdir);
    let previewURI = CommitPreviewItem.buildURI(workdir);
    let { dispatch } = build({ repository });

    dispatch('dive');
    await waitForCondition(() => (atom.workspace.getActivePaneItem() as any)?.getURI?.() === previewURI, 'preview active');

    await atom.workspace.open(__filename);
    assert.notStrictEqual((atom.workspace.getActivePaneItem() as any).getURI(), previewURI);

    dispatch('dive');
    await waitForCondition(() => (atom.workspace.getActivePaneItem() as any)?.getURI?.() === previewURI, 'preview active again');
  });
});
