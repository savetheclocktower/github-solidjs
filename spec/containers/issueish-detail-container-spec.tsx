import { fireEvent } from '@solidjs/testing-library';
import { ComponentProps } from 'solid-js';

import IssueishDetailContainer from '../../lib/containers/issueish-detail-container';
import { SubTab } from '../../lib/items/issueish-detail-item';
import { getEndpoint } from '../../lib/models/endpoint';
import GitHubLoginModel from '../../lib/models/github-login-model';
import Repository from '../../lib/models/repository';
import { InMemoryStrategy, INSUFFICIENT, UNAUTHENTICATED } from '../../lib/shared/keytar-strategy';

import { fakeGithub } from '../github-fakes';
import { assert, buildRepository, cloneRepository, waitForCondition } from '../helpers';
import { renderWithPulsar } from '../render';
import { comment, commentsResponse, page, thread, threadsResponse } from '../review-fakes';

type Props = ComponentProps<typeof IssueishDetailContainer>;

// Port changes: the original rendered each `ObserveModel`/`QueryRenderer`
// stage by hand; these cases drive the real login model and a fake GitHub
// and read the DOM. "Passes the token" checks the request's Authorization
// header (the controller takes no `token` prop).

describe('IssueishDetailContainer', () => {
  let loginModel: GitHubLoginModel;
  let repository: Repository;
  let enterprise = getEndpoint('github.enterprise.horse');

  beforeEach(async () => {
    jasmine.useRealClock();
    spyOn(console, 'warn'); // InMemoryStrategy warns that it's in use.
    loginModel = new GitHubLoginModel(InMemoryStrategy);
    repository = await buildRepository(await cloneRepository());
  });

  // (In specs, the login model's scope check only accepts `good-token`.)
  let logIn = (endpoint = getEndpoint('github.com')) => loginModel.setToken(endpoint.getLoginAccount(), 'good-token');

  let author = { login: 'author0', avatarUrl: '', url: 'https://github.com/author0' };
  let issue = () => ({
    __typename: 'Issue',
    id: 'issue0',
    url: 'https://github.com/smashwilson/pushbot/issues/4000',
    state: 'OPEN',
    number: 4000,
    title: 'an issue',
    bodyHTML: '',
    author,
    reactionGroups: [],
    viewerCanReact: false
  });
  let pullRequest = (overrides: object = {}) => ({
    __typename: 'PullRequest',
    id: 'pr0',
    url: 'https://github.com/smashwilson/pushbot/pull/4000',
    isCrossRepository: false,
    changedFiles: 0,
    state: 'OPEN',
    number: 4000,
    title: 'a pull request',
    bodyHTML: '',
    baseRefName: 'master',
    headRefName: 'feature',
    countedCommits: { totalCount: 0 },
    author,
    commits: page([]),
    recentCommits: { edges: [] },
    headRepository: {
      name: 'pushbot',
      url: 'https://github.com/smashwilson/pushbot',
      sshUrl: 'git@github.com:smashwilson/pushbot.git',
      owner: { login: 'smashwilson' }
    },
    reactionGroups: [],
    viewerCanReact: false,
    reviews: page([]),
    reviewThreads: page([]),
    ...overrides
  });
  let response = (issueish: object | null) => ({
    data: {
      repository: { __typename: 'Repository', id: 'repo0', name: 'pushbot', owner: { login: 'smashwilson' }, issueish }
    }
  });

  function build(overrides: Partial<Props> = {}) {
    let result = renderWithPulsar(() => (
      <IssueishDetailContainer
        endpoint={getEndpoint('github.com')}
        owner="smashwilson"
        repo="pushbot"
        issueishNumber={4000}
        selectedTab={SubTab.OVERVIEW}
        onTabSelected={() => {}}
        onOpenFilesTab={() => ({ dispose() {} }) as never}
        repository={repository}
        loginModel={loginModel}
        switchToIssueish={async () => {}}
        onTitleChange={() => {}}
        destroy={() => {}}
        itemType="IssueishDetailItem"
        refEditor={() => {}}
        {...overrides}
      />
    ));
    let shows = (selector: string) => !!result.container.querySelector(selector);
    let text = () => result.container.textContent ?? '';
    let button = (label: RegExp) =>
      Array.from(result.container.querySelectorAll('button')).find((b) => label.test(b.textContent!))!;
    return { ...result, shows, text, button };
  }

  describe('token states', () => {
    beforeEach(() => {
      fakeGithub();
    });

    it('renders a spinner while the token is being fetched', () => {
      spyOn(loginModel, 'getToken').andReturn(new Promise(() => {}) as never);
      assert.isTrue(build().shows('.github-Loader'));
    });

    it('renders a login prompt if the user is unauthenticated', async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(UNAUTHENTICATED) as never);
      let { shows } = build();
      await waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
    });

    it("renders a login prompt if the user's token has insufficient scopes", async () => {
      spyOn(loginModel, 'getToken').andReturn(Promise.resolve(INSUFFICIENT) as never);
      let { shows, text } = build();
      await waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');
      assert.match(text(), /re-authenticate/);
    });

    it('renders an offline message if the user cannot connect to the Internet', async () => {
      let getToken = spyOn(loginModel, 'getToken').andReturn(Promise.resolve(new Error('wat')) as never);
      let { text, button } = build();
      await waitForCondition(() => text().includes('wat'), 'the error');
      let calls = getToken.callCount;

      fireEvent.click(button(/Try Again|Retry/i));
      await waitForCondition(() => getToken.callCount > calls, 'the token read again');
    });

    it('passes the token to the login model on login', async () => {
      let setToken = spyOn(loginModel, 'setToken').andReturn(Promise.resolve() as never);
      let { shows, button, container } = build({ endpoint: enterprise });
      await waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');

      fireEvent.click(button(/Login/));
      let input = container.querySelector<HTMLInputElement>('.github-GithubLoginView input')!;
      fireEvent.input(input, { target: { value: '4321' } });
      fireEvent.click(container.querySelector('.github-GithubLoginView .btn-primary.icon-check')!);

      assert.deepEqual(setToken.mostRecentCall.args, ['https://github.enterprise.horse', '4321']);
    });
  });

  it('shows the issueish once the user logs in', async () => {
    let github = fakeGithub({ issueishDetailContainerQuery: () => response(issue()) });
    let { shows } = build();
    await waitForCondition(() => shows('.github-GithubLoginView'), 'the login view');

    await logIn();
    await waitForCondition(() => github.requestsFor('issueishDetailContainerQuery').length > 0, 'the query');
    await waitForCondition(() => shows('.github-IssueishDetailView'), 'the detail view');
  });

  it('passes an existing token from the login model', async () => {
    await logIn(enterprise);
    let github = fakeGithub({ issueishDetailContainerQuery: () => response(issue()) });
    build({ endpoint: enterprise });
    await waitForCondition(() => github.requestsFor('issueishDetailContainerQuery').length > 0, 'the query');
    assert.strictEqual(
      github.requestsFor('issueishDetailContainerQuery')[0].headers.get('Authorization'),
      'Bearer good-token'
    );
  });

  describe('loading', () => {
    beforeEach(() => logIn());

    it('renders a spinner while repository data is being fetched', async () => {
      fakeGithub({ issueishDetailContainerQuery: () => response(issue()) });
      spyOn(repository, 'getBranches').andReturn(new Promise(() => {}) as never);
      let { shows } = build();
      await new Promise((resolve) => setTimeout(resolve, 200));
      assert.isTrue(shows('.github-Loader'));
      assert.isFalse(shows('.github-IssueishDetailView'));
    });

    it('renders a spinner while the GraphQL query is being performed', async () => {
      let github = fakeGithub();
      (github.fetch as jasmine.Spy).andReturn(new Promise(() => {}));
      let { shows } = build();
      await new Promise((resolve) => setTimeout(resolve, 200));
      assert.isTrue(shows('.github-Loader'));
    });
  });

  it('renders an error view if the GraphQL query fails', async () => {
    await logIn(enterprise);
    let github = fakeGithub({ issueishDetailContainerQuery: () => ({ errors: [{ message: 'wat' }] }) });
    let removeToken = spyOn(loginModel, 'removeToken').andReturn(Promise.resolve() as never);
    let { text, button } = build({ endpoint: enterprise });
    await waitForCondition(() => text().includes('wat'), 'the error');

    let calls = github.requestsFor('issueishDetailContainerQuery').length;
    fireEvent.click(button(/Try Again|Retry/i));
    await waitForCondition(() => github.requestsFor('issueishDetailContainerQuery').length > calls, 'the retry');

    fireEvent.click(button(/Logout/i));
    assert.deepEqual(removeToken.mostRecentCall.args, ['https://github.enterprise.horse']);
  });

  it('renders an IssueishDetailController with GraphQL results for an issue', async () => {
    await logIn();
    let github = fakeGithub({ issueishDetailContainerQuery: () => response(issue()) });
    let onTitleChange = jasmine.createSpy('onTitleChange');
    let { shows } = build({ onTitleChange });

    await waitForCondition(() => shows('.github-IssueishDetailView'), 'the detail view');
    let { variables } = github.requestsFor('issueishDetailContainerQuery')[0];
    assert.deepEqual([variables.repoOwner, variables.repoName, variables.issueishNumber], ['smashwilson', 'pushbot', 4000]);
    assert.strictEqual(onTitleChange.mostRecentCall.args[0], 'Issue: smashwilson/pushbot#4000 — an issue');
    // Issues have no review footer.
    assert.isFalse(shows('.github-ReviewsFooterView'));
  });

  it('renders a not-found message if there is no such issueish', async () => {
    await logIn();
    fakeGithub({ issueishDetailContainerQuery: () => response(null) });
    let { text } = build();
    await waitForCondition(() => /#4000 not found/.test(text()), 'the message');
  });

  it('renders an IssueishDetailController while aggregating reviews for a pull request', async () => {
    await logIn();
    fakeGithub({
      issueishDetailContainerQuery: () => response(pullRequest({ reviewThreads: page([], { hasNextPage: true, endCursor: 'x' }) })),
      reviewThreadsAccumulatorQuery: () => new Promise(() => {}) as never
    });
    let { shows } = build();
    await waitForCondition(() => shows('.github-IssueishDetailView'), 'the detail view');
    assert.isTrue(shows('.github-ReviewsFooterView'));
  });

  it('renders an error view if the review aggregation fails', async () => {
    await logIn(enterprise);
    let github = fakeGithub({
      issueishDetailContainerQuery: () =>
        response(pullRequest({ reviewThreads: page([], { hasNextPage: true, endCursor: 'x' }) })),
      reviewThreadsAccumulatorQuery: () => ({ errors: [{ message: "It's not DNS" }] })
    });
    let removeToken = spyOn(loginModel, 'removeToken').andReturn(Promise.resolve() as never);
    let { text, button } = build({ endpoint: enterprise });

    await waitForCondition(() => text().includes('Unable to fetch review comments'), 'the error view');
    assert.include(text(), "It's not DNS");

    let calls = github.requestsFor('issueishDetailContainerQuery').length;
    fireEvent.click(button(/Try Again|Retry/i));
    await waitForCondition(() => github.requestsFor('issueishDetailContainerQuery').length > calls, 'the retry');

    fireEvent.click(button(/Logout/i));
    assert.deepEqual(removeToken.mostRecentCall.args, ['https://github.enterprise.horse']);
  });

  it('passes GraphQL query results and aggregated reviews to its IssueishDetailController', async () => {
    await logIn();
    fakeGithub({
      issueishDetailContainerQuery: () => response(pullRequest()),
      // The accumulators fetch threads, then each thread's comments.
      reviewThreadsAccumulatorQuery: () =>
        threadsResponse([
          thread('t0', { isResolved: true }),
          thread('t1'),
          thread('t2'),
          thread('t3'),
          thread('t4', { isResolved: true })
        ]),
      reviewCommentsAccumulatorQuery: (vars) => {
        let counts: Record<string, number> = { t0: 1, t1: 2, t2: 0, t3: 1, t4: 0 };
        let id = String(vars.id);
        return commentsResponse(id, Array.from({ length: counts[id] }, (_, n) => comment(`${id}-c${n}`)));
      }
    });
    let { shows, container } = build();
    await waitForCondition(() => shows('.github-ReviewsFooterView'), 'the footer');

    // Threads without comments don't count.
    let count = (selector: string) => container.querySelector(`.github-ReviewsFooterView-${selector}`)!.textContent;
    await waitForCondition(() => count('totalComments') === '3', 'the counts');
    assert.strictEqual(count('commentsResolved'), '1');
  });
});
