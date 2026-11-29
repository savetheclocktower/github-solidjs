import { fireEvent } from '@solidjs/testing-library';

import CrossReferencedEventView from '../../../lib/views/timeline-items/cross-referenced-event-view';

import { assert } from '../../helpers';
import { renderWithPulsar } from '../../render';

// Port change: the link has no `href` (nor did the original's); it opens the
// issueish in a pane on click, so the cases check what it opens.

describe('CrossReferencedEventView', () => {
  /** Clicks `link`; returns the URI it asked the workspace to open. */
  let openedBy = (link: HTMLElement) => {
    let open = spyOn(atom.workspace, 'open').andReturn(Promise.resolve({}) as never);
    fireEvent.click(link);
    return String(open.mostRecentCall?.args[0]);
  };

  let build = ({ isCrossRepository = true, number = 5, isPrivate = false } = {}) => {
    let { container } = renderWithPulsar(() => (
      <CrossReferencedEventView
        item={{
          id: 'e0',
          isCrossRepository,
          source: {
            __typename: 'PullRequest',
            number,
            title: 'the title',
            url: `https://github.com/aaa/bbb/pull/${number}`,
            prState: 'MERGED',
            repository: { name: 'repo', isPrivate, owner: { login: 'owner' } }
          }
        } as never}
      />
    ));
    return (selector: string) => container.querySelector<HTMLElement>(selector);
  };

  it('renders cross-reference data for a cross-repository reference', () => {
    let find = build();
    assert.strictEqual(find('.cross-referenced-event-label-title')!.textContent, 'the title');
    let link = find('.cross-referenced-event-label-number')!;
    assert.strictEqual(link.textContent, 'owner/repo#5');
    assert.include(openedBy(link), '/aaa/bbb/5');
    assert.isNull(find('.cross-referenced-event-private'));
    assert.isNotNull(find('.icon-git-merge'));
    assert.match(find('.github-IssueishBadge')!.textContent!, /merged/);
  });

  it('renders a shorter issueish reference number for intra-repository references', () => {
    let link = build({ isCrossRepository: false, number: 6 })('.cross-referenced-event-label-number')!;
    assert.strictEqual(link.textContent, '#6');
    assert.include(openedBy(link), '/aaa/bbb/6');
  });

  it('renders a lock on references from private sources', () => {
    assert.isNotNull(build({ isPrivate: true })('.cross-referenced-event-private .icon-lock'));
  });
});
