import CheckSuiteView from '../../lib/views/check-suite-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

describe('CheckSuiteView', () => {
  let run = (name: string) => ({
    name,
    status: 'COMPLETED',
    conclusion: 'SUCCESS',
    title: null,
    summary: null,
    permalink: `https://github.com/runs/${name}`,
    detailsUrl: null
  });
  let build = (checkSuite: object, checkRuns: object[] = []) =>
    renderWithPulsar(() => (
      <ul>
        <CheckSuiteView checkSuite={checkSuite as never} checkRuns={checkRuns as never} switchToIssueish={async () => {}} />
      </ul>
    )).container;

  it('renders the summarized suite information', () => {
    let container = build({ app: { name: 'app' }, status: 'COMPLETED', conclusion: 'SUCCESS' });
    let icon = container.querySelector('.icon')!;
    assert.isTrue(icon.classList.contains('icon-check'));
    assert.isTrue(icon.classList.contains('github-PrStatuses--success'));
    assert.strictEqual(container.querySelector('.github-PrStatuses-list-item-context strong')!.textContent, 'app');
  });

  it('omits app information when the app is no longer present', () => {
    let container = build({ app: null, status: 'COMPLETED', conclusion: 'SUCCESS' });
    assert.isNotNull(container.querySelector('.icon'));
    assert.isNull(container.querySelector('.github-PrStatuses-list-item-context'));
  });

  it('renders a CheckRun for each run within the suite, after the suite', () => {
    let container = build({ app: { name: 'app' }, status: 'COMPLETED', conclusion: 'SUCCESS' }, [run('a'), run('b'), run('c')]);
    let items = Array.from(container.querySelector('ul')!.children);
    // The suite's own item, then one item per run, all siblings.
    assert.lengthOf(items, 4);
    assert.deepEqual(
      items.slice(1).map((li) => li.querySelector('.github-PrStatuses-list-item-name')!.textContent),
      ['a', 'b', 'c']
    );
  });
});
