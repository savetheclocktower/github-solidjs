'use strict';

var web = require('../../web.js');
var atom$1 = require('atom');
var index = require('../../index3.js');
var lib_focusableGroup = require('../../lib/focusable-group.js');
var lib_models_author = require('../../lib/models/author.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_commit = require('../../lib/models/commit.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_commitView = require('../../lib/views/commit-view.js');
var lib_views_recentCommitsView = require('../../lib/views/recent-commits-view.js');
var lib_views_stagingView = require('../../lib/views/staging-view.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('../../helpers.js');
require('../../index.js');
require('../../_commonjsHelpers.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('path');
require('os');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../event-kit.js');
require('../../package-json.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../index2.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/atom/tooltip.js');
require('../../lib/atom/ui/select.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/co-author-form.js');
require('../../moment.js');
require('../../lib/emoji.js');
require('../../lib/views/time-ago.js');
require('@electron/remote');
require('../../lib/models/composite-list-selection.js');
require('../../lib/models/list-selection.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/items/git-tab-item-context.js');
require('../../lib/views/file-patch-list-item-view.js');
require('../../lib/views/merge-conflict-list-item-view.js');
require('../../lib/solid-setup.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<button class=spec-RecentCommits>recent commits`);
/** Stands in for the recent commits list, the stop after the commit view. */
function RecentCommitsStop() {
  return (() => {
    var _el$ = _tmpl$();
    var _ref$ = lib_focusableGroup.focusStop(lib_views_recentCommitsView.RECENT_COMMIT);
    typeof _ref$ === "function" && web.use(_ref$, _el$);
    return _el$;
  })();
}
/** Selectors for each stop's element, for telling which one has focus. */
const STOP_SELECTORS = {
  [lib_views_stagingView.STAGING]: '.github-StagingView',
  [lib_views_commitView.COMMIT_PREVIEW_BUTTON]: '.github-CommitView-commitPreview',
  [lib_views_commitView.COMMIT_EDITOR]: '.github-CommitView-editor atom-text-editor',
  [lib_views_commitView.COAUTHOR_INPUT]: '.github-CommitView-coAuthorEditorWrapper',
  [lib_views_commitView.ABORT_MERGE_BUTTON]: '.github-CommitView-abortMerge',
  [lib_views_commitView.COMMIT_BUTTON]: '.github-CommitView-commit',
  [lib_views_recentCommitsView.RECENT_COMMIT]: '.spec-RecentCommits'
};
/**
 * Renders a `CommitView` the way the Git tab does: between a `StagingView`
 * and the recent commits list, in one `FocusableGroup`. Change props with
 * `setProps`.
 */
function renderCommitView(overrides = {}, stagingOverrides = {}) {
  let messageBuffer = overrides.messageBuffer ?? new atom$1.TextBuffer();
  let noop = () => {};
  let [props, setProps] = index.createStore({
    lastCommit: new lib_models_commit.default({
      sha: '1234abcd',
      messageSubject: 'commit message'
    }),
    currentBranch: lib_models_branch.NULL_BRANCH,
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
  let group = new lib_focusableGroup.FocusableGroup({
    wrap: false
  });
  let stagingProps = {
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
  let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_focusableGroup.FocusableGroupContext.Provider, {
    value: group,
    get children() {
      return [solid.createComponent(lib_views_stagingView.default, stagingProps), solid.createComponent(lib_views_commitView.default, props), solid.createComponent(RecentCommitsStop, {})];
    }
  }));
  let root = result.container.querySelector('.github-CommitView');
  let find = selector => result.container.querySelector(selector);
  return {
    ...result,
    root,
    group,
    props,
    setProps,
    messageBuffer,
    find,
    editorElement: () => find('.github-CommitView-editor atom-text-editor'),
    commitButton: () => find('.github-CommitView-commit'),
    previewButton: () => find('.github-CommitView-commitPreview'),
    remaining: () => find('.github-CommitView-remaining-characters'),
    toggleCoAuthors: () => find('.github-CommitView-coAuthorToggle').dispatchEvent(new MouseEvent('click', {
      bubbles: true
    })),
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
      spec_helpers.assert.isNotNull(toggle);
      spec_helpers.assert.isFalse(toggle.classList.contains('focused'));
      spec_helpers.assert.isNull(view.find('.github-CommitView-coAuthorEditor'));
      spec_helpers.assert.isNull(view.find('.github-CoAuthorForm'));
    });
    it('renders the co-author input when the toggle is clicked', () => {
      let view = renderCommitView();
      view.toggleCoAuthors();
      spec_helpers.assert.isNotNull(view.find('.github-CommitView-coAuthorEditor'));
      spec_helpers.assert.isTrue(view.find('.github-CommitView-coAuthorToggle').classList.contains('focused'));
    });
    it('hides the co-author input and clears co-authors when the toggle is clicked twice', () => {
      let updateSelectedCoAuthors = jasmine.createSpy('updateSelectedCoAuthors');
      let view = renderCommitView({
        updateSelectedCoAuthors
      });
      view.toggleCoAuthors();
      view.toggleCoAuthors();
      spec_helpers.assert.isNull(view.find('.github-CommitView-coAuthorEditor'));
      spec_helpers.assert.isTrue(spec_helpers.calledWith(updateSelectedCoAuthors, []));
    });
    describe('the co-author picker', () => {
      let mona, hubot;
      let updateSelectedCoAuthors;
      let view;
      beforeEach(() => {
        mona = new lib_models_author.default('mona@lisa.com', 'Mona Lisa', 'mona');
        hubot = new lib_models_author.default('hubot@github.com', 'Hubot', 'hubot');
        updateSelectedCoAuthors = jasmine.createSpy('updateSelectedCoAuthors');
        view = renderCommitView({
          mentionableUsers: [mona, hubot],
          updateSelectedCoAuthors
        });
        view.toggleCoAuthors();
      });
      let type = text => {
        let input = view.find('.solid-select-input');
        input.value = text;
        input.dispatchEvent(new InputEvent('input', {
          bubbles: true
        }));
      };
      let optionTexts = () => Array.from(view.root.querySelectorAll('.solid-select-option'), el => el.textContent);
      let choose = index => view.root.querySelectorAll('.solid-select-option')[index].click();
      it('lists matching people, then an entry to add someone new', () => {
        type('mona');
        spec_helpers.assert.lengthOf(optionTexts(), 2);
        spec_helpers.assert.match(optionTexts()[0], /Mona Lisa/);
        spec_helpers.assert.match(optionTexts()[1], /Add new author/);
      });
      it('reports the chosen co-authors', () => {
        type('hub');
        choose(0);
        spec_helpers.assert.isTrue(spec_helpers.calledWith(updateSelectedCoAuthors, [hubot]));
      });
      it('leaves already-selected people out of the list', () => {
        view.setProps({
          selectedCoAuthors: [mona]
        });
        type('i'); // Matches both "Mona Lisa" and "github".
        spec_helpers.assert.isFalse(optionTexts().some(text => /Mona Lisa/.test(text)));
      });
      it('shows the new co-author form, prefilled, when adding someone new', () => {
        type('Pizza Unicorn');
        choose(optionTexts().length - 1);
        let form = view.find('.github-CoAuthorForm');
        spec_helpers.assert.isNotNull(form);
        spec_helpers.assert.strictEqual(form.querySelector('.github-CoAuthorForm-name')?.value, 'Pizza Unicorn');
        // Not a real co-author until the form is submitted.
        spec_helpers.assert.isFalse(updateSelectedCoAuthors.wasCalled);
      });
      // Keys that Pulsar binds elsewhere. A keystroke reaches the picker's
      // input first, then bubbles to Pulsar's keymap listener on `document`.
      describe('keys that Pulsar also binds', () => {
        let dispatched;
        beforeEach(() => {
          dispatched = [];
          atom.commands.onWillDispatch(event => dispatched.push(event.type));
        });
        let press = key => {
          let input = view.find('.solid-select-input');
          input.dispatchEvent(new KeyboardEvent('keydown', {
            key,
            code: key,
            bubbles: true,
            cancelable: true
          }));
        };
        let listIsOpen = () => !!view.find('.solid-select-list');
        it('picks the highlighted person with Tab, keeping focus in the picker', async () => {
          await view.group.focus(lib_views_commitView.COAUTHOR_INPUT);
          type('hub');
          spec_helpers.assert.isTrue(listIsOpen());
          press('Tab');
          spec_helpers.assert.isTrue(spec_helpers.calledWith(updateSelectedCoAuthors, [hubot]));
          spec_helpers.assert.notInclude(dispatched, 'core:focus-next');
          spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COAUTHOR_INPUT);
        });
        it('moves focus on with Tab when the list is closed', async () => {
          await view.group.focus(lib_views_commitView.COAUTHOR_INPUT);
          spec_helpers.assert.isFalse(listIsOpen());
          press('Tab');
          spec_helpers.assert.include(dispatched, 'core:focus-next');
        });
        it('closes the list with Escape without cancelling', async () => {
          await view.group.focus(lib_views_commitView.COAUTHOR_INPUT);
          type('hub');
          spec_helpers.assert.isTrue(listIsOpen());
          press('Escape');
          spec_helpers.assert.isFalse(listIsOpen());
          spec_helpers.assert.notInclude(dispatched, 'core:cancel');
        });
        it('cancels with Escape when the list is closed', async () => {
          await view.group.focus(lib_views_commitView.COAUTHOR_INPUT);
          spec_helpers.assert.isFalse(listIsOpen());
          press('Escape');
          spec_helpers.assert.include(dispatched, 'core:cancel');
          // Unlike solid-select's own Escape handling, which blurs the input.
          spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COAUTHOR_INPUT);
        });
        it('moves through and picks from the list with the arrow keys and Enter', async () => {
          await view.group.focus(lib_views_commitView.COAUTHOR_INPUT);
          type('i'); // Mona Lisa, Hubot, then "Add new author".
          press('ArrowDown');
          press('Enter');
          spec_helpers.assert.isTrue(spec_helpers.calledWith(updateSelectedCoAuthors, [hubot]));
          spec_helpers.assert.notInclude(dispatched, 'core:move-down');
          spec_helpers.assert.notInclude(dispatched, 'core:confirm');
        });
      });
    });
  });
  describe('when the repo is loading', () => {
    it('disables the commit button', () => {
      let messageBuffer = new atom$1.TextBuffer({
        text: 'even with text'
      });
      let view = renderCommitView({
        lastCommit: lib_models_commit.NULL_COMMIT,
        stagedChangesExist: true,
        messageBuffer
      });
      spec_helpers.assert.isTrue(view.commitButton().disabled);
    });
  });
  it('displays the remaining characters limit based on which line is being edited', async () => {
    let view = renderCommitView();
    let label = () => view.remaining().textContent;
    let has = cls => view.remaining().classList.contains(cls);
    await spec_helpers.waitForCondition(() => label() === '72', 'the initial limit');
    view.messageBuffer.setText('abcde fghij');
    spec_helpers.assert.strictEqual(label(), '61');
    spec_helpers.assert.isFalse(has('is-error'));
    spec_helpers.assert.isFalse(has('is-warning'));
    view.messageBuffer.setText('\nklmno');
    spec_helpers.assert.strictEqual(label(), '∞');
    spec_helpers.assert.isFalse(has('is-error'));
    spec_helpers.assert.isFalse(has('is-warning'));
    view.messageBuffer.setText('abcde\npqrst');
    spec_helpers.assert.strictEqual(label(), '∞');
    view.editorElement().getModel().setCursorBufferPosition([0, 3]);
    spec_helpers.assert.strictEqual(label(), '67');
    spec_helpers.assert.isFalse(has('is-error'));
    spec_helpers.assert.isFalse(has('is-warning'));
    view.setProps({
      stagedChangesExist: true,
      maximumCharacterLimit: 50
    });
    spec_helpers.assert.strictEqual(label(), '45');
    view.messageBuffer.setText('a'.repeat(41));
    spec_helpers.assert.strictEqual(label(), '9');
    spec_helpers.assert.isFalse(has('is-error'));
    spec_helpers.assert.isTrue(has('is-warning'));
    view.messageBuffer.setText('a'.repeat(58));
    spec_helpers.assert.strictEqual(label(), '-8');
    spec_helpers.assert.isTrue(has('is-error'));
    spec_helpers.assert.isFalse(has('is-warning'));
  });
  describe('the commit button', () => {
    let view;
    beforeEach(() => {
      view = renderCommitView({
        stagedChangesExist: true,
        messageBuffer: new atom$1.TextBuffer({
          text: 'something'
        })
      });
    });
    it('is disabled when no changes are staged', () => {
      view.setProps({
        stagedChangesExist: false
      });
      spec_helpers.assert.isTrue(view.commitButton().disabled);
      view.setProps({
        stagedChangesExist: true
      });
      spec_helpers.assert.isFalse(view.commitButton().disabled);
    });
    it('is disabled when there are merge conflicts', () => {
      view.setProps({
        mergeConflictsExist: true
      });
      spec_helpers.assert.isTrue(view.commitButton().disabled);
      view.setProps({
        mergeConflictsExist: false
      });
      spec_helpers.assert.isFalse(view.commitButton().disabled);
    });
    it('is disabled when the commit message is empty', () => {
      view.messageBuffer.setText('');
      spec_helpers.assert.isTrue(view.commitButton().disabled);
      view.messageBuffer.setText('Not empty');
      spec_helpers.assert.isFalse(view.commitButton().disabled);
    });
    it('is disabled when the message is only comments', () => {
      view.messageBuffer.setText('# just a template\n# nothing else');
      spec_helpers.assert.isTrue(view.commitButton().disabled);
    });
    it('displays the current branch name', () => {
      view.setProps({
        currentBranch: new lib_models_branch.default('aw-do-the-stuff')
      });
      spec_helpers.assert.strictEqual(view.commitButton().textContent, 'Commit to aw-do-the-stuff');
    });
    it('indicates when a commit will be detached', () => {
      view.setProps({
        currentBranch: lib_models_branch.default.createDetached('master~3')
      });
      spec_helpers.assert.strictEqual(view.commitButton().textContent, 'Create detached commit');
    });
    it('displays a progress message once a commit takes a while', async () => {
      view.setProps({
        isCommitting: true
      });
      spec_helpers.assert.notEqual(view.commitButton().textContent, 'Working...');
      await spec_helpers.waitForCondition(() => view.commitButton().textContent === 'Working...', 'the progress message', 3000);
      view.setProps({
        isCommitting: false
      });
      spec_helpers.assert.strictEqual(view.commitButton().textContent, 'Commit');
    });
    it('is marked busy immediately while a commit is in progress', () => {
      const button = view.commitButton();
      spec_helpers.assert.isFalse(button.classList.contains('is-busy'));
      view.setProps({
        isCommitting: true
      });
      spec_helpers.assert.isTrue(button.classList.contains('is-busy'));
      view.setProps({
        isCommitting: false
      });
      spec_helpers.assert.isFalse(button.classList.contains('is-busy'));
    });
    it('is not marked busy when disabled for other reasons', () => {
      view.messageBuffer.setText('');
      spec_helpers.assert.isTrue(view.commitButton().disabled);
      spec_helpers.assert.isFalse(view.commitButton().classList.contains('is-busy'));
    });
    it('falls back to "Commit" with no current branch', () => {
      spec_helpers.assert.strictEqual(view.commitButton().textContent, 'Commit');
    });
  });
  describe('committing', () => {
    let commit;
    let prepared;
    let view;
    beforeEach(() => {
      commit = jasmine.createSpy('commit');
      view = renderCommitView({
        stagedChangesExist: true,
        messageBuffer: new atom$1.TextBuffer({
          text: 'Something'
        }),
        prepareToCommit: async () => prepared,
        commit
      });
    });
    let clickCommit = () => view.commitButton().dispatchEvent(new MouseEvent('click', {
      bubbles: true
    }));
    let dispatchCommit = () => atom.commands.dispatch(atom.views.getView(atom.workspace), lib_packageConfig.commandName('commit'));
    describe('when prepareToCommit() resolves true', () => {
      beforeEach(() => {
        prepared = true;
      });
      it('commits the message when the commit button is clicked', async () => {
        clickCommit();
        await spec_helpers.waitForCondition(() => spec_helpers.calledWith(commit, 'Something', [], {
          amend: false
        }));
      });
      it('commits the message when the commit command is dispatched', async () => {
        dispatchCommit();
        await spec_helpers.waitForCondition(() => spec_helpers.calledWith(commit, 'Something', [], {
          amend: false
        }));
      });
      it('amends without requiring staged changes or a message', async () => {
        view.setProps({
          stagedChangesExist: false
        });
        view.messageBuffer.setText('');
        atom.commands.dispatch(atom.views.getView(atom.workspace), lib_packageConfig.commandName('amend-last-commit'));
        await spec_helpers.waitForCondition(() => spec_helpers.calledWith(commit, '', [], {
          amend: true
        }));
      });
    });
    describe('when prepareToCommit() resolves false', () => {
      beforeEach(() => {
        prepared = false;
      });
      it('focuses the editor instead when the commit button is clicked', async () => {
        clickCommit();
        await spec_helpers.waitForCondition(() => view.focusedStop() === lib_views_commitView.COMMIT_EDITOR);
        spec_helpers.assert.isFalse(commit.wasCalled);
      });
      it('focuses the editor instead when the commit command is dispatched', async () => {
        dispatchCommit();
        await spec_helpers.waitForCondition(() => view.focusedStop() === lib_views_commitView.COMMIT_EDITOR);
        spec_helpers.assert.isFalse(commit.wasCalled);
      });
    });
  });
  it('shows the "Abort Merge" button only while merging', () => {
    let view = renderCommitView({
      isMerging: true
    });
    spec_helpers.assert.isNotNull(view.find('.github-CommitView-abortMerge'));
    view.setProps({
      isMerging: false
    });
    spec_helpers.assert.isNull(view.find('.github-CommitView-abortMerge'));
  });
  it('calls abortMerge() when the "Abort Merge" button is clicked', () => {
    let abortMerge = jasmine.createSpy('abortMerge');
    let view = renderCommitView({
      abortMerge,
      stagedChangesExist: true,
      isMerging: true
    });
    view.find('.github-CommitView-abortMerge').click();
    spec_helpers.assert.equal(abortMerge.callCount, 1);
  });
  describe('the commit preview button', () => {
    it('is enabled only when there are staged changes', () => {
      let view = renderCommitView({
        stagedChangesExist: true
      });
      spec_helpers.assert.isFalse(view.previewButton().disabled);
      view.setProps({
        stagedChangesExist: false
      });
      spec_helpers.assert.isTrue(view.previewButton().disabled);
    });
    it('calls toggleCommitPreview() when clicked', () => {
      let toggleCommitPreview = jasmine.createSpy('toggleCommitPreview');
      let view = renderCommitView({
        toggleCommitPreview,
        stagedChangesExist: true
      });
      view.previewButton().click();
      spec_helpers.assert.isTrue(toggleCommitPreview.wasCalled);
    });
    it('describes what clicking it will do', () => {
      let view = renderCommitView();
      spec_helpers.assert.strictEqual(view.previewButton().textContent, 'See All Staged Changes');
      view.setProps({
        commitPreviewActive: true
      });
      spec_helpers.assert.strictEqual(view.previewButton().textContent, 'Hide All Staged Changes');
      view.setProps({
        commitPreviewActive: false
      });
      spec_helpers.assert.strictEqual(view.previewButton().textContent, 'See All Staged Changes');
    });
  });
  // Replaces the original's advanceFocusFrom/retreatFocusFrom tests: each row
  // is a state, a starting stop, a direction, and where focus should land.
  describe('moving focus with core:focus-next and core:focus-previous', () => {
    const READY = {
      staged: true,
      message: 'a message'
    };
    const rows = [
    // Advancing.
    ['preview button → editor', {
      staged: true
    }, lib_views_commitView.COMMIT_PREVIEW_BUTTON, 'forward', lib_views_commitView.COMMIT_EDITOR], ['editor → recent commits while committing', {
      ...READY,
      committing: true
    }, lib_views_commitView.COMMIT_EDITOR, 'forward', lib_views_recentCommitsView.RECENT_COMMIT], ['editor → commit button when it is enabled', READY, lib_views_commitView.COMMIT_EDITOR, 'forward', lib_views_commitView.COMMIT_BUTTON], ['editor → recent commits when the commit button is disabled', {}, lib_views_commitView.COMMIT_EDITOR, 'forward', lib_views_recentCommitsView.RECENT_COMMIT], ['editor → co-author input when it is open', {
      coAuthors: true
    }, lib_views_commitView.COMMIT_EDITOR, 'forward', lib_views_commitView.COAUTHOR_INPUT], ['editor → Abort Merge while merging', {
      merging: true
    }, lib_views_commitView.COMMIT_EDITOR, 'forward', lib_views_commitView.ABORT_MERGE_BUTTON], ['co-author input → recent commits', {
      coAuthors: true
    }, lib_views_commitView.COAUTHOR_INPUT, 'forward', lib_views_recentCommitsView.RECENT_COMMIT], ['co-author input → commit button when it is enabled', {
      ...READY,
      coAuthors: true
    }, lib_views_commitView.COAUTHOR_INPUT, 'forward', lib_views_commitView.COMMIT_BUTTON], ['co-author input → Abort Merge while merging', {
      coAuthors: true,
      merging: true
    }, lib_views_commitView.COAUTHOR_INPUT, 'forward', lib_views_commitView.ABORT_MERGE_BUTTON], ['Abort Merge → recent commits', {
      merging: true
    }, lib_views_commitView.ABORT_MERGE_BUTTON, 'forward', lib_views_recentCommitsView.RECENT_COMMIT], ['Abort Merge → commit button when it is enabled', {
      ...READY,
      merging: true
    }, lib_views_commitView.ABORT_MERGE_BUTTON, 'forward', lib_views_commitView.COMMIT_BUTTON], ['commit button → recent commits', READY, lib_views_commitView.COMMIT_BUTTON, 'forward', lib_views_recentCommitsView.RECENT_COMMIT],
    // Retreating.
    ['commit button → Abort Merge while merging', {
      ...READY,
      merging: true
    }, lib_views_commitView.COMMIT_BUTTON, 'backward', lib_views_commitView.ABORT_MERGE_BUTTON], ['commit button → editor', READY, lib_views_commitView.COMMIT_BUTTON, 'backward', lib_views_commitView.COMMIT_EDITOR], ['commit button → co-author input when it is open', {
      ...READY,
      coAuthors: true
    }, lib_views_commitView.COMMIT_BUTTON, 'backward', lib_views_commitView.COAUTHOR_INPUT], ['Abort Merge → co-author input when it is open', {
      merging: true,
      coAuthors: true
    }, lib_views_commitView.ABORT_MERGE_BUTTON, 'backward', lib_views_commitView.COAUTHOR_INPUT], ['Abort Merge → editor', {
      merging: true
    }, lib_views_commitView.ABORT_MERGE_BUTTON, 'backward', lib_views_commitView.COMMIT_EDITOR], ['co-author input → editor', {
      coAuthors: true
    }, lib_views_commitView.COAUTHOR_INPUT, 'backward', lib_views_commitView.COMMIT_EDITOR], ['editor → preview button', {
      staged: true
    }, lib_views_commitView.COMMIT_EDITOR, 'backward', lib_views_commitView.COMMIT_PREVIEW_BUTTON], ['preview button → staging view', {
      staged: true
    }, lib_views_commitView.COMMIT_PREVIEW_BUTTON, 'backward', lib_views_stagingView.STAGING],
    // Entering the commit view backward lands on its last available stop
    // (the original's `CommitView.lastFocus`).
    ['recent commits → commit button when it is enabled', READY, lib_views_recentCommitsView.RECENT_COMMIT, 'backward', lib_views_commitView.COMMIT_BUTTON], ['recent commits → Abort Merge while merging', {
      merging: true
    }, lib_views_recentCommitsView.RECENT_COMMIT, 'backward', lib_views_commitView.ABORT_MERGE_BUTTON], ['recent commits → co-author input when it is open', {
      coAuthors: true
    }, lib_views_recentCommitsView.RECENT_COMMIT, 'backward', lib_views_commitView.COAUTHOR_INPUT], ['recent commits → editor otherwise', {}, lib_views_recentCommitsView.RECENT_COMMIT, 'backward', lib_views_commitView.COMMIT_EDITOR],
    // Port change: a disabled preview button (nothing staged) is skipped.
    // The original moved "to" it and left focus in the staging view.
    ['staging view → editor when nothing is staged', {}, lib_views_stagingView.STAGING, 'forward', lib_views_commitView.COMMIT_EDITOR]];
    for (let [name, state, from, direction, expected] of rows) {
      it(name, async () => {
        let view = renderCommitView({
          stagedChangesExist: !!state.staged,
          isMerging: !!state.merging,
          isCommitting: !!state.committing,
          messageBuffer: new atom$1.TextBuffer({
            text: state.message ?? ''
          })
        });
        if (state.coAuthors) view.toggleCoAuthors();
        spec_helpers.assert.isTrue(await view.group.focus(from), `focus to land on ${from}`);
        spec_helpers.assert.strictEqual(view.focusedStop(), from);
        await view.group.move(direction);
        spec_helpers.assert.strictEqual(view.focusedStop(), expected);
      });
    }
    describe('leaving the staging view', () => {
      it('stays in the staging view while there is another list to activate', async () => {
        let view = renderCommitView({
          stagedChangesExist: true
        }, {
          unstagedChanges: [{
            filePath: 'a.txt',
            status: 'modified'
          }],
          stagedChanges: [{
            filePath: 'b.txt',
            status: 'modified'
          }]
        });
        await view.group.focus(lib_views_stagingView.STAGING);
        await view.group.move('forward');
        spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_stagingView.STAGING);
        spec_helpers.assert.isTrue(view.find('.github-StagedChanges').classList.contains('is-focused'));
      });
      it('moves to the commit view from the last list', async () => {
        let view = renderCommitView({
          stagedChangesExist: true
        }, {
          unstagedChanges: [{
            filePath: 'a.txt',
            status: 'modified'
          }],
          stagedChanges: [{
            filePath: 'b.txt',
            status: 'modified'
          }]
        });
        await view.group.focus(lib_views_stagingView.STAGING);
        await view.group.move('forward');
        await view.group.move('forward');
        spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COMMIT_PREVIEW_BUTTON);
      });
    });
  });
  // `GitTabItem#restoreFocus` focuses the last-focused stop, falling back to
  // the editor.
  describe('restoring focus', () => {
    let restore = (view, id) => view.group.focus(id, lib_views_commitView.COMMIT_EDITOR);
    it('to the commit preview button', async () => {
      let view = renderCommitView({
        stagedChangesExist: true
      });
      spec_helpers.assert.isTrue(await restore(view, lib_views_commitView.COMMIT_PREVIEW_BUTTON));
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COMMIT_PREVIEW_BUTTON);
    });
    it('to the editor', async () => {
      let view = renderCommitView();
      spec_helpers.assert.isTrue(await restore(view, lib_views_commitView.COMMIT_EDITOR));
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COMMIT_EDITOR);
    });
    it('to the start of the editor when a template is present', async () => {
      let view = renderCommitView({
        messageBuffer: new atom$1.TextBuffer({
          text: '# Template text here'
        })
      });
      spec_helpers.assert.isTrue(await restore(view, lib_views_commitView.COMMIT_EDITOR));
      spec_helpers.assert.deepEqual(view.editorElement().getModel().getCursorBufferPositions().map(p => p.serialize()), [[0, 0]]);
    });
    it('to the Abort Merge button', async () => {
      let view = renderCommitView({
        isMerging: true
      });
      spec_helpers.assert.isTrue(await restore(view, lib_views_commitView.ABORT_MERGE_BUTTON));
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.ABORT_MERGE_BUTTON);
    });
    it('to the commit button', async () => {
      let view = renderCommitView({
        stagedChangesExist: true,
        messageBuffer: new atom$1.TextBuffer({
          text: 'non-empty'
        })
      });
      spec_helpers.assert.isTrue(await restore(view, lib_views_commitView.COMMIT_BUTTON));
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COMMIT_BUTTON);
    });
    it('to the co-author input', async () => {
      let view = renderCommitView();
      view.toggleCoAuthors();
      spec_helpers.assert.isTrue(await restore(view, lib_views_commitView.COAUTHOR_INPUT));
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COAUTHOR_INPUT);
    });
    it('to the editor when the named element is no longer rendered', async () => {
      let view = renderCommitView();
      spec_helpers.assert.isTrue(await restore(view, lib_views_commitView.ABORT_MERGE_BUTTON));
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COMMIT_EDITOR);
      document.activeElement?.blur();
      spec_helpers.assert.isTrue(await restore(view, lib_views_commitView.COAUTHOR_INPUT));
      spec_helpers.assert.strictEqual(view.focusedStop(), lib_views_commitView.COMMIT_EDITOR);
    });
  });
});
