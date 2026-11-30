import IssueishTooltipContainer from '../../lib/containers/issueish-tooltip-container';
import { GHOST_USER } from '../../lib/helpers';

import { assert } from '../helpers';
import { renderWithPulsar } from '../render';

type Resource = Record<string, unknown>;

function pullRequest(overrides: Resource = {}): Resource {
  return {
    __typename: 'PullRequest',
    prState: 'OPEN',
    number: 5,
    title: 'Fix all the things!',
    repository: { name: 'repo', owner: { login: 'owner' } },
    author: { login: 'user', avatarUrl: 'https://avatars2.githubusercontent.com/u/0?v=12' },
    ...overrides
  };
}

describe('IssueishTooltipContainer', () => {
  function build(resource: Resource | null) {
    let result = renderWithPulsar(() => <IssueishTooltipContainer resource={resource as never} />);
    let find = (selector: string) => result.container.querySelector<HTMLElement>(selector);
    return { ...result, find };
  }

  it('renders information about an issueish', () => {
    let { find } = build(pullRequest());
    let avatar = find('.author-avatar') as HTMLImageElement;
    assert.strictEqual(avatar.getAttribute('src'), 'https://avatars2.githubusercontent.com/u/0?v=12');
    assert.strictEqual(avatar.getAttribute('alt'), 'user');
    assert.strictEqual(find('.issueish-title')!.textContent, 'Fix all the things!');
    assert.strictEqual(find('.issueish-link')!.textContent!.replace(/\s/g, ''), 'owner/repo#5');
  });

  it('shows the ghost user as author if none is provided', () => {
    let { find } = build(pullRequest({ author: null }));
    let avatar = find('.author-avatar') as HTMLImageElement;
    assert.strictEqual(avatar.getAttribute('src'), GHOST_USER.avatarUrl);
    assert.strictEqual(avatar.getAttribute('alt'), GHOST_USER.login);
  });

  for (let [typename, stateField, state, icon] of [
    ['PullRequest', 'prState', 'OPEN', 'git-pull-request'],
    ['PullRequest', 'prState', 'CLOSED', 'git-pull-request'],
    ['PullRequest', 'prState', 'MERGED', 'git-merge'],
    ['Issue', 'issueState', 'OPEN', 'issue-opened'],
    ['Issue', 'issueState', 'CLOSED', 'issue-closed']
  ]) {
    it(`badges a ${state.toLowerCase()} ${typename}`, () => {
      let { find } = build(pullRequest({ __typename: typename, prState: undefined, [stateField]: state }));
      let badge = find('.issueish-badge')!;
      assert.isTrue(badge.classList.contains(state.toLowerCase()));
      assert.include(badge.textContent!, state.toLowerCase());
      assert.isNotNull(badge.querySelector(`.icon-${icon}`));
    });
  }

  it('renders nothing for a resource that is not an issueish', () => {
    let { find } = build({ __typename: 'Commit' });
    assert.isNull(find('.github-IssueishTooltip'));
  });

  it('renders nothing for a missing resource', () => {
    let { find } = build(null);
    assert.isNull(find('.github-IssueishTooltip'));
  });
});
