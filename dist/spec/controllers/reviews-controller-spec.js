'use strict';

var index = require('../../index5.js');
var path = require('path');
var index$1 = require('../../index3.js');
var lib_controllers_reviewsController = require('../../lib/controllers/reviews-controller.js');
var lib_atom_menuContext = require('../../lib/atom/menu-context.js');
var lib_hooks_useGithubClient = require('../../use-github-client.js');
var lib_items_issueishDetailItem = require('../../lib/items/issueish-detail-item.js');
var lib_models_branch = require('../../lib/models/branch.js');
var lib_models_branchSet = require('../../lib/models/branch-set.js');
var lib_models_endpoint = require('../../lib/models/endpoint.js');
var lib_models_remote = require('../../lib/models/remote.js');
var lib_models_remoteSet = require('../../lib/models/remote-set.js');
var lib_models_workdirContextPool = require('../../lib/models/workdir-context-pool.js');
var lib_packageConfig = require('../../lib/package-config.js');
var spec_builder_patch = require('../builder/patch.js');
var spec_githubFakes = require('../github-fakes.js');
var spec_helpers = require('../helpers.js');
var spec_render = require('../render.js');
var spec_reviewFakes = require('../review-fakes.js');
var solid = require('../../solid.js');
require('../../_commonjsHelpers.js');
require('../../web.js');
require('../../lib/atom-environment.js');
require('../../lib/graphql/index.js');
require('../../graphql.web.js');
require('../../lib/mutations/add-pr-review-comment.js');
require('../../lib/controllers/emoji-reactions-controller.js');
require('../../lib/mutations/add-reaction.js');
require('../../console.js');
require('../../lib/views/query-error-view.js');
require('../../lib/views/error-view.js');
require('../../lib/views/github-login-view.js');
require('../../helpers.js');
require('atom');
require('../../index.js');
require('fs');
require('constants');
require('stream');
require('util');
require('assert');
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
require('../../lib/shared/keytar-strategy.js');
require('child_process');
require('../../lib/views/offline-view.js');
require('../../lib/atom/octicon.js');
require('../../index2.js');
require('../../lib/mutations/remove-reaction.js');
require('../../lib/views/emoji-reactions-view.js');
require('../../lib/atom/tooltip.js');
require('../../lib/controllers/reaction-picker-controller.js');
require('../../lib/views/reaction-picker-view.js');
require('../../lib/queries/keys.js');
require('../../lib/mutations/delete-pr-review.js');
require('../../lib/mutations/delete-pr-review-comment.js');
require('../../lib/mutations/resolve-review-thread.js');
require('../../lib/mutations/submit-pr-review.js');
require('../../lib/mutations/unresolve-review-thread.js');
require('../../lib/mutations/update-pr-review-comment.js');
require('../../lib/mutations/update-pr-review-summary.js');
require('../../lib/views/reviews-view.js');
require('../../lib/atom/atom-text-editor.js');
require('../../lib/atom/commands.js');
require('../../lib/models/comment-position.js');
require('crypto');
require('@pulsar-edit/whats-my-line');
require('../../lib/models/patch/file.js');
require('../../lib/models/review-state.js');
require('../../lib/controllers/pr-checkout-controller.js');
require('../../lib/models/enableable-operation.js');
require('../../lib/models/pull-request-checkout.js');
require('../../composite-git-strategy.js');
require('../../lib/async-queue.js');
require('@electron/remote');
require('@pulsar-edit/what-the-status');
require('dugite');
require('what-the-diff');
require('../../lib/git-prompt-server.js');
require('net');
require('../../lib/git-temp-dir.js');
require('../../lib/git-worker.js');
require('../../lib/models/command-config.js');
require('../../lib/models/commit.js');
require('../../lib/models/patch/builder.js');
require('../../lib/models/patch/file-patch.js');
require('../../lib/models/patch/patch.js');
require('../../lib/models/patch/hunk.js');
require('../../lib/models/patch/region.js');
require('../../lib/models/patch/multi-file-patch.js');
require('../../lib/models/patch/patch-buffer.js');
require('../../lib/models/operation-states.js');
require('../../lib/models/repository-states/cache/keys.js');
require('../../lib/views/git-timings-view.js');
require('../../lib/views/actionable-review-view.js');
require('../../lib/views/checkout-button.js');
require('../../lib/views/github-dotcom-markdown.js');
require('../../lib/items/issueish-tooltip-item.js');
require('../../lib/containers/issueish-tooltip-container.js');
require('../../lib/items/user-mention-tooltip-item.js');
require('../../lib/views/issueish-link.js');
require('../../lib/views/patch-preview-view.js');
require('../../lib/atom/decoration.js');
require('../../marker.js');
require('../../lib/atom/gutter.js');
require('../../lib/hooks/use-config.js');
require('../../lib/hooks/use-model-value.js');
require('../../lib/views/review-comment-view.js');
require('../../lib/views/time-ago.js');
require('../../moment.js');
require('../../compare-sets.js');
require('../../lib/models/workdir-context.js');
require('../../lib/models/conflicts/resolution-progress.js');
require('../../lib/models/file-system-change-observer.js');
require('../../lib/models/event-logger.js');
require('../../lib/models/repository.js');
require('../../index4.js');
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
require('../../lib/models/repository-states/too-large.js');
require('../../lib/models/repository-states/untrusted-config.js');
require('../../lib/models/repository-states/untrusted.js');
require('../../lib/models/repository-states/untrusted-owner.js');
require('../../lib/solid-setup.js');
require('../../dedent.js');
require('electron');
require('../../lib/get-repo-pipeline-manager.js');
require('../utils.js');

// Port changes: the original found ReviewsView inside the checkout
// controller's render prop and called its props. These render the real
// controller and view against a fake GitHub, and act through the view:
// buttons, commands, and reply editors.
//
// "Adding a single comment" follows the port's reply flow (github.com's): it
// replies to the thread, then either leaves the reply in the viewer's draft
// review or submits it as a one-comment review, cleaning up a review it
// created if anything fails. Its five cases keep the original's coverage of
// success and each failure.
//
// Editing starts from the "…" actions menu; specs provide a fake one through
// `MenuContext` and choose its items. The original's edit cases also
// checked a metric, which was removed with telemetry.
describe('ReviewsController', () => {
  let localRepository;
  let github;
  let addError;
  beforeEach(async () => {
    jasmine.useRealClock();
    localRepository = await spec_helpers.buildRepository(await spec_helpers.cloneRepository());
    github = spec_githubFakes.fakeGithub();
    addError = spyOn(atom.notifications, 'addError').andCallThrough();
  });
  let data = () => spec_reviewFakes.reviewsContainerResponse().data;
  let failure = message => ({
    errors: [{
      message
    }]
  });
  /** The `input` variable of the `index`th request for `name`. */
  let inputOf = (name, index = 0) => github.requestsFor(name)[index].variables.input;
  let threads = () => [{
    thread: spec_reviewFakes.thread('thread0'),
    comments: [spec_reviewFakes.comment('comment0', {
      path: 'file0',
      position: 8
    }), spec_reviewFakes.comment('comment1', {
      path: 'file0',
      position: 8
    })]
  }, {
    thread: spec_reviewFakes.thread('thread1'),
    comments: [spec_reviewFakes.comment('comment2', {
      path: 'file1',
      position: 1
    })]
  }, {
    thread: spec_reviewFakes.thread('thread2', {
      isResolved: true,
      viewerCanResolve: false,
      viewerCanUnresolve: true
    }),
    comments: [spec_reviewFakes.comment('comment3', {
      path: 'file1',
      position: 1
    })]
  }];
  /** A patch with enough lines around file0's comment to show context. */
  let patch = () => spec_builder_patch.multiFilePatchBuilder().addFilePatch(fp => {
    fp.setOldFile(f => f.path('file0'));
    fp.addHunk(h => h.unchanged('a', 'b', 'c', 'd').added('e', 'f', 'g', 'h').unchanged('i', 'j'));
  }).addFilePatch(fp => {
    fp.setOldFile(f => f.path('file1'));
    fp.addHunk(h => h.unchanged('k').added('l'));
  }).build().multiFilePatch;
  /** The actions menus shown so far, newest last. */
  let menus = [];
  let fakeMenus = {
    createMenu: () => {
      let items = [];
      menus.push(items);
      return {
        append: item => items.push(item),
        popup: () => {}
      };
    },
    createMenuItem: options => options
  };
  let checkedOutUpstream = lib_models_branch.default.createRemoteTracking('remotes/origin/feature', 'origin', 'refs/heads/feature');
  function build(overrides = {}) {
    menus = [];
    let d = data();
    let [props, setProps] = index$1.createStore({
      viewer: d.viewer,
      repository: d.repository,
      pullRequest: d.repository.pullRequest,
      summaries: [spec_reviewFakes.review('r0', undefined, {
        bodyHTML: '<p>a summary</p>'
      })],
      commentThreads: threads(),
      refetch: async () => {},
      workdirContextPool: new lib_models_workdirContextPool({
        window,
        workspace: atom.workspace
      }),
      localRepository,
      isAbsent: false,
      isLoading: false,
      isPresent: true,
      isMerging: false,
      isRebasing: false,
      // Checked out: the current branch tracks the pull request's head.
      branches: new lib_models_branchSet([new lib_models_branch.default('feature', checkedOutUpstream, checkedOutUpstream, true)]),
      remotes: new lib_models_remoteSet([new lib_models_remote.default('origin', 'git@github.com:atom/github.git')]),
      multiFilePatch: patch(),
      // Diff positions map to the same file lines, as for an unchanged file.
      commentTranslations: new Map([['file0', {
        diffToFilePosition: new Map([[8, 8]])
      }], ['file1', {
        diffToFilePosition: new Map([[1, 1]])
      }]]),
      endpoint: lib_models_endpoint.getEndpoint('github.com'),
      owner: 'atom',
      repo: 'github',
      number: 1995,
      workdir: localRepository.getWorkingDirectoryPath(),
      ...overrides
    });
    let result = spec_render.renderWithPulsar(() => solid.createComponent(lib_hooks_useGithubClient.GithubClientProvider, {
      token: "good-token",
      get children() {
        return solid.createComponent(lib_atom_menuContext.MenuContext.Provider, {
          value: fakeMenus,
          get children() {
            return solid.createComponent(lib_controllers_reviewsController.default, props);
          }
        });
      }
    }));
    let find = selector => result.container.querySelector(selector);
    let threadEl = id => find(`#review-thread-${id}`);
    let root = () => find('.github-Reviews');
    return {
      ...result,
      setProps,
      find,
      threadEl,
      root
    };
  }
  it('renders a ReviewsView inside a PullRequestCheckoutController', () => {
    let {
      find
    } = build();
    spec_helpers.assert.isNotNull(find('.github-Reviews'));
    // The checkout controller's operation reaches the view's checkout button.
    spec_helpers.assert.isNotNull(find('.github-Reviews-topHeader .btn'));
  });
  describe('scrolling to and highlighting a thread', () => {
    let scrolled;
    beforeEach(() => {
      scrolled = [];
      spyOn(HTMLElement.prototype, 'scrollIntoViewIfNeeded').andCallFake(function () {
        scrolled.push(this.id);
      });
    });
    it('scrolls to and highlights a specific thread on mount', async () => {
      let {
        threadEl
      } = build({
        initThreadID: 'thread0'
      });
      spec_helpers.assert.isTrue(threadEl('thread0').open);
      spec_helpers.assert.isTrue(threadEl('thread0').classList.contains('github-Review--highlight'));
      await spec_helpers.waitForCondition(() => scrolled.includes('review-thread-thread0'), 'scrolled');
      await spec_helpers.waitForCondition(() => !threadEl('thread0').classList.contains('github-Review--highlight'), 'highlight fades', 3000);
    });
    it('scrolls to and highlights a specific thread on update', async () => {
      let {
        threadEl,
        setProps,
        find
      } = build();
      spec_helpers.assert.isFalse(threadEl('thread1').open);
      setProps({
        initThreadID: 'thread1'
      });
      spec_helpers.assert.isTrue(threadEl('thread1').open);
      spec_helpers.assert.isTrue(threadEl('thread1').classList.contains('github-Review--highlight'));
      spec_helpers.assert.isTrue(find('.github-Reviews-section.comments').open);
      await spec_helpers.waitForCondition(() => scrolled.includes('review-thread-thread1'), 'scrolled');
      await spec_helpers.waitForCondition(() => !threadEl('thread1').classList.contains('github-Review--highlight'), 'highlight fades', 3000);
    });
    it('does not unset a different highlight if two highlight actions collide', async () => {
      let {
        threadEl,
        setProps
      } = build();
      setProps({
        initThreadID: 'thread0'
      });
      await new Promise(resolve => setTimeout(resolve, 1000));
      setProps({
        initThreadID: 'thread1'
      });
      spec_helpers.assert.isTrue(threadEl('thread0').open);
      spec_helpers.assert.isTrue(threadEl('thread1').open);
      spec_helpers.assert.isTrue(threadEl('thread0').classList.contains('github-Review--highlight'));
      spec_helpers.assert.isTrue(threadEl('thread1').classList.contains('github-Review--highlight'));
      // thread0's flash ends first; thread1 stays highlighted until its own.
      await spec_helpers.waitForCondition(() => !threadEl('thread0').classList.contains('github-Review--highlight'), 'first fades');
      spec_helpers.assert.isTrue(threadEl('thread1').classList.contains('github-Review--highlight'));
      spec_helpers.assert.strictEqual(scrolled[scrolled.length - 1], 'review-thread-thread1');
    });
  });
  describe('openIssueish', () => {
    let link = h => h.find('.github-ReviewSummary-comment a[data-url]');
    let withLink = () => [spec_reviewFakes.review('r0', undefined, {
      bodyHTML: '<a class="issue-link" href="https://github.com/owner/repo/issues/10" data-url="https://github.com/owner/repo/issues/10">#10</a>'
    })];
    it('opens an IssueishDetailItem for a different issueish', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve());
      let h = build({
        summaries: withLink()
      });
      atom.commands.dispatch(link(h), lib_packageConfig.commandName('open-link-in-this-tab'));
      await spec_helpers.waitForCondition(() => open.wasCalled, 'opened');
      spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_issueishDetailItem.default.buildURI({
        host: 'github.com',
        owner: 'owner',
        repo: 'repo',
        number: 10,
        workdir: ''
      }));
    });
    it('locates a resident Repository in the context pool if exactly one is available', async () => {
      let workdirContextPool = new lib_models_workdirContextPool({
        window,
        workspace: atom.workspace
      });
      let otherDir = await spec_helpers.cloneRepository();
      let otherRepo = workdirContextPool.add(otherDir).getRepository();
      await otherRepo.getLoadPromise();
      await otherRepo.addRemote('up', 'git@github.com:owner/repo.git');
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve());
      let h = build({
        summaries: withLink(),
        workdirContextPool
      });
      atom.commands.dispatch(link(h), lib_packageConfig.commandName('open-link-in-this-tab'));
      await spec_helpers.waitForCondition(() => open.wasCalled, 'opened');
      spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_issueishDetailItem.default.buildURI({
        host: 'github.com',
        owner: 'owner',
        repo: 'repo',
        number: 10,
        workdir: otherDir
      }));
      workdirContextPool.clear();
    });
    it('prefers the current Repository if it matches', async () => {
      let workdirContextPool = new lib_models_workdirContextPool({
        window,
        workspace: atom.workspace
      });
      let currentDir = await spec_helpers.cloneRepository();
      let currentRepo = workdirContextPool.add(currentDir).getRepository();
      await currentRepo.getLoadPromise();
      await currentRepo.addRemote('up', 'git@github.com:owner/repo.git');
      let otherDir = await spec_helpers.cloneRepository();
      let otherRepo = workdirContextPool.add(otherDir).getRepository();
      await otherRepo.getLoadPromise();
      await otherRepo.addRemote('up', 'git@github.com:owner/repo.git');
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve());
      let h = build({
        summaries: withLink(),
        workdirContextPool,
        localRepository: currentRepo
      });
      atom.commands.dispatch(link(h), lib_packageConfig.commandName('open-link-in-this-tab'));
      await spec_helpers.waitForCondition(() => open.wasCalled, 'opened');
      spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_issueishDetailItem.default.buildURI({
        host: 'github.com',
        owner: 'owner',
        repo: 'repo',
        number: 10,
        workdir: currentDir
      }));
      workdirContextPool.clear();
    });
  });
  describe('context lines', () => {
    let preview = h => {
      let editors = Array.from(h.threadEl('thread0').querySelectorAll('atom-text-editor'));
      return editors.find(e => !e.closest('.github-Review-reply')).getModel();
    };
    it('defaults to 4 lines of context', () => {
      let h = build();
      spec_helpers.assert.strictEqual(preview(h).getLineCount(), 4);
    });
    it('increases context lines with moreContext', () => {
      let h = build();
      atom.commands.dispatch(h.root(), lib_packageConfig.commandName('more-context'));
      spec_helpers.assert.strictEqual(preview(h).getLineCount(), 5);
    });
    it('decreases context lines with lessContext', () => {
      let h = build();
      atom.commands.dispatch(h.root(), lib_packageConfig.commandName('less-context'));
      spec_helpers.assert.strictEqual(preview(h).getLineCount(), 3);
    });
    it('ensures that at least one context line is present', () => {
      let h = build();
      for (let i = 0; i < 4; i++) atom.commands.dispatch(h.root(), lib_packageConfig.commandName('less-context'));
      spec_helpers.assert.strictEqual(preview(h).getLineCount(), 1);
    });
  });
  describe('adding a single comment', () => {
    /** Types `body` into thread0's reply box and clicks Comment. */
    function reply(h, body = 'body') {
      h.threadEl('thread0').querySelector('.github-Review-reply atom-text-editor').getModel().setText(body);
      index.fireEvent.click(h.threadEl('thread0').querySelector('.github-Review-replyButton'));
    }
    let replyEditorText = h => h.threadEl('thread0').querySelector('.github-Review-reply atom-text-editor').getModel().getText();
    /** GitHub's answer to the reply: a comment in review `reviewId` (in `state`). */
    let replied = (reviewId, state = 'PENDING') => ({
      data: {
        addPullRequestReviewThreadReply: {
          comment: {
            ...spec_reviewFakes.comment('comment9'),
            pullRequestReview: {
              __typename: 'PullRequestReview',
              id: reviewId,
              state
            }
          }
        }
      }
    });
    let noDraft = () => ({
      data: {
        node: {
          __typename: 'PullRequest',
          reviews: {
            nodes: []
          }
        }
      }
    });
    let draft = id => ({
      data: {
        node: {
          __typename: 'PullRequest',
          reviews: {
            nodes: [{
              id
            }]
          }
        }
      }
    });
    it('replies, then submits the reply as a one-comment review', async () => {
      github.handlers.reviewsControllerPendingReviewQuery = noDraft;
      github.handlers.addPrReviewCommentMutation = () => replied('review0');
      github.handlers.submitPrReviewMutation = () => ({
        data: {
          submitPullRequestReview: {
            pullRequestReview: {
              __typename: 'PullRequestReview',
              id: 'review0',
              state: 'COMMENTED'
            }
          }
        }
      });
      let h = build();
      reply(h);
      await spec_helpers.waitForCondition(() => github.requestsFor('submitPrReviewMutation').length === 1, 'submitted');
      spec_helpers.assert.deepEqual(inputOf('addPrReviewCommentMutation'), {
        body: 'body',
        pullRequestReviewThreadId: 'thread0'
      });
      spec_helpers.assert.deepEqual(inputOf('submitPrReviewMutation'), {
        event: 'COMMENT',
        pullRequestReviewId: 'review0'
      });
      spec_helpers.assert.strictEqual(replyEditorText(h), '');
      spec_helpers.assert.isFalse(addError.wasCalled);
    });
    it("adds the reply to the viewer's draft review, without submitting it", async () => {
      let addInfo = spyOn(atom.notifications, 'addInfo').andCallThrough();
      github.handlers.reviewsControllerPendingReviewQuery = () => draft('review7');
      github.handlers.addPrReviewCommentMutation = () => replied('review7');
      let h = build();
      reply(h);
      await spec_helpers.waitForCondition(() => addInfo.wasCalled, 'the note about the draft');
      spec_helpers.assert.strictEqual(inputOf('addPrReviewCommentMutation').pullRequestReviewId, 'review7');
      spec_helpers.assert.lengthOf(github.requestsFor('submitPrReviewMutation'), 0);
    });
    it('reports a failed reply, restores the text, and discards a review GitHub made for it', async () => {
      let checks = 0;
      github.handlers.reviewsControllerPendingReviewQuery = () => checks++ === 0 ? noDraft() : draft('review0');
      github.handlers.addPrReviewCommentMutation = () => failure('Kerpow');
      github.handlers.deletePrReviewMutation = () => ({
        data: {
          deletePullRequestReview: {
            pullRequestReview: {
              id: 'review0'
            }
          }
        }
      });
      let h = build();
      reply(h, 'my reply');
      await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
      spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to post reply');
      spec_helpers.assert.strictEqual(replyEditorText(h), 'my reply');
      await spec_helpers.waitForCondition(() => github.requestsFor('deletePrReviewMutation').length === 1, 'the review discarded');
      spec_helpers.assert.strictEqual(inputOf('deletePrReviewMutation').pullRequestReviewId, 'review0');
    });
    it('includes errors from discarding the review', async () => {
      let checks = 0;
      github.handlers.reviewsControllerPendingReviewQuery = () => checks++ === 0 ? noDraft() : draft('review0');
      github.handlers.addPrReviewCommentMutation = () => failure('Kerpow');
      github.handlers.deletePrReviewMutation = () => failure('Bam');
      let h = build();
      reply(h);
      await spec_helpers.waitForCondition(() => addError.callCount >= 2, 'both errors');
      spec_helpers.assert.deepEqual(addError.argsForCall.map(args => args[0]).sort(), ['Unable to discard the unsent reply', 'Unable to post reply']);
    });
    it('reports a failed submission and discards the review it made', async () => {
      github.handlers.reviewsControllerPendingReviewQuery = noDraft;
      github.handlers.addPrReviewCommentMutation = () => replied('review0');
      github.handlers.submitPrReviewMutation = () => failure('Ouch');
      github.handlers.deletePrReviewMutation = () => ({
        data: {
          deletePullRequestReview: {
            pullRequestReview: {
              id: 'review0'
            }
          }
        }
      });
      let h = build();
      reply(h);
      await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
      spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to post reply');
      await spec_helpers.waitForCondition(() => github.requestsFor('deletePrReviewMutation').length === 1, 'the review discarded');
    });
  });
  let resolveButton = (h, id) => h.threadEl(id).querySelector('.github-Review-resolveButton');
  let resolvedThread = (id, isResolved) => ({
    thread: {
      __typename: 'PullRequestReviewThread',
      id,
      isResolved,
      viewerCanResolve: !isResolved,
      viewerCanUnresolve: isResolved,
      resolvedBy: {
        id: 'viewer0',
        login: 'me'
      }
    }
  });
  describe('resolving threads', () => {
    it('hides the thread, then fires the mutation', async () => {
      let answer;
      github.handlers.resolveReviewThreadMutation = () => new Promise(resolve => answer = resolve);
      let h = build({
        initThreadID: 'thread0'
      });
      spec_helpers.assert.isTrue(h.threadEl('thread0').open);
      index.fireEvent.click(resolveButton(h, 'thread0'));
      spec_helpers.assert.isFalse(h.threadEl('thread0').open);
      await spec_helpers.waitForCondition(() => github.requestsFor('resolveReviewThreadMutation').length === 1, 'the mutation');
      spec_helpers.assert.strictEqual(inputOf('resolveReviewThreadMutation').threadId, 'thread0');
      answer({
        data: {
          resolveReviewThread: resolvedThread('thread0', true)
        }
      });
    });
    it('is a no-op if the viewer cannot resolve the thread', async () => {
      let h = build({
        commentThreads: [{
          thread: spec_reviewFakes.thread('thread0', {
            viewerCanResolve: false
          }),
          comments: [spec_reviewFakes.comment('comment0')]
        }]
      });
      index.fireEvent.click(resolveButton(h, 'thread0'));
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.lengthOf(github.requestsFor('resolveReviewThreadMutation'), 0);
    });
    it('re-shows the thread and creates a notification when the thread cannot be resolved', async () => {
      github.handlers.resolveReviewThreadMutation = () => failure('boom');
      let h = build({
        initThreadID: 'thread0'
      });
      index.fireEvent.click(resolveButton(h, 'thread0'));
      await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
      spec_helpers.assert.match(addError.mostRecentCall.args[0], /resolve/);
      spec_helpers.assert.isTrue(h.threadEl('thread0').open);
    });
  });
  describe('unresolving threads', () => {
    it('calls the unresolve mutation', async () => {
      github.handlers.unresolveReviewThreadMutation = () => ({
        data: {
          unresolveReviewThread: resolvedThread('thread2', false)
        }
      });
      let h = build();
      index.fireEvent.click(resolveButton(h, 'thread2'));
      await spec_helpers.waitForCondition(() => github.requestsFor('unresolveReviewThreadMutation').length === 1, 'the mutation');
      spec_helpers.assert.strictEqual(inputOf('unresolveReviewThreadMutation').threadId, 'thread2');
    });
    it("is a no-op if the viewer can't unresolve the thread", async () => {
      let h = build({
        commentThreads: [{
          thread: spec_reviewFakes.thread('thread2', {
            isResolved: true,
            viewerCanUnresolve: false
          }),
          comments: [spec_reviewFakes.comment('comment3')]
        }]
      });
      index.fireEvent.click(resolveButton(h, 'thread2'));
      await new Promise(resolve => setTimeout(resolve, 50));
      spec_helpers.assert.lengthOf(github.requestsFor('unresolveReviewThreadMutation'), 0);
    });
    it('creates a notification if the thread cannot be unresolved', async () => {
      github.handlers.unresolveReviewThreadMutation = () => failure('boom');
      let h = build();
      index.fireEvent.click(resolveButton(h, 'thread2'));
      await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
      spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to unresolve the comment thread');
    });
  });
  describe('editing', () => {
    /** Chooses Edit from the "…" menu in `scope`, then updates the text to `text`. */
    async function edit(scope, text) {
      index.fireEvent.click(scope.querySelector('.github-Review-actionsMenu'));
      let editItem = menus[menus.length - 1].find(item => item.label === 'Edit');
      editItem.click();
      await spec_helpers.waitForCondition(() => !!scope.querySelector('.github-Review-editable atom-text-editor'), 'edit mode');
      scope.querySelector('.github-Review-editable atom-text-editor').getModel().setText(text);
      index.fireEvent.click(scope.querySelector('.github-Review-updateCommentButton'));
    }
    let editableThreads = () => [{
      thread: spec_reviewFakes.thread('thread0'),
      comments: [spec_reviewFakes.comment('comment0', {
        path: 'file0',
        position: 8,
        body: 'old',
        viewerCanUpdate: true
      })]
    }];
    let editableSummaries = () => [spec_reviewFakes.review('r0', undefined, {
      body: 'old',
      bodyHTML: '<p>old</p>',
      viewerCanUpdate: true
    })];
    describe('review comments', () => {
      it('calls the review comment update mutation', async () => {
        github.handlers.updatePrReviewCommentMutation = () => ({
          data: {
            updatePullRequestReviewComment: {
              pullRequestReviewComment: {
                id: 'comment0',
                body: 'new',
                bodyHTML: '<p>new</p>'
              }
            }
          }
        });
        let h = build({
          commentThreads: editableThreads(),
          initThreadID: 'thread0'
        });
        await edit(h.threadEl('thread0').querySelector('.github-Review-comments'), 'new');
        await spec_helpers.waitForCondition(() => github.requestsFor('updatePrReviewCommentMutation').length === 1, 'the mutation');
        let input = inputOf('updatePrReviewCommentMutation');
        spec_helpers.assert.strictEqual(input.body, 'new');
        spec_helpers.assert.include(JSON.stringify(input), 'comment0');
        await spec_helpers.waitForCondition(() => !h.threadEl('thread0').querySelector('.github-Review-editable'), 'out of edit mode');
      });
      it('creates a notification and stays in edit mode if the comment cannot be updated', async () => {
        github.handlers.updatePrReviewCommentMutation = () => failure('nope');
        let h = build({
          commentThreads: editableThreads(),
          initThreadID: 'thread0'
        });
        await edit(h.threadEl('thread0').querySelector('.github-Review-comments'), 'new');
        await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
        spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to update comment');
        spec_helpers.assert.isNotNull(h.threadEl('thread0').querySelector('.github-Review-editable'));
      });
    });
    describe('review summaries', () => {
      it('calls the review summary update mutation', async () => {
        github.handlers.updatePrReviewSummaryMutation = () => ({
          data: {
            updatePullRequestReview: {
              pullRequestReview: {
                id: 'r0',
                body: 'new',
                bodyHTML: '<p>new</p>'
              }
            }
          }
        });
        let h = build({
          summaries: editableSummaries()
        });
        await edit(h.find('.github-ReviewSummary'), 'new');
        await spec_helpers.waitForCondition(() => github.requestsFor('updatePrReviewSummaryMutation').length === 1, 'the mutation');
        let input = inputOf('updatePrReviewSummaryMutation');
        spec_helpers.assert.strictEqual(input.body, 'new');
        spec_helpers.assert.include(JSON.stringify(input), 'r0');
        await spec_helpers.waitForCondition(() => !h.find('.github-ReviewSummary .github-Review-editable'), 'out of edit mode');
      });
      it('creates a notification and stays in edit mode if the summary cannot be updated', async () => {
        github.handlers.updatePrReviewSummaryMutation = () => failure('nope');
        let h = build({
          summaries: editableSummaries()
        });
        await edit(h.find('.github-ReviewSummary'), 'new');
        await spec_helpers.waitForCondition(() => addError.wasCalled, 'the error');
        spec_helpers.assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to update review summary');
        spec_helpers.assert.isNotNull(h.find('.github-ReviewSummary .github-Review-editable'));
      });
    });
  });
  describe('action methods', () => {
    it('opens file on disk', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve());
      // Jump To File needs the pull request checked out; ask the view anyway.
      let h = build();
      let button = h.threadEl('thread0').querySelector('.icon-code');
      spec_helpers.assert.isFalse(button.disabled, 'Jump To File needs the pull request checked out');
      index.fireEvent.click(button);
      await spec_helpers.waitForCondition(() => open.wasCalled, 'opened');
      spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], path.join(localRepository.getWorkingDirectoryPath(), 'file0'));
    });
    it('opens diff in PR detail item', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve());
      let h = build();
      index.fireEvent.click(h.threadEl('thread0').querySelector('.icon-diff'));
      await spec_helpers.waitForCondition(() => open.wasCalled, 'opened');
      spec_helpers.assert.strictEqual(open.mostRecentCall.args[0], lib_items_issueishDetailItem.default.buildURI({
        host: 'github.com',
        owner: 'atom',
        repo: 'github',
        number: 1995,
        workdir: localRepository.getWorkingDirectoryPath()
      }));
    });
    it('opens overview of a PR detail item', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve());
      let h = build();
      index.fireEvent.click(h.find('.github-Reviews-headerTitle .github-Reviews-clickable'));
      await spec_helpers.waitForCondition(() => open.wasCalled, 'opened');
      spec_helpers.assert.include(String(open.mostRecentCall.args[0]), '1995');
    });
    it('manages the open/close state of the summary section', () => {
      let h = build();
      let section = () => h.find('.github-Reviews-section.summaries');
      spec_helpers.assert.isTrue(section().open);
      index.fireEvent.click(section().querySelector('summary'));
      spec_helpers.assert.isFalse(section().open);
      index.fireEvent.click(section().querySelector('summary'));
      spec_helpers.assert.isTrue(section().open);
    });
    it('manages the open/close state of the comment section', () => {
      let h = build();
      let section = () => h.find('.github-Reviews-section.comments');
      spec_helpers.assert.isTrue(section().open);
      index.fireEvent.click(section().querySelector(':scope > summary'));
      spec_helpers.assert.isFalse(section().open);
      index.fireEvent.click(section().querySelector(':scope > summary'));
      spec_helpers.assert.isTrue(section().open);
    });
  });
});
