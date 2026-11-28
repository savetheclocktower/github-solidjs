import { commandName } from '../../lib/package-config';
import CheckRunView from '../../lib/views/check-run-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

// Port change: the summary's issue-link handling is checked by running "open
// link in this tab" on a rendered link, instead of calling the markdown
// component's prop.

describe('CheckRunView', () => {
  let checkRun = (overrides: object = {}) => ({
    name: 'some check run',
    status: 'COMPLETED',
    conclusion: 'SUCCESS',
    title: null,
    summary: null,
    permalink: 'https://github.com/atom/github/runs/1111',
    detailsUrl: null,
    ...overrides
  });
  let build = (overrides: object = {}, switchToIssueish = async () => {}) =>
    renderWithPulsar(() => <CheckRunView checkRun={checkRun(overrides) as never} switchToIssueish={switchToIssueish} />).container;

  it('renders check run information', () => {
    let container = build({
      conclusion: 'FAILURE',
      detailsUrl: 'https://ci.com/job/123',
      title: 'this is the title',
      summary: 'some stuff happened'
    });
    let icon = container.querySelector('.github-PrStatuses-list-item-icon .icon')!;
    assert.isTrue(icon.classList.contains('icon-x'));
    assert.isTrue(icon.classList.contains('github-PrStatuses--failure'));
    let name = container.querySelector('a.github-PrStatuses-list-item-name')!;
    assert.strictEqual(name.textContent, 'some check run');
    assert.strictEqual(name.getAttribute('href'), 'https://github.com/atom/github/runs/1111');
    assert.strictEqual(container.querySelector('.github-PrStatuses-list-item-title')!.textContent, 'this is the title');
    assert.include(container.querySelector('.github-PrStatuses-list-item-summary')!.textContent!, 'some stuff happened');
    let details = container.querySelector('.github-PrStatuses-list-item-details-link')!;
    assert.strictEqual(details.textContent, 'Details');
    assert.strictEqual(details.getAttribute('href'), 'https://ci.com/job/123');
  });

  it('omits optional fields that are absent', () => {
    let container = build({ status: 'IN_PROGRESS', conclusion: null });
    assert.isNull(container.querySelector('.github-PrStatuses-list-item-title'));
    assert.isNull(container.querySelector('.github-PrStatuses-list-item-summary'));
  });

  it('handles issueish navigation from links in the build summary', () => {
    let switchToIssueish = jasmine.createSpy('switchToIssueish').andReturn(Promise.resolve());
    let container = build({ summary: '[a link](https://github.com/atom/github/issues/1234)' }, switchToIssueish);
    let link = container.querySelector<HTMLAnchorElement>('.github-PrStatuses-list-item-summary a')!;
    link.dataset.url = 'https://github.com/atom/github/issues/1234';
    atom.commands.dispatch(link, commandName('open-link-in-this-tab'));
    assert.deepEqual(switchToIssueish.mostRecentCall.args, ['atom', 'github', 1234]);
  });
});
