'use strict';

var web = require('../../web.js');
var index = require('../../index5.js');
var moment = require('../../moment.js');
var index$1 = require('../../index3.js');
var lib_focusableGroup = require('../../lib/focusable-group.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_recentCommitsView = require('../../lib/views/recent-commits-view.js');
var spec_builder_commit = require('../builder/commit.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../package-json.js');
require('../../index2.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/emoji.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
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
require('../../lib/models/author.js');
require('../../lib/views/time-ago.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../builder/patch.js');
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
require('../../lib/models/branch.js');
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

var _tmpl$ = /*#__PURE__*/web.template(`<button class=spec-PreviousStop>`);
/** Stands in for the commit view, the stop before the recent commits list. */
function PreviousStop() {
  return (() => {
    var _el$ = _tmpl$();
    var _ref$ = lib_focusableGroup.focusStop('previous');
    typeof _ref$ === "function" && web.use(_ref$, _el$);
    return _el$;
  })();
}
// Port changes: the clipboard comes from the Atom environment instead of a
// prop. The focus cases run in a real `FocusableGroup` instead of calling the
// view's old advanceFocusFrom/retreatFocusFrom methods.
describe('RecentCommitsView', () => {
  function build(overrides = {}) {
    let [props, setProps] = index$1.createStore({
      commits: [],
      isLoading: false,
      selectedCommitSha: '',
      undoLastCommit: () => {},
      openCommit: () => {},
      selectNextCommit: () => {},
      selectPreviousCommit: () => {},
      ...overrides
    });
    let group = new lib_focusableGroup.FocusableGroup({
      wrap: false
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_focusableGroup.FocusableGroupContext.Provider, {
      value: group,
      get children() {
        return [solid.createComponent(PreviousStop, {}), solid.createComponent(lib_views_recentCommitsView.default, props)];
      }
    }));
    let root = result.container.querySelector('.github-RecentCommits');
    let rows = () => Array.from(root.querySelectorAll('.github-RecentCommit'));
    return {
      ...result,
      props,
      setProps,
      group,
      root,
      rows
    };
  }
  it('shows a placeholder while commits are empty and loading', () => {
    let {
      rows,
      root
    } = build({
      commits: [],
      isLoading: true
    });
    spec_helpers.assert.lengthOf(rows(), 0);
    spec_helpers.assert.strictEqual(root.querySelector('.github-RecentCommits-message').textContent, 'Recent commits');
  });
  it('shows a prompting message while commits are empty and not loading', () => {
    let {
      rows,
      root
    } = build({
      commits: [],
      isLoading: false
    });
    spec_helpers.assert.lengthOf(rows(), 0);
    spec_helpers.assert.strictEqual(root.querySelector('.github-RecentCommits-message').textContent, 'Make your first commit');
  });
  it('renders a RecentCommitView for each commit', () => {
    let commits = ['1', '2', '3'].map(sha => spec_builder_commit.commitBuilder().sha(sha).messageSubject(`subject ${sha}`).build());
    let {
      rows
    } = build({
      commits
    });
    spec_helpers.assert.deepEqual(rows().map(row => row.querySelector('.github-RecentCommit-message').textContent), ['subject 1', 'subject 2', 'subject 3']);
  });
  it('scrolls the selected RecentCommitView into visibility', () => {
    let commits = ['0', '1', '2', '3'].map(sha => spec_builder_commit.commitBuilder().sha(sha).build());
    let {
      rows,
      setProps
    } = build({
      commits,
      selectedCommitSha: '1'
    });
    let scrollSpy = spyOn(rows()[3], 'scrollIntoViewIfNeeded');
    setProps({
      selectedCommitSha: '3'
    });
    spec_helpers.assert.isTrue(spec_helpers.calledWith(scrollSpy, false));
  });
  it('renders emojis in the commit subject', () => {
    let commits = [spec_builder_commit.commitBuilder().messageSubject(':heart: :shirt: :smile:').build()];
    let {
      root
    } = build({
      commits
    });
    spec_helpers.assert.strictEqual(root.querySelector('.github-RecentCommit-message').textContent, '❤️ 👕 😄');
  });
  it('renders an avatar corresponding to the GitHub user who authored the commit', () => {
    let commits = ['thr&ee@z.com', 'two@y.com', 'one@x.com'].map((authorEmail, i) => spec_builder_commit.commitBuilder().sha(`1111111111${i}`).addAuthor(authorEmail, authorEmail).build());
    let {
      root
    } = build({
      commits
    });
    spec_helpers.assert.deepEqual(Array.from(root.querySelectorAll('img.github-RecentCommit-avatar')).map(img => img.getAttribute('src')), ['https://avatars.githubusercontent.com/u/e?email=thr%26ee%40z.com&s=32', 'https://avatars.githubusercontent.com/u/e?email=two%40y.com&s=32', 'https://avatars.githubusercontent.com/u/e?email=one%40x.com&s=32']);
  });
  it('renders multiple avatars for co-authored commits', () => {
    let commits = [spec_builder_commit.commitBuilder().addAuthor('thr&ee@z.com', 'thr&ee').addCoAuthor('two@y.com', 'One').addCoAuthor('one@x.com', 'Two').build()];
    let {
      root
    } = build({
      commits
    });
    spec_helpers.assert.deepEqual(Array.from(root.querySelectorAll('img.github-RecentCommit-avatar')).map(img => img.getAttribute('src')), ['https://avatars.githubusercontent.com/u/e?email=thr%26ee%40z.com&s=32', 'https://avatars.githubusercontent.com/u/e?email=two%40y.com&s=32', 'https://avatars.githubusercontent.com/u/e?email=one%40x.com&s=32']);
  });
  it("renders the commit's relative age", () => {
    let commit = spec_builder_commit.commitBuilder().authorDate(1519848555).build();
    let {
      root
    } = build({
      commits: [commit]
    });
    let time = root.querySelector('.github-RecentCommit-time');
    spec_helpers.assert.strictEqual(time.getAttribute('title'), moment.moment(1519848555000).format('MMM Do, YYYY'));
    spec_helpers.assert.isTrue(time.textContent.length > 0);
  });
  it('renders emoji in the title attribute', () => {
    let commit = spec_builder_commit.commitBuilder().messageSubject(':heart:').messageBody('and a commit body').build();
    let {
      root
    } = build({
      commits: [commit]
    });
    spec_helpers.assert.strictEqual(root.querySelector('.github-RecentCommit-message').getAttribute('title'), '❤️\n\nand a commit body');
  });
  it('renders the full commit message in a title attribute', () => {
    let commit = spec_builder_commit.commitBuilder().messageSubject('really really really really really really really long').messageBody('and a commit body').build();
    let {
      root
    } = build({
      commits: [commit]
    });
    spec_helpers.assert.strictEqual(root.querySelector('.github-RecentCommit-message').getAttribute('title'), 'really really really really really really really long\n\nand a commit body');
  });
  it('opens a commit on click, preserving keyboard focus', () => {
    let openCommit = jasmine.createSpy('openCommit');
    let commits = ['0', '1', '2'].map(sha => spec_builder_commit.commitBuilder().sha(sha).build());
    let {
      rows
    } = build({
      commits,
      openCommit,
      selectedCommitSha: '2'
    });
    index.fireEvent.click(rows()[1]);
    spec_helpers.assert.isTrue(spec_helpers.calledWith(openCommit, {
      sha: '1',
      preserveFocus: true
    }));
  });
  describe('keybindings', () => {
    it('advances to the next commit on core:move-down', () => {
      let selectNextCommit = jasmine.createSpy('selectNextCommit');
      let {
        root
      } = build({
        selectNextCommit
      });
      atom.commands.dispatch(root, 'core:move-down');
      spec_helpers.assert.isTrue(selectNextCommit.wasCalled);
    });
    it('retreats to the previous commit on core:move-up', () => {
      let selectPreviousCommit = jasmine.createSpy('selectPreviousCommit');
      let {
        root
      } = build({
        selectPreviousCommit
      });
      atom.commands.dispatch(root, 'core:move-up');
      spec_helpers.assert.isTrue(selectPreviousCommit.wasCalled);
    });
    it('opens the currently selected commit and does not preserve focus on github:dive', () => {
      let openCommit = jasmine.createSpy('openCommit');
      let {
        root
      } = build({
        openCommit,
        selectedCommitSha: '1234'
      });
      atom.commands.dispatch(root, lib_packageConfig.commandName('dive'));
      spec_helpers.assert.isTrue(spec_helpers.calledWith(openCommit, {
        sha: '1234',
        preserveFocus: false
      }));
    });
  });
  describe('focus management', () => {
    it('keeps focus when advancing', async () => {
      let {
        group,
        root
      } = build();
      spec_helpers.assert.isTrue(await group.focus(lib_views_recentCommitsView.RECENT_COMMIT));
      await group.move('forward');
      spec_helpers.assert.strictEqual(document.activeElement, root);
    });
    it('retreats focus to the CommitView when retreating', async () => {
      let {
        group,
        container
      } = build();
      await group.focus(lib_views_recentCommitsView.RECENT_COMMIT);
      await group.move('backward');
      spec_helpers.assert.strictEqual(document.activeElement, container.querySelector('.spec-PreviousStop'));
    });
    it('does nothing from a focus outside the group', async () => {
      let {
        group,
        root
      } = build();
      let outside = document.createElement('button');
      root.parentElement.appendChild(outside);
      outside.focus();
      await group.move('forward');
      spec_helpers.assert.strictEqual(document.activeElement, outside);
      await group.move('backward');
      spec_helpers.assert.strictEqual(document.activeElement, outside);
    });
  });
  describe('copying details of a commit', () => {
    let rows;
    let write;
    beforeEach(() => {
      let commits = [spec_builder_commit.commitBuilder().sha('0000').messageSubject('subject 0').build(), spec_builder_commit.commitBuilder().sha('1111').messageSubject('subject 1').build(), spec_builder_commit.commitBuilder().sha('2222').messageSubject('subject 2').build()];
      write = spyOn(atom.clipboard, 'write');
      ({
        rows
      } = build({
        commits
      }));
    });
    it('copies the commit sha on github:copy-commit-sha', () => {
      atom.commands.dispatch(rows()[1], lib_packageConfig.commandName('copy-commit-sha'));
      spec_helpers.assert.isTrue(spec_helpers.calledWith(write, '1111'));
    });
    it('copies the commit subject on github:copy-commit-subject', () => {
      atom.commands.dispatch(rows()[1], lib_packageConfig.commandName('copy-commit-subject'));
      spec_helpers.assert.isTrue(spec_helpers.calledWith(write, 'subject 1'));
    });
  });
});
