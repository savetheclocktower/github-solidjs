import HeadRefForcePushedEventView from '../../../lib/views/timeline-items/head-ref-force-pushed-event-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';
import { timeAgoText } from './timeline-fakes';

describe('HeadRefForcePushedEventView', () => {
  let build = (o: { headOwner?: string; baseOwner?: string; actor?: boolean; commits?: boolean } = {}) => {
    let { container } = renderWithPulsar(() => (
      <HeadRefForcePushedEventView
        item={{
          actor: o.actor === false ? null : { login: 'actor', avatarUrl: 'https://avatars.com/u/200' },
          beforeCommit: o.commits === false ? null : { oid: '000011112222' },
          afterCommit: o.commits === false ? null : { oid: '000022223333' },
          createdAt: '2018-07-02T09:00:00Z'
        }}
        issueish={{
          headRefName: 'head-ref',
          headRepositoryOwner: { login: o.headOwner ?? 'head-repo-owner' },
          repository: { owner: { login: o.baseOwner ?? 'base-repo-owner' } }
        }}
      />
    ));
    let find = (selector: string) => container.querySelector<HTMLElement>(selector);
    return { container, find, text: () => find('.head-ref-force-pushed-event')!.textContent! };
  };

  it('renders all event data', () => {
    let { container, find, text } = build();
    let avatar = find('img.author-avatar')!;
    assert.strictEqual(avatar.getAttribute('src'), 'https://avatars.com/u/200');
    assert.strictEqual(avatar.getAttribute('title'), 'actor');
    assert.strictEqual(find('.username')!.textContent, 'actor');
    assert.match(text(), /force-pushed the head-repo-owner:head-ref/);
    assert.deepEqual(Array.from(container.querySelectorAll('.sha'), (n) => n.textContent), ['00001111', '00002222']);
    assert.strictEqual(find('.timeago')!.textContent, timeAgoText('2018-07-02T09:00:00Z'));
  });

  it('omits the branch prefix when the head and base repositories match', () => {
    assert.match(build({ headOwner: 'same', baseOwner: 'same' }).text(), /force-pushed the head-ref/);
  });

  it('renders with a missing actor and before and after commits', () => {
    let { find, text } = build({ actor: false, commits: false });
    assert.isNull(find('img.author-avatar'));
    assert.strictEqual(find('.username')!.textContent, 'someone');
    assert.isNull(find('.sha'));
    assert.match(text(), /an old commit to a new commit/);
  });
});
