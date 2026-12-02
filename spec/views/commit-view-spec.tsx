import { TextBuffer, TextEditorElement } from 'atom';
import { createStore } from 'solid-js/store';

import { FocusableGroup, FocusableGroupContext, focusStop } from '../../lib/focusable-group';
import Author from '../../lib/models/author';
import Branch, { NULL_BRANCH } from '../../lib/models/branch';
import Commit, { NULL_COMMIT } from '../../lib/models/commit';
import { commandName } from '../../lib/package-config';
import CommitView, {
  ABORT_MERGE_BUTTON,
  COAUTHOR_INPUT,
  COMMIT_BUTTON,
  COMMIT_EDITOR,
  COMMIT_PREVIEW_BUTTON
} from '../../lib/views/commit-view';
import { RECENT_COMMIT } from '../../lib/views/recent-commits-view';
import StagingView, { STAGING } from '../../lib/views/staging-view';
import { assert, calledWith, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type CommitViewProps = Parameters<typeof CommitView>[0];
type StagingViewProps = Parameters<typeof StagingView>[0];

/** Stands in for the recent commits list, the stop after the commit view. */
function RecentCommitsStop() {
  return (
    <button class="spec-RecentCommits" ref={focusStop(RECENT_COMMIT)}>
      recent commits
    </button>
  );
}

/** Selectors for each stop's element, for telling which one has focus. */
const STOP_SELECTORS: Record<string, string> = {
  [STAGING]: '.github-StagingView',
  [COMMIT_PREVIEW_BUTTON]: '.github-CommitView-commitPreview',
  [COMMIT_EDITOR]: '.github-CommitView-editor atom-text-editor',
  [COAUTHOR_INPUT]: '.github-CommitView-coAuthorEditorWrapper',
  [ABORT_MERGE_BUTTON]: '.github-CommitView-abortMerge',
  [COMMIT_BUTTON]: '.github-CommitView-commit',
  [RECENT_COMMIT]: '.spec-RecentCommits'
};

/**
 * Renders a `CommitView` the way the Git tab does: between a `StagingView`
 * and the recent commits list, in one `FocusableGroup`. Change props with
 * `setProps`.
 */
function renderCommitView(
  overrides: Partial<CommitViewProps> = {},
  stagingOverrides: Partial<StagingViewProps> = {}
) {
  let messageBuffer = overrides.messageBuffer ?? new TextBuffer();
  let noop = () => {};
  let [props, setProps] = createStore<CommitViewProps>({
    lastCommit: new Commit({ sha: '1234abcd', messageSubject: 'commit message' }),
    currentBranch: NULL_BRANCH,
    isMerging: false,
    mergeConflictsExist: false,
    stagedChangesExist: false,
    isCommitting: false,
    commitPreviewActive: false,
    deactivateCommitBox: false,
    maximumCharacterLimit: 72,
    mentionableUsers: [],
    prepareToCommit: async () => true,
    commit: noop,
    abortMerge: noop,
    toggleExpandedCommitMessageEditor: noop,
    updateSelectedCoAuthors: noop,
    toggleCommitPreview: noop,
    activateCommitPreview: noop,
    ...overrides,
    messageBuffer
  });

  let group = new FocusableGroup({ wrap: false });
  let stagingProps: StagingViewProps = {
    unstagedChanges: [],
    stagedChanges: [],
    workingDirectoryPath: '/not/real/',
    hasUndoHistory: false,
    openFiles: async () => [],
    attemptFileStageOperation: async () => {},
    discardWorkDirChangesForPaths: noop,
    undoLastDiscard: noop,
    attemptStageAllOperation: noop,
    resolveAsOurs: noop,
    resolveAsTheirs: noop,
    ...stagingOverrides
  };

  let result = renderWithPulsar(() => (
    <FocusableGroupContext.Provider value={group}>
      <StagingView {...stagingProps} />
      <CommitView {...props} />
      <RecentCommitsStop />
    </FocusableGroupContext.Provider>
  ));
  let root = result.container.querySelector<HTMLElement>('.github-CommitView')!;
  let find = <T extends HTMLElement = HTMLElement>(selector: string) =>
    result.container.querySelector<T>(selector);

  return {
    ...result,
    root,
    group,
    props,
    setProps,
    messageBuffer,
    find,
    editorElement: () =>
      find<TextEditorElement>('.github-CommitView-editor atom-text-editor')!,
    commitButton: () => find<HTMLButtonElement>('.github-CommitView-commit')!,
    previewButton: () =>
      find<HTMLButtonElement>('.github-CommitView-commitPreview')!,
    remaining: () => find('.github-CommitView-remaining-characters')!,
    toggleCoAuthors: () =>
      find('.github-CommitView-coAuthorToggle')!.dispatchEvent(
        new MouseEvent('click', { bubbles: true })
      ),
    /** The ID of the stop that has focus, or `null`. */
    focusedStop: () => {
      for (let [id, selector] of Object.entries(STOP_SELECTORS)) {
        let element = find(selector);
        if (element?.contains(document.activeElement)) return id;
      }
      return null;
    }
  };
}

describe('CommitView', () => {
  describe('co-authors', () => {
    it('on initial load, renders the co-author toggle but not the input or form', () => {
      let view = renderCommitView();
      let toggle = view.find('.github-CommitView-coAuthorToggle');
      assert.isNotNull(toggle);
      assert.isFalse(toggle!.classList.contains('focused'));
      assert.isNull(view.find('.github-CommitView-coAuthorEditor'));
      assert.isNull(view.find('.github-CoAuthorForm'));
    });

    it('renders the co-author input when the toggle is clicked', () => {
      let view = renderCommitView();
      view.toggleCoAuthors();
      assert.isNotNull(view.find('.github-CommitView-coAuthorEditor'));
      assert.isTrue(
        view.find('.github-CommitView-coAuthorToggle')!.classList.contains('focused')
      );
    });

    it('hides the co-author input and clears co-authors when the toggle is clicked twice', () => {
      let updateSelectedCoAuthors = jasmine.createSpy('updateSelectedCoAuthors');
      let view = renderCommitView({ updateSelectedCoAuthors });
      view.toggleCoAuthors();
      view.toggleCoAuthors();
      assert.isNull(view.find('.github-CommitView-coAuthorEditor'));
      assert.isTrue(calledWith(updateSelectedCoAuthors, []));
    });

    describe('the co-author picker', () => {
      let mona: Author, hubot: Author;
      let updateSelectedCoAuthors: jasmine.Spy;
      let view: ReturnType<typeof renderCommitView>;

      beforeEach(() => {
        mona = new Author('mona@lisa.com', 'Mona Lisa', 'mona');
        hubot = new Author('hubot@github.com', 'Hubot', 'hubot');
        updateSelectedCoAuthors = jasmine.createSpy('updateSelectedCoAuthors');
        view = renderCommitView({
          mentionableUsers: [mona, hubot],
          updateSelectedCoAuthors
        });
        view.toggleCoAuthors();
      });

      let type = (text: string) => {
        let input = view.find<HTMLInputElement>('.solid-select-input')!;
        input.value = text;
        input.dispatchEvent(new InputEvent('input', { bubbles: true }));
      };
      let optionTexts = () =>
        Array.from(
          view.root.querySelectorAll('.solid-select-option'),
          (el) => el.textContent
        );
      let choose = (index: number) =>
        view.root.querySelectorAll<HTMLElement>('.solid-select-option')[index].click();

      it('lists matching people, then an entry to add someone new', () => {
        type('mona');
        assert.lengthOf(optionTexts(), 2);
        assert.match(optionTexts()[0]!, /Mona Lisa/);
        assert.match(optionTexts()[1]!, /Add new author/);
      });

      it('reports the chosen co-authors', () => {
        type('hub');
        choose(0);
        assert.isTrue(calledWith(updateSelectedCoAuthors, [hubot]));
      });

      it('leaves already-selected people out of the list', () => {
        view.setProps({ selectedCoAuthors: [mona] });
        type('i'); // Matches both "Mona Lisa" and "github".
        assert.isFalse(optionTexts().some((text) => /Mona Lisa/.test(text!)));
      });

      it('shows the new co-author form, prefilled, when adding someone new', () => {
        type('Pizza Unicorn');
        choose(optionTexts().length - 1);

        let form = view.find('.github-CoAuthorForm');
        assert.isNotNull(form);
        assert.strictEqual(
          form!.querySelector<HTMLInputElement>('.github-CoAuthorForm-name')?.value,
          'Pizza Unicorn'
        );
        // Not a real co-author until the form is submitted.
        assert.isFalse(updateSelectedCoAuthors.wasCalled);
      });

      // Keys that Pulsar binds elsewhere. A keystroke reaches the picker's
      // input first, then bubbles to Pulsar's keymap listener on `document`.
      describe('keys that Pulsar also binds', () => {
        let dispatched: string[];

        beforeEach(() => {
          dispatched = [];
          let sub = atom.commands.onWillDispatch((event) =>
            dispatched.push(event.type)
          );
          // Pulsar resets `atom` between specs, which disposes this too.
          void sub;
        });

        let press = (key: string) => {
          let input = view.find<HTMLInputElement>('.solid-select-input')!;
          input.dispatchEvent(
            new KeyboardEvent('keydown', {
              key,
              code: key,
              bubbles: true,
              cancelable: true
            })
          );
        };
        let listIsOpen = () => !!view.find('.solid-select-list');

        it('picks the highlighted person with Tab, keeping focus in the picker', async () => {
          await view.group.focus(COAUTHOR_INPUT);
          type('hub');
          assert.isTrue(listIsOpen());

          press('Tab');

          assert.isTrue(calledWith(updateSelectedCoAuthors, [hubot]));
          assert.notInclude(dispatched, 'core:focus-next');
          assert.strictEqual(view.focusedStop(), COAUTHOR_INPUT);
        });

        it('moves focus on with Tab when the list is closed', async () => {
          await view.group.focus(COAUTHOR_INPUT);
          assert.isFalse(listIsOpen());

          press('Tab');

          assert.include(dispatched, 'core:focus-next');
        });

        it('closes the list with Escape without cancelling', async () => {
          await view.group.focus(COAUTHOR_INPUT);
          type('hub');
          assert.isTrue(listIsOpen());

          press('Escape');

          assert.isFalse(listIsOpen());
          assert.notInclude(dispatched, 'core:cancel');
        });

        it('cancels with Escape when the list is closed', async () => {
          await view.group.focus(COAUTHOR_INPUT);
          assert.isFalse(listIsOpen());

          press('Escape');

          assert.include(dispatched, 'core:cancel');
          // Unlike solid-select's own Escape handling, which blurs the input.
          assert.strictEqual(view.focusedStop(), COAUTHOR_INPUT);
        });

        it('moves through and picks from the list with the arrow keys and Enter', async () => {
          await view.group.focus(COAUTHOR_INPUT);
          type('i'); // Mona Lisa, Hubot, then "Add new author".
          press('ArrowDown');
          press('Enter');

          assert.isTrue(calledWith(updateSelectedCoAuthors, [hubot]));
          assert.notInclude(dispatched, 'core:move-down');
          assert.notInclude(dispatched, 'core:confirm');
        });
      });
    });
  });

  describe('when the repo is loading', () => {
    it('disables the commit button', () => {
      let messageBuffer = new TextBuffer({ text: 'even with text' });
      let view = renderCommitView({
        lastCommit: NULL_COMMIT,
        stagedChangesExist: true,
        messageBuffer
      });
      assert.isTrue(view.commitButton().disabled);
    });
  });

  it('displays the remaining characters limit based on which line is being edited', async () => {
    let view = renderCommitView();
    let label = () => view.remaining().textContent;
    let has = (cls: string) => view.remaining().classList.contains(cls);
    await waitForCondition(() => label() === '72', 'the initial limit');

    view.messageBuffer.setText('abcde fghij');
    assert.strictEqual(label(), '61');
    assert.isFalse(has('is-error'));
    assert.isFalse(has('is-warning'));

    view.messageBuffer.setText('\nklmno');
    assert.strictEqual(label(), '∞');
    assert.isFalse(has('is-error'));
    assert.isFalse(has('is-warning'));

    view.messageBuffer.setText('abcde\npqrst');
    assert.strictEqual(label(), '∞');

    view.editorElement().getModel().setCursorBufferPosition([0, 3]);
    assert.strictEqual(label(), '67');
    assert.isFalse(has('is-error'));
    assert.isFalse(has('is-warning'));

    view.setProps({ stagedChangesExist: true, maximumCharacterLimit: 50 });
    assert.strictEqual(label(), '45');

    view.messageBuffer.setText('a'.repeat(41));
    assert.strictEqual(label(), '9');
    assert.isFalse(has('is-error'));
    assert.isTrue(has('is-warning'));

    view.messageBuffer.setText('a'.repeat(58));
    assert.strictEqual(label(), '-8');
    assert.isTrue(has('is-error'));
    assert.isFalse(has('is-warning'));
  });

  describe('the commit button', () => {
    let view: ReturnType<typeof renderCommitView>;

    beforeEach(() => {
      view = renderCommitView({
        stagedChangesExist: true,
        messageBuffer: new TextBuffer({ text: 'something' })
      });
    });

    it('is disabled when no changes are staged', () => {
      view.setProps({ stagedChangesExist: false });
      assert.isTrue(view.commitButton().disabled);
      view.setProps({ stagedChangesExist: true });
      assert.isFalse(view.commitButton().disabled);
    });

    it('is disabled when there are merge conflicts', () => {
      view.setProps({ mergeConflictsExist: true });
      assert.isTrue(view.commitButton().disabled);
      view.setProps({ mergeConflictsExist: false });
      assert.isFalse(view.commitButton().disabled);
    });

    it('is disabled when the commit message is empty', () => {
      view.messageBuffer.setText('');
      assert.isTrue(view.commitButton().disabled);
      view.messageBuffer.setText('Not empty');
      assert.isFalse(view.commitButton().disabled);
    });

    it('is disabled when the message is only comments', () => {
      view.messageBuffer.setText('# just a template\n# nothing else');
      assert.isTrue(view.commitButton().disabled);
    });

    it('displays the current branch name', () => {
      view.setProps({ currentBranch: new Branch('aw-do-the-stuff') });
      assert.strictEqual(view.commitButton().textContent, 'Commit to aw-do-the-stuff');
    });

    it('indicates when a commit will be detached', () => {
      view.setProps({ currentBranch: Branch.createDetached('master~3') });
      assert.strictEqual(view.commitButton().textContent, 'Create detached commit');
    });

    it('displays a progress message once a commit takes a while', async () => {
      view.setProps({ isCommitting: true });
      assert.notEqual(view.commitButton().textContent, 'Working...');
      await waitForCondition(
        () => view.commitButton().textContent === 'Working...',
        'the progress message',
        3000
      );
      view.setProps({ isCommitting: false });
      assert.strictEqual(view.commitButton().textContent, 'Commit');
    });

    it('is marked busy immediately while a commit is in progress', () => {
      const button = view.commitButton();
      assert.isFalse(button.classList.contains('is-busy'));
      view.setProps({ isCommitting: true });
      assert.isTrue(button.classList.contains('is-busy'));
      view.setProps({ isCommitting: false });
      assert.isFalse(button.classList.contains('is-busy'));
    });

    it('is not marked busy when disabled for other reasons', () => {
      view.messageBuffer.setText('');
      assert.isTrue(view.commitButton().disabled);
      assert.isFalse(view.commitButton().classList.contains('is-busy'));
    });

    it('falls back to "Commit" with no current branch', () => {
      assert.strictEqual(view.commitButton().textContent, 'Commit');
    });
  });

  describe('committing', () => {
    let commit: jasmine.Spy;
    let prepared: boolean;
    let view: ReturnType<typeof renderCommitView>;

    beforeEach(() => {
      commit = jasmine.createSpy('commit');
      view = renderCommitView({
        stagedChangesExist: true,
        messageBuffer: new TextBuffer({ text: 'Something' }),
        prepareToCommit: async () => prepared,
        commit
      });
    });

    let clickCommit = () =>
      view.commitButton().dispatchEvent(new MouseEvent('click', { bubbles: true }));
    let dispatchCommit = () =>
      atom.commands.dispatch(
        atom.views.getView(atom.workspace),
        commandName('commit')
      );

    describe('when prepareToCommit() resolves true', () => {
      beforeEach(() => {
        prepared = true;
      });

      it('commits the message when the commit button is clicked', async () => {
        clickCommit();
        await waitForCondition(() => calledWith(commit, 'Something', [], { amend: false }));
      });

      it('commits the message when the commit command is dispatched', async () => {
        dispatchCommit();
        await waitForCondition(() => calledWith(commit, 'Something', [], { amend: false }));
      });

      it('amends without requiring staged changes or a message', async () => {
        view.setProps({ stagedChangesExist: false });
        view.messageBuffer.setText('');
        atom.commands.dispatch(
          atom.views.getView(atom.workspace),
          commandName('amend-last-commit')
        );
        await waitForCondition(() => calledWith(commit, '', [], { amend: true }));
      });
    });

    describe('when prepareToCommit() resolves false', () => {
      beforeEach(() => {
        prepared = false;
      });

      it('focuses the editor instead when the commit button is clicked', async () => {
        clickCommit();
        await waitForCondition(() => view.focusedStop() === COMMIT_EDITOR);
        assert.isFalse(commit.wasCalled);
      });

      it('focuses the editor instead when the commit command is dispatched', async () => {
        dispatchCommit();
        await waitForCondition(() => view.focusedStop() === COMMIT_EDITOR);
        assert.isFalse(commit.wasCalled);
      });
    });
  });

  it('shows the "Abort Merge" button only while merging', () => {
    let view = renderCommitView({ isMerging: true });
    assert.isNotNull(view.find('.github-CommitView-abortMerge'));
    view.setProps({ isMerging: false });
    assert.isNull(view.find('.github-CommitView-abortMerge'));
  });

  it('calls abortMerge() when the "Abort Merge" button is clicked', () => {
    let abortMerge = jasmine.createSpy('abortMerge');
    let view = renderCommitView({ abortMerge, stagedChangesExist: true, isMerging: true });
    view.find('.github-CommitView-abortMerge')!.click();
    assert.equal(abortMerge.callCount, 1);
  });

  describe('the commit preview button', () => {
    it('is enabled only when there are staged changes', () => {
      let view = renderCommitView({ stagedChangesExist: true });
      assert.isFalse(view.previewButton().disabled);
      view.setProps({ stagedChangesExist: false });
      assert.isTrue(view.previewButton().disabled);
    });

    it('calls toggleCommitPreview() when clicked', () => {
      let toggleCommitPreview = jasmine.createSpy('toggleCommitPreview');
      let view = renderCommitView({ toggleCommitPreview, stagedChangesExist: true });
      view.previewButton().click();
      assert.isTrue(toggleCommitPreview.wasCalled);
    });

    it('describes what clicking it will do', () => {
      let view = renderCommitView();
      assert.strictEqual(view.previewButton().textContent, 'See All Staged Changes');
      view.setProps({ commitPreviewActive: true });
      assert.strictEqual(view.previewButton().textContent, 'Hide All Staged Changes');
      view.setProps({ commitPreviewActive: false });
      assert.strictEqual(view.previewButton().textContent, 'See All Staged Changes');
    });
  });

  // Replaces the original's advanceFocusFrom/retreatFocusFrom tests: each row
  // is a state, a starting stop, a direction, and where focus should land.
  describe('moving focus with core:focus-next and core:focus-previous', () => {
    type State = {
      staged?: boolean;
      message?: string;
      merging?: boolean;
      committing?: boolean;
      coAuthors?: boolean;
    };
    type Row = [string, State, string, 'forward' | 'backward', string];

    const READY: State = { staged: true, message: 'a message' };

    const rows: Row[] = [
      // Advancing.
      ['preview button → editor', { staged: true }, COMMIT_PREVIEW_BUTTON, 'forward', COMMIT_EDITOR],
      ['editor → recent commits while committing', { ...READY, committing: true }, COMMIT_EDITOR, 'forward', RECENT_COMMIT],
      ['editor → commit button when it is enabled', READY, COMMIT_EDITOR, 'forward', COMMIT_BUTTON],
      ['editor → recent commits when the commit button is disabled', {}, COMMIT_EDITOR, 'forward', RECENT_COMMIT],
      ['editor → co-author input when it is open', { coAuthors: true }, COMMIT_EDITOR, 'forward', COAUTHOR_INPUT],
      ['editor → Abort Merge while merging', { merging: true }, COMMIT_EDITOR, 'forward', ABORT_MERGE_BUTTON],
      ['co-author input → recent commits', { coAuthors: true }, COAUTHOR_INPUT, 'forward', RECENT_COMMIT],
      ['co-author input → commit button when it is enabled', { ...READY, coAuthors: true }, COAUTHOR_INPUT, 'forward', COMMIT_BUTTON],
      ['co-author input → Abort Merge while merging', { coAuthors: true, merging: true }, COAUTHOR_INPUT, 'forward', ABORT_MERGE_BUTTON],
      ['Abort Merge → recent commits', { merging: true }, ABORT_MERGE_BUTTON, 'forward', RECENT_COMMIT],
      ['Abort Merge → commit button when it is enabled', { ...READY, merging: true }, ABORT_MERGE_BUTTON, 'forward', COMMIT_BUTTON],
      ['commit button → recent commits', READY, COMMIT_BUTTON, 'forward', RECENT_COMMIT],

      // Retreating.
      ['commit button → Abort Merge while merging', { ...READY, merging: true }, COMMIT_BUTTON, 'backward', ABORT_MERGE_BUTTON],
      ['commit button → editor', READY, COMMIT_BUTTON, 'backward', COMMIT_EDITOR],
      ['commit button → co-author input when it is open', { ...READY, coAuthors: true }, COMMIT_BUTTON, 'backward', COAUTHOR_INPUT],
      ['Abort Merge → co-author input when it is open', { merging: true, coAuthors: true }, ABORT_MERGE_BUTTON, 'backward', COAUTHOR_INPUT],
      ['Abort Merge → editor', { merging: true }, ABORT_MERGE_BUTTON, 'backward', COMMIT_EDITOR],
      ['co-author input → editor', { coAuthors: true }, COAUTHOR_INPUT, 'backward', COMMIT_EDITOR],
      ['editor → preview button', { staged: true }, COMMIT_EDITOR, 'backward', COMMIT_PREVIEW_BUTTON],
      ['preview button → staging view', { staged: true }, COMMIT_PREVIEW_BUTTON, 'backward', STAGING],

      // Entering the commit view backward lands on its last available stop
      // (the original's `CommitView.lastFocus`).
      ['recent commits → commit button when it is enabled', READY, RECENT_COMMIT, 'backward', COMMIT_BUTTON],
      ['recent commits → Abort Merge while merging', { merging: true }, RECENT_COMMIT, 'backward', ABORT_MERGE_BUTTON],
      ['recent commits → co-author input when it is open', { coAuthors: true }, RECENT_COMMIT, 'backward', COAUTHOR_INPUT],
      ['recent commits → editor otherwise', {}, RECENT_COMMIT, 'backward', COMMIT_EDITOR],

      // Port change: a disabled preview button (nothing staged) is skipped.
      // The original moved "to" it and left focus in the staging view.
      ['staging view → editor when nothing is staged', {}, STAGING, 'forward', COMMIT_EDITOR]
    ];

    for (let [name, state, from, direction, expected] of rows) {
      it(name, async () => {
        let view = renderCommitView({
          stagedChangesExist: !!state.staged,
          isMerging: !!state.merging,
          isCommitting: !!state.committing,
          messageBuffer: new TextBuffer({ text: state.message ?? '' })
        });
        if (state.coAuthors) view.toggleCoAuthors();

        assert.isTrue(await view.group.focus(from), `focus to land on ${from}`);
        assert.strictEqual(view.focusedStop(), from);

        await view.group.move(direction);

        assert.strictEqual(view.focusedStop(), expected);
      });
    }

    describe('leaving the staging view', () => {
      it('stays in the staging view while there is another list to activate', async () => {
        let view = renderCommitView(
          { stagedChangesExist: true },
          {
            unstagedChanges: [{ filePath: 'a.txt', status: 'modified' }],
            stagedChanges: [{ filePath: 'b.txt', status: 'modified' }]
          } as Partial<StagingViewProps>
        );
        await view.group.focus(STAGING);
        await view.group.move('forward');
        assert.strictEqual(view.focusedStop(), STAGING);
        assert.isTrue(
          view.find('.github-StagedChanges')!.classList.contains('is-focused')
        );
      });

      it('moves to the commit view from the last list', async () => {
        let view = renderCommitView(
          { stagedChangesExist: true },
          {
            unstagedChanges: [{ filePath: 'a.txt', status: 'modified' }],
            stagedChanges: [{ filePath: 'b.txt', status: 'modified' }]
          } as Partial<StagingViewProps>
        );
        await view.group.focus(STAGING);
        await view.group.move('forward');
        await view.group.move('forward');
        assert.strictEqual(view.focusedStop(), COMMIT_PREVIEW_BUTTON);
      });
    });
  });

  // `GitTabItem#restoreFocus` focuses the last-focused stop, falling back to
  // the editor.
  describe('restoring focus', () => {
    let restore = (view: ReturnType<typeof renderCommitView>, id: string) =>
      view.group.focus(id, COMMIT_EDITOR);

    it('to the commit preview button', async () => {
      let view = renderCommitView({ stagedChangesExist: true });
      assert.isTrue(await restore(view, COMMIT_PREVIEW_BUTTON));
      assert.strictEqual(view.focusedStop(), COMMIT_PREVIEW_BUTTON);
    });

    it('to the editor', async () => {
      let view = renderCommitView();
      assert.isTrue(await restore(view, COMMIT_EDITOR));
      assert.strictEqual(view.focusedStop(), COMMIT_EDITOR);
    });

    it('to the start of the editor when a template is present', async () => {
      let view = renderCommitView({
        messageBuffer: new TextBuffer({ text: '# Template text here' })
      });
      assert.isTrue(await restore(view, COMMIT_EDITOR));
      assert.deepEqual(
        view
          .editorElement()
          .getModel()
          .getCursorBufferPositions()
          .map((p) => p.serialize()),
        [[0, 0]]
      );
    });

    it('to the Abort Merge button', async () => {
      let view = renderCommitView({ isMerging: true });
      assert.isTrue(await restore(view, ABORT_MERGE_BUTTON));
      assert.strictEqual(view.focusedStop(), ABORT_MERGE_BUTTON);
    });

    it('to the commit button', async () => {
      let view = renderCommitView({
        stagedChangesExist: true,
        messageBuffer: new TextBuffer({ text: 'non-empty' })
      });
      assert.isTrue(await restore(view, COMMIT_BUTTON));
      assert.strictEqual(view.focusedStop(), COMMIT_BUTTON);
    });

    it('to the co-author input', async () => {
      let view = renderCommitView();
      view.toggleCoAuthors();
      assert.isTrue(await restore(view, COAUTHOR_INPUT));
      assert.strictEqual(view.focusedStop(), COAUTHOR_INPUT);
    });

    it('to the editor when the named element is no longer rendered', async () => {
      let view = renderCommitView();
      assert.isTrue(await restore(view, ABORT_MERGE_BUTTON));
      assert.strictEqual(view.focusedStop(), COMMIT_EDITOR);

      (document.activeElement as HTMLElement | null)?.blur();
      assert.isTrue(await restore(view, COAUTHOR_INPUT));
      assert.strictEqual(view.focusedStop(), COMMIT_EDITOR);
    });
  });
});
