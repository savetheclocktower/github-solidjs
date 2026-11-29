import CrossReferencedEventsView from '../../../lib/views/timeline-items/cross-referenced-events-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';
import { timeAgoText } from './timeline-fakes';

describe('CrossReferencedEventsView', () => {
  let node = (o: { typename?: string; login?: string; avatarUrl?: string; owner?: string; name?: string; isCrossRepository?: boolean } = {}) => {
    let repository = { name: o.name ?? 'bbb', isPrivate: false, owner: { login: o.owner ?? 'aaa' } };
    return {
      id: Math.random().toString(),
      referencedAt: '2018-07-02T09:00:00Z',
      isCrossRepository: o.isCrossRepository ?? true,
      actor: { login: o.login ?? 'me', avatarUrl: o.avatarUrl ?? 'https://avatars.com/u/1' },
      source: {
        __typename: o.typename ?? 'PullRequest',
        number: 1,
        title: 't',
        url: 'https://github.com/aaa/bbb/pull/1',
        prState: 'OPEN',
        issueState: 'OPEN',
        repository
      }
    };
  };
  let build = (nodes: object[]) => renderWithPulsar(() => <CrossReferencedEventsView nodes={nodes as never} />).container;

  it('renders a child component for each grouped child event', () => {
    assert.lengthOf(build([node(), node(), node()]).querySelectorAll('.cross-referenced-event'), 3);
  });

  it('generates a summary based on a single pull request cross-reference', () => {
    let container = build([node({ owner: 'aaa', name: 'bbb' })]);
    let avatar = container.querySelector('img.author-avatar')!;
    assert.strictEqual(avatar.getAttribute('src'), 'https://avatars.com/u/1');
    assert.strictEqual(avatar.getAttribute('title'), 'me');
    assert.strictEqual(container.querySelector('strong')!.textContent, 'me');
    let header = container.querySelector('.cross-referenced-event-header')!.textContent!;
    assert.match(header, /referenced this from a pull request in aaa\/bbb/);
    assert.strictEqual(container.querySelector('.cross-referenced-event-header .timeago')!.textContent, timeAgoText('2018-07-02T09:00:00Z'));
  });

  it('generates a summary based on a single issue cross-reference', () => {
    let container = build([node({ typename: 'Issue', login: 'you', avatarUrl: 'https://avatars.com/u/2', owner: 'ccc', name: 'ddd' })]);
    assert.strictEqual(container.querySelector('img.author-avatar')!.getAttribute('title'), 'you');
    assert.strictEqual(container.querySelector('strong')!.textContent, 'you');
    assert.match(container.querySelector('.cross-referenced-event-header')!.textContent!, /referenced this from an issue in ccc\/ddd/);
  });

  it('omits the head repository blurb if the reference is not cross-repository', () => {
    let container = build([node({ typename: 'Issue', owner: 'ccc', name: 'ddd', isCrossRepository: false })]);
    assert.notMatch(container.querySelector('.cross-referenced-event-header')!.textContent!, /in ccc\/ddd/);
  });
});
