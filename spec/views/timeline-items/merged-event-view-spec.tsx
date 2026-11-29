import MergedEventView from '../../../lib/views/timeline-items/merged-event-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';
import { timeAgoText } from './timeline-fakes';

describe('MergedEventView', () => {
  let build = (o: { actor?: boolean; commit?: boolean } = {}) => {
    let { container } = renderWithPulsar(() => (
      <MergedEventView
        item={{
          actor: o.actor === false ? null : { login: 'actor', avatarUrl: 'https://avatars.com/u/100' },
          commit: o.commit === false ? null : { oid: '0000ffff1111' },
          mergeRefName: 'some-ref',
          createdAt: '2018-07-02T09:00:00Z'
        }}
      />
    ));
    return (selector: string) => container.querySelector<HTMLElement>(selector);
  };

  it('renders event data', () => {
    let find = build();
    assert.strictEqual(find('img.author-avatar')!.getAttribute('src'), 'https://avatars.com/u/100');
    assert.strictEqual(find('img.author-avatar')!.getAttribute('title'), 'actor');
    assert.strictEqual(find('.username')!.textContent, 'actor');
    assert.strictEqual(find('.sha')!.textContent, '0000ffff');
    assert.strictEqual(find('.merge-ref')!.textContent, 'some-ref');
    assert.strictEqual(find('.timeago')!.textContent, timeAgoText('2018-07-02T09:00:00Z'));
  });

  it('renders correctly without an actor or commit', () => {
    let find = build({ actor: false, commit: false });
    assert.isNull(find('img.author-avatar'));
    assert.strictEqual(find('.username')!.textContent, 'someone');
    assert.isNull(find('.sha'));
  });

  it('renders a space between merged and commit', () => {
    assert.include(build()('.merged-event-header')!.textContent!, 'merged commit');
  });
});
