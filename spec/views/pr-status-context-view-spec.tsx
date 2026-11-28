import { PullRequestStatusContextView } from '../../lib/views/pr-status-context-view';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

describe('PullRequestStatusContextView', () => {
  let build = (overrides: object = {}) =>
    renderWithPulsar(() => (
      <PullRequestStatusContextView
        context={{ context: 'ctx', description: 'desc', state: 'SUCCESS', targetUrl: null, ...overrides } as never}
      />
    )).container;

  it('renders an octicon corresponding to the status context state', () => {
    let icon = build({ state: 'ERROR' }).querySelector('.icon-alert')!;
    assert.isTrue(icon.classList.contains('github-PrStatuses--failure'));
  });

  it('renders the context name and description', () => {
    let text = build({ context: 'the context', description: 'the description' }).querySelector('.github-PrStatuses-list-item-context')!.textContent!;
    assert.match(text, /the context/);
    assert.match(text, /the description/);
  });

  it('renders a link to the details', () => {
    let link = build({ targetUrl: 'https://ci.provider.com/builds/123' }).querySelector('.github-PrStatuses-list-item-details-link a')!;
    assert.strictEqual(link.getAttribute('href'), 'https://ci.provider.com/builds/123');
  });
});
