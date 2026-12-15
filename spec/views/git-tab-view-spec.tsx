import { Disposable, TextBuffer, TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import GitTabItem from '../../lib/items/git-tab-item';
import GitTabItemContext from '../../lib/items/git-tab-item-context';
import { FocusableGroupContext } from '../../lib/focusable-group';
import { NULL_BRANCH } from '../../lib/models/branch';
import Commit from '../../lib/models/commit';
import ResolutionProgress from '../../lib/models/conflicts/resolution-progress';
import Repository from '../../lib/models/repository';
import { COMMIT_EDITOR, COMMIT_PREVIEW_BUTTON } from '../../lib/views/commit-view';
import GitTabView from '../../lib/views/git-tab-view';
import { RECENT_COMMIT } from '../../lib/views/recent-commits-view';
import { STAGING } from '../../lib/views/staging-view';

import { commitBuilder } from '../builder/commit';
import { assert, buildRepository, calledWith, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof GitTabView>;

// Port changes: the original's focus methods (getFocus, setFocus,
// advanceFocus, retreatFocus) are gone. Each stop now registers itself with
// the `FocusableGroup` that `GitTabItem` owns, and the rules for where focus
// goes from each stop are covered by the CommitView spec's focus suite (which
// renders the same three components in one group). These cases cover what
// GitTabView itself wires up: the focus commands on its root, recording the
// last focus, and blurring. The imperative focusAndSelect* methods moved to
// `GitTabItem`, so those cases call it. Dropped: the "refs unavailable"
// no-op cases (React refs).

describe('GitTabView', () => {
  let repository: Repository;

  beforeEach(async () => {
    jasmine.useRealClock();
    repository = await buildRepository(await cloneRepository());
  });

  function build(overrides: Partial<Props> = {}) {
    let noop = () => {};
    let [props, setProps] = createStore<Props>({
      repository,
      isLoading: false,
      editingIdentity: false,
      usernameBuffer: new TextBuffer(),
      emailBuffer: new TextBuffer(),
      lastCommit: new Commit({ sha: '1234abcd', messageSubject: 'last commit' }),
      currentBranch: NULL_BRANCH,
      recentCommits: [commitBuilder().sha('1234abcd').messageSubject('last commit').build()],
      unstagedChanges: [],
      stagedChanges: [],
      mergeConflicts: [],
      workingDirectoryPath: repository.getWorkingDirectoryPath()!,
      mentionableUsers: [],
      selectedCoAuthors: [],
      updateSelectedCoAuthors: noop,
      resolutionProgress: new ResolutionProgress(),
      toggleIdentityEditor: noop,
      setLocalIdentity: noop,
      setGlobalIdentity: noop,
      closeIdentityEditor: noop,
      openInitializeDialog: noop,
      abortMerge: noop,
      trustRepository: noop,
      commit: noop,
      undoLastCommit: noop,
      prepareToCommit: async () => true,
      resolveAsOurs: noop,
      resolveAsTheirs: noop,
      undoLastDiscard: noop,
      attemptStageAllOperation: noop,
      attemptFileStageOperation: async () => {},
      discardWorkDirChangesForPaths: async () => {},
      openFiles: async () => [],
      changeWorkingDirectory: async () => {},
      contextLocked: false,
      setContextLock: noop,
      onDidChangeWorkDirs: () => new Disposable(),
      getCurrentWorkDirs: () => [repository.getWorkingDirectoryPath()!],
      checkout: noop,
      ...overrides
    } as Props);

    let item = new GitTabItem();
    let result = renderWithPulsar(() => (
      <GitTabItemContext.Provider value={item}>
        <FocusableGroupContext.Provider value={item.focusGroup}>
          <GitTabView {...props} />
        </FocusableGroupContext.Provider>
      </GitTabItemContext.Provider>
    ));
    let find = <T extends HTMLElement = HTMLElement>(selector: string) =>
      result.container.querySelector<T>(selector);
    let stopSelectors: Record<string, string> = {
      [STAGING]: '.github-StagingView',
      [COMMIT_PREVIEW_BUTTON]: '.github-CommitView-commitPreview',
      [COMMIT_EDITOR]: '.github-CommitView-editor',
      [RECENT_COMMIT]: '.github-RecentCommits'
    };
    let focusedStop = () => {
      for (let [id, selector] of Object.entries(stopSelectors)) {
        if (find(selector)?.contains(document.activeElement)) return id;
      }
      return null;
    };
    let dispatchOnFocus = (command: string) =>
      atom.commands.dispatch(document.activeElement as HTMLElement, command);
    return { ...result, item, props, setProps, find, focusedStop, dispatchOnFocus };
  }

  describe('moving focus', () => {
    it('moves forward through the stops on core:focus-next', async () => {
      let view = build();
      await view.item.focusGroup.focus(STAGING);
      assert.strictEqual(view.focusedStop(), STAGING);

      // Nothing is staged, so the preview button is disabled and skipped.
      view.dispatchOnFocus('core:focus-next');
      await waitForCondition(() => view.focusedStop() === COMMIT_EDITOR, 'editor');
    });

    it('moves backward through the stops on core:focus-previous', async () => {
      let view = build();
      await view.item.focusGroup.focus(RECENT_COMMIT);

      // The commit button is disabled (no message, nothing staged).
      view.dispatchOnFocus('core:focus-previous');
      await waitForCondition(() => view.focusedStop() === COMMIT_EDITOR, 'editor');
    });

    it('keeps focus in the recent commits view at the end', async () => {
      let view = build();
      await view.item.focusGroup.focus(RECENT_COMMIT);
      view.dispatchOnFocus('core:focus-next');
      await new Promise((resolve) => setTimeout(resolve, 50));
      assert.strictEqual(view.focusedStop(), RECENT_COMMIT);
    });

    it('lets the command propagate when focus is not on a stop', () => {
      let view = build();
      let hardwrap = view.find('.github-CommitView-hardwrap');
      let target = hardwrap ?? view.find('.github-Project-lock')!;
      target.setAttribute('tabindex', '-1');
      target.focus();
      let propagated = jasmine.createSpy('propagated');
      let sub = atom.commands.add('body', 'core:focus-next', propagated);

      atom.commands.dispatch(target, 'core:focus-next');

      assert.isTrue(propagated.wasCalled);
      sub.dispose();
    });

    it('remembers the last stop that had focus', async () => {
      let view = build();
      await view.item.focusGroup.focus(COMMIT_EDITOR);
      assert.strictEqual(view.item.focusGroup.lastFocusedId, COMMIT_EDITOR);

      // Focus elsewhere in the tab doesn't change it.
      view.find<HTMLButtonElement>('.github-Project-lock')!.focus();
      assert.strictEqual(view.item.focusGroup.lastFocusedId, COMMIT_EDITOR);

      await view.item.restoreFocus();
      assert.strictEqual(view.focusedStop(), COMMIT_EDITOR);
    });
  });

  it('blurs by focusing the workspace center', async () => {
    let editor = await atom.workspace.open(__filename);
    atom.workspace.getLeftDock().activate();
    assert.notStrictEqual(atom.workspace.getActivePaneItem(), editor);

    let view = build();
    atom.commands.dispatch(view.find('.github-Git')!, 'tool-panel:unfocus');

    assert.strictEqual(atom.workspace.getActivePaneItem(), editor);
  });

  // pulsar-edit/github#28
  it('explains an unsafe repository and offers to trust it', () => {
    spyOn(repository, 'isUnsafe').andReturn(true);
    spyOn(repository, 'getUnsafePath').andReturn('/some/repo');
    spyOn(repository, 'getUnsafeRisk').andReturn({
      summary: 'is risky for reasons.',
      detail: ''
    });
    let trustRepository = jasmine.createSpy('trustRepository');
    let { find } = build({ trustRepository });

    let panel = find('.unsafe-repository');
    assert.isNotNull(panel, 'unsafe-repository panel');
    assert.include(panel!.textContent ?? '', '/some/repo is risky for reasons.');
    assert.isNull(find('.no-repository'), 'Create Repository panel');
    assert.isNull(find('.github-StagingView'), 'staging view');

    fireEvent.click(panel!.querySelector('button')!);
    assert.strictEqual(trustRepository.callCount, 1);
  });

  it('renders the identity panel when requested', () => {
    let usernameBuffer = new TextBuffer({ text: 'the user' });
    let emailBuffer = new TextBuffer({ text: 'the@email' });
    let view = build({ editingIdentity: true, usernameBuffer, emailBuffer });

    assert.isNotNull(view.find('.github-GitIdentity'));
    let editors = Array.from(
      view.container.querySelectorAll<TextEditorElement>('.github-GitIdentity atom-text-editor')
    ).map((el) => el.getModel().getText());
    assert.deepEqual(editors, ['the user', 'the@email']);
    // Nothing but the panel (and the header).
    assert.isNull(view.find('.github-StagingView'));
    assert.notInclude(view.find('.github-Git')!.textContent ?? '', 'git identity view');
  });

  describe('selecting staging items through the GitTabItem', () => {
    let unstagedChanges = [{ filePath: 'aaa.txt', status: 'modified' }] as Props['unstagedChanges'];

    function selectedPath(view: ReturnType<typeof build>) {
      return view.find('.github-StagingView-list .is-selected .github-FilePatchListView-path')?.textContent;
    }

    it('selects a staging item without focusing', async () => {
      let view = build({ unstagedChanges });
      let other = view.find<HTMLButtonElement>('.github-Project-lock')!;
      other.focus();

      assert.isTrue(view.item.quietlySelectItem('aaa.txt', 'unstaged'));

      await waitForCondition(() => selectedPath(view) === 'aaa.txt', 'item selected');
      assert.strictEqual(document.activeElement, other);
    });

    it('selects a staging item and focuses itself', async () => {
      let view = build({ unstagedChanges });

      assert.isTrue(await view.item.focusAndSelectStagingItem('aaa.txt', 'unstaged'));

      await waitForCondition(() => selectedPath(view) === 'aaa.txt', 'item selected');
      assert.strictEqual(view.focusedStop(), STAGING);
    });
  });

  it('detects when it has focus', async () => {
    let view = build();
    await view.item.focusGroup.focus(COMMIT_EDITOR);
    assert.isTrue(view.item.focusGroup.owns(document.activeElement));

    (document.activeElement as HTMLElement).blur();
    assert.isFalse(view.item.focusGroup.owns(document.activeElement));
  });

  it('imperatively focuses the commit preview button', async () => {
    let view = build({ stagedChanges: [{ filePath: 'a.txt', status: 'modified' }] as Props['stagedChanges'] });
    assert.isTrue(await view.item.focusAndSelectCommitPreviewButton());
    assert.strictEqual(view.focusedStop(), COMMIT_PREVIEW_BUTTON);
  });

  it('imperatively focuses the recent commits view', async () => {
    let view = build();
    assert.isTrue(await view.item.focusAndSelectRecentCommit());
    assert.strictEqual(view.focusedStop(), RECENT_COMMIT);
  });

  it('calls changeWorkingDirectory when a project is selected', async () => {
    let changeWorkingDirectory = jasmine.createSpy('changeWorkingDirectory').andReturn(Promise.resolve());
    let view = build({
      changeWorkingDirectory,
      getCurrentWorkDirs: () => [repository.getWorkingDirectoryPath()!, '/some-path']
    });
    let select = view.find<HTMLSelectElement>('.github-Project-path')!;
    await waitForCondition(() => select.options.length === 2, 'options render');

    select.value = '/some-path';
    fireEvent.change(select);

    assert.isTrue(calledWith(changeWorkingDirectory, '/some-path'));
  });
});
