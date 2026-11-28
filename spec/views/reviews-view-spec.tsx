import { TextEditorElement } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import path from 'path';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import { CHECKOUT_STATES } from '../../lib/controllers/pr-checkout-controller';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import { GHOST_USER } from '../../lib/helpers';
import EnableableOperation from '../../lib/models/enableable-operation';
import { commandName } from '../../lib/package-config';
import ReviewsView from '../../lib/views/reviews-view';

import { multiFilePatchBuilder } from '../builder/patch';
import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { comment, review, thread } from '../review-fakes';

type Props = ComponentProps<typeof ReviewsView>;

// Port changes: the original read child component props and called render
// props by hand; these read the rendered view. The empty state's call to
// action no longer records a metric. `refetch` returns a promise (it took a
// completion callback and returned a Disposable), so "cancels a refetch in
// progress on unmount" became "unmounting mid-refresh leaves nothing behind."

describe('ReviewsView', () => {
  beforeEach(() => {
    jasmine.useRealClock();
    fakeGithub();
  });

  let currentCheckout = () => new EnableableOperation(async () => {}).disable(CHECKOUT_STATES.CURRENT);

  function build(overrides: Partial<Props> = {}) {
    let noop = () => {};
    let [props, setProps] = createStore<Props>({
      repository: {} as never,
      pullRequest: {} as never,
      summaries: [],
      commentThreads: [],
      commentTranslations: undefined,
      refetch: async () => {},
      multiFilePatch: multiFilePatchBuilder().build().multiFilePatch,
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
    } as Props);
    let result = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <ReviewsView {...props} />
      </GithubClientProvider>
    ));
    let find = <T extends HTMLElement = HTMLElement>(selector: string) => result.container.querySelector<T>(selector);
    let findAll = <T extends HTMLElement = HTMLElement>(selector: string) =>
      Array.from(result.container.querySelectorAll<T>(selector));
    let root = () => find('.github-Reviews')!;
    return { ...result, props, setProps, find, findAll, root };
  }

  it('registers atom commands', () => {
    let moreContext = jasmine.createSpy('moreContext');
    let lessContext = jasmine.createSpy('lessContext');
    let { root } = build({ moreContext, lessContext });

    atom.commands.dispatch(root(), commandName('more-context'));
    assert.isTrue(moreContext.wasCalled);
    atom.commands.dispatch(root(), commandName('less-context'));
    assert.isTrue(lessContext.wasCalled);
  });

  it('renders empty state if there is no review', () => {
    let { findAll, find } = build();
    assert.lengthOf(findAll('.github-Reviews-section.summaries'), 0);
    assert.lengthOf(findAll('.github-Reviews-section.comments'), 0);
    assert.lengthOf(findAll('.github-Reviews-emptyState'), 1);
    assert.strictEqual(
      find('.github-Reviews-emptyCallToActionButton a')!.getAttribute('href'),
      'https://www.github.com/atom/github/pull/100/files/'
    );
  });

  it('renders summary and comment sections', () => {
    let { findAll } = build({
      summaries: [review('r0', undefined, { bodyHTML: '<p>looks good</p>' })] as never,
      commentThreads: [
        { thread: thread('t0'), comments: [comment('c0')] },
        { thread: thread('t1'), comments: [comment('c1')] }
      ] as never
    });

    assert.lengthOf(findAll('.github-Reviews-section.summaries'), 1);
    assert.lengthOf(findAll('.github-Reviews-section.comments'), 1);
    assert.lengthOf(findAll('.github-ReviewSummary'), 1);
    assert.lengthOf(findAll('details.github-Review'), 2);
  });

  it('displays ghost user information in review summary if author is null', () => {
    let { find } = build({ summaries: [review('r0', undefined, { author: null, bodyHTML: '<p>hi</p>' })] as never });
    assert.strictEqual(find('.github-ReviewSummary-username')!.textContent, GHOST_USER.login);
    assert.strictEqual(find('.github-ReviewSummary-username')!.getAttribute('href'), GHOST_USER.url);
    assert.strictEqual(find('.github-ReviewSummary-avatar')!.getAttribute('src'), GHOST_USER.avatarUrl);
    assert.strictEqual(find('.github-ReviewSummary-avatar')!.getAttribute('alt'), GHOST_USER.login);
  });

  it('displays an author association badge for review summaries', () => {
    let associations = ['MEMBER', 'OWNER', 'COLLABORATOR', 'CONTRIBUTOR', 'FIRST_TIME_CONTRIBUTOR', 'FIRST_TIMER', 'NONE'];
    let { findAll } = build({
      summaries: associations.map((authorAssociation, i) =>
        review(`r${i}`, undefined, { authorAssociation, bodyHTML: '<p>hi</p>' })
      ) as never
    });
    let summaries = findAll('.github-ReviewSummary');
    assert.lengthOf(summaries, 7);
    assert.deepEqual(
      summaries.map((s) => s.querySelector('.github-Review-authorAssociationBadge')?.textContent ?? null),
      ['Member', 'Owner', 'Collaborator', 'Contributor', 'First-time contributor', 'First-timer', null]
    );
  });

  it('calls openIssueish when opening an issueish link in a review summary', () => {
    let openIssueish = jasmine.createSpy('openIssueish').andReturn(Promise.resolve({}));
    let { find } = build({
      openIssueish,
      summaries: [
        review('r0', undefined, {
          bodyHTML: 'hey look a link <a class="issue-link" href="https://github.com/aaa/bbb/pull/123" data-url="https://github.com/aaa/bbb/pull/123">#123</a>'
        })
      ] as never
    });
    let link = find('.github-ReviewSummary-comment a[data-url]')!;

    atom.commands.dispatch(link, commandName('open-link-in-this-tab'));
    assert.deepEqual(openIssueish.mostRecentCall.args, ['aaa', 'bbb', 123]);

    link.dataset.url = 'https://github.com/ccc/ddd/issues/654';
    atom.commands.dispatch(link, commandName('open-link-in-new-tab'));
    assert.deepEqual(openIssueish.mostRecentCall.args, ['ccc', 'ddd', 654]);
  });

  describe('refresh', () => {
    let refreshButton = (h: ReturnType<typeof build>) => h.find('.icon-repo-sync')!;

    it('calls refetch when refresh button is clicked', async () => {
      let finish!: () => void;
      let refetch = jasmine.createSpy('refetch').andReturn(new Promise<void>((resolve) => (finish = resolve)));
      let h = build({ refetch });
      assert.isFalse(refetch.wasCalled);

      fireEvent.click(refreshButton(h));
      assert.isTrue(refetch.wasCalled);
      assert.isTrue(refreshButton(h).classList.contains('refreshing'));

      finish();
      await waitForCondition(() => !refreshButton(h).classList.contains('refreshing'), 'refresh finished');
    });

    it('does not call refetch if already fetching', () => {
      let refetch = jasmine.createSpy('refetch').andReturn(new Promise(() => {}));
      let h = build({ refetch });
      fireEvent.click(refreshButton(h));
      fireEvent.click(refreshButton(h));
      assert.strictEqual(refetch.callCount, 1);
    });

    it('leaves nothing behind when unmounted mid-refresh', async () => {
      let finish!: () => void;
      let refetch = jasmine.createSpy('refetch').andReturn(new Promise<void>((resolve) => (finish = resolve)));
      let h = build({ refetch });
      fireEvent.click(refreshButton(h));
      h.unmount();

      let errors: unknown[] = [];
      let onError = (e: ErrorEvent) => errors.push(e.error);
      window.addEventListener('error', onError);
      finish();
      await new Promise((resolve) => setTimeout(resolve, 20));
      window.removeEventListener('error', onError);
      assert.lengthOf(errors, 0);
      assert.strictEqual(h.container.children.length, 0);
    });
  });

  describe('checkout button', () => {
    it('reflects the checkout operation', () => {
      let { find } = build();
      let button = find('.github-Reviews-checkoutButton--current, .github-Reviews-headerButton.btn');
      assert.isNotNull(find('.github-Reviews-checkoutButton--current'));
      assert.include(button!.textContent!, 'Checked out');
    });
  });

  describe('comment threads', () => {
    let commentThreads = () => [
      {
        thread: thread('abcd'),
        comments: [
          comment('c0', {
            path: 'dir/file0',
            position: 10,
            bodyHTML: 'i have a bad windows file path.',
            author: { login: 'user0', avatarUrl: 'user0.jpg', url: 'https://github.com/user0' }
          }),
          comment('c1', {
            path: 'file0',
            position: 10,
            bodyHTML: 'i disagree.',
            author: { login: 'user1', avatarUrl: 'user1.jpg', url: 'https://github.com/user1' },
            isMinimized: true
          })
        ]
      },
      {
        thread: thread('efgh'),
        comments: [
          comment('c2', {
            path: 'file1',
            position: 20,
            bodyHTML: 'thanks for all the fish',
            author: { login: 'dolphin', avatarUrl: 'pic-of-dolphin', url: 'https://github.com/dolphin' }
          }),
          comment('c3', { path: 'file1', position: 20, bodyHTML: 'shhhh', state: 'PENDING' })
        ]
      },
      { thread: thread('ijkl', { isResolved: true }), comments: [comment('c4', { path: 'file2', position: 5 })] }
    ];

    function translationsFor(threads: ReturnType<typeof commentThreads>) {
      let translations = new Map();
      for (let { comments } of threads) {
        let root = comments[0] as { path: string; position: number };
        translations.set(path.normalize(root.path), { diffToFilePosition: new Map([[root.position, root.position]]) });
      }
      return translations;
    }

    let openIssueish: jasmine.Spy;
    let resolveThread: jasmine.Spy;
    let unresolveThread: jasmine.Spy;
    let addSingleComment: jasmine.Spy;

    beforeEach(() => {
      openIssueish = jasmine.createSpy('openIssueish').andReturn(Promise.resolve({}));
      resolveThread = jasmine.createSpy('resolveThread').andReturn(Promise.resolve());
      unresolveThread = jasmine.createSpy('unresolveThread').andReturn(Promise.resolve());
      addSingleComment = jasmine.createSpy('addSingleComment').andReturn(new Promise(() => {}));
    });

    function buildThreads(overrides: Partial<Props> = {}) {
      let threads = commentThreads();
      return build({
        openIssueish,
        resolveThread,
        unresolveThread,
        addSingleComment,
        summaries: [review('r0', undefined, { bodyHTML: '<p>summary</p>' })] as never,
        commentThreads: threads as never,
        commentTranslations: translationsFor(threads) as never,
        ...overrides
      });
    }

    let threadsIn = (h: ReturnType<typeof build>) => h.findAll<HTMLDetailsElement>('details.github-Review');
    /** Thread elements in document order: the unresolved ones, then the resolved. */
    let threadById = (h: ReturnType<typeof build>, id: string) => h.find<HTMLDetailsElement>(`#review-thread-${id}`)!;

    it('renders threads with comments', () => {
      let h = buildThreads();
      assert.lengthOf(threadsIn(h), 3);
      assert.lengthOf(threadById(h, 'abcd').querySelectorAll('.github-Review-comment'), 2);
      assert.lengthOf(threadById(h, 'efgh').querySelectorAll('.github-Review-comment'), 2);
      assert.lengthOf(threadById(h, 'ijkl').querySelectorAll('.github-Review-comment'), 1);
    });

    it('groups comments by their resolved status', () => {
      let h = buildThreads();
      let resolved = h.findAll('.github-Reviews-section.resolved-comments .github-Review');
      let all = h.findAll('.github-Reviews-section.comments .github-Review');
      assert.lengthOf(resolved, 1);
      assert.lengthOf(all, 3);
    });

    describe('indication that a comment has been edited', () => {
      it('indicates that a review summary comment has been edited', () => {
        let h = buildThreads();
        assert.isNull(h.find('.github-ReviewSummary .github-Review-edited'));

        let commentUrl = 'https://github.com/atom/github/pull/1995#discussion_r272475592';
        h.setProps({
          summaries: [review('r0', undefined, { bodyHTML: '<p>summary</p>', lastEditedAt: '2018-12-27T17:51:17Z', url: commentUrl })] as never
        });

        let edited = h.find<HTMLAnchorElement>('.github-ReviewSummary a.github-Review-edited')!;
        assert.strictEqual(edited.textContent, 'edited');
        assert.strictEqual(edited.getAttribute('href'), commentUrl);
      });
    });

    describe('each thread', () => {
      it('displays correct data', () => {
        let t = threadById(buildThreads(), 'abcd');
        assert.strictEqual(t.querySelector('.github-Review-path')!.textContent, 'dir');
        assert.strictEqual(t.querySelector('.github-Review-file')!.textContent, `${path.sep}file0`);
        assert.strictEqual(t.querySelector('.github-Review-lineNr')!.textContent, '10');
      });

      it('displays a resolve button for unresolved threads', () => {
        let button = threadById(buildThreads(), 'abcd').querySelector<HTMLButtonElement>('.github-Review-resolveButton')!;
        assert.strictEqual(button.textContent!.trim(), 'Resolve conversation');
        fireEvent.click(button);
        assert.isTrue(resolveThread.wasCalled);
      });

      it('displays an unresolve button for resolved threads', () => {
        let button = threadById(buildThreads(), 'ijkl').querySelector<HTMLButtonElement>('.github-Review-resolveButton')!;
        assert.strictEqual(button.textContent!.trim(), 'Unresolve conversation');
        fireEvent.click(button);
        assert.isTrue(unresolveThread.wasCalled);
      });

      it('omits the / when there is no directory', () => {
        let t = threadById(buildThreads(), 'efgh');
        assert.isNull(t.querySelector('.github-Review-path'));
        assert.strictEqual(t.querySelector('.github-Review-file')!.textContent, 'file1');
      });

      it('renders a patch preview per comment thread', () => {
        let h = buildThreads();
        for (let t of threadsIn(h)) {
          assert.lengthOf(t.querySelectorAll('atom-text-editor:not(.github-Review-reply atom-text-editor)'), 1);
        }
      });

      describe('navigation buttons', () => {
        it('a pair of "Open Diff" and "Jump To File" buttons per thread', () => {
          for (let t of threadsIn(buildThreads())) {
            assert.lengthOf(t.querySelectorAll('.github-Review-navButton.icon-code'), 1);
            assert.lengthOf(t.querySelectorAll('.github-Review-navButton.icon-diff'), 1);
          }
        });

        describe('when PR is checked out', () => {
          it('calls openDiff with correct params when "Open Diff" is clicked', () => {
            let openDiff = jasmine.createSpy('openDiff').andReturn(Promise.resolve());
            let t = threadById(buildThreads({ openDiff }), 'abcd');
            fireEvent.click(t.querySelector('.icon-diff')!);
            assert.deepEqual(openDiff.mostRecentCall.args, [path.join('dir', 'file0'), 10]);
          });

          it('calls openFile with correct params when "Jump To File" is clicked', () => {
            let openFile = jasmine.createSpy('openFile').andReturn(Promise.resolve());
            let t = threadById(buildThreads({ openFile }), 'abcd');
            fireEvent.click(t.querySelector('.icon-code')!);
            assert.deepEqual(openFile.mostRecentCall.args, [path.join('dir', 'file0'), 10]);
          });
        });

        describe('when PR is not checked out', () => {
          let notCheckedOut = () => new EnableableOperation(async () => {});

          it('"Jump To File" button is disabled', () => {
            let h = buildThreads({ checkoutOperation: notCheckedOut() });
            for (let button of h.findAll<HTMLButtonElement>('button.icon-code')) assert.isTrue(button.disabled);
          });

          it('does not call openFile when "Jump To File" is clicked', () => {
            let openFile = jasmine.createSpy('openFile').andReturn(Promise.resolve());
            let t = threadById(buildThreads({ openFile, checkoutOperation: notCheckedOut() }), 'abcd');
            let button = t.querySelector<HTMLButtonElement>('.icon-code')!;
            // A disabled button gets no clicks; dispatch one anyway.
            button.disabled = false;
            fireEvent.click(button);
            assert.isFalse(openFile.wasCalled);
          });

          it('"Open Diff" still works', () => {
            let openDiff = jasmine.createSpy('openDiff').andReturn(Promise.resolve());
            let t = threadById(buildThreads({ openDiff, checkoutOperation: notCheckedOut() }), 'abcd');
            fireEvent.click(t.querySelector('.icon-diff')!);
            assert.deepEqual(openDiff.mostRecentCall.args, [path.join('dir', 'file0'), 10]);
          });
        });
      });
    });

    let replyEditor = (h: ReturnType<typeof build>, id: string) =>
      threadById(h, id).querySelector<TextEditorElement>('.github-Review-reply atom-text-editor')!;

    it('each comment displays a reply button', () => {
      let h = buildThreads();
      let buttons = h.findAll<HTMLButtonElement>('.github-Review-replyButton');
      assert.lengthOf(buttons, 3);
      assert.strictEqual(buttons[0].textContent!.trim(), 'Comment');

      replyEditor(h, 'abcd').getModel().setText('a reply');
      fireEvent.click(threadById(h, 'abcd').querySelector('.github-Review-replyButton')!);

      let [body, threadID, replyToID] = addSingleComment.mostRecentCall.args;
      assert.deepEqual([body, threadID, replyToID], ['a reply', 'abcd', 'c1']);
    });

    it('registers a github:submit-comment command that submits the focused reply comment', () => {
      let h = buildThreads();
      let editor = replyEditor(h, 'efgh');
      editor.getModel().setText('content');

      atom.commands.dispatch(editor, commandName('submit-comment'));

      let [body, threadID, replyToID, callbacks] = addSingleComment.mostRecentCall.args;
      assert.deepEqual([body, threadID, replyToID], ['content', 'efgh', 'c3']);
      assert.strictEqual(typeof callbacks.didSubmitComment, 'function');
      assert.strictEqual(typeof callbacks.didFailComment, 'function');
    });

    it('keeps an unsent reply when another thread opens', () => {
      let h = buildThreads();
      let editor = replyEditor(h, 'abcd');
      editor.getModel().setText('half-written reply');

      h.setProps({ threadIDsOpen: new Set(['efgh']) });

      assert.strictEqual(replyEditor(h, 'abcd'), editor, 'the same reply editor');
      assert.strictEqual(replyEditor(h, 'abcd').getModel().getText(), 'half-written reply');
      assert.isTrue(threadById(h, 'efgh').open);
    });

    it('renders progress bar', () => {
      let h = buildThreads();
      assert.isNotNull(h.find('.github-Reviews-progress'));
      assert.strictEqual(h.find('.github-Reviews-count')!.textContent!.replace(/\s+/g, ' ').trim(), 'Resolved 1 of 3');
      let bar = h.find<HTMLProgressElement>('progress.github-Reviews-progessBar')!;
      assert.deepEqual([bar.value, bar.max], [1, 3]);
    });
  });
});
