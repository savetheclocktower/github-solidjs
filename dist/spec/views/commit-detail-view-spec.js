'use strict';

var index = require('../../index5.js');
var moment = require('../../moment.js');
var index$1 = require('../../index3.js');
var lib_models_commit = require('../../lib/models/commit.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_commitDetailView = require('../../lib/views/commit-detail-view.js');
var spec_builder_commit = require('../builder/commit.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/models/author.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
require('../../lib/models/patch/file.js');
require('../../lib/models/patch/file-patch.js');
require('atom');
require('../../helpers.js');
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
require('../../package-json.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/endpoint.js');
require('../../lib/emoji.js');
require('../../lib/atom/commands.js');
require('../../lib/atom-environment.js');
require('../../lib/controllers/multi-file-patch-controller.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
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
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/views/multi-file-patch-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/controllers/comment-gutter-decoration-controller.js');
require('../../lib/items/reviews-item.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/file-patch-header-view.js');
require('../../lib/atom/button.js');
require('../../lib/views/file-patch-meta-view.js');
require('../../lib/views/hunk-header-view.js');
require('../../keystroke.js');
require('../../lib/atom/tooltip.js');
require('../builder/patch.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../../lib/action-pipeline.js');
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

// Port changes: the view passes only `repository`, `itemType`, and `refEditor`
// through to its MultiFilePatchController (no blanket prop forwarding), so
// "passes unrecognized props" checks that `refEditor` arrives. `itemType` is
// checked by its effect on the embedded diff. `getAuthorInfo` is no longer a
// method; its cases read the rendered author line.
describe('CommitDetailView', () => {
  let repository;
  beforeEach(async () => {
    jasmine.useRealClock();
    repository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository('multiple-commits'));
  });
  /** A commit whose diff has one file with one hunk. */
  function withDiff() {
    return spec_builder_commit.commitBuilder().setMultiFileDiff(mfp => mfp.addFilePatch(fp => {
      fp.setOldFile(f => f.path('file.txt'));
      fp.addHunk(h => h.unchanged('0000').added('0001').deleted('0002'));
    }));
  }
  function build(overrides = {}) {
    let [props, setProps] = index$1.createStore({
      repository,
      commit: withDiff().build(),
      currentRemote: new lib_models_remote.default('origin', 'git@github.com:atom/github'),
      messageCollapsible: false,
      messageOpen: true,
      isCommitPushed: true,
      itemType: 'CommitDetailItem',
      destroy: () => {},
      toggleMessage: () => {},
      surfaceCommit: () => {},
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_views_commitDetailView, props));
    let find = selector => result.container.querySelector(selector);
    let findAll = selector => Array.from(result.container.querySelectorAll(selector));
    return {
      ...result,
      setProps,
      find,
      findAll
    };
  }
  it('has a MultiFilePatchController that its itemType set', () => {
    let {
      find
    } = build({
      itemType: 'CommitDetailItem'
    });
    // In a CommitDetailItem, the file headers have no staging buttons.
    spec_helpers.assert.isNotNull(find('.github-FilePatchView-header'));
    spec_helpers.assert.isNull(find('.github-FilePatchView-header .btn-group'));
  });
  it('passes refEditor through to the embedded diff', async () => {
    let refEditor = jasmine.createSpy('refEditor');
    build({
      refEditor
    });
    await spec_helpers.waitForCondition(() => refEditor.wasCalled, 'editor reported');
    spec_helpers.assert.isTrue(typeof refEditor.mostRecentCall.args[0].getText === 'function');
  });
  it('renders commit details properly', () => {
    let commit = withDiff().sha('420').addAuthor('very@nice.com', 'Forthe Win').authorDate(moment.moment().subtract(2, 'days').unix()).messageSubject('subject').messageBody('body').build();
    let {
      find
    } = build({
      commit
    });
    spec_helpers.assert.strictEqual(find('.github-CommitDetailView-title').textContent, 'subject');
    spec_helpers.assert.strictEqual(find('.github-CommitDetailView-moreText').textContent, 'body');
    spec_helpers.assert.strictEqual(find('.github-CommitDetailView-metaText').textContent, 'Forthe Win committed 2 days ago');
    spec_helpers.assert.strictEqual(find('.github-CommitDetailView-sha').textContent, '420');
    spec_helpers.assert.strictEqual(find('.github-CommitDetailView-sha a').getAttribute('href'), 'https://github.com/atom/github/commit/420');
    spec_helpers.assert.strictEqual(find('img.github-RecentCommit-avatar').getAttribute('src'), 'https://avatars.githubusercontent.com/u/e?email=very%40nice.com&s=32');
  });
  it('renders multiple avatars for co-authored commit', () => {
    let commit = withDiff().addAuthor('blaze@it.com', 'blaze').addCoAuthor('two@coauthor.com', 'two').addCoAuthor('three@coauthor.com', 'three').build();
    let {
      findAll
    } = build({
      commit
    });
    spec_helpers.assert.deepEqual(findAll('img.github-RecentCommit-avatar').map(img => img.getAttribute('src')), ['https://avatars.githubusercontent.com/u/e?email=blaze%40it.com&s=32', 'https://avatars.githubusercontent.com/u/e?email=two%40coauthor.com&s=32', 'https://avatars.githubusercontent.com/u/e?email=three%40coauthor.com&s=32']);
  });
  it('handles noreply email addresses', () => {
    let commit = withDiff().addAuthor('1234+username@users.noreply.github.com', 'noreply').build();
    let {
      find
    } = build({
      commit
    });
    spec_helpers.assert.strictEqual(find('img.github-CommitDetailView-avatar').getAttribute('src'), 'https://avatars.githubusercontent.com/u/1234?s=32');
  });
  describe('dotcom link rendering', () => {
    let shaElement = h => h.find('.github-CommitDetailView-sha');
    it('renders a link to GitHub', () => {
      let h = build({
        commit: withDiff().sha('0123').build(),
        currentRemote: new lib_models_remote.default('dotcom', 'git@github.com:atom/github'),
        isCommitPushed: true
      });
      let link = shaElement(h).querySelector('a');
      spec_helpers.assert.strictEqual(link.textContent, '0123');
      spec_helpers.assert.strictEqual(link.getAttribute('href'), 'https://github.com/atom/github/commit/0123');
    });
    it('omits the link if there is no current remote', () => {
      let h = build({
        commit: withDiff().sha('0123').build(),
        currentRemote: lib_models_remote.NULL_REMOTE,
        isCommitPushed: true
      });
      spec_helpers.assert.isNull(shaElement(h).querySelector('a'));
      spec_helpers.assert.strictEqual(shaElement(h).textContent, '0123');
    });
    it('omits the link if the current remote is not a GitHub remote', () => {
      let h = build({
        commit: withDiff().sha('0123').build(),
        currentRemote: new lib_models_remote.default('elsewhere', 'git@somehost.com:atom/github'),
        isCommitPushed: true
      });
      spec_helpers.assert.isNull(shaElement(h).querySelector('a'));
      spec_helpers.assert.strictEqual(shaElement(h).textContent, '0123');
    });
    it('omits the link if the commit is not pushed', () => {
      let h = build({
        commit: withDiff().sha('0123').build(),
        currentRemote: new lib_models_remote.default('dotcom', 'git@github.com:atom/github'),
        isCommitPushed: false
      });
      spec_helpers.assert.isNull(shaElement(h).querySelector('a'));
      spec_helpers.assert.strictEqual(shaElement(h).textContent, '0123');
    });
  });
  describe('the author line', () => {
    let authorLine = commit => {
      let {
        find
      } = build({
        commit
      });
      return find('.github-CommitDetailView-metaText').textContent.replace(/ committed .*$/, '');
    };
    it('shows only the author when there are no co-authors', () => {
      let commit = withDiff().addAuthor('steven@universe.com', 'Steven Universe').build();
      spec_helpers.assert.strictEqual(authorLine(commit), 'Steven Universe');
    });
    it('shows the author and the co-author when there is one', () => {
      let commit = withDiff().addAuthor('ruby@universe.com', 'Ruby').addCoAuthor('sapphire@thecrystalgems.party', 'Sapphire').build();
      spec_helpers.assert.strictEqual(authorLine(commit), 'Ruby and Sapphire');
    });
    it('shows the author and the number of co-authors when there are several', () => {
      let commit = withDiff().addAuthor('amethyst@universe.com', 'Amethyst').addCoAuthor('peri@youclods.horse', 'Peridot').addCoAuthor('p@pinkhair.club', 'Pearl').build();
      spec_helpers.assert.strictEqual(authorLine(commit), 'Amethyst and 2 others');
    });
  });
  describe('commit message collapsibility', () => {
    let shortMessage = spec_helpers.dedentJs`
      if every pork chop was perfect...

      we wouldn't have hot dogs!
      🌭🌭🌭🌭🌭🌭🌭
    `;
    let longMessage = 'this message is really really really\n';
    while (longMessage.length < lib_models_commit.default.LONG_MESSAGE_THRESHOLD) {
      longMessage += 'really really really really really really\n';
    }
    longMessage += 'really really long.';
    describe('when messageCollapsible is false', () => {
      let h;
      beforeEach(() => {
        h = build({
          commit: withDiff().messageBody(shortMessage).build(),
          messageCollapsible: false
        });
      });
      it('renders the full message body', () => {
        spec_helpers.assert.strictEqual(h.find('.github-CommitDetailView-moreText').textContent, shortMessage);
      });
      it('does not render a button', () => {
        spec_helpers.assert.isNull(h.find('.github-CommitDetailView-moreButton'));
      });
    });
    describe('when messageCollapsible is true and messageOpen is false', () => {
      let h;
      beforeEach(() => {
        h = build({
          commit: withDiff().messageBody(longMessage).build(),
          messageCollapsible: true,
          messageOpen: false
        });
      });
      it('renders an abbreviated commit message', () => {
        let messageText = h.find('.github-CommitDetailView-moreText').textContent;
        spec_helpers.assert.notStrictEqual(messageText, longMessage);
        spec_helpers.assert.isTrue(messageText.length <= lib_models_commit.default.LONG_MESSAGE_THRESHOLD);
      });
      it('renders a button to reveal the rest of the message', () => {
        let buttons = h.findAll('.github-CommitDetailView-moreButton');
        spec_helpers.assert.lengthOf(buttons, 1);
        spec_helpers.assert.strictEqual(buttons[0].textContent, 'Show More');
      });
    });
    describe('when messageCollapsible is true and messageOpen is true', () => {
      let h;
      let toggleMessage;
      beforeEach(() => {
        toggleMessage = jasmine.createSpy('toggleMessage');
        h = build({
          commit: withDiff().messageBody(longMessage).build(),
          messageCollapsible: true,
          messageOpen: true,
          toggleMessage
        });
      });
      it('renders the full message', () => {
        spec_helpers.assert.strictEqual(h.find('.github-CommitDetailView-moreText').textContent, longMessage);
      });
      it('renders a button to collapse the message text', () => {
        let buttons = h.findAll('.github-CommitDetailView-moreButton');
        spec_helpers.assert.lengthOf(buttons, 1);
        spec_helpers.assert.strictEqual(buttons[0].textContent, 'Show Less');
      });
      it('the button calls toggleMessage when clicked', () => {
        index.fireEvent.click(h.find('.github-CommitDetailView-moreButton'));
        spec_helpers.assert.isTrue(toggleMessage.wasCalled);
      });
    });
  });
  describe('keyboard bindings', () => {
    it('surfaces the recent commit on github:surface', () => {
      let surfaceCommit = jasmine.createSpy('surfaceCommit');
      let {
        find
      } = build({
        surfaceCommit
      });
      atom.commands.dispatch(find('.github-CommitDetailView'), lib_packageConfig.commandName('surface'));
      spec_helpers.assert.isTrue(surfaceCommit.wasCalled);
    });
    it('surfaces from the embedded MultiFilePatchView', () => {
      let surfaceCommit = jasmine.createSpy('surfaceCommit');
      let {
        find
      } = build({
        surfaceCommit
      });
      atom.commands.dispatch(find('.github-FilePatchView'), lib_packageConfig.commandName('surface'));
      spec_helpers.assert.isTrue(surfaceCommit.wasCalled);
    });
  });
});
