'use strict';

var index = require('../../index5.js');
var path = require('path');
var index$1 = require('../../index3.js');
var lib_controllers_prCheckoutController = require('../../lib/controllers/pr-checkout-controller.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_helpers = require('../../helpers.js');
var lib_models_enableableOperation = require('../../lib/models/enableable-operation.js');
var lib_packageConfig = require('../../lib/package-config.js');
var lib_views_reviewsView = require('../../lib/views/reviews-view.js');
var spec_builder_patch = require('../builder/patch.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('os');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('child_process');
require('dugite');
require('../../event-kit.js');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('atom');
require('events');
require('../../lib/items/changed-file-item.js');
require('../../lib/atom/uri-pattern.js');
require('url');
require('../../lib/items/file-patch-pane-item.js');
require('../../lib/atom/base-pane-item.js');
require('../../package-json.js');
require('../../lib/models/author.js');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('crypto');
require('../../lib/models/patch/file.js');
require('../../lib/models/branch-set.js');
require('../../lib/models/branch.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../console.js');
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
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/views/query-error-view.js');
require('../../lib/atom-environment.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../lib/shared/keytar-strategy.js');
require('../../lib/views/offline-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/atom/tooltip.js');
require('../../lib/models/comment-position.js');
require('@pulsar-edit/whats-my-line');
require('../../lib/models/review-state.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/views/actionable-review-view.js');
require('../../lib/atom/menu-context.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/queries/keys.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/items/issueish-detail-item.js');
require('../../lib/views/patch-preview-view.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/review-comment-view.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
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

// Port changes: the original read child component props and called render
// props by hand; these read the rendered view. The empty state's call to
// action no longer records a metric. `refetch` returns a promise (it took a
// completion callback and returned a Disposable), so "cancels a refetch in
// progress on unmount" became "unmounting mid-refresh leaves nothing behind."
describe('ReviewsView', () => {
  beforeEach(() => {
    jasmine.useRealClock();
    spec_githubFakes.fakeGithub();
  });
  let currentCheckout = () => new lib_models_enableableOperation(async () => {}).disable(lib_controllers_prCheckoutController.CHECKOUT_STATES.CURRENT);
  function build(overrides = {}) {
    let noop = () => {};
    let [props, setProps] = index$1.createStore({
      repository: {},
      pullRequest: {},
      summaries: [],
      commentThreads: [],
      commentTranslations: undefined,
      refetch: async () => {},
      multiFilePatch: spec_builder_patch.multiFilePatchBuilder().build().multiFilePatch,
      contextLines: 4,
      checkoutOperation: currentCheckout(),
      summarySectionOpen: true,
      commentSectionOpen: true,
      threadIDsOpen: new Set(),
      highlightedThreadIDs: new Set(),
      number: 100,
      repo: 'github',
      owner: 'atom',
      workdir: __dirname,
      openFile: async () => {},
      openDiff: async () => {},
      openPR: async () => {},
      moreContext: noop,
      lessContext: noop,
      openIssueish: async () => ({}),
      showSummaries: noop,
      hideSummaries: noop,
      showComments: noop,
      hideComments: noop,
      showThreadID: noop,
      hideThreadID: noop,
      resolveThread: async () => {},
      unresolveThread: async () => {},
      addSingleComment: async () => {},
      deleteComment: async () => {},
      updateComment: async () => {},
      updateSummary: async () => {},
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_views_reviewsView, props);
      }
    }));
    let find = selector => result.container.querySelector(selector);
    let findAll = selector => Array.from(result.container.querySelectorAll(selector));
    let root = () => find('.github-Reviews');
    return {
      ...result,
      props,
      setProps,
      find,
      findAll,
      root
    };
  }
  it('registers atom commands', () => {
    let moreContext = jasmine.createSpy('moreContext');
    let lessContext = jasmine.createSpy('lessContext');
    let {
      root
    } = build({
      moreContext,
      lessContext
    });
    atom.commands.dispatch(root(), lib_packageConfig.commandName('more-context'));
    spec_helpers.assert.isTrue(moreContext.wasCalled);
    atom.commands.dispatch(root(), lib_packageConfig.commandName('less-context'));
    spec_helpers.assert.isTrue(lessContext.wasCalled);
  });
  it('renders empty state if there is no review', () => {
    let {
      findAll,
      find
    } = build();
    spec_helpers.assert.lengthOf(findAll('.github-Reviews-section.summaries'), 0);
    spec_helpers.assert.lengthOf(findAll('.github-Reviews-section.comments'), 0);
    spec_helpers.assert.lengthOf(findAll('.github-Reviews-emptyState'), 1);
    spec_helpers.assert.strictEqual(find('.github-Reviews-emptyCallToActionButton a').getAttribute('href'), 'https://www.github.com/atom/github/pull/100/files/');
  });
  it('renders summary and comment sections', () => {
    let {
      findAll
    } = build({
      summaries: [spec_reviewFakes.review('r0', undefined, {
        bodyHTML: '<p>looks good</p>'
      })],
      commentThreads: [{
        thread: spec_reviewFakes.thread('t0'),
        comments: [spec_reviewFakes.comment('c0')]
      }, {
        thread: spec_reviewFakes.thread('t1'),
        comments: [spec_reviewFakes.comment('c1')]
      }]
    });
    spec_helpers.assert.lengthOf(findAll('.github-Reviews-section.summaries'), 1);
    spec_helpers.assert.lengthOf(findAll('.github-Reviews-section.comments'), 1);
    spec_helpers.assert.lengthOf(findAll('.github-ReviewSummary'), 1);
    spec_helpers.assert.lengthOf(findAll('details.github-Review'), 2);
  });
  it('displays ghost user information in review summary if author is null', () => {
    let {
      find
    } = build({
      summaries: [spec_reviewFakes.review('r0', undefined, {
        author: null,
        bodyHTML: '<p>hi</p>'
      })]
    });
    spec_helpers.assert.strictEqual(find('.github-ReviewSummary-username').textContent, lib_helpers.GHOST_USER.login);
    spec_helpers.assert.strictEqual(find('.github-ReviewSummary-username').getAttribute('href'), lib_helpers.GHOST_USER.url);
    spec_helpers.assert.strictEqual(find('.github-ReviewSummary-avatar').getAttribute('src'), lib_helpers.GHOST_USER.avatarUrl);
    spec_helpers.assert.strictEqual(find('.github-ReviewSummary-avatar').getAttribute('alt'), lib_helpers.GHOST_USER.login);
  });
  it('displays an author association badge for review summaries', () => {
    let associations = ['MEMBER', 'OWNER', 'COLLABORATOR', 'CONTRIBUTOR', 'FIRST_TIME_CONTRIBUTOR', 'FIRST_TIMER', 'NONE'];
    let {
      findAll
    } = build({
      summaries: associations.map((authorAssociation, i) => spec_reviewFakes.review(`r${i}`, undefined, {
        authorAssociation,
        bodyHTML: '<p>hi</p>'
      }))
    });
    let summaries = findAll('.github-ReviewSummary');
    spec_helpers.assert.lengthOf(summaries, 7);
    spec_helpers.assert.deepEqual(summaries.map(s => s.querySelector('.github-Review-authorAssociationBadge')?.textContent ?? null), ['Member', 'Owner', 'Collaborator', 'Contributor', 'First-time contributor', 'First-timer', null]);
  });
  it('calls openIssueish when opening an issueish link in a review summary', () => {
    let openIssueish = jasmine.createSpy('openIssueish').andReturn(Promise.resolve({}));
    let {
      find
    } = build({
      openIssueish,
      summaries: [spec_reviewFakes.review('r0', undefined, {
        bodyHTML: 'hey look a link <a class="issue-link" href="https://github.com/aaa/bbb/pull/123" data-url="https://github.com/aaa/bbb/pull/123">#123</a>'
      })]
    });
    let link = find('.github-ReviewSummary-comment a[data-url]');
    atom.commands.dispatch(link, lib_packageConfig.commandName('open-link-in-this-tab'));
    spec_helpers.assert.deepEqual(openIssueish.mostRecentCall.args, ['aaa', 'bbb', 123]);
    link.dataset.url = 'https://github.com/ccc/ddd/issues/654';
    atom.commands.dispatch(link, lib_packageConfig.commandName('open-link-in-new-tab'));
    spec_helpers.assert.deepEqual(openIssueish.mostRecentCall.args, ['ccc', 'ddd', 654]);
  });
  describe('refresh', () => {
    let refreshButton = h => h.find('.icon-repo-sync');
    it('calls refetch when refresh button is clicked', async () => {
      let finish;
      let refetch = jasmine.createSpy('refetch').andReturn(new Promise(resolve => finish = resolve));
      let h = build({
        refetch
      });
      spec_helpers.assert.isFalse(refetch.wasCalled);
      index.fireEvent.click(refreshButton(h));
      spec_helpers.assert.isTrue(refetch.wasCalled);
      spec_helpers.assert.isTrue(refreshButton(h).classList.contains('refreshing'));
      finish();
      await spec_helpers.waitForCondition(() => !refreshButton(h).classList.contains('refreshing'), 'refresh finished');
    });
    it('does not call refetch if already fetching', () => {
      let refetch = jasmine.createSpy('refetch').andReturn(new Promise(() => {}));
      let h = build({
        refetch
      });
      index.fireEvent.click(refreshButton(h));
      index.fireEvent.click(refreshButton(h));
      spec_helpers.assert.strictEqual(refetch.callCount, 1);
    });
    it('leaves nothing behind when unmounted mid-refresh', async () => {
      let finish;
      let refetch = jasmine.createSpy('refetch').andReturn(new Promise(resolve => finish = resolve));
      let h = build({
        refetch
      });
      index.fireEvent.click(refreshButton(h));
      h.unmount();
      let errors = [];
      let onError = e => errors.push(e.error);
      window.addEventListener('error', onError);
      finish();
      await new Promise(resolve => setTimeout(resolve, 20));
      window.removeEventListener('error', onError);
      spec_helpers.assert.lengthOf(errors, 0);
      spec_helpers.assert.strictEqual(h.container.children.length, 0);
    });
  });
  describe('checkout button', () => {
    it('reflects the checkout operation', () => {
      let {
        find
      } = build();
      let button = find('.github-Reviews-checkoutButton--current, .github-Reviews-headerButton.btn');
      spec_helpers.assert.isNotNull(find('.github-Reviews-checkoutButton--current'));
      spec_helpers.assert.include(button.textContent, 'Checked out');
    });
  });
  describe('comment threads', () => {
    let commentThreads = () => [{
      thread: spec_reviewFakes.thread('abcd'),
      comments: [spec_reviewFakes.comment('c0', {
        path: 'dir/file0',
        position: 10,
        bodyHTML: 'i have a bad windows file path.',
        author: {
          login: 'user0',
          avatarUrl: 'user0.jpg',
          url: 'https://github.com/user0'
        }
      }), spec_reviewFakes.comment('c1', {
        path: 'file0',
        position: 10,
        bodyHTML: 'i disagree.',
        author: {
          login: 'user1',
          avatarUrl: 'user1.jpg',
          url: 'https://github.com/user1'
        },
        isMinimized: true
      })]
    }, {
      thread: spec_reviewFakes.thread('efgh'),
      comments: [spec_reviewFakes.comment('c2', {
        path: 'file1',
        position: 20,
        bodyHTML: 'thanks for all the fish',
        author: {
          login: 'dolphin',
          avatarUrl: 'pic-of-dolphin',
          url: 'https://github.com/dolphin'
        }
      }), spec_reviewFakes.comment('c3', {
        path: 'file1',
        position: 20,
        bodyHTML: 'shhhh',
        state: 'PENDING'
      })]
    }, {
      thread: spec_reviewFakes.thread('ijkl', {
        isResolved: true
      }),
      comments: [spec_reviewFakes.comment('c4', {
        path: 'file2',
        position: 5
      })]
    }];
    function translationsFor(threads) {
      let translations = new Map();
      for (let {
        comments
      } of threads) {
        let root = comments[0];
        translations.set(path.normalize(root.path), {
          diffToFilePosition: new Map([[root.position, root.position]])
        });
      }
      return translations;
    }
    let openIssueish;
    let resolveThread;
    let unresolveThread;
    let addSingleComment;
    beforeEach(() => {
      openIssueish = jasmine.createSpy('openIssueish').andReturn(Promise.resolve({}));
      resolveThread = jasmine.createSpy('resolveThread').andReturn(Promise.resolve());
      unresolveThread = jasmine.createSpy('unresolveThread').andReturn(Promise.resolve());
      addSingleComment = jasmine.createSpy('addSingleComment').andReturn(new Promise(() => {}));
    });
    function buildThreads(overrides = {}) {
      let threads = commentThreads();
      return build({
        openIssueish,
        resolveThread,
        unresolveThread,
        addSingleComment,
        summaries: [spec_reviewFakes.review('r0', undefined, {
          bodyHTML: '<p>summary</p>'
        })],
        commentThreads: threads,
        commentTranslations: translationsFor(threads),
        ...overrides
      });
    }
    let threadsIn = h => h.findAll('details.github-Review');
    /** Thread elements in document order: the unresolved ones, then the resolved. */
    let threadById = (h, id) => h.find(`#review-thread-${id}`);
    it('renders threads with comments', () => {
      let h = buildThreads();
      spec_helpers.assert.lengthOf(threadsIn(h), 3);
      spec_helpers.assert.lengthOf(threadById(h, 'abcd').querySelectorAll('.github-Review-comment'), 2);
      spec_helpers.assert.lengthOf(threadById(h, 'efgh').querySelectorAll('.github-Review-comment'), 2);
      spec_helpers.assert.lengthOf(threadById(h, 'ijkl').querySelectorAll('.github-Review-comment'), 1);
    });
    it('groups comments by their resolved status', () => {
      let h = buildThreads();
      let resolved = h.findAll('.github-Reviews-section.resolved-comments .github-Review');
      let all = h.findAll('.github-Reviews-section.comments .github-Review');
      spec_helpers.assert.lengthOf(resolved, 1);
      spec_helpers.assert.lengthOf(all, 3);
    });
    describe('indication that a comment has been edited', () => {
      it('indicates that a review summary comment has been edited', () => {
        let h = buildThreads();
        spec_helpers.assert.isNull(h.find('.github-ReviewSummary .github-Review-edited'));
        let commentUrl = 'https://github.com/atom/github/pull/1995#discussion_r272475592';
        h.setProps({
          summaries: [spec_reviewFakes.review('r0', undefined, {
            bodyHTML: '<p>summary</p>',
            lastEditedAt: '2018-12-27T17:51:17Z',
            url: commentUrl
          })]
        });
        let edited = h.find('.github-ReviewSummary a.github-Review-edited');
        spec_helpers.assert.strictEqual(edited.textContent, 'edited');
        spec_helpers.assert.strictEqual(edited.getAttribute('href'), commentUrl);
      });
    });
    describe('each thread', () => {
      it('displays correct data', () => {
        let t = threadById(buildThreads(), 'abcd');
        spec_helpers.assert.strictEqual(t.querySelector('.github-Review-path').textContent, 'dir');
        spec_helpers.assert.strictEqual(t.querySelector('.github-Review-file').textContent, `${path.sep}file0`);
        spec_helpers.assert.strictEqual(t.querySelector('.github-Review-lineNr').textContent, '10');
      });
      it('displays a resolve button for unresolved threads', () => {
        let button = threadById(buildThreads(), 'abcd').querySelector('.github-Review-resolveButton');
        spec_helpers.assert.strictEqual(button.textContent.trim(), 'Resolve conversation');
        index.fireEvent.click(button);
        spec_helpers.assert.isTrue(resolveThread.wasCalled);
      });
      it('displays an unresolve button for resolved threads', () => {
        let button = threadById(buildThreads(), 'ijkl').querySelector('.github-Review-resolveButton');
        spec_helpers.assert.strictEqual(button.textContent.trim(), 'Unresolve conversation');
        index.fireEvent.click(button);
        spec_helpers.assert.isTrue(unresolveThread.wasCalled);
      });
      it('omits the / when there is no directory', () => {
        let t = threadById(buildThreads(), 'efgh');
        spec_helpers.assert.isNull(t.querySelector('.github-Review-path'));
        spec_helpers.assert.strictEqual(t.querySelector('.github-Review-file').textContent, 'file1');
      });
      it('renders a patch preview per comment thread', () => {
        let h = buildThreads();
        for (let t of threadsIn(h)) {
          spec_helpers.assert.lengthOf(t.querySelectorAll('atom-text-editor:not(.github-Review-reply atom-text-editor)'), 1);
        }
      });
      describe('navigation buttons', () => {
        it('a pair of "Open Diff" and "Jump To File" buttons per thread', () => {
          for (let t of threadsIn(buildThreads())) {
            spec_helpers.assert.lengthOf(t.querySelectorAll('.github-Review-navButton.icon-code'), 1);
            spec_helpers.assert.lengthOf(t.querySelectorAll('.github-Review-navButton.icon-diff'), 1);
          }
        });
        describe('when PR is checked out', () => {
          it('calls openDiff with correct params when "Open Diff" is clicked', () => {
            let openDiff = jasmine.createSpy('openDiff').andReturn(Promise.resolve());
            let t = threadById(buildThreads({
              openDiff
            }), 'abcd');
            index.fireEvent.click(t.querySelector('.icon-diff'));
            spec_helpers.assert.deepEqual(openDiff.mostRecentCall.args, [path.join('dir', 'file0'), 10]);
          });
          it('calls openFile with correct params when "Jump To File" is clicked', () => {
            let openFile = jasmine.createSpy('openFile').andReturn(Promise.resolve());
            let t = threadById(buildThreads({
              openFile
            }), 'abcd');
            index.fireEvent.click(t.querySelector('.icon-code'));
            spec_helpers.assert.deepEqual(openFile.mostRecentCall.args, [path.join('dir', 'file0'), 10]);
          });
        });
        describe('when PR is not checked out', () => {
          let notCheckedOut = () => new lib_models_enableableOperation(async () => {});
          it('"Jump To File" button is disabled', () => {
            let h = buildThreads({
              checkoutOperation: notCheckedOut()
            });
            for (let button of h.findAll('button.icon-code')) spec_helpers.assert.isTrue(button.disabled);
          });
          it('does not call openFile when "Jump To File" is clicked', () => {
            let openFile = jasmine.createSpy('openFile').andReturn(Promise.resolve());
            let t = threadById(buildThreads({
              openFile,
              checkoutOperation: notCheckedOut()
            }), 'abcd');
            let button = t.querySelector('.icon-code');
            // A disabled button gets no clicks; dispatch one anyway.
            button.disabled = false;
            index.fireEvent.click(button);
            spec_helpers.assert.isFalse(openFile.wasCalled);
          });
          it('"Open Diff" still works', () => {
            let openDiff = jasmine.createSpy('openDiff').andReturn(Promise.resolve());
            let t = threadById(buildThreads({
              openDiff,
              checkoutOperation: notCheckedOut()
            }), 'abcd');
            index.fireEvent.click(t.querySelector('.icon-diff'));
            spec_helpers.assert.deepEqual(openDiff.mostRecentCall.args, [path.join('dir', 'file0'), 10]);
          });
        });
      });
    });
    let replyEditor = (h, id) => threadById(h, id).querySelector('.github-Review-reply atom-text-editor');
    it('each comment displays a reply button', () => {
      let h = buildThreads();
      let buttons = h.findAll('.github-Review-replyButton');
      spec_helpers.assert.lengthOf(buttons, 3);
      spec_helpers.assert.strictEqual(buttons[0].textContent.trim(), 'Comment');
      replyEditor(h, 'abcd').getModel().setText('a reply');
      index.fireEvent.click(threadById(h, 'abcd').querySelector('.github-Review-replyButton'));
      let [body, threadID, replyToID] = addSingleComment.mostRecentCall.args;
      spec_helpers.assert.deepEqual([body, threadID, replyToID], ['a reply', 'abcd', 'c1']);
    });
    it('registers a github:submit-comment command that submits the focused reply comment', () => {
      let h = buildThreads();
      let editor = replyEditor(h, 'efgh');
      editor.getModel().setText('content');
      atom.commands.dispatch(editor, lib_packageConfig.commandName('submit-comment'));
      let [body, threadID, replyToID, callbacks] = addSingleComment.mostRecentCall.args;
      spec_helpers.assert.deepEqual([body, threadID, replyToID], ['content', 'efgh', 'c3']);
      spec_helpers.assert.strictEqual(typeof callbacks.didSubmitComment, 'function');
      spec_helpers.assert.strictEqual(typeof callbacks.didFailComment, 'function');
    });
    it('keeps an unsent reply when another thread opens', () => {
      let h = buildThreads();
      let editor = replyEditor(h, 'abcd');
      editor.getModel().setText('half-written reply');
      h.setProps({
        threadIDsOpen: new Set(['efgh'])
      });
      spec_helpers.assert.strictEqual(replyEditor(h, 'abcd'), editor, 'the same reply editor');
      spec_helpers.assert.strictEqual(replyEditor(h, 'abcd').getModel().getText(), 'half-written reply');
      spec_helpers.assert.isTrue(threadById(h, 'efgh').open);
    });
    it('renders progress bar', () => {
      let h = buildThreads();
      spec_helpers.assert.isNotNull(h.find('.github-Reviews-progress'));
      spec_helpers.assert.strictEqual(h.find('.github-Reviews-count').textContent.replace(/\s+/g, ' ').trim(), 'Resolved 1 of 3');
      let bar = h.find('progress.github-Reviews-progessBar');
      spec_helpers.assert.deepEqual([bar.value, bar.max], [1, 3]);
    });
  });
});
