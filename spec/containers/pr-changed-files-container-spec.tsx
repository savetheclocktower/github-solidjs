import { TextEditor } from 'atom';
import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';
import { createStore } from 'solid-js/store';

import PullRequestChangedFilesContainer from '../../lib/containers/pr-changed-files-container';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import { getEndpoint } from '../../lib/models/endpoint';
import Repository from '../../lib/models/repository';

import { rawDiff } from '../fixtures/diffs/raw-diff';
import { assert, buildRepository, cloneRepository, sizeDiffViews, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';

type Props = ComponentProps<typeof PullRequestChangedFilesContainer>;

// Port changes: the original drove its render prop by hand
// (`renderProp('children')(error, mfp)`); these fake the diff request and
// render the real `MultiFilePatchController`. Dropped: the two tests of the
// render-status subscription the container kept on the patch (the port has no
// such bridge; `MultiFilePatchView` reacts to render-status changes itself)
// and "passes extra props through" (the props are typed now).

type FakeResponse = { body?: string | null; status?: number; statusText?: string; etag?: string };

function fakeFetch(...responses: FakeResponse[]) {
  let calls = 0;
  return spyOn(window, 'fetch').andCallFake((async () => {
    let r = responses[Math.min(calls++, responses.length - 1)];
    let headers: Record<string, string> = { 'Content-Type': 'text/plain' };
    if (r.etag) headers.ETag = r.etag;
    return new Response(r.body ?? null, { status: r.status ?? 200, statusText: r.statusText ?? 'OK', headers });
  }) as never);
}

describe('PullRequestChangedFilesContainer', () => {
  let repository: Repository;

  sizeDiffViews();

  beforeEach(async () => {
    jasmine.useRealClock();
    repository = await buildRepository(await cloneRepository());
  });

  function build(overrides: Partial<Props> = {}, token: string | null = '1234') {
    let editor: TextEditor | undefined;
    let [props, setProps] = createStore<Props>({
      owner: 'atom',
      repo: 'github',
      number: 1804,
      endpoint: getEndpoint('github.com'),
      localRepository: repository,
      reviewCommentsLoading: false,
      reviewCommentThreads: [],
      isRefreshing: false,
      itemType: 'IssueishDetailItem',
      destroy: () => {},
      onOpenFilesTab: () => ({ dispose() {} }) as never,
      ...overrides,
      refEditor: (e: TextEditor) => (editor = e)
    } as Props);
    let result = renderWithPulsar(() => (
      <GithubClientProvider token={token}>
        <PullRequestChangedFilesContainer {...props} />
      </GithubClientProvider>
    ));
    Object.assign(result.container.style, { height: '800px', width: '800px', display: 'flex' });
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    return { ...result, setProps, find, editor: () => editor };
  }

  describe('while the patch is loading', () => {
    it('renders a LoadingView', () => {
      spyOn(window, 'fetch').andReturn(new Promise(() => {}) as never);
      let { find } = build();
      assert.isNotNull(find('.github-Loader'));
    });

    it('renders a LoadingView, without fetching, while there is no token', async () => {
      let fetch = fakeFetch({ body: rawDiff });
      let { find } = build({}, null);
      await new Promise((resolve) => setTimeout(resolve, 50));
      assert.isNotNull(find('.github-Loader'));
      assert.isFalse(fetch.wasCalled);
    });
  });

  describe('when the patch is fetched successfully', () => {
    it('passes the patch to a MultiFilePatchController', async () => {
      fakeFetch({ body: rawDiff });
      let { find, editor } = build();
      await waitForCondition(() => !!editor(), 'the patch editor');
      assert.include(editor()!.getText(), 'new line');
      assert.isNull(find('.github-Loader'));
    });

    it('refetches when the detail view refreshes, keeping the view for an unchanged diff', async () => {
      let fetch = fakeFetch({ body: rawDiff, etag: '12345' }, { status: 304 });
      let { setProps, editor } = build();
      await waitForCondition(() => !!editor(), 'the patch editor');
      let first = editor();

      setProps('isRefreshing', true);
      await waitForCondition(() => fetch.callCount === 2, 'a refetch');
      let headers = (fetch.mostRecentCall.args[1] as RequestInit).headers as Record<string, string>;
      assert.strictEqual(headers['If-None-Match'], '12345');
      // Give a (wrong) remount the chance to happen.
      await new Promise((resolve) => setTimeout(resolve, 50));
      assert.strictEqual(editor(), first);
    });

    it('does not refetch if it starts out refreshing', async () => {
      let fetch = fakeFetch({ body: rawDiff });
      let { editor } = build({ isRefreshing: true });
      await waitForCondition(() => !!editor(), 'the patch editor');
      await new Promise((resolve) => setTimeout(resolve, 50));
      assert.strictEqual(fetch.callCount, 1);
    });
  });

  describe('when the patch load fails', () => {
    it('renders the message in an ErrorView', async () => {
      fakeFetch({ body: 'ouch', status: 404, statusText: 'Not found' });
      let { find } = build();
      await waitForCondition(() => !!find('.github-Message'), 'the error view');
      assert.strictEqual(
        find('.github-Message-description')!.textContent,
        'Unable to fetch the diff for this pull request: Not found.'
      );
    });

    it('retries from the ErrorView', async () => {
      let fetch = fakeFetch({ body: 'ouch', status: 500, statusText: 'Oops' }, { body: rawDiff });
      let { find, editor } = build();
      await waitForCondition(() => !!find('.github-Message-button'), 'the retry button');

      fireEvent.click(find('.github-Message-button')!);
      await waitForCondition(() => !!editor(), 'the patch editor');
      assert.strictEqual(fetch.callCount, 2);
      assert.isNull(find('.github-Message'));
    });
  });
});
