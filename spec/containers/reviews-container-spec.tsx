import { fireEvent } from '@solidjs/testing-library';

import ReviewsContainer from '../../lib/containers/reviews-container';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Repository from '../../lib/models/repository';
import WorkdirContextPool from '../../lib/models/workdir-context-pool';
import { INSUFFICIENT, InMemoryStrategy } from '../../lib/shared/keytar-strategy';

import { fakeGithub } from '../github-fakes';
import { assert, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { diffResponse, page, reviewsContainerResponse, thread } from '../review-fakes';

// Port changes: the original rendered each layer's render prop by hand
// (token, patch, repository data, Relay query, aggregated reviews). These
// render the real container against a fake GitHub (GraphQL and the REST
// diff) and read what it shows. "Passes … to the controller" cases check that
// the reviews view renders with the right requests made.

describe('ReviewsContainer', () => {
  let pool: WorkdirContextPool;
  let repository: Repository;
  let loginModel: GitHubLoginModel;

  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    pool = new WorkdirContextPool({ window, workspace: atom.workspace });
    repository = pool.add(await cloneRepository()).getRepository();
    await repository.getLoadPromise();
    loginModel = new GitHubLoginModel(InMemoryStrategy);
  });

  afterEach(() => pool.clear());

  async function logIn() {
    // (In specs, the login model's scope check only accepts `good-token`.)
    await loginModel.setToken(getEndpoint('github.com').getLoginAccount(), 'good-token');
  }

  function build(overrides: { owner?: string; repo?: string; number?: number; repository?: Repository } = {}) {
    let result = renderWithPulsar(() => (
      <ReviewsContainer
        endpoint={getEndpoint('github.com')}
        owner={overrides.owner ?? 'atom'}
        repo={overrides.repo ?? 'github'}
        number={overrides.number ?? 1234}
        workdir={repository.getWorkingDirectoryPath()!}
        repository={overrides.repository ?? repository}
        loginModel={loginModel}
        workdirContextPool={pool}
      />
    ));
    let shows = (selector: string) => !!result.container.querySelector(selector);
    let text = () => result.container.textContent ?? '';
    return { ...result, shows, text };
  }

  /** A fake GitHub that answers everything the container asks for. */
  function answerEverything(overrides: Parameters<typeof reviewsContainerResponse>[0] = {}) {
    return fakeGithub(
      {
        reviewsContainerQuery: () => reviewsContainerResponse(overrides),
        reviewSummariesAccumulatorRefetchQuery: () => ({
          data: { pullRequest: { __typename: 'PullRequest', id: 'pr0', reviews: page([]) } }
        }),
        reviewThreadsAccumulatorQuery: () => ({ data: { resource: { __typename: 'PullRequest', reviewThreads: page([]) } } }),
        reviewCommentsAccumulatorQuery: (vars) => ({ data: { node: { ...thread(vars.id), comments: page([]) } } })
      },
      { rest: diffResponse }
    );
  }

  describe('token states', () => {
    beforeEach(() => {
      fakeGithub();
    });

    it('renders a loading spinner while the token is loading', () => {
      spyOn(loginModel, 'getToken').andReturn(new Promise(() => {}) as never);
      assert.isTrue(build().shows('.github-Loader'));
    });

    it('shows a login form if no token is available', async () => {
      let { shows } = build();
      await waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
    });

    it('shows a login form if the token is outdated', async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(INSUFFICIENT) as never);
      let { shows, text } = build();
      await waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
      assert.match(text(), /re-authenticate/);
    });

    it('shows a message if the token cannot be read, with a retry', async () => {
      let getToken = spyOn(loginModel, 'getToken').andReturn(Promise.resolve(new Error('er')) as never);
      let { container, text } = build();
      await waitForCondition(() => text().includes('er'), 'the error');
      let calls = getToken.callCount;

      let retry = Array.from(container.querySelectorAll('button')).find((b) => /Try Again|Retry/i.test(b.textContent!))!;
      fireEvent.click(retry);

      await waitForCondition(() => getToken.callCount > calls, 'the token read again');
    });
  });

  it('gets the token from the login model', async () => {
    await logIn();
    let github = answerEverything();
    build();
    await waitForCondition(() => github.requestsFor('reviewsContainerQuery').length > 0, 'the query');
    assert.strictEqual(github.requestsFor('reviewsContainerQuery')[0].headers.get('Authorization'), 'Bearer good-token');
  });

  describe('loading', () => {
    beforeEach(logIn);

    it('shows a loading spinner if the patch is being fetched', async () => {
      // GraphQL answers; the diff never does.
      let github = answerEverything();
      github.restRequests.length = 0;
      (github.fetch as jasmine.Spy).andCallFake(((url: unknown, init?: RequestInit) =>
        String(url).endsWith('/graphql')
          ? window.Response && new Response(JSON.stringify(reviewsContainerResponse()), { status: 200 })
          : new Promise(() => {})) as never);
      let { shows } = build();
      await new Promise((resolve) => setTimeout(resolve, 200));
      assert.isTrue(shows('.github-Loader'));
      assert.isFalse(shows('.github-Reviews'));
    });

    it('shows a loading spinner if the repository data is being fetched', async () => {
      answerEverything();
      let loading = new Repository(repository.getWorkingDirectoryPath()!);
      // eslint-disable-next-line jasmine/no-global-setup
      afterEach(() => loading.destroy());
      spyOn(loading, 'getBranches').andReturn(new Promise(() => {}) as never);
      let { shows } = build({ repository: loading });
      await new Promise((resolve) => setTimeout(resolve, 200));
      assert.isTrue(shows('.github-Loader'));
      assert.isFalse(shows('.github-Reviews'));
    });

    it('shows a loading spinner if the GraphQL query is still being performed', async () => {
      fakeGithub({}, { rest: diffResponse });
      let { shows } = build();
      await new Promise((resolve) => setTimeout(resolve, 200));
      assert.isTrue(shows('.github-Loader'));
    });
  });

  it('shows an error view if the review comment aggregation fails', async () => {
    await logIn();
    let github = answerEverything();
    github.handlers.reviewSummariesAccumulatorRefetchQuery = () => ({ errors: [{ message: 'oh no' }] });
    github.handlers.reviewThreadsAccumulatorQuery = () => ({ errors: [{ message: 'not again' }] });
    let { text } = build();

    await waitForCondition(() => (text().match(/Pagination error/g) ?? []).length === 2, 'two errors');
  });

  it('passes the patch and the pull request to the controller', async () => {
    await logIn();
    let github = answerEverything();
    let { shows } = build({ owner: 'secret', repo: 'squirrel', number: 123 });

    await waitForCondition(() => shows('.github-Reviews'), 'the reviews view');
    assert.include(github.restRequests[0], '/repos/secret/squirrel/pulls/123');
    assert.deepEqual(
      [github.requestsFor('reviewsContainerQuery')[0].variables.repoOwner, github.requestsFor('reviewsContainerQuery')[0].variables.repoName, github.requestsFor('reviewsContainerQuery')[0].variables.prNumber],
      ['secret', 'squirrel', 123]
    );
  });

  it('passes loaded repository data to the controller', async () => {
    await logIn();
    answerEverything();
    let getBranches = spyOn(repository, 'getBranches').andCallThrough();
    let { shows } = build();
    await waitForCondition(() => shows('.github-Reviews'), 'the reviews view');
    assert.isTrue(getBranches.wasCalled);
  });

  it('refreshes the reviews themselves on refetch', async () => {
    await logIn();
    let github = answerEverything();
    let { shows, container } = build();
    await waitForCondition(() => shows('.github-Reviews'), 'the reviews view');
    await waitForCondition(() => github.requestsFor('reviewSummariesAccumulatorRefetchQuery').length > 0, 'reviews loaded');
    let before = github.requestsFor('reviewSummariesAccumulatorRefetchQuery').length;

    let button = () => container.querySelector<HTMLElement>('.github-Reviews .icon-repo-sync')!;
    fireEvent.click(button());

    await waitForCondition(
      () => github.requestsFor('reviewSummariesAccumulatorRefetchQuery').length > before,
      'the reviews fetched again'
    );
    // And the button stops showing that it's refreshing.
    await waitForCondition(() => !button().classList.contains('refreshing'), 'refresh finished');
  });

  it('shows an error if the patch cannot be fetched', async () => {
    await logIn();
    let github = answerEverything();
    github.fetch.andCallFake((async (url: unknown) =>
      String(url).endsWith('/graphql')
        ? new Response(JSON.stringify(reviewsContainerResponse()), { status: 200 })
        : new Response('nope', { status: 500, statusText: 'Internal Server Error' })) as never);
    let { text } = build();
    await waitForCondition(() => text().includes("Unable to fetch the pull request's diff"), 'the patch error');
    assert.include(text(), 'Internal Server Error');
  });

  it('shows an error if the GraphQL query fails', async () => {
    await logIn();
    let github = answerEverything();
    github.handlers.reviewsContainerQuery = () => ({ errors: [{ message: "just didn't feel like it" }] });
    let { text, container } = build();

    await waitForCondition(() => text().includes("just didn't feel like it"), 'the query error');
    let calls = github.requestsFor('reviewsContainerQuery').length;
    let retry = Array.from(container.querySelectorAll('button')).find((b) => /Try Again|Retry/i.test(b.textContent!))!;
    fireEvent.click(retry);
    await waitForCondition(() => github.requestsFor('reviewsContainerQuery').length > calls, 'the query retried');
  });
});
