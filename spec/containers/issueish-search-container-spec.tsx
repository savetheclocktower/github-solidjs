import IssueishSearchContainer from '../../lib/containers/issueish-search-container';
import { CHECK_RUN_PAGE_SIZE, CHECK_SUITE_PAGE_SIZE } from '../../lib/helpers';
import { GithubClientProvider } from '../../lib/hooks/use-github-client';
import { getEndpoint } from '../../lib/models/endpoint';
import Search, { NULL_SEARCH } from '../../lib/models/search';

import { fakeGithub } from '../github-fakes';
import { assert, waitForCondition } from '../helpers';
import { pullRequestResult } from '../issueish-fakes';
import { renderWithPulsar } from '../render';

// Port changes: a fake GitHub answers the query, and what the original read
// from the list controller's props is read from the rendered list. The
// variable holding the search string is `searchQuery`.

describe('IssueishSearchContainer', () => {
  beforeEach(() => {
    jasmine.useRealClock();
  });

  function build(search: Search = new Search('default', 'type:pr')) {
    let { container } = renderWithPulsar(() => (
      <GithubClientProvider token="good-token">
        <IssueishSearchContainer
          token="good-token"
          endpoint={getEndpoint('github.com')}
          search={search}
          onOpenIssueish={async () => ({})}
          onOpenSearch={() => {}}
          onOpenReviews={async () => ({})}
        />
      </GithubClientProvider>
    ));
    let find = (selector: string) => container.querySelector<HTMLElement>(selector);
    let numbers = () => Array.from(container.querySelectorAll('.github-IssueishList-item--number'), (el) => el.textContent);
    return { container, find, numbers };
  }

  it('performs no query for a null Search', async () => {
    let github = fakeGithub();
    let { find, numbers } = build(NULL_SEARCH);
    await new Promise((resolve) => setTimeout(resolve, 200));
    assert.lengthOf(github.requestsFor('issueishSearchContainerQuery'), 0);
    assert.isNull(find('.github-IssueishList-loading'));
    assert.lengthOf(numbers(), 0);
  });

  it('renders a query for the Search', async () => {
    let github = fakeGithub({ issueishSearchContainerQuery: () => ({ data: { search: { issueCount: 0, nodes: [] } } }) });
    build(new Search('pull requests', 'type:pr author:me'));
    await waitForCondition(() => github.requestsFor('issueishSearchContainerQuery').length > 0, 'the query');
    let { variables } = github.requestsFor('issueishSearchContainerQuery')[0];
    assert.strictEqual(variables.searchQuery, 'type:pr author:me');
    assert.deepEqual(
      [variables.first, variables.checkSuiteCount, variables.checkSuiteCursor, variables.checkRunCount, variables.checkRunCursor],
      [20, CHECK_SUITE_PAGE_SIZE, null, CHECK_RUN_PAGE_SIZE, null]
    );
  });

  it('passes an empty result list and an isLoading prop to the controller while loading', () => {
    let github = fakeGithub();
    (github.fetch as jasmine.Spy).andReturn(new Promise(() => {}));
    let { find, numbers } = build();
    assert.isNotNull(find('.github-IssueishList-loading'));
    assert.lengthOf(numbers(), 0);
  });

  describe('when the query errors', () => {
    it('passes an empty result list and an error prop to the controller', async () => {
      spyOn(console, 'error');
      fakeGithub({ issueishSearchContainerQuery: () => ({ errors: [{ message: 'uh oh' }] }) });
      let { find, numbers } = build();
      await waitForCondition(() => !!find('.github-QueryErrorTile'), 'the error tile');
      assert.include(find('.github-QueryErrorTile')!.textContent!, 'uh oh');
      assert.lengthOf(numbers(), 0);
    });
  });

  it('passes results to the controller', async () => {
    fakeGithub({
      issueishSearchContainerQuery: () => ({
        data: {
          search: {
            issueCount: 2,
            nodes: [pullRequestResult({ number: 1, states: null }), pullRequestResult({ number: 2, states: null })]
          }
        }
      })
    });
    let { numbers } = build(new Search('pull requests', 'type:pr author:me'));
    await waitForCondition(() => numbers().length === 2, 'the results');
    assert.deepEqual(numbers(), ['#1', '#2']);
  });
});
