import { TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import path from 'path';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import ReviewsController from '../../lib/controllers/reviews-controller';
import { MenuContext } from '../../lib/atom/menu-context';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import IssueishDetailItem from '../../lib/items/issueish-detail-item';
import Branch from '../../lib/models/branch';
import BranchSet from '../../lib/models/branch-set';
import { getEndpoint } from '../../lib/models/endpoint';
import Remote from '../../lib/models/remote';
import RemoteSet from '../../lib/models/remote-set';
import Repository from '../../lib/models/repository';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import { commandName } from '../../lib/package-config';

import { multiFilePatchBuilder } from '../builder/patch';
import { fakeGithub } from '../github-fakes';
import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { comment, review, reviewsContainerResponse, thread } from '../review-fakes';

type Props = ComponentProps<typeof ReviewsController>;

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
  let localRepository: Repository;
  let github: ReturnType<typeof fakeGithub>;
  let addError: jasmine.Spy;

  beforeEach(async () => {
    jasmine.useRealClock();
    localRepository = await buildRepository(await cloneRepository());
    github = fakeGithub();
    addError = spyOn(atom.notifications, 'addError').andCallThrough();
  });

  let data = () => reviewsContainerResponse().data;
  let failure = (message: string) => ({ errors: [{ message }] });
  /** The `input` variable of the `index`th request for `name`. */
  let inputOf = (name: string, index = 0): any => (github.requestsFor(name)[index].variables as any).input;

  let threads = () => [
    {
      thread: thread('thread0'),
      comments: [comment('comment0', { path: 'file0', position: 8 }), comment('comment1', { path: 'file0', position: 8 })]
    },
    { thread: thread('thread1'), comments: [comment('comment2', { path: 'file1', position: 1 })] },
    {
      thread: thread('thread2', { isResolved: true, viewerCanResolve: false, viewerCanUnresolve: true }),
      comments: [comment('comment3', { path: 'file1', position: 1 })]
    }
  ];

  /** A patch with enough lines around file0's comment to show context. */
  let patch = () =>
    multiFilePatchBuilder()
      .addFilePatch((fp) => {
        fp.setOldFile((f) => f.path('file0'));
        fp.addHunk((h) => h.unchanged('a', 'b', 'c', 'd').added('e', 'f', 'g', 'h').unchanged('i', 'j'));
      })
      .addFilePatch((fp) => {
        fp.setOldFile((f) => f.path('file1'));
        fp.addHunk((h) => h.unchanged('k').added('l'));
      })
      .build().multiFilePatch;

  type MenuItem = { label?: string; click?: () => unknown };
  /** The actions menus shown so far, newest last. */
  let menus: MenuItem[][] = [];
  let fakeMenus = {
    createMenu: () => {
      let items: MenuItem[] = [];
      menus.push(items);
      return { append: (item: MenuItem) => items.push(item), popup: () => {} } as unknown as Electron.Menu;
    },
    createMenuItem: (options: MenuItem) => options as unknown as Electron.MenuItem
  };

  let checkedOutUpstream = Branch.createRemoteTracking('remotes/origin/feature', 'origin', 'refs/heads/feature');

  function build(overrides: Partial<Props> = {}) {
    menus = [];
    let d = data();
    let [props, setProps] = createStore<Props>({
      viewer: d.viewer as never,
      repository: d.repository as never,
      pullRequest: d.repository.pullRequest as never,
      summaries: [review('r0', undefined, { bodyHTML: '<p>a summary</p>' })] as never,
      commentThreads: threads() as never,
      refetch: async () => {},
      workdirContextPool: new WorkdirContextPool({ window, workspace: atom.workspace }),
      localRepository,
      isAbsent: false,
      isLoading: false,
      isPresent: true,
      isMerging: false,
      isRebasing: false,
      // Checked out: the current branch tracks the pull request's head.
      branches: new BranchSet([new Branch('feature', checkedOutUpstream, checkedOutUpstream, true)] as never),
      remotes: new RemoteSet([new Remote('origin', 'git@github.com:atom/github.git')]),
      multiFilePatch: patch(),
      // Diff positions map to the same file lines, as for an unchanged file.
      commentTranslations: new Map([
        ['file0', { diffToFilePosition: new Map([[8, 8]]) }],
        ['file1', { diffToFilePosition: new Map([[1, 1]]) }]
      ]) as never,
      endpoint: getEndpoint('github.com'),
      owner: 'atom',
      repo: 'github',
      number: 1995,
      workdir: localRepository.getWorkingDirectoryPath()!,
      ...overrides
    } as Props);
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <MenuContext.Provider value={fakeMenus}>
          <ReviewsController {...props} />
        </MenuContext.Provider>
      </GithubClientProvider>
    ));
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => result.container.querySelector<T>(selector);
    let threadEl = (id: string) => find<HTMLDetailsElement>(`#review-thread-${id}`)!;
    let root = () => find('.github-Reviews')!;
    return { ...result, setProps, find, threadEl, root };
  }

  it('renders a ReviewsView inside a PullRequestCheckoutController', () => {
    let { find } = build();
    assert.isNotNull(find('.github-Reviews'));
    // The checkout controller's operation reaches the view's checkout button.
    assert.isNotNull(find('.github-Reviews-topHeader .btn'));
  });

  describe('scrolling to and highlighting a thread', () => {
    let scrolled: string[];

    beforeEach(() => {
      scrolled = [];
      spyOn(HTMLElement.prototype as never, 'scrollIntoViewIfNeeded' as never).andCallFake(function (this: HTMLElement) {
        scrolled.push(this.id);
      } as never);
    });

    it('scrolls to and highlights a specific thread on mount', async () => {
      let { threadEl } = build({ initThreadID: 'thread0' });
      assert.isTrue(threadEl('thread0').open);
      assert.isTrue(threadEl('thread0').classList.contains('github-Review--highlight'));
      await waitForCondition(() => scrolled.includes('review-thread-thread0'), 'scrolled');

      await waitForCondition(
        () => !threadEl('thread0').classList.contains('github-Review--highlight'),
        'highlight fades',
        3000
      );
    });

    it('scrolls to and highlights a specific thread on update', async () => {
      let { threadEl, setProps, find } = build();
      assert.isFalse(threadEl('thread1').open);

      setProps({ initThreadID: 'thread1' });

      assert.isTrue(threadEl('thread1').open);
      assert.isTrue(threadEl('thread1').classList.contains('github-Review--highlight'));
      assert.isTrue(find<HTMLDetailsElement>('.github-Reviews-section.comments')!.open);
      await waitForCondition(() => scrolled.includes('review-thread-thread1'), 'scrolled');
      await waitForCondition(
        () => !threadEl('thread1').classList.contains('github-Review--highlight'),
        'highlight fades',
        3000
      );
    });

    it('does not unset a different highlight if two highlight actions collide', async () => {
      let { threadEl, setProps } = build();
      setProps({ initThreadID: 'thread0' });
      await new Promise((resolve) => setTimeout(resolve, 1000));
      setProps({ initThreadID: 'thread1' });

      assert.isTrue(threadEl('thread0').open);
      assert.isTrue(threadEl('thread1').open);
      assert.isTrue(threadEl('thread0').classList.contains('github-Review--highlight'));
      assert.isTrue(threadEl('thread1').classList.contains('github-Review--highlight'));

      // thread0's flash ends first; thread1 stays highlighted until its own.
      await waitForCondition(() => !threadEl('thread0').classList.contains('github-Review--highlight'), 'first fades');
      assert.isTrue(threadEl('thread1').classList.contains('github-Review--highlight'));
      assert.strictEqual(scrolled[scrolled.length - 1], 'review-thread-thread1');
    });
  });

  describe('openIssueish', () => {
    let link = (h: ReturnType<typeof build>) => h.find('.github-ReviewSummary-comment a[data-url]')!;
    let withLink = () =>
      [
        review('r0', undefined, {
          bodyHTML: '<a class="issue-link" href="https://github.com/owner/repo/issues/10" data-url="https://github.com/owner/repo/issues/10">#10</a>'
        })
      ] as never;

    it('opens an IssueishDetailItem for a different issueish', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve() as never);
      let h = build({ summaries: withLink() });
      atom.commands.dispatch(link(h), commandName('open-link-in-this-tab'));
      await waitForCondition(() => open.wasCalled, 'opened');
      assert.strictEqual(
        open.mostRecentCall.args[0],
        IssueishDetailItem.buildURI({ host: 'github.com', owner: 'owner', repo: 'repo', number: 10, workdir: '' })
      );
    });

    it('locates a resident Repository in the context pool if exactly one is available', async () => {
      let workdirContextPool = new WorkdirContextPool({ window, workspace: atom.workspace });
      let otherDir = await cloneRepository();
      let otherRepo = workdirContextPool.add(otherDir).getRepository();
      await otherRepo.getLoadPromise();
      await otherRepo.addRemote('up', 'git@github.com:owner/repo.git');

      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve() as never);
      let h = build({ summaries: withLink(), workdirContextPool });
      atom.commands.dispatch(link(h), commandName('open-link-in-this-tab'));
      await waitForCondition(() => open.wasCalled, 'opened');
      assert.strictEqual(
        open.mostRecentCall.args[0],
        IssueishDetailItem.buildURI({ host: 'github.com', owner: 'owner', repo: 'repo', number: 10, workdir: otherDir })
      );
      workdirContextPool.clear();
    });

    it('prefers the current Repository if it matches', async () => {
      let workdirContextPool = new WorkdirContextPool({ window, workspace: atom.workspace });
      let currentDir = await cloneRepository();
      let currentRepo = workdirContextPool.add(currentDir).getRepository();
      await currentRepo.getLoadPromise();
      await currentRepo.addRemote('up', 'git@github.com:owner/repo.git');
      let otherDir = await cloneRepository();
      let otherRepo = workdirContextPool.add(otherDir).getRepository();
      await otherRepo.getLoadPromise();
      await otherRepo.addRemote('up', 'git@github.com:owner/repo.git');

      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve() as never);
      let h = build({ summaries: withLink(), workdirContextPool, localRepository: currentRepo });
      atom.commands.dispatch(link(h), commandName('open-link-in-this-tab'));
      await waitForCondition(() => open.wasCalled, 'opened');
      assert.strictEqual(
        open.mostRecentCall.args[0],
        IssueishDetailItem.buildURI({ host: 'github.com', owner: 'owner', repo: 'repo', number: 10, workdir: currentDir })
      );
      workdirContextPool.clear();
    });
  });

  describe('context lines', () => {
    let preview = (h: ReturnType<typeof build>) => {
      let editors = Array.from(h.threadEl('thread0').querySelectorAll<TextEditorElement>('atom-text-editor'));
      return editors.find((e) => !e.closest('.github-Review-reply'))!.getModel();
    };

    it('defaults to 4 lines of context', () => {
      let h = build();
      assert.strictEqual(preview(h).getLineCount(), 4);
    });

    it('increases context lines with moreContext', () => {
      let h = build();
      atom.commands.dispatch(h.root(), commandName('more-context'));
      assert.strictEqual(preview(h).getLineCount(), 5);
    });

    it('decreases context lines with lessContext', () => {
      let h = build();
      atom.commands.dispatch(h.root(), commandName('less-context'));
      assert.strictEqual(preview(h).getLineCount(), 3);
    });

    it('ensures that at least one context line is present', () => {
      let h = build();
      for (let i = 0; i < 4; i++) atom.commands.dispatch(h.root(), commandName('less-context'));
      assert.strictEqual(preview(h).getLineCount(), 1);
    });
  });

  describe('adding a single comment', () => {
    /** Types `body` into thread0's reply box and clicks Comment. */
    function reply(h: ReturnType<typeof build>, body = 'body') {
      h.threadEl('thread0').querySelector<TextEditorElement>('.github-Review-reply atom-text-editor')!.getModel().setText(body);
      fireEvent.click(h.threadEl('thread0').querySelector('.github-Review-replyButton')!);
    }

    let replyEditorText = (h: ReturnType<typeof build>) =>
      h.threadEl('thread0').querySelector<TextEditorElement>('.github-Review-reply atom-text-editor')!.getModel().getText();

    /** GitHub's answer to the reply: a comment in review `reviewId` (in `state`). */
    let replied = (reviewId: string, state = 'PENDING') => ({
      data: {
        addPullRequestReviewThreadReply: {
          comment: { ...comment('comment9'), pullRequestReview: { __typename: 'PullRequestReview', id: reviewId, state } }
        }
      }
    });
    let noDraft = () => ({ data: { node: { __typename: 'PullRequest', reviews: { nodes: [] } } } });
    let draft = (id: string) => ({ data: { node: { __typename: 'PullRequest', reviews: { nodes: [{ id }] } } } });

    it('replies, then submits the reply as a one-comment review', async () => {
      github.handlers.reviewsControllerPendingReviewQuery = noDraft;
      github.handlers.addPrReviewCommentMutation = () => replied('review0');
      github.handlers.submitPrReviewMutation = () => ({
        data: { submitPullRequestReview: { pullRequestReview: { __typename: 'PullRequestReview', id: 'review0', state: 'COMMENTED' } } }
      });
      let h = build();
      reply(h);

      await waitForCondition(() => github.requestsFor('submitPrReviewMutation').length === 1, 'submitted');
      assert.deepEqual(inputOf('addPrReviewCommentMutation'), {
        body: 'body',
        pullRequestReviewThreadId: 'thread0'
      });
      assert.deepEqual(inputOf('submitPrReviewMutation'), {
        event: 'COMMENT',
        pullRequestReviewId: 'review0'
      });
      assert.strictEqual(replyEditorText(h), '');
      assert.isFalse(addError.wasCalled);
    });

    it("adds the reply to the viewer's draft review, without submitting it", async () => {
      let addInfo = spyOn(atom.notifications, 'addInfo').andCallThrough();
      github.handlers.reviewsControllerPendingReviewQuery = () => draft('review7');
      github.handlers.addPrReviewCommentMutation = () => replied('review7');
      let h = build();
      reply(h);

      await waitForCondition(() => addInfo.wasCalled, 'the note about the draft');
      assert.strictEqual(inputOf('addPrReviewCommentMutation').pullRequestReviewId, 'review7');
      assert.lengthOf(github.requestsFor('submitPrReviewMutation'), 0);
    });

    it('reports a failed reply, restores the text, and discards a review GitHub made for it', async () => {
      let checks = 0;
      github.handlers.reviewsControllerPendingReviewQuery = () => (checks++ === 0 ? noDraft() : draft('review0'));
      github.handlers.addPrReviewCommentMutation = () => failure('Kerpow');
      github.handlers.deletePrReviewMutation = () => ({ data: { deletePullRequestReview: { pullRequestReview: { id: 'review0' } } } });
      let h = build();
      reply(h, 'my reply');

      await waitForCondition(() => addError.wasCalled, 'the error');
      assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to post reply');
      assert.strictEqual(replyEditorText(h), 'my reply');
      await waitForCondition(() => github.requestsFor('deletePrReviewMutation').length === 1, 'the review discarded');
      assert.strictEqual(inputOf('deletePrReviewMutation').pullRequestReviewId, 'review0');
    });

    it('includes errors from discarding the review', async () => {
      let checks = 0;
      github.handlers.reviewsControllerPendingReviewQuery = () => (checks++ === 0 ? noDraft() : draft('review0'));
      github.handlers.addPrReviewCommentMutation = () => failure('Kerpow');
      github.handlers.deletePrReviewMutation = () => failure('Bam');
      let h = build();
      reply(h);

      await waitForCondition(() => addError.callCount >= 2, 'both errors');
      assert.deepEqual(
        addError.argsForCall.map((args) => args[0]).sort(),
        ['Unable to discard the unsent reply', 'Unable to post reply']
      );
    });

    it('reports a failed submission and discards the review it made', async () => {
      github.handlers.reviewsControllerPendingReviewQuery = noDraft;
      github.handlers.addPrReviewCommentMutation = () => replied('review0');
      github.handlers.submitPrReviewMutation = () => failure('Ouch');
      github.handlers.deletePrReviewMutation = () => ({ data: { deletePullRequestReview: { pullRequestReview: { id: 'review0' } } } });
      let h = build();
      reply(h);

      await waitForCondition(() => addError.wasCalled, 'the error');
      assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to post reply');
      await waitForCondition(() => github.requestsFor('deletePrReviewMutation').length === 1, 'the review discarded');
    });
  });

  let resolveButton = (h: ReturnType<typeof build>, id: string) =>
    h.threadEl(id).querySelector<HTMLButtonElement>('.github-Review-resolveButton')!;
  let resolvedThread = (id: string, isResolved: boolean) => ({
    thread: { __typename: 'PullRequestReviewThread', id, isResolved, viewerCanResolve: !isResolved, viewerCanUnresolve: isResolved, resolvedBy: { id: 'viewer0', login: 'me' } }
  });

  describe('resolving threads', () => {
    it('hides the thread, then fires the mutation', async () => {
      let answer!: (body: object) => void;
      github.handlers.resolveReviewThreadMutation = () => new Promise((resolve) => (answer = resolve));
      let h = build({ initThreadID: 'thread0' });
      assert.isTrue(h.threadEl('thread0').open);

      fireEvent.click(resolveButton(h, 'thread0'));

      assert.isFalse(h.threadEl('thread0').open);
      await waitForCondition(() => github.requestsFor('resolveReviewThreadMutation').length === 1, 'the mutation');
      assert.strictEqual(inputOf('resolveReviewThreadMutation').threadId, 'thread0');
      answer({ data: { resolveReviewThread: resolvedThread('thread0', true) } });
    });

    it('is a no-op if the viewer cannot resolve the thread', async () => {
      let h = build({
        commentThreads: [{ thread: thread('thread0', { viewerCanResolve: false }), comments: [comment('comment0')] }] as never
      });
      fireEvent.click(resolveButton(h, 'thread0'));
      await new Promise((resolve) => setTimeout(resolve, 50));
      assert.lengthOf(github.requestsFor('resolveReviewThreadMutation'), 0);
    });

    it('re-shows the thread and creates a notification when the thread cannot be resolved', async () => {
      github.handlers.resolveReviewThreadMutation = () => failure('boom');
      let h = build({ initThreadID: 'thread0' });
      fireEvent.click(resolveButton(h, 'thread0'));

      await waitForCondition(() => addError.wasCalled, 'the error');
      assert.match(addError.mostRecentCall.args[0], /resolve/);
      assert.isTrue(h.threadEl('thread0').open);
    });
  });

  describe('unresolving threads', () => {
    it('calls the unresolve mutation', async () => {
      github.handlers.unresolveReviewThreadMutation = () => ({ data: { unresolveReviewThread: resolvedThread('thread2', false) } });
      let h = build();
      fireEvent.click(resolveButton(h, 'thread2'));
      await waitForCondition(() => github.requestsFor('unresolveReviewThreadMutation').length === 1, 'the mutation');
      assert.strictEqual(inputOf('unresolveReviewThreadMutation').threadId, 'thread2');
    });

    it("is a no-op if the viewer can't unresolve the thread", async () => {
      let h = build({
        commentThreads: [
          { thread: thread('thread2', { isResolved: true, viewerCanUnresolve: false }), comments: [comment('comment3')] }
        ] as never
      });
      fireEvent.click(resolveButton(h, 'thread2'));
      await new Promise((resolve) => setTimeout(resolve, 50));
      assert.lengthOf(github.requestsFor('unresolveReviewThreadMutation'), 0);
    });

    it('creates a notification if the thread cannot be unresolved', async () => {
      github.handlers.unresolveReviewThreadMutation = () => failure('boom');
      let h = build();
      fireEvent.click(resolveButton(h, 'thread2'));
      await waitForCondition(() => addError.wasCalled, 'the error');
      assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to unresolve the comment thread');
    });
  });

  describe('editing', () => {
    /** Chooses Edit from the "…" menu in `scope`, then updates the text to `text`. */
    async function edit(scope: HTMLElement, text: string) {
      fireEvent.click(scope.querySelector('.github-Review-actionsMenu')!);
      let editItem = menus[menus.length - 1].find((item) => item.label === 'Edit')!;
      editItem.click!();
      await waitForCondition(() => !!scope.querySelector('.github-Review-editable atom-text-editor'), 'edit mode');
      scope.querySelector<TextEditorElement>('.github-Review-editable atom-text-editor')!.getModel().setText(text);
      fireEvent.click(scope.querySelector('.github-Review-updateCommentButton')!);
    }

    let editableThreads = () =>
      [
        {
          thread: thread('thread0'),
          comments: [comment('comment0', { path: 'file0', position: 8, body: 'old', viewerCanUpdate: true })]
        }
      ] as never;
    let editableSummaries = () => [review('r0', undefined, { body: 'old', bodyHTML: '<p>old</p>', viewerCanUpdate: true })] as never;

    describe('review comments', () => {
      it('calls the review comment update mutation', async () => {
        github.handlers.updatePrReviewCommentMutation = () => ({
          data: { updatePullRequestReviewComment: { pullRequestReviewComment: { id: 'comment0', body: 'new', bodyHTML: '<p>new</p>' } } }
        });
        let h = build({ commentThreads: editableThreads(), initThreadID: 'thread0' });
        await edit(h.threadEl('thread0').querySelector<HTMLElement>('.github-Review-comments')!, 'new');

        await waitForCondition(() => github.requestsFor('updatePrReviewCommentMutation').length === 1, 'the mutation');
        let input = inputOf('updatePrReviewCommentMutation');
        assert.strictEqual(input.body, 'new');
        assert.include(JSON.stringify(input), 'comment0');
        await waitForCondition(() => !h.threadEl('thread0').querySelector('.github-Review-editable'), 'out of edit mode');
      });

      it('creates a notification and stays in edit mode if the comment cannot be updated', async () => {
        github.handlers.updatePrReviewCommentMutation = () => failure('nope');
        let h = build({ commentThreads: editableThreads(), initThreadID: 'thread0' });
        await edit(h.threadEl('thread0').querySelector<HTMLElement>('.github-Review-comments')!, 'new');

        await waitForCondition(() => addError.wasCalled, 'the error');
        assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to update comment');
        assert.isNotNull(h.threadEl('thread0').querySelector('.github-Review-editable'));
      });
    });

    describe('review summaries', () => {
      it('calls the review summary update mutation', async () => {
        github.handlers.updatePrReviewSummaryMutation = () => ({
          data: { updatePullRequestReview: { pullRequestReview: { id: 'r0', body: 'new', bodyHTML: '<p>new</p>' } } }
        });
        let h = build({ summaries: editableSummaries() });
        await edit(h.find('.github-ReviewSummary')!, 'new');

        await waitForCondition(() => github.requestsFor('updatePrReviewSummaryMutation').length === 1, 'the mutation');
        let input = inputOf('updatePrReviewSummaryMutation');
        assert.strictEqual(input.body, 'new');
        assert.include(JSON.stringify(input), 'r0');
        await waitForCondition(() => !h.find('.github-ReviewSummary .github-Review-editable'), 'out of edit mode');
      });

      it('creates a notification and stays in edit mode if the summary cannot be updated', async () => {
        github.handlers.updatePrReviewSummaryMutation = () => failure('nope');
        let h = build({ summaries: editableSummaries() });
        await edit(h.find('.github-ReviewSummary')!, 'new');

        await waitForCondition(() => addError.wasCalled, 'the error');
        assert.strictEqual(addError.mostRecentCall.args[0], 'Unable to update review summary');
        assert.isNotNull(h.find('.github-ReviewSummary .github-Review-editable'));
      });
    });
  });

  describe('action methods', () => {
    it('opens file on disk', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve() as never);
      // Jump To File needs the pull request checked out; ask the view anyway.
      let h = build();
      let button = h.threadEl('thread0').querySelector<HTMLButtonElement>('.icon-code')!;
      assert.isFalse(button.disabled, 'Jump To File needs the pull request checked out');
      fireEvent.click(button);
      await waitForCondition(() => open.wasCalled, 'opened');
      assert.strictEqual(open.mostRecentCall.args[0], path.join(localRepository.getWorkingDirectoryPath()!, 'file0'));
    });

    it('opens diff in PR detail item', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve() as never);
      let h = build();
      fireEvent.click(h.threadEl('thread0').querySelector('.icon-diff')!);
      await waitForCondition(() => open.wasCalled, 'opened');
      assert.strictEqual(
        open.mostRecentCall.args[0],
        IssueishDetailItem.buildURI({
          host: 'github.com',
          owner: 'atom',
          repo: 'github',
          number: 1995,
          workdir: localRepository.getWorkingDirectoryPath()!
        })
      );
    });

    it('opens overview of a PR detail item', async () => {
      let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve() as never);
      let h = build();
      fireEvent.click(h.find('.github-Reviews-headerTitle .github-Reviews-clickable')!);
      await waitForCondition(() => open.wasCalled, 'opened');
      assert.include(String(open.mostRecentCall.args[0]), '1995');
    });

    it('manages the open/close state of the summary section', () => {
      let h = build();
      let section = () => h.find<HTMLDetailsElement>('.github-Reviews-section.summaries')!;
      assert.isTrue(section().open);
      fireEvent.click(section().querySelector('summary')!);
      assert.isFalse(section().open);
      fireEvent.click(section().querySelector('summary')!);
      assert.isTrue(section().open);
    });

    it('manages the open/close state of the comment section', () => {
      let h = build();
      let section = () => h.find<HTMLDetailsElement>('.github-Reviews-section.comments')!;
      assert.isTrue(section().open);
      fireEvent.click(section().querySelector(':scope > summary')!);
      assert.isFalse(section().open);
      fireEvent.click(section().querySelector(':scope > summary')!);
      assert.isTrue(section().open);
    });
  });
});
