import { createSignal } from 'solid-js';

import IssueishBadge, { BadgeState, BadgeType } from '../../lib/views/issueish-badge';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

describe('IssueishBadge', () => {
  it('applies a class and any other attributes to the span', () => {
    let { container } = renderWithPulsar(() => <IssueishBadge type="Issue" state="CLOSED" class="added" data-extra="yes" />);
    let span = container.querySelector('span.github-IssueishBadge')!;
    assert.isTrue(span.classList.contains('added'));
    assert.isTrue(span.classList.contains('closed'));
    assert.strictEqual(span.getAttribute('data-extra'), 'yes');
  });

  it('renders an appropriate icon', () => {
    let [badge, setBadge] = createSignal<{ type: BadgeType; state: BadgeState }>({ type: 'Issue', state: 'OPEN' });
    let { container } = renderWithPulsar(() => <IssueishBadge type={badge().type} state={badge().state} />);
    let cases: Array<[BadgeType, BadgeState, string, RegExp]> = [
      ['Issue', 'OPEN', 'issue-opened', /open$/],
      ['Issue', 'CLOSED', 'issue-closed', /closed$/],
      ['PullRequest', 'OPEN', 'git-pull-request', /open$/],
      ['PullRequest', 'CLOSED', 'git-pull-request', /closed$/],
      ['PullRequest', 'MERGED', 'git-merge', /merged$/],
      ['Unknown', 'OPEN', 'question', /open$/],
      ['PullRequest', 'UNKNOWN', 'question', /unknown$/]
    ];
    for (let [type, state, icon, text] of cases) {
      setBadge({ type, state });
      assert.isNotNull(container.querySelector(`.icon-${icon}`), `${type} ${state}`);
      assert.match(container.textContent!, text);
    }
  });
});
